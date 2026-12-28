const KNOWN_BRANDS = [
  { slug: "lattafa", name: "Lattafa", regex: /\blattafa\b/i },
  { slug: "ajmal", name: "Ajmal", regex: /\bajmal\b/i },
  { slug: "rasasi", name: "Rasasi", regex: /\brasasi\b/i },
  { slug: "armaf", name: "Armaf", regex: /\barmaf\b/i },
  { slug: "al-rehab", name: "Al-Rehab", regex: /\bal[-\s]?rehab\b/i },
  { slug: "ahsan", name: "Ahsan", regex: /\bahsan\b/i },
  { slug: "brut", name: "Brut", regex: /\bbrut\b/i },
  { slug: "jass", name: "Jass", regex: /\bjass\b/i },
];

function normalizeToken(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function normalizeScentFamily(value) {
  const clean = String(value || "").trim().toLowerCase();
  if (!clean || clean === "not specified" || /^assorted\b/i.test(clean)) {
    return "";
  }
  return clean;
}

function deterministicHash(str) {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/**
 * Extracts normalized brand identity from explicit `product.brand` field or product title/slug.
 */
export function detectProductBrand(product) {
  if (!product) {
    return { slug: "gn-juzzi", name: "GN Juzzi", isPartnerBrand: false };
  }

  const explicitSlug = normalizeToken(product.brand);
  if (explicitSlug && explicitSlug !== "gn-juzzi" && explicitSlug !== "gn-fragrance") {
    const known = KNOWN_BRANDS.find((b) => b.slug === explicitSlug);
    return {
      slug: explicitSlug,
      name: known?.name || String(product.brand).trim(),
      isPartnerBrand: true,
    };
  }

  const haystack = `${product.brand || ""} ${product.name || ""} ${product.baseName || ""} ${
    product.slug || ""
  } ${product.tag || ""}`;

  for (const brand of KNOWN_BRANDS) {
    if (brand.regex.test(haystack)) {
      return {
        slug: brand.slug,
        name: brand.name,
        isPartnerBrand: true,
      };
    }
  }

  return { slug: "gn-juzzi", name: "GN Juzzi", isPartnerBrand: false };
}

/**
 * Classifies every catalog item into a strict product type:
 * "brand-perfume" | "diffuser" | "room-spray" | "candle" | "gift" | "accessories" | "general"
 */
export function detectProductType(product) {
  if (!product) return "general";

  const cat = String(product.category || "").trim().toLowerCase();
  const text = `${product.name || ""} ${product.baseName || ""} ${product.slug || ""} ${
    product.tag || ""
  }`.toLowerCase();

  if (cat === "candle" || cat === "candles" || /\bcandle(s)?\b/.test(text)) {
    return "candle";
  }
  if (
    cat === "diffuser" ||
    cat === "diffusers" ||
    /\bdiffuser(s)?\b|\bbakhoor\b|\bburner\b|\bmabkhara\b/.test(text)
  ) {
    return "diffuser";
  }
  if (
    cat === "room-spray" ||
    cat === "room-sprays" ||
    /\broom[\s-]?spray\b|\bair[\s-]?freshener\b|\bfabric[\s-]?(spray|mist)\b|\blinen[\s-]?spray\b/.test(
      text
    )
  ) {
    return "room-spray";
  }
  if (
    cat === "gifts" ||
    cat === "gift" ||
    /\bgift[\s-]?set\b|\bdiscovery[\s-]?set\b|\bcombo\b|\bhampers?\b/.test(text)
  ) {
    return "gift";
  }
  if (
    cat === "accessories" ||
    cat === "accessory" ||
    /\baccessor|\bprayer\s?mat|\bhenna\b|\btasbih\b|\bcone(s)?\b|\batomizer\b/.test(text)
  ) {
    return "accessories";
  }

  const brand = detectProductBrand(product);
  if (brand.isPartnerBrand) {
    return "brand-perfume";
  }

  return "general";
}

function isPerfumeCategoryType(type, category) {
  const cat = String(category || "").toLowerCase();
  return type === "brand-perfume" || type === "general" || cat === "perfumes";
}

/**
 * Scores candidate items relative to the current product:
 * - 100: Exact type match + same brand (for branded items / matching signature brand)
 * - 70:  Exact type match + same scentFamily
 * - 50:  Exact type match + same category
 * - 20:  Same category / inStock fallback (only when needed to fill slots)
 * Strictly excludes cross-category non-perfume items on branded perfume pages unless < 4 matches exist.
 */
export function getRelatedProducts(currentProduct, allProducts = [], limit = 6) {
  if (!currentProduct || !Array.isArray(allProducts) || allProducts.length === 0) {
    return [];
  }

  const targetCount = Math.max(4, Math.min(8, limit));
  const currentType = detectProductType(currentProduct);
  const currentBrand = detectProductBrand(currentProduct);
  const currentScent = normalizeScentFamily(currentProduct.scentFamily);
  const currentCat = String(currentProduct.category || "").trim().toLowerCase();
  const currentBaseKey = normalizeToken(currentProduct.baseName || currentProduct.name);

  const scoredAll = [];
  for (const cand of allProducts) {
    if (!cand || cand.id === currentProduct.id) continue;

    const candType = detectProductType(cand);
    const candBrand = detectProductBrand(cand);
    const candScent = normalizeScentFamily(cand.scentFamily);
    const candCat = String(cand.category || "").trim().toLowerCase();
    const exactTypeMatch = candType === currentType;
    const sameCategory = Boolean(currentCat && candCat === currentCat);
    const sameScent = Boolean(currentScent && candScent === currentScent);
    const sameBrand =
      currentBrand.isPartnerBrand && candBrand.slug === currentBrand.slug;

    let score = 0;

    if (currentType === "brand-perfume") {
      if (sameBrand && (exactTypeMatch || candCat === "perfumes")) {
        score = 100;
      } else if (isPerfumeCategoryType(candType, candCat) && sameScent) {
        score = 70;
      } else if (isPerfumeCategoryType(candType, candCat) && sameCategory) {
        score = 50;
      } else if (sameBrand) {
        // Same brand gift/mist allowed above unrelated items if needed after perfumes
        score = 35;
      } else if (sameCategory || cand.inStock !== false) {
        score = 20;
      }
    } else if (
      currentType === "diffuser" ||
      currentType === "room-spray" ||
      currentType === "candle" ||
      currentType === "gift" ||
      currentType === "accessories"
    ) {
      if (exactTypeMatch && sameBrand) {
        score = 100;
      } else if (exactTypeMatch && sameScent) {
        score = 70;
      } else if (exactTypeMatch) {
        score = 50;
      } else if (sameCategory) {
        score = 40;
      } else if (cand.inStock !== false) {
        score = 20;
      }
    } else {
      // General perfumes / house creations
      if (exactTypeMatch && sameBrand) {
        score = 100;
      } else if (exactTypeMatch && sameScent) {
        score = 70;
      } else if (exactTypeMatch && sameCategory) {
        score = 50;
      } else if (sameCategory || cand.inStock !== false) {
        score = 20;
      }
    }

    if (score === 0) continue;

    scoredAll.push({
      item: cand,
      score,
      inStockWeight: cand.inStock !== false ? 1 : 0,
      exactTypeMatch,
      isPerfume: isPerfumeCategoryType(candType, candCat),
      tieOrder: deterministicHash(`${currentProduct.id}:${cand.id}`),
    });
  }

  scoredAll.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.inStockWeight !== a.inStockWeight) return b.inStockWeight - a.inStockWeight;
    return a.tieOrder - b.tieOrder;
  });

  // Pass 1: Prefer strictly matching type / category & distinct base products first
  const strictPool = scoredAll.filter((entry) => {
    if (currentType === "brand-perfume") {
      return entry.score >= 50 || (entry.score === 35 && entry.isPerfume);
    }
    if (currentType === "general") {
      return entry.score >= 50;
    }
    return entry.exactTypeMatch || entry.score >= 40;
  });

  const picked = [];
  const pickedIds = new Set();
  const seenBaseKeys = new Set([currentBaseKey]);

  const appendUniqueBase = (pool, allowDuplicateBase = false) => {
    for (const entry of pool) {
      if (picked.length >= targetCount) break;
      if (pickedIds.has(entry.item.id)) continue;
      const baseKey = normalizeToken(entry.item.baseName || entry.item.name);
      if (!allowDuplicateBase && baseKey && seenBaseKeys.has(baseKey)) continue;
      pickedIds.add(entry.item.id);
      if (baseKey) seenBaseKeys.add(baseKey);
      picked.push(entry.item);
    }
  };

  // Fill from strict matches (distinct bases first)
  appendUniqueBase(strictPool, false);

  // If fewer than 4 strict matches exist, allow distinct SKU variations from strict pool before crossing types
  if (picked.length < 4) {
    appendUniqueBase(strictPool, true);
  }

  // Only fall back to score-20 / general items if strict pool had fewer than 4 matches
  if (picked.length < 4) {
    appendUniqueBase(scoredAll, false);
  }

  return picked.slice(0, targetCount);
}

