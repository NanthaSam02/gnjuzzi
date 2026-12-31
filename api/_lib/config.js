const HITPAY_URLS = {
  production: "https://api.hit-pay.com/v1",
  sandbox: "https://api.sandbox.hit-pay.com/v1",
};

function cleanEnvValue(value) {
  return String(value ?? "")
    .trim()
    .replace(/^["']|["']$/g, "")
    .trim();
}

/**
 * Required and optional server-only environment variables.
 * Never import this file into src/ frontend bundles.
 */
export const ENV_SCHEMA = {
  required: [
    "HITPAY_API_KEY",
    "HITPAY_SALT",
    "HITPAY_ENV",
    "APP_BASE_URL",
    "OWNER_EMAIL",
    "SMTP_HOST",
    "SMTP_PORT",
    "SMTP_USER",
    "SMTP_PASS",
  ],
  optional: [
    {
      key: "HITPAY_BASE_URL",
      defaultValue: "Derived from HITPAY_ENV (production or sandbox)",
      note: "Optional explicit HitPay v1 base URL (e.g. https://api.hit-pay.com/v1 or https://api.sandbox.hit-pay.com/v1).",
    },
    {
      key: "HITPAY_WEBHOOK_SALT",
      defaultValue: "Falls back to HITPAY_SALT",
      note: "Set if your HitPay Dashboard > Webhooks endpoint defines a dedicated Event Webhook salt separate from API-Key salt.",
    },
    {
      key: "HITPAY_DEBUG",
      defaultValue: "false",
      note: "Set to 'true' temporarily to include non-secret upstream HitPay status and response diagnostics in error JSON.",
    },
    {
      key: "SMTP_FROM",
      defaultValue: "GN Juzzi Perfumeries <SMTP_USER>",
      note: "Optional custom sender header name/address verified with your SMTP provider.",
    },
    {
      key: "SMTP_SECURE",
      defaultValue: "true when SMTP_PORT === 465, otherwise false (STARTTLS)",
      note: "Optional boolean override ('true' or 'false') for TLS transport.",
    },
    {
      key: "STORE_CURRENCY",
      defaultValue: "SGD",
      note: "Authoritative store currency for HitPay payment requests.",
    },
    {
      key: "HITPAY_PAYMENT_METHODS",
      defaultValue: "Omitted (uses all methods enabled in HitPay Dashboard)",
      note: "Optional comma-separated payment methods such as 'paynow_online,card'.",
    },
  ],
};

function normalizeHitPayBaseUrl(rawUrl) {
  const cleaned = cleanEnvValue(rawUrl).replace(/\/+$/, "");
  if (!cleaned) return "";
  const withProto = /^https?:\/\//i.test(cleaned) ? cleaned : `https://${cleaned}`;
  try {
    const parsed = new URL(withProto);
    let pathname = parsed.pathname.replace(/\/+$/, "");
    pathname = pathname.replace(/\/payment-requests$/i, "").replace(/\/+$/, "");
    if (!pathname) {
      pathname = "/v1";
    }
    return `${parsed.origin}${pathname}`.replace(/\/+$/, "");
  } catch {
    return "";
  }
}

export function getHitPayEnv() {
  const explicitEnv = cleanEnvValue(process.env.HITPAY_ENV).toLowerCase();
  if (explicitEnv === "production") return "production";
  if (explicitEnv === "sandbox") return "sandbox";

  const explicitUrl = cleanEnvValue(process.env.HITPAY_BASE_URL).toLowerCase();
  if (explicitUrl.includes("api.hit-pay.com")) return "production";
  return "sandbox";
}

export function getHitPayBaseUrl() {
  const explicit = normalizeHitPayBaseUrl(process.env.HITPAY_BASE_URL);
  if (explicit) return explicit;
  return HITPAY_URLS[getHitPayEnv()];
}

function ensureHttpOrigin(rawOrigin) {
  const trimmed = cleanEnvValue(rawOrigin).replace(/\/+$/, "");
  if (!trimmed) return "";
  const withProto = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : /^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(trimmed)
      ? `http://${trimmed}`
      : `https://${trimmed}`;
  try {
    const parsed = new URL(withProto);
    return parsed.origin;
  } catch {
    return "";
  }
}

export function getAppBaseUrl(req) {
  const configured = ensureHttpOrigin(process.env.APP_BASE_URL);
  if (configured) return configured;

  const vercelUrl = ensureHttpOrigin(process.env.VERCEL_URL);
  if (vercelUrl) return vercelUrl;

  const host = cleanEnvValue(req?.headers?.["x-forwarded-host"] || req?.headers?.host);
  const proto = cleanEnvValue(req?.headers?.["x-forwarded-proto"]) || "https";
  if (host) {
    const derived = ensureHttpOrigin(`${proto}://${host}`);
    if (derived) return derived;
  }

  return "http://localhost:5173";
}

export function getServerConfig(req) {
  const parsedPort = Number(cleanEnvValue(process.env.SMTP_PORT || "587"));
  const smtpPort = Number.isFinite(parsedPort) && parsedPort > 0 ? parsedPort : 587;
  const smtpSecureEnv = cleanEnvValue(process.env.SMTP_SECURE).toLowerCase();
  const smtpSecure =
    smtpSecureEnv === "true"
      ? true
      : smtpSecureEnv === "false"
        ? false
        : smtpPort === 465;

  const smtpUser = cleanEnvValue(process.env.SMTP_USER);
  const smtpFrom =
    cleanEnvValue(process.env.SMTP_FROM) ||
    (smtpUser
      ? `GN Juzzi Perfumeries <${smtpUser}>`
      : "GN Juzzi Perfumeries <no-reply@gnjuzzi.com.sg>");

  const methodsRaw = cleanEnvValue(process.env.HITPAY_PAYMENT_METHODS);
  const paymentMethods = methodsRaw
    ? methodsRaw
        .split(",")
        .map((m) => m.trim())
        .filter(Boolean)
    : undefined;

  const currencyRaw = cleanEnvValue(process.env.STORE_CURRENCY || "SGD").toUpperCase();
  const explicitBaseUrl = normalizeHitPayBaseUrl(process.env.HITPAY_BASE_URL);

  return {
    hitpayApiKey: cleanEnvValue(process.env.HITPAY_API_KEY),
    hitpaySalt: cleanEnvValue(process.env.HITPAY_SALT),
    hitpayWebhookSalt: cleanEnvValue(process.env.HITPAY_WEBHOOK_SALT),
    hitpayEnv: getHitPayEnv(),
    hitpayBaseUrl: explicitBaseUrl || getHitPayBaseUrl(),
    hasExplicitBaseUrl: Boolean(explicitBaseUrl),
    hitpayDebug: cleanEnvValue(process.env.HITPAY_DEBUG).toLowerCase() === "true",
    appBaseUrl: getAppBaseUrl(req),
    ownerEmail: cleanEnvValue(process.env.OWNER_EMAIL),
    smtpHost: cleanEnvValue(process.env.SMTP_HOST),
    smtpPort,
    smtpSecure,
    smtpUser,
    smtpPass: cleanEnvValue(process.env.SMTP_PASS),
    smtpFrom,
    storeCurrency: /^[A-Z]{3}$/.test(currencyRaw) ? currencyRaw : "SGD",
    paymentMethods,
  };
}

export function buildUrlWithoutDoubleSlash(baseOrigin, pathAndQuery) {
  const cleanOrigin = cleanEnvValue(baseOrigin).replace(/\/+$/, "");
  const cleanPath = String(pathAndQuery || "").replace(/^\/+/, "");
  return `${cleanOrigin}/${cleanPath}`;
}

export function getMissingEnvKeys(keys) {
  return keys.filter((k) => !cleanEnvValue(process.env[k]));
}
