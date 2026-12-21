const HITPAY_URLS = {
  production: "https://api.hit-pay.com/v1",
  sandbox: "https://api.sandbox.hit-pay.com/v1",
};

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
      key: "HITPAY_WEBHOOK_SALT",
      defaultValue: "Falls back to HITPAY_SALT",
      note: "Set if your HitPay Dashboard > Webhooks endpoint defines a dedicated Event Webhook salt separate from API-Key salt.",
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

export function getHitPayEnv() {
  return String(process.env.HITPAY_ENV || "sandbox").trim().toLowerCase() === "production"
    ? "production"
    : "sandbox";
}

export function getHitPayBaseUrl() {
  return HITPAY_URLS[getHitPayEnv()];
}

export function getAppBaseUrl(req) {
  const configured = String(process.env.APP_BASE_URL || "").trim().replace(/\/+$/, "");
  if (configured) return configured;
  const host = req?.headers?.["x-forwarded-host"] || req?.headers?.host;
  const proto = req?.headers?.["x-forwarded-proto"] || "https";
  if (host) return `${proto}://${host}`;
  return "http://localhost:5173";
}

export function getServerConfig(req) {
  const smtpPort = Number(process.env.SMTP_PORT || 587);
  const smtpSecureEnv = String(process.env.SMTP_SECURE || "").trim().toLowerCase();
  const smtpSecure =
    smtpSecureEnv === "true"
      ? true
      : smtpSecureEnv === "false"
        ? false
        : smtpPort === 465;

  const smtpUser = String(process.env.SMTP_USER || "").trim();
  const smtpFrom =
    String(process.env.SMTP_FROM || "").trim() ||
    (smtpUser ? `GN Juzzi Perfumeries <${smtpUser}>` : "GN Juzzi Perfumeries <no-reply@gnjuzzi.com.sg>");

  const methodsRaw = String(process.env.HITPAY_PAYMENT_METHODS || "").trim();
  const paymentMethods = methodsRaw
    ? methodsRaw
        .split(",")
        .map((m) => m.trim())
        .filter(Boolean)
    : undefined;

  return {
    hitpayApiKey: String(process.env.HITPAY_API_KEY || "").trim(),
    hitpaySalt: String(process.env.HITPAY_SALT || "").trim(),
    hitpayWebhookSalt: String(process.env.HITPAY_WEBHOOK_SALT || "").trim(),
    hitpayEnv: getHitPayEnv(),
    hitpayBaseUrl: getHitPayBaseUrl(),
    appBaseUrl: getAppBaseUrl(req),
    ownerEmail: String(process.env.OWNER_EMAIL || "").trim(),
    smtpHost: String(process.env.SMTP_HOST || "").trim(),
    smtpPort,
    smtpSecure,
    smtpUser,
    smtpPass: String(process.env.SMTP_PASS || "").trim(),
    smtpFrom,
    storeCurrency: String(process.env.STORE_CURRENCY || "SGD").trim().toUpperCase(),
    paymentMethods,
  };
}

export function getMissingEnvKeys(keys) {
  return keys.filter((k) => !String(process.env[k] || "").trim());
}
