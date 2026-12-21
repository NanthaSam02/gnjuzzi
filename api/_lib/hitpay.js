import crypto from "node:crypto";

export async function readRawBody(req) {
  if (Buffer.isBuffer(req.body)) return req.body;
  if (typeof req.body === "string") return Buffer.from(req.body, "utf8");

  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === "string" ? Buffer.from(chunk, "utf8") : chunk);
  }
  return Buffer.concat(chunks);
}

function timingSafeHexCompare(hexA, hexB) {
  try {
    const cleanA = String(hexA || "").trim().toLowerCase();
    const cleanB = String(hexB || "").trim().toLowerCase();
    if (!cleanA || !cleanB || cleanA.length !== cleanB.length) return false;
    const bufA = Buffer.from(cleanA, "hex");
    const bufB = Buffer.from(cleanB, "hex");
    if (bufA.length === 0 || bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
  } catch {
    return false;
  }
}

/**
 * Verifies modern HitPay Event Webhooks (`Hitpay-Signature` header over raw body bytes).
 */
export function verifyRawBodySignature(rawBodyBuffer, headerSignature, salts = []) {
  if (!rawBodyBuffer || !headerSignature) return false;
  for (const salt of salts) {
    if (!salt) continue;
    const expected = crypto
      .createHmac("sha256", salt)
      .update(rawBodyBuffer)
      .digest("hex");
    if (timingSafeHexCompare(expected, headerSignature)) {
      return true;
    }
  }
  return false;
}

/**
 * Verifies HitPay v1 Payment Request callback payloads where `hmac` is embedded inside
 * form-urlencoded or JSON parameters (alphabetically sorted key+value concatenation).
 */
export function verifySortedPayloadHmac(payloadObj, receivedHmac, salts = []) {
  if (!payloadObj || typeof payloadObj !== "object" || !receivedHmac) return false;

  const params = { ...payloadObj };
  delete params.hmac;

  const sortedKeys = Object.keys(params).sort();
  let message = "";
  for (const key of sortedKeys) {
    const val = params[key];
    message += key + (val === undefined || val === null ? "" : String(val));
  }

  for (const salt of salts) {
    if (!salt) continue;
    const expected = crypto
      .createHmac("sha256", salt)
      .update(message)
      .digest("hex");
    if (timingSafeHexCompare(expected, receivedHmac)) {
      return true;
    }
  }
  return false;
}

export function parseWebhookPayload(rawBodyBuffer, contentType = "") {
  const text = rawBodyBuffer.toString("utf8");
  const lowerCt = String(contentType || "").toLowerCase();

  if (lowerCt.includes("application/json") || text.trimStart().startsWith("{")) {
    return JSON.parse(text);
  }

  const params = new URLSearchParams(text);
  const obj = {};
  for (const [k, v] of params.entries()) {
    obj[k] = v;
  }
  return obj;
}

export async function createHitPayPaymentRequest({
  baseUrl,
  apiKey,
  amount,
  currency,
  customer,
  reference,
  purpose,
  redirectUrl,
  webhookUrl,
  paymentMethods,
}) {
  const body = {
    amount: Number(amount).toFixed(2),
    currency: String(currency || "SGD").toUpperCase(),
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    purpose,
    reference_number: reference,
    redirect_url: redirectUrl,
    webhook: webhookUrl,
  };

  if (Array.isArray(paymentMethods) && paymentMethods.length > 0) {
    body.payment_methods = paymentMethods;
  }

  const response = await fetch(`${baseUrl}/payment-requests`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-BUSINESS-API-KEY": apiKey,
      "X-Requested-With": "XMLHttpRequest",
    },
    body: JSON.stringify(body),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data?.url) {
    const safeMsg = data?.message || `HitPay API returned status ${response.status}`;
    throw new Error(safeMsg);
  }

  return data;
}

export async function fetchHitPayPaymentRequest({ baseUrl, apiKey, paymentRequestId }) {
  if (!baseUrl || !apiKey || !paymentRequestId) return null;
  try {
    const response = await fetch(
      `${baseUrl}/payment-requests/${encodeURIComponent(paymentRequestId)}`,
      {
        method: "GET",
        headers: {
          "X-BUSINESS-API-KEY": apiKey,
          "X-Requested-With": "XMLHttpRequest",
        },
      }
    );
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  }
}
