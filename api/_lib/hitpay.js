import crypto from "node:crypto";

const HITPAY_CREATE_TIMEOUT_MS = 8500;
const HITPAY_FETCH_TIMEOUT_MS = 4500;

export class HitPayError extends Error {
  constructor(
    message,
    {
      statusCode = 500,
      code = "HITPAY_ERROR",
      upstreamStatus = null,
      responseText = "",
      details = null,
    } = {}
  ) {
    super(message);
    this.name = "HitPayError";
    this.statusCode = statusCode;
    this.code = code;
    this.upstreamStatus = upstreamStatus;
    this.responseText = responseText;
    this.details = details;
  }
}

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

/**
 * Normalizes phone strings into clean international E.164 format (e.g. "+65 8214 6439" -> "+6582146439").
 */
export function normalizePhoneForHitPay(rawPhone) {
  const cleaned = String(rawPhone || "").replace(/[^\d+]/g, "");
  if (!cleaned) return "";
  if (cleaned.startsWith("+")) {
    return `+${cleaned.slice(1).replace(/\+/g, "").slice(0, 18)}`;
  }
  const digitsOnly = cleaned.replace(/\+/g, "");
  if (/^[689]\d{7}$/.test(digitsOnly)) {
    return `+65${digitsOnly}`;
  }
  return digitsOnly ? `+${digitsOnly.slice(0, 18)}` : "";
}

function assertValidUrl(urlStr, label) {
  try {
    const parsed = new URL(urlStr);
    if (!["http:", "https:"].includes(parsed.protocol)) {
      throw new Error("Invalid protocol");
    }
    return parsed.toString();
  } catch {
    throw new HitPayError(`Invalid ${label} URL configuration.`, {
      statusCode: 500,
      code: "INVALID_CALLBACK_URL",
      details: { field: label },
    });
  }
}

