import nodemailer from "nodemailer";

function createSmtpTransport(config) {
  if (!config.smtpHost || !config.smtpUser || !config.smtpPass) {
    throw new Error("Missing SMTP configuration on server.");
  }

  return nodemailer.createTransport({
    host: config.smtpHost,
    port: config.smtpPort,
    secure: config.smtpSecure,
    auth: {
      user: config.smtpUser,
      pass: config.smtpPass,
    },
  });
}

function formatItemsText(items, currency) {
  if (!Array.isArray(items) || items.length === 0) {
    return "- Curated GN Juzzi Order";
  }
  return items
    .map(
      (it) =>
        `- ${it.name} (${it.ml || "Standard"}) x ${it.qty} = ${currency} $${Number(
          it.lineTotal || 0
        ).toFixed(2)}`
    )
    .join("\n");
}

function formatItemsHtml(items, currency) {
  if (!Array.isArray(items) || items.length === 0) {
    return "<li>Curated GN Juzzi Order</li>";
  }
  return items
    .map(
      (it) =>
        `<li><strong>${it.name}</strong> (${it.ml || "Standard"}) &times; ${it.qty} &mdash; ${currency} $${Number(
          it.lineTotal || 0
        ).toFixed(2)}</li>`
    )
    .join("");
}

/**
 * Sends dual confirmation + PDF invoice emails to the customer and store owner.
 */
export async function sendOrderInvoiceEmails({
  config,
  reference,
  paymentId,
  currency = "SGD",
  amount,
  customer,
  items = [],
  pdfBuffer,
}) {
  const transporter = createSmtpTransport(config);
  const filename = `GNJuzzi-Invoice-${reference}.pdf`;
  const formattedTotal = `${currency} $${Number(amount || 0).toFixed(2)}`;
  const itemsText = formatItemsText(items, currency);
  const itemsHtml = formatItemsHtml(items, currency);

  const tasks = [];

  if (customer?.email) {
    tasks.push(
      transporter.sendMail({
        from: config.smtpFrom,
        to: customer.email,
        subject: `Your GN Juzzi Perfumeries Order & Invoice (${reference})`,
        text: [
          `Dear ${customer.name || "Valued Customer"},`,
          "",
          `Thank you for your order with GN Juzzi Perfumeries! Your HitPay payment (${formattedTotal}) has been confirmed.`,
          "",
          `Order Reference: ${reference}`,
          `Payment ID: ${paymentId || "Verified"}`,
          `Shipping Address: ${customer.address || "Studio Collection"}`,
          "",
          "Items Ordered:",
          itemsText,
          "",
          `Total Paid: ${formattedTotal}`,
          "",
          "Your official PDF invoice is attached to this email.",
          "",
          "Warm regards,",
          "GN Juzzi Perfumeries (PLOT CREATIVE PTE LTD)",
          "1 Syed Alwi Rd, #05-01 Song Lin Building, Singapore 207638 | +65 8214 6439",
        ].join("\n"),
        html: `
          <div style="font-family: Arial, sans-serif; color: #181a18; max-width: 600px; line-height: 1.55;">
            <div style="background:#0f2419; color:#e2be76; padding:18px 24px; border-radius:8px 8px 0 0;">
              <h2 style="margin:0; letter-spacing:2px;">GN JUZZI PERFUMERIES</h2>
            </div>
            <div style="border:1px solid #e5dfd3; border-top:none; padding:24px; background:#fbf9f5;">
              <p>Dear <strong>${customer.name || "Valued Customer"}</strong>,</p>
              <p>Thank you for your order! Your payment of <strong>${formattedTotal}</strong> has been confirmed via HitPay.</p>
              <p><strong>Order Reference:</strong> ${reference}<br/>
              <strong>Payment ID:</strong> ${paymentId || "Verified"}<br/>
              <strong>Shipping Address:</strong> ${customer.address || "Studio Collection"}</p>
              <ul>${itemsHtml}</ul>
              <p><strong>Total Paid: ${formattedTotal}</strong></p>
              <p>Your PDF invoice is attached to this email.</p>
              <p style="font-size:12px; color:#575852; margin-top:24px;">PLOT CREATIVE PTE LTD (GN Juzzi Perfumeries) • 1 Syed Alwi Rd, #05-01 Song Lin Building, Singapore 207638 • +65 8214 6439</p>
            </div>
          </div>
        `,
        attachments: [
          {
            filename,
            content: pdfBuffer,
            contentType: "application/pdf",
          },
        ],
      })
    );
  }

  if (config.ownerEmail) {
    tasks.push(
      transporter.sendMail({
        from: config.smtpFrom,
        to: config.ownerEmail,
        subject: `[PAID ORDER] ${reference} — ${formattedTotal} (${customer?.name || "Customer"})`,
        text: [
          "New Paid HitPay Order Received",
          "",
          `Order Reference: ${reference}`,
          `Payment ID: ${paymentId || "Verified"}`,
          `Total Paid: ${formattedTotal}`,
          "",
          "Customer & Shipping Details:",
          `Name: ${customer?.name || "—"}`,
          `Email: ${customer?.email || "—"}`,
          `Phone: ${customer?.phone || "—"}`,
          `Address: ${customer?.address || "—"}`,
          "",
          "Items:",
          itemsText,
          "",
          "The customer PDF invoice copy is attached.",
        ].join("\n"),
        attachments: [
          {
            filename,
            content: pdfBuffer,
            contentType: "application/pdf",
          },
        ],
      })
    );
  }

  await Promise.all(tasks);
}