/**
 * Returns context-aware section eyebrow, heading, and "View All" destination CTA.
 */
export function getRelatedSectionMeta(product) {
  const type = detectProductType(product);
  const brand = detectProductBrand(product);

  if (type === "brand-perfume" && brand.isPartnerBrand) {
    return {
      eyebrow: `${brand.name.toUpperCase()} COLLECTION`,
      heading: `More from ${brand.name}`,
      ctaLabel: `View All ${brand.name}`,
      ctaTo: `/shop/brands/${brand.slug}`,
    };
  }

  switch (type) {
    case "diffuser":
      return {
        eyebrow: "HOME SCENTS",
        heading: "Related Diffusers",
        ctaLabel: "View All Diffusers",
        ctaTo: "/shop/diffuser",
      };
    case "room-spray":
      return {
        eyebrow: "INTERIOR MISTS",
        heading: "Related Room Sprays",
        ctaLabel: "View All Room Sprays",
        ctaTo: "/shop/room-spray",
      };
    case "candle":
      return {
        eyebrow: "CANDLE COLLECTION",
        heading: "Related Candles",
        ctaLabel: "View All Candles",
        ctaTo: "/shop/candle",
      };
    case "gift":
      return {
        eyebrow: "CURATED SETS",
        heading: "Related Gift Sets",
        ctaLabel: "View All Gift Sets",
        ctaTo: "/shop/gifts",
      };
    case "accessories":
      return {
        eyebrow: "ATELIER ESSENTIALS",
        heading: "Related Accessories",
        ctaLabel: "View All Accessories",
        ctaTo: "/shop/accessories",
      };
    default:
      return {
        eyebrow: "YOU MAY ALSO LIKE",
        heading: "More Fragrances to Explore",
        ctaLabel: "View All Perfumes",
        ctaTo: "/shop/perfumes",
      };
  }
}