function extractHitPayValidationSummary(data) {
  if (!data || typeof data !== "object") return null;
  if (!data.errors || typeof data.errors !== "object") return null;
  const fields = {};
  for (const [field, messages] of Object.entries(data.errors)) {
    if (Array.isArray(messages) && messages.length > 0) {
      fields[field] = String(messages[0]).slice(0, 180);
    } else if (typeof messages === "string") {
      fields[field] = messages.slice(0, 180);
    }
  }
  return Object.keys(fields).length > 0 ? fields : null;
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
  const numericAmount = Number(amount);
  if (!Number.isFinite(numericAmount) || numericAmount < 0.5) {
    throw new HitPayError("Order total must be at least SGD $0.50 for online payment.", {
      statusCode: 400,
      code: "INVALID_AMOUNT",
    });
  }

  const safeRedirectUrl = assertValidUrl(redirectUrl, "redirect_url");
  const safeWebhookUrl = assertValidUrl(webhookUrl, "webhook");
  const normalizedPhone = normalizePhoneForHitPay(customer?.phone);

  // Send standard URL-encoded form payload per HitPay v1 Payment Requests specification
  const formParams = new URLSearchParams();
  formParams.set("amount", numericAmount.toFixed(2));
  formParams.set("currency", String(currency || "SGD").toUpperCase());
  formParams.set("name", String(customer?.name || "").trim().slice(0, 100));
  formParams.set("email", String(customer?.email || "").trim().slice(0, 120));
  if (normalizedPhone) {
    formParams.set("phone", normalizedPhone);
  }
  formParams.set(
    "purpose",
    String(purpose || "GN Juzzi Perfumeries Order").trim().slice(0, 120)
  );
  formParams.set("reference_number", String(reference || "").trim().slice(0, 80));
  formParams.set("redirect_url", safeRedirectUrl);
  formParams.set("webhook", safeWebhookUrl);

  if (Array.isArray(paymentMethods) && paymentMethods.length > 0) {
    for (const method of paymentMethods) {
      formParams.append("payment_methods[]", method);
    }
  }

  const cleanBaseUrl = String(baseUrl || "").trim().replace(/\/+$/, "").replace(/\/payment-requests$/i, "");
  const endpoint = `${cleanBaseUrl}/payment-requests`;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), HITPAY_CREATE_TIMEOUT_MS);

  let response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/x-www-form-urlencoded",
        "X-BUSINESS-API-KEY": apiKey,
        "X-Requested-With": "XMLHttpRequest",
      },
      body: formParams.toString(),
      signal: controller.signal,
    });
  } catch (fetchErr) {
    if (fetchErr?.name === "AbortError") {
      console.error(
        "[hitpay] createPaymentRequest timeout:",
        endpoint,
        fetchErr?.message || "Aborted"
      );
      throw new HitPayError(
        "HitPay payment service timed out. Please try again in a moment.",
        {
          statusCode: 504,
          code: "HITPAY_TIMEOUT",
          details: { endpoint },
        }
      );
    }
    console.error(
      "[hitpay] createPaymentRequest network error:",
      endpoint,
      fetchErr?.message || "Unknown fetch error"
    );
    throw new HitPayError(
      "Could not reach HitPay payment gateway. Please try again shortly.",
      {
        statusCode: 500,
        code: "HITPAY_NETWORK_ERROR",
        details: { endpoint, message: String(fetchErr?.message || "Network failure") },
      }
    );
  } finally {
    clearTimeout(timeoutId);
  }

  const responseText = await response.text().catch(() => "");
  let data = {};
  if (responseText) {
    try {
      data = JSON.parse(responseText);
    } catch {
      data = { message: responseText.slice(0, 300) };
    }
  }

  if (!response.ok || !data?.url) {
    const fieldErrors = extractHitPayValidationSummary(data);
    const upstreamMsg =
      (fieldErrors && Object.values(fieldErrors)[0]) ||
      data?.message ||
      data?.error ||
      `HitPay API returned status ${response.status}`;

    console.error("[hitpay] Non-OK HitPay response:", {
      hitpayStatus: response.status,
      responseText: responseText.slice(0, 500),
      errorMessage: upstreamMsg,
      endpoint,
    });

    if (response.status === 401 || response.status === 403) {
      throw new HitPayError(
        "Payment gateway authentication failed on the server. Verify HITPAY_API_KEY and HITPAY_ENV.",
        {
          statusCode: 500,
          code: "HITPAY_AUTH_FAILED",
          upstreamStatus: response.status,
          responseText: responseText.slice(0, 500),
          details: { endpoint, upstreamMessage: upstreamMsg },
        }
      );
    }

    if (response.status === 400 || response.status === 422) {
      throw new HitPayError(upstreamMsg, {
        statusCode: response.status,
        code: "HITPAY_VALIDATION_ERROR",
        upstreamStatus: response.status,
        responseText: responseText.slice(0, 500),
        details: { endpoint, fieldErrors, upstreamMessage: upstreamMsg },
      });
    }

    throw new HitPayError("Unable to create payment session with HitPay right now.", {
      statusCode: 500,
      code: "HITPAY_UPSTREAM_ERROR",
      upstreamStatus: response.status,
      responseText: responseText.slice(0, 500),
      details: { endpoint, upstreamMessage: upstreamMsg },
    });
  }

  return data;
}

export async function fetchHitPayPaymentRequest({ baseUrl, apiKey, paymentRequestId }) {
  if (!baseUrl || !apiKey || !paymentRequestId) return null;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), HITPAY_FETCH_TIMEOUT_MS);
  try {
    const response = await fetch(
      `${baseUrl}/payment-requests/${encodeURIComponent(paymentRequestId)}`,
      {
        method: "GET",
        headers: {
          "X-BUSINESS-API-KEY": apiKey,
          "X-Requested-With": "XMLHttpRequest",
        },
        signal: controller.signal,
      }
    );
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
}
