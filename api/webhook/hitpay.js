import { getServerConfig } from "../_lib/config.js";
import {
  fetchHitPayPaymentRequest,
  parseWebhookPayload,
  readRawBody,
  verifyRawBodySignature,
  verifySortedPayloadHmac,
} from "../_lib/hitpay.js";
import { generateInvoicePdfBuffer } from "../_lib/invoicePdf.js";
import { sendOrderInvoiceEmails } from "../_lib/mailer.js";
import {
  getStoredOrder,
  isOrderAlreadyProcessed,
  markOrderProcessed,
  updateOrderStatus,
} from "../_lib/orderStore.js";

export const config = {
  api: {
    bodyParser: false,
  },
};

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

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return sendJson(res, 405, { error: "Method Not Allowed" });
  }

  const serverConfig = getServerConfig(req);
  const salts = [serverConfig.hitpayWebhookSalt, serverConfig.hitpaySalt].filter(Boolean);

  if (salts.length === 0) {
    console.error("[hitpay-webhook] Missing HITPAY_SALT / HITPAY_WEBHOOK_SALT on server.");
    return sendJson(res, 500, { error: "Webhook verification is not configured." });
  }

  let rawBody;
  let payload;
  try {
    rawBody = await readRawBody(req);
    payload = parseWebhookPayload(rawBody, req.headers["content-type"]);
  } catch {
    return sendJson(res, 400, { error: "Malformed webhook payload." });
  }

  const headerSig =
    req.headers["hitpay-signature"] ||
    req.headers["x-hitpay-signature"] ||
    "";

  let verified = false;
  if (headerSig) {
    verified = verifyRawBodySignature(rawBody, headerSig, salts);
  } else if (payload?.hmac) {
    verified = verifySortedPayloadHmac(payload, payload.hmac, salts);
  }

  if (!verified) {
    console.warn("[hitpay-webhook] Rejected webhook request due to missing or invalid HMAC signature.");
    return sendJson(res, 401, { error: "Invalid webhook signature." });
  }

  const data =
    payload?.data && typeof payload.data === "object" ? payload.data : payload || {};

  const eventType = String(req.headers["hitpay-event-type"] || "").trim().toLowerCase();
  const status = String(data.status || eventType || "").trim().toLowerCase();

  let reference = String(
    data.reference_number || payload?.reference_number || data.reference || ""
  ).trim();
  const paymentRequestId = String(
    data.payment_request_id || payload?.payment_request_id || data.request_id || ""
  ).trim();
  const paymentId = String(
    data.payment_id || data.id || payload?.payment_id || ""
  ).trim();

  let storedOrder = getStoredOrder(reference) || getStoredOrder(paymentRequestId);
  let remoteRequest = null;

  if (!storedOrder && paymentRequestId && serverConfig.hitpayApiKey) {
    remoteRequest = await fetchHitPayPaymentRequest({
      baseUrl: serverConfig.hitpayBaseUrl,
      apiKey: serverConfig.hitpayApiKey,
      paymentRequestId,
    });
    if (remoteRequest?.reference_number && !reference) {
      reference = String(remoteRequest.reference_number).trim();
    }
    if (reference) {
      storedOrder = getStoredOrder(reference);
    }
  }

  const resolvedRef = reference || paymentRequestId || paymentId || `GNJ-${Date.now()}`;
  const orderKeys = [resolvedRef, paymentRequestId].filter(Boolean);

  // Strict status gating: never generate PDF or send emails unless status is completed/paid.
  if (!COMPLETED_STATUSES.has(status)) {
    const gatedStatus = FAILED_STATUSES.has(status) ? "failed" : "pending";
    updateOrderStatus(orderKeys, gatedStatus, {
      reference: resolvedRef,
      paymentRequestId,
      paymentId,
      rawStatus: status || "unknown",
      invoiceSent: false,
    });

    return sendJson(res, 200, {
      received: true,
      processed: false,
      invoiceSent: false,
      status: gatedStatus,
      rawStatus: status || "unknown",
      reference: resolvedRef,
    });
  }

  const dedupeKeys = [resolvedRef, paymentId, paymentRequestId].filter(Boolean);

  if (isOrderAlreadyProcessed(dedupeKeys)) {
    return sendJson(res, 200, {
      received: true,
      duplicate: true,
      status: "paid",
      invoiceSent: true,
      reference: resolvedRef,
    });
  }

  const webhookAmount = Number(data.amount ?? remoteRequest?.amount ?? 0);
  if (
    storedOrder &&
    webhookAmount > 0 &&
    Math.abs(webhookAmount - Number(storedOrder.amount || 0)) > 0.05
  ) {
    console.error("[hitpay-webhook] Amount mismatch detected for reference:", resolvedRef);
    return sendJson(res, 400, { error: "Paid amount does not match verified order total." });
  }

  const amount = Number(
    storedOrder?.amount ?? (webhookAmount > 0 ? webhookAmount : 0)
  );
  const currency = String(
    storedOrder?.currency ||
      data.currency ||
      remoteRequest?.currency ||
      serverConfig.storeCurrency ||
      "SGD"
  ).toUpperCase();

  const customer = storedOrder?.customer || {
    name:
      data.customer_name ||
      data.name ||
      remoteRequest?.name ||
      "Valued Customer",
    email:
      data.customer_email ||
      data.email ||
      remoteRequest?.email ||
      "",
    phone: data.phone || remoteRequest?.phone || "",
    address: "Shipping details collected via HitPay checkout",
  };

  const items =
    Array.isArray(storedOrder?.items) && storedOrder.items.length > 0
      ? storedOrder.items
      : [
          {
            id: resolvedRef,
            name: remoteRequest?.purpose || `GN Juzzi Perfumeries Order (${resolvedRef})`,
            ml: "Standard",
            qty: 1,
            unitPrice: amount,
            lineTotal: amount,
          },
        ];

  try {
    const pdfBuffer = await generateInvoicePdfBuffer({
      reference: resolvedRef,
      paymentId: paymentId || paymentRequestId || "Verified",
      paidAt: new Date().toISOString(),
      currency,
      amount,
      customer,
      items,
    });

    await sendOrderInvoiceEmails({
      config: serverConfig,
      reference: resolvedRef,
      paymentId: paymentId || paymentRequestId || "Verified",
      currency,
      amount,
      customer,
      items,
      pdfBuffer,
    });

    updateOrderStatus(orderKeys, "paid", {
      reference: resolvedRef,
      paymentRequestId,
      paymentId,
      rawStatus: status,
      amount,
      currency,
      invoiceSent: true,
    });

    markOrderProcessed(dedupeKeys, {
      reference: resolvedRef,
      paymentId,
      amount,
      currency,
      status: "paid",
      invoiceSent: true,
    });

    return sendJson(res, 200, {
      received: true,
      processed: true,
      status: "paid",
      invoiceSent: true,
      reference: resolvedRef,
    });
  } catch (err) {
    console.error(
      "[hitpay-webhook] Failed generating invoice or sending confirmation emails for:",
      resolvedRef,
      err?.message || "Unknown error"
    );
    return sendJson(res, 500, {
      error: "Failed to complete invoice fulfillment.",
    });
  }
}
