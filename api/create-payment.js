import crypto from "node:crypto";
import { verifyAndPriceCartItems } from "./_lib/catalog.js";
import {
  buildUrlWithoutDoubleSlash,
  getMissingEnvKeys,
  getServerConfig,
} from "./_lib/config.js";
import {
  createHitPayPaymentRequest,
  HitPayError,
  normalizePhoneForHitPay,
  readRawBody,
} from "./_lib/hitpay.js";
import { savePendingOrder } from "./_lib/orderStore.js";

function logEvent(level, event, requestId, meta = {}) {
  const payload = {
    timestamp: new Date().toISOString(),
    level,
    service: "api/create-payment",
    event,
    requestId,
    ...meta,
  };
  const line = JSON.stringify(payload);
  if (level === "error") {
    console.error(line);
  } else {
    console.warn(line);
  }
}

function sendJson(res, status, payload) {
  if (res.writableEnded) return;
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
  const requestId = crypto.randomBytes(6).toString("hex");
  const config = getServerConfig(req);
  let contextMeta = null;

  try {
    if (req.method !== "POST") {
      res.setHeader("Allow", "POST");
      return sendJson(res, 405, {
        error: "Method Not Allowed",
        code: "METHOD_NOT_ALLOWED",
        requestId,
      });
    }

    const missingKeys = getMissingEnvKeys(["HITPAY_API_KEY"]);
    if (missingKeys.length > 0 || !config.hitpayBaseUrl) {
      logEvent("error", "MISSING_ENV_VARS", requestId, {
        missingKeys,
        hasHitpayBaseUrl: Boolean(config.hitpayBaseUrl),
        hitpayEnv: config.hitpayEnv,
      });
      return sendJson(res, 500, {
        error: "Payment gateway is not configured cleanly on the server.",
        code: "CONFIG_MISSING",
        requestId,
        ...(config.hitpayDebug
          ? {
              debug: {
                missingKeys,
                hasHitpayApiKey: Boolean(config.hitpayApiKey),
                hasHitpaySalt: Boolean(config.hitpaySalt),
                hitpayEnv: config.hitpayEnv,
                hitpayBaseUrl: config.hitpayBaseUrl || null,
                appBaseUrl: config.appBaseUrl,
              },
            }
          : {}),
      });
    }

    let body;
    try {
      body = await parseJsonBody(req);
    } catch (parseErr) {
      logEvent("warn", "INVALID_JSON_BODY", requestId, {
        message: parseErr?.message || "Malformed JSON",
      });
      return sendJson(res, 400, {
        error: "Invalid JSON request body.",
        code: "INVALID_JSON",
        requestId,
      });
    }

    const customerCheck = sanitizeCustomer(body?.customer);
    if (!customerCheck.ok) {
      logEvent("warn", "INVALID_CUSTOMER_INPUT", requestId, {
        reason: customerCheck.error,
      });
      return sendJson(res, 400, {
        error: customerCheck.error,
        code: "INVALID_CUSTOMER",
        requestId,
      });
    }

    const priced = verifyAndPriceCartItems(body?.items);
    if (!priced.ok) {
      const errStatus = priced.statusCode || 400;
      logEvent(errStatus >= 500 ? "error" : "warn", "CART_VERIFICATION_FAILED", requestId, {
        reason: priced.error,
        statusCode: errStatus,
        itemCount: Array.isArray(body?.items) ? body.items.length : 0,
      });
      return sendJson(res, errStatus, {
        error: priced.error,
        code: errStatus >= 500 ? "CATALOG_UNAVAILABLE" : "INVALID_CART_ITEMS",
        requestId,
      });
    }

    const requestedCurrency = String(body?.currency || config.storeCurrency || "SGD")
      .trim()
      .toUpperCase();
    const currency = /^[A-Z]{3}$/.test(requestedCurrency)
      ? requestedCurrency
      : config.storeCurrency;

    if (!config.hitpaySalt) {
      logEvent("warn", "HITPAY_SALT_UNSET", requestId, {
        note: "HITPAY_SALT is empty; webhooks will reject until configured.",
      });
    }

    if (
      config.hitpayEnv === "production" &&
      !/^https:\/\//i.test(config.appBaseUrl)
    ) {
      logEvent("error", "INVALID_APP_BASE_URL", requestId, {
        hitpayEnv: config.hitpayEnv,
        appBaseUrl: config.appBaseUrl,
      });
      return sendJson(res, 500, {
        error: "Server APP_BASE_URL must be a valid https:// origin in production.",
        code: "INVALID_APP_BASE_URL",
        requestId,
        ...(config.hitpayDebug
          ? {
              debug: {
                hitpayEnv: config.hitpayEnv,
                hitpayBaseUrl: config.hitpayBaseUrl,
                appBaseUrl: config.appBaseUrl,
              },
            }
          : {}),
      });
    }

    const reference = buildOrderReference();
    const redirectUrl = buildUrlWithoutDoubleSlash(
      config.appBaseUrl,
      `order-placed?reference=${encodeURIComponent(reference)}`
    );
    const webhookUrl = buildUrlWithoutDoubleSlash(
      config.appBaseUrl,
      "api/webhook/hitpay"
    );
    const itemCount = priced.items.reduce((sum, item) => sum + item.qty, 0);
    const purpose = `GN Juzzi Perfumeries Order (${itemCount} item${itemCount === 1 ? "" : "s"})`;

    if (
      config.hasExplicitBaseUrl &&
      ((config.hitpayEnv === "production" && config.hitpayBaseUrl.includes("sandbox")) ||
        (config.hitpayEnv === "sandbox" && !config.hitpayBaseUrl.includes("sandbox")))
    ) {
      console.warn(
        "[create-payment] Environment mismatch detected between HITPAY_ENV and HITPAY_BASE_URL:",
        config.hitpayEnv,
        config.hitpayBaseUrl
      );
    }

    contextMeta = {
      hitpayEnv: config.hitpayEnv,
      hitpayBaseUrl: config.hitpayBaseUrl,
      hasExplicitBaseUrl: config.hasExplicitBaseUrl,
      hasHitpayApiKey: Boolean(config.hitpayApiKey),
      hasHitpaySalt: Boolean(config.hitpaySalt),
      appBaseUrl: config.appBaseUrl,
      redirectUrl,
      webhookUrl,
      amount: Number(priced.amount).toFixed(2),
      currency,
      normalizedPhonePresent: Boolean(normalizePhoneForHitPay(customerCheck.customer.phone)),
      payloadFormat: "application/x-www-form-urlencoded",
    };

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

    try {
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
    } catch (storeErr) {
      logEvent("warn", "PENDING_ORDER_CACHE_FAILED", requestId, {
        reference,
        message: storeErr?.message || "Cache error",
      });
    }

    return sendJson(res, 200, {
      checkoutUrl: hitpayResponse.url,
      reference,
      amount: priced.amount,
      currency,
      requestId,
    });
  } catch (err) {
    if (err instanceof HitPayError) {
      const upstreamStatus = err.upstreamStatus ?? null;
      const upstreamMessage =
        err.details?.upstreamMessage || err.responseText || err.message;

      console.error(
        "[create-payment] HitPay upstream failure:",
        `code=${err.code}`,
        `upstreamStatus=${upstreamStatus}`,
        `upstreamMessage=${upstreamMessage}`,
        `endpoint=${err.details?.endpoint || config.hitpayBaseUrl}`,
        `responseText=${err.responseText || ""}`
      );
      logEvent(err.statusCode >= 500 ? "error" : "warn", err.code, requestId, {
        statusCode: err.statusCode,
        upstreamStatus,
        upstreamMessage,
        responseText: err.responseText || "",
        errorMessage: err.message,
        details: err.details,
      });

      return sendJson(res, err.statusCode, {
        error: err.message,
        code: err.code,
        requestId,
        ...(config.hitpayDebug
          ? {
              upstreamStatus,
              upstreamMessage,
              debug: {
                upstreamStatus,
                upstreamMessage,
                responseText: err.responseText || "",
                ...(contextMeta || {}),
              },
            }
          : {}),
      });
    }

    console.error(
      "[create-payment] Unhandled exception:",
      err?.name || "Error",
      err?.message || "Unexpected server error",
      err?.stack || ""
    );
    logEvent("error", "UNHANDLED_CREATE_PAYMENT_ERROR", requestId, {
      name: err?.name || "Error",
      message: err?.message || "Unexpected server error",
    });

    return sendJson(res, 500, {
      error: "Unexpected server error while starting checkout. Please try again.",
      code: "INTERNAL_SERVER_ERROR",
      requestId,
      ...(config.hitpayDebug
        ? {
            upstreamStatus: null,
            upstreamMessage: err?.message || "Unexpected server error",
            debug: {
              errorMessage: err?.message || "Unexpected server error",
              ...(contextMeta || {}),
            },
          }
        : {}),
    });
  }
}
