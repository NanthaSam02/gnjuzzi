import crypto from "node:crypto";
import { verifyAndPriceCartItems } from "./_lib/catalog.js";
import { getMissingEnvKeys, getServerConfig } from "./_lib/config.js";
import { createHitPayPaymentRequest, readRawBody } from "./_lib/hitpay.js";
import { savePendingOrder } from "./_lib/orderStore.js";

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(payload));
}

async function parseJsonBody(req) {
  if (req.body && typeof req.body === "object" && !Buffer.isBuffer(req.body)) {
    return req.body;
  }
  const raw = await readRawBody(req);
  const text = raw.toString("utf8").trim();
  if (!text) return {};
  return JSON.parse(text);
}

function sanitizeCustomer(rawCustomer) {
  const c = rawCustomer && typeof rawCustomer === "object" ? rawCustomer : {};
  const name = String(c.name || "").trim().slice(0, 120);
  const email = String(c.email || "").trim().toLowerCase().slice(0, 160);
  const phone = String(c.phone || "").trim().slice(0, 40);
  const address = String(c.address || "").trim().slice(0, 400);
  const notes = String(c.notes || "").trim().slice(0, 500);

  if (name.length < 2) {
    return { ok: false, error: "Please enter a valid recipient full name." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: "Please enter a valid email address for your invoice." };
  }
  if (phone.replace(/\D/g, "").length < 6) {
    return { ok: false, error: "Please enter a valid contact phone number." };
  }
  if (address.length < 5) {
    return { ok: false, error: "Please enter a complete shipping or collection address." };
  }

  return {
    ok: true,
    customer: { name, email, phone, address, notes },
  };
}

function buildOrderReference() {
  const now = new Date();
  const stamp = [
    now.getUTCFullYear(),
    String(now.getUTCMonth() + 1).padStart(2, "0"),
    String(now.getUTCDate()).padStart(2, "0"),
  ].join("");
  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `GNJ-${stamp}-${suffix}`;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return sendJson(res, 405, { error: "Method Not Allowed" });
  }

  const missingKeys = getMissingEnvKeys(["HITPAY_API_KEY", "HITPAY_ENV"]);
  if (missingKeys.length > 0) {
    console.error("[create-payment] Missing required server environment variables:", missingKeys.join(", "));
    return sendJson(res, 500, {
      error: "Payment gateway is not configured cleanly on the server.",
    });
  }

  let body;
  try {
    body = await parseJsonBody(req);
  } catch {
    return sendJson(res, 400, { error: "Invalid JSON request body." });
  }

  const customerCheck = sanitizeCustomer(body?.customer);
  if (!customerCheck.ok) {
    return sendJson(res, 400, { error: customerCheck.error });
  }

  const priced = verifyAndPriceCartItems(body?.items);
  if (!priced.ok) {
    return sendJson(res, 400, { error: priced.error });
  }

  const config = getServerConfig(req);
  const requestedCurrency = String(body?.currency || config.storeCurrency || "SGD")
    .trim()
    .toUpperCase();
  const currency = /^[A-Z]{3}$/.test(requestedCurrency)
    ? requestedCurrency
    : config.storeCurrency;

  const reference = buildOrderReference();
  const redirectUrl = `${config.appBaseUrl}/order-placed?reference=${encodeURIComponent(reference)}`;
  const webhookUrl = `${config.appBaseUrl}/api/webhook/hitpay`;
  const itemCount = priced.items.reduce((sum, item) => sum + item.qty, 0);
  const purpose = `GN Juzzi Perfumeries Order (${itemCount} item${itemCount === 1 ? "" : "s"})`;

  try {
    const hitpayResponse = await createHitPayPaymentRequest({
      baseUrl: config.hitpayBaseUrl,
      apiKey: config.hitpayApiKey,
      amount: priced.amount,
      currency,
      customer: customerCheck.customer,
      reference,
      purpose,
      redirectUrl,
      webhookUrl,
      paymentMethods: config.paymentMethods,
    });

    savePendingOrder({
      reference,
      paymentRequestId: hitpayResponse.id || "",
      amount: priced.amount,
      currency,
      customer: customerCheck.customer,
      items: priced.items,
      metadata:
        body?.metadata && typeof body.metadata === "object"
          ? {
              source: String(body.metadata.source || "web_storefront").slice(0, 60),
              userId: String(body.metadata.userId || "").slice(0, 80),
            }
          : { source: "web_storefront" },
      createdAt: new Date().toISOString(),
    });

    return sendJson(res, 200, {
      checkoutUrl: hitpayResponse.url,
      reference,
      amount: priced.amount,
      currency,
    });
  } catch (err) {
    console.error("[create-payment] HitPay payment creation error:", err?.message || "Unknown error");
    return sendJson(res, 502, {
      error: "Unable to initiate HitPay payment right now. Please try again shortly.",
    });
  }
}
