import PDFDocument from "pdfkit";

function formatMoney(currency, value) {
  return `${currency} $${Number(value || 0).toFixed(2)}`;
}

/**
 * Generates a clean PDF invoice buffer for a verified GN Juzzi Perfumeries order.
 */
export function generateInvoicePdfBuffer({
  reference,
  paymentId,
  paidAt,
  currency = "SGD",
  amount,
  customer,
  items = [],
}) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: "A4", margin: 48 });
      const chunks = [];

      doc.on("data", (chunk) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      // Luxury Brand Header Band
      doc.rect(0, 0, doc.page.width, 112).fill("#0f2419");

      doc
        .fillColor("#e2be76")
        .font("Helvetica-Bold")
        .fontSize(20)
        .text("GN JUZZI PERFUMERIES", 48, 34, { characterSpacing: 2 });

      doc
        .fillColor("#fbf9f5")
        .font("Helvetica")
        .fontSize(9.5)
        .text("Operated by PLOT CREATIVE PTE LTD", 48, 62)
        .text("1 Syed Alwi Rd, #05-01 Song Lin Building, Singapore 207638", 48, 76)
        .text("Tel: +65 8214 6439  |  Email: gnjuzzi@gmail.com", 48, 90);

      doc
        .fillColor("#e2be76")
        .font("Helvetica-Bold")
        .fontSize(15)
        .text("TAX INVOICE / RECEIPT", 340, 40, { align: "right", width: 207 });

      doc
        .fillColor("#fbf9f5")
        .font("Helvetica")
        .fontSize(9.5)
        .text(`Status: PAID`, 340, 64, { align: "right", width: 207 })
        .text(
          `Date: ${new Date(paidAt || Date.now()).toLocaleDateString("en-SG", {
            year: "numeric",
            month: "short",
            day: "2-digit",
          })}`,
          340,
          78,
          { align: "right", width: 207 }
        );

      // Reference & Customer Info Block
      let y = 136;
      doc
        .fillColor("#181a18")
        .font("Helvetica-Bold")
        .fontSize(10)
        .text("BILLING & SHIPPING SUMMARY", 48, y);

      doc
        .font("Helvetica-Bold")
        .fontSize(10)
        .text("PAYMENT DETAILS", 330, y);

      y += 18;
      doc
        .font("Helvetica")
        .fontSize(9.5)
        .fillColor("#333333")
        .text(customer?.name || "Valued Customer", 48, y)
        .text(customer?.email || "—", 48, y + 14)
        .text(customer?.phone || "—", 48, y + 28)
        .text(customer?.address || "Studio Collection / Singapore", 48, y + 42, {
          width: 260,
        });

      doc
        .text(`Order Ref: ${reference}`, 330, y, { width: 215 })
        .text(`Payment ID: ${paymentId || "HitPay Verified"}`, 330, y + 14, {
          width: 215,
        })
        .text(`Method: HitPay Online Checkout`, 330, y + 28, { width: 215 })
        .text(`Currency: ${currency}`, 330, y + 42, { width: 215 });

      // Itemized Table Header
      y = 236;
      doc.rect(48, y, 499, 24).fill("#f3ede2");
      doc.fillColor("#0f2419").font("Helvetica-Bold").fontSize(9);
      doc.text("ITEM DESCRIPTION", 58, y + 7, { width: 230 });
      doc.text("SIZE", 295, y + 7, { width: 55 });
      doc.text("QTY", 355, y + 7, { width: 35, align: "right" });
      doc.text("PRICE", 400, y + 7, { width: 65, align: "right" });
      doc.text("TOTAL", 472, y + 7, { width: 65, align: "right" });

      y += 32;
      doc.font("Helvetica").fontSize(9.2).fillColor("#181a18");

      const displayItems =
        Array.isArray(items) && items.length > 0
          ? items
          : [
              {
                name: `GN Juzzi Perfumeries Order (${reference})`,
                ml: "Standard",
                qty: 1,
                unitPrice: Number(amount || 0),
                lineTotal: Number(amount || 0),
              },
            ];

      for (const item of displayItems) {
        if (y > 700) {
          doc.addPage();
          y = 56;
        }
        const label = item.sku ? `${item.name} (${item.sku})` : item.name;
        const textHeight = doc.heightOfString(label, { width: 230 });
        const rowHeight = Math.max(20, textHeight + 8);

        doc.text(label, 58, y, { width: 230 });
        doc.text(String(item.ml || "Standard"), 295, y, { width: 55 });
        doc.text(String(item.qty || 1), 355, y, { width: 35, align: "right" });
        doc.text(formatMoney(currency, item.unitPrice), 400, y, {
          width: 65,
          align: "right",
        });
        doc.text(formatMoney(currency, item.lineTotal), 472, y, {
          width: 65,
          align: "right",
        });

        y += rowHeight;
        doc
          .moveTo(48, y - 3)
          .lineTo(547, y - 3)
          .lineWidth(0.5)
          .strokeColor("#e5dfd3")
          .stroke();
      }

      // Summary Box
      y += 14;
      doc.rect(330, y, 217, 46).fill("#0f2419");
      doc
        .fillColor("#e2be76")
        .font("Helvetica-Bold")
        .fontSize(10)
        .text("TOTAL PAID", 344, y + 16);
      doc
        .fillColor("#fbf9f5")
        .font("Helvetica-Bold")
        .fontSize(13)
        .text(formatMoney(currency, amount), 425, y + 14, {
          width: 108,
          align: "right",
        });

      // Footer
      doc
        .fillColor("#575852")
        .font("Helvetica")
        .fontSize(8.5)
        .text(
          "Thank you for choosing GN Juzzi Perfumeries (operated by PLOT CREATIVE PTE LTD). For order enquiries or bespoke blends, contact us on WhatsApp at +65 8214 6439.",
          48,
          752,
          { width: 499, align: "center" }
        );

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}
