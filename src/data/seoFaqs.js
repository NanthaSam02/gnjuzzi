/**
 * Direct, concise Q&A blocks shared between visible UI FAQ accordions
 * and FAQPage JSON-LD structured data so schema and page copy always match.
 */

export const ROUTE_FAQS = {
  "/": [
    {
      question: "Does GN Juzzi Perfumeries offer alcohol-free attars and perfume oils?",
      answer:
        "Yes. Alongside our Eau de Parfum sprays, we craft and curate concentrated, alcohol-free roll-on attar oils including GN Kasthoori 8ML, heritage Ahsan oils, and Al-Rehab blends designed for skin-friendly daily wear.",
    },
    {
      question: "How long do GN Juzzi fragrances last in Singapore's tropical climate?",
      answer:
        "Our small-batch artisanal perfumes and concentrated attars are balanced for 6 to 8+ hours of projection in warm, humid weather by pairing fresh citrus or floral top notes with resinous oud, amber, and musk bases.",
    },
    {
      question: "How much is Singapore delivery and is self-collection available?",
      answer:
        "We offer complimentary Singapore courier delivery on orders above SGD $120. Self-collection and studio consultations are also available at 1 Syed Alwi Rd, #05-01 Song Lin Building, Singapore 207638.",
    },
    {
      question: "Can I create a bespoke perfume or custom gift blend?",
      answer:
        "Yes. Take our online Scent Quiz for an instant tailored recommendation, or contact us on WhatsApp at +65 8214 6439 for bespoke engraving, wedding favors, and corporate gift sets.",
    },
  ],
  "/about": [
    {
      question: "Where is GN Juzzi Perfumeries located in Singapore?",
      answer:
        "Our flagship fragrance studio is located at 1 Syed Alwi Rd, #05-01 Song Lin Building, Singapore 207638, near the historic Kampong Glam perfumery district.",
    },
    {
      question: "What makes GN Juzzi Perfumeries' blends unique?",
      answer:
        "Every fragrance is hand-selected or blended in small batches using concentrated aromatic oils—spanning pure alcohol-free attars, Jura Singapore district editions, home bakhoor diffusers, and luxury curated partner lines.",
    },
    {
      question: "Do you host fragrance workshops and wholesale partnerships?",
      answer:
        "Yes. Visit our Workshop page for upcoming hands-on perfumery sessions or contact our studio team for wholesale fragrance supply, private events, and custom corporate gifting.",
    },
  ],
  "/contact": [
    {
      question: "How quickly can I reach GN Juzzi Perfumeries for order or bespoke help?",
      answer:
        "You can submit our contact form directly to gnjuzzi@gmail.com or message our WhatsApp concierge on +65 8214 6439 for prompt assistance with scent selection, event favors, and delivery inquiries.",
    },
    {
      question: "Do you supply wholesale perfumes, room sprays, and wedding door gifts?",
      answer:
        "Yes. Select Wholesale Enquiries or visit our studio at Song Lin Building to request custom bottle volumes, event favors, bulk attar oils, and bespoke label or glass engraving.",
    },
    {
      question: "How do HitPay online checkout and PDF invoices work?",
      answer:
        "All online checkouts use HitPay encrypted payment (PayNow, cards, Apple Pay) with server-verified pricing. Once HitPay confirms your payment, an official PDF invoice is automatically emailed to you.",
    },
  ],
};

export function getFaqsForRoute(pathname = "/") {
  const clean = String(pathname || "/").split("?")[0].split("#")[0].trim().toLowerCase();
  if (!clean || clean === "/") return ROUTE_FAQS["/"];
  if (clean === "/about") return ROUTE_FAQS["/about"];
  if (clean === "/contact" || clean.startsWith("/contact/")) {
    return ROUTE_FAQS["/contact"];
  }
  return [];
}

export function getProductFaqs(product, currentSize, currency = "SGD", outOfStock = false) {
  if (!product) return [];
  const brand = product.brand || "GN Juzzi Perfumeries";
  const mlLabel = String(currentSize?.ml || product.ml || "Standard").toUpperCase();
  const priceText =
    Number(currentSize?.price ?? product.price) > 0
      ? `${currency} $${Number(currentSize?.price ?? product.price).toFixed(2)}`
      : "currently unavailable";
  const isAlcoholFree = /attar|oil|free from alcohol|roll on/i.test(
    `${product.name} ${product.description || ""}`
  );

  return [
    {
      question: `How long does ${product.name} last on skin?`,
      answer: isAlcoholFree
        ? `${product.name} (${mlLabel}) is a concentrated oil formulation designed to sit close to the skin and project steadily for 6–8+ hours in Singapore's warm humidity.`
        : `${product.name} (${mlLabel}) by ${brand} is formulated with balanced top, heart, and base notes for dependable daily wear and lingering projection.`,
    },
    {
      question: `What is the price and availability of ${product.name}?`,
      answer: outOfStock
        ? `${product.name} is currently out of stock. Reach out on WhatsApp (+65 8214 6439) for restock updates or similar scent recommendations.`
        : `${product.name} (${mlLabel}) is currently in stock at ${priceText} and ships across Singapore (complimentary courier delivery on orders over SGD $120) or via studio pickup at Song Lin Building.`,
    },
    {
      question: "How will I receive my invoice after paying online?",
      answer:
        "When you complete checkout via HitPay (PayNow, card, or Apple Pay), GN Juzzi Perfumeries automatically emails an itemized PDF invoice directly to your checkout email address once payment is verified.",
    },
  ];
}
