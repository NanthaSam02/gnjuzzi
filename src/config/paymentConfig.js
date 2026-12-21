/**
 * Public client-side payment configuration and server environment documentation.
 * All API keys, salts, and SMTP credentials stay strictly server-side in Vercel `/api`.
 */

export const PAYMENT_API_ROUTES = {
  createPayment: "/api/create-payment",
  orderStatus: "/api/order-status",
  orderPlacedPath: "/order-placed",
};

export const STORE_CURRENCY = "SGD";

export const PENDING_CHECKOUT_STORAGE_KEY = "gn_juzzi_pending_checkout_v1";

/**
 * Reference directory of Vercel environment variables expected by `/api` routes.
 * None of these values are ever exposed or read in the browser bundle.
 */
export const SERVER_ENV_REFERENCE = {
  configuredRequired: [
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
  optionalServerVars: [
    {
      key: "HITPAY_WEBHOOK_SALT",
      purpose: "Dedicated Event Webhook salt if different from HITPAY_SALT (falls back to HITPAY_SALT).",
    },
    {
      key: "SMTP_FROM",
      purpose: "Custom formatted sender email header (defaults to GN Juzzi Perfumeries <SMTP_USER>).",
    },
    {
      key: "SMTP_SECURE",
      purpose: "Optional 'true'/'false' TLS override (defaults to true for port 465, STARTTLS otherwise).",
    },
    {
      key: "STORE_CURRENCY",
      purpose: "Store currency ISO code (defaults to SGD).",
    },
    {
      key: "HITPAY_PAYMENT_METHODS",
      purpose: "Optional comma-separated HitPay payment method slugs (e.g. paynow_online,card).",
    },
  ],
  serverPackages: ["nodemailer", "pdfkit"],
};
