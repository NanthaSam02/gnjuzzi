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
  const textSample = `${product.name} ${product.description || ""}`;
  const isAlcoholFree = /attar|oil|free from alcohol|roll on|non-alcoholic/i.test(textSample);

  const isForMen = /\bfor men\b|\bpour homme\b|\bmen perfume\b/i.test(textSample);
  const isForWomen = /\bfor women\b|\bpour femme\b|\bwomen perfume\b/i.test(textSample);
  const genderSuitabilityAnswer = isForMen
    ? `${product.name} is crafted primarily with masculine woody, spicy, or aromatic accords suited for men's daily and evening wear.`
    : isForWomen
    ? `${product.name} highlights balanced floral, musk, or warm sweet accords tailored especially for women.`
    : `${product.name} features a versatile olfactory profile suitable for unisex wear, balancing smoothly on different skin chemistries.`;

  return [
    {
      question: `How long does ${product.name} last?`,
      answer: isAlcoholFree
        ? `${product.name} is a concentrated oil formulation designed to project steadily for 6–8+ hours in Singapore's warm, humid weather.`
        : `${product.name} by ${brand} is formulated with layered top, middle, and base notes for dependable daily longevity and steady projection.`,
    },
    {
      question: `Is ${product.name} suitable for men, women, or unisex wear?`,
      answer: genderSuitabilityAnswer,
    },
    {
      question: `What ML bottle size and stock availability does ${product.name} come in?`,
      answer: outOfStock
        ? `${product.name} (${mlLabel}) is currently out of stock. Message our Singapore concierge on WhatsApp (+65 8214 6439) for restock updates.`
        : `This listing is the ${mlLabel} edition priced at ${priceText} (${currency}) and is currently in stock at GN Juzzi Perfumeries.`,
    },
    {
      question: "How does Singapore delivery and studio pickup work?",
      answer:
        "GN Juzzi Perfumeries offers complimentary Singapore courier delivery on orders above SGD $120, alongside studio collection at 1 Syed Alwi Rd, #05-01 Song Lin Building, Singapore 207638.",
    },
  ];
}
