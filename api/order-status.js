import { getServerConfig } from "./_lib/config.js";
import { fetchHitPayPaymentRequest } from "./_lib/hitpay.js";
import {
  getProcessedRecord,
  getStoredOrder,
  updateOrderStatus,
} from "./_lib/orderStore.js";

const COMPLETED_STATUSES = new Set(["completed", "paid", "succeeded"]);
const FAILED_STATUSES = new Set([
  "failed",
  "canceled",
  "cancelled",
  "expired",
  "void",
  "declined",
]);

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(payload));
}

function getReferenceParam(req) {
  if (req.query?.reference) {
    return String(req.query.reference).trim();
  }
  try {
    const parsed = new URL(req.url || "/", "http://localhost");
    return String(parsed.searchParams.get("reference") || "").trim();
  } catch {
    return "";
  }
}

export default async function handler(req, res) {
  try {
    if (req.method !== "GET") {
      res.setHeader("Allow", "GET");
      return sendJson(res, 405, { error: "Method Not Allowed" });
    }

    const reference = getReferenceParam(req);
    if (!reference || reference.length < 3 || reference.length > 120) {
      return sendJson(res, 400, { error: "A valid order reference is required." });
    }

    const storedOrder = getStoredOrder(reference);
    const processed = getProcessedRecord(
      [reference, storedOrder?.paymentRequestId].filter(Boolean)
    );

    if (processed || storedOrder?.status === "paid") {
      return sendJson(res, 200, {
        reference,
        status: "paid",
        invoiceSent: Boolean(processed?.invoiceSent ?? storedOrder?.invoiceSent ?? processed),
        amount: processed?.amount ?? storedOrder?.amount ?? null,
        currency: processed?.currency ?? storedOrder?.currency ?? "SGD",
        found: true,
        updatedAt: processed?.processedAt || storedOrder?.updatedAt || null,
      });
    }

    if (storedOrder?.status === "failed") {
      return sendJson(res, 200, {
        reference,
        status: "failed",
        invoiceSent: false,
        amount: storedOrder.amount ?? null,
        currency: storedOrder.currency || "SGD",
        found: true,
        updatedAt: storedOrder.updatedAt || null,
      });
    }

    // Read-only fallback check against HitPay API when pending order has a stored paymentRequestId
    const serverConfig = getServerConfig(req);
    if (storedOrder?.paymentRequestId && serverConfig.hitpayApiKey) {
      const remote = await fetchHitPayPaymentRequest({
        baseUrl: serverConfig.hitpayBaseUrl,
        apiKey: serverConfig.hitpayApiKey,
        paymentRequestId: storedOrder.paymentRequestId,
      });

      const remoteRaw = String(remote?.status || "").trim().toLowerCase();
      if (COMPLETED_STATUSES.has(remoteRaw)) {
        const updated = updateOrderStatus(
          [reference, storedOrder.paymentRequestId],
          "paid",
          { rawStatus: remoteRaw }
        );
        return sendJson(res, 200, {
          reference,
          status: "paid",
          invoiceSent: Boolean(updated?.invoiceSent),
          amount: updated?.amount ?? storedOrder.amount ?? null,
          currency: updated?.currency || storedOrder.currency || "SGD",
          found: true,
          updatedAt: updated?.updatedAt || null,
        });
      }

      if (FAILED_STATUSES.has(remoteRaw)) {
        const updated = updateOrderStatus(
          [reference, storedOrder.paymentRequestId],
          "failed",
          { rawStatus: remoteRaw, invoiceSent: false }
        );
        return sendJson(res, 200, {
          reference,
          status: "failed",
          invoiceSent: false,
          amount: updated?.amount ?? storedOrder.amount ?? null,
          currency: updated?.currency || storedOrder.currency || "SGD",
          found: true,
          updatedAt: updated?.updatedAt || null,
        });
      }
    }

    return sendJson(res, 200, {
      reference,
      status: "pending",
      invoiceSent: false,
      amount: storedOrder?.amount ?? null,
      currency: storedOrder?.currency || "SGD",
      found: Boolean(storedOrder),
      updatedAt: storedOrder?.updatedAt || null,
    });
  } catch (err) {
    console.error(
      JSON.stringify({
        timestamp: new Date().toISOString(),
        level: "error",
        service: "api/order-status",
        event: "UNHANDLED_ORDER_STATUS_ERROR",
        message: err?.message || "Unexpected server error",
      })
    );
    return sendJson(res, 500, {
      error: "Unable to check order status right now.",
      code: "ORDER_STATUS_ERROR",
    });
  }
}
