import fs from "node:fs";
import path from "node:path";

let cachedIndex = null;

function readJsonSafe(relPath) {
  const candidates = [
    path.resolve(process.cwd(), relPath),
    path.resolve(new URL(`../../${relPath}`, import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")),
  ];

  for (const filePath of candidates) {
    try {
      if (!fs.existsSync(filePath)) continue;
      const raw = fs.readFileSync(filePath, "utf8").replace(/^\uFEFF/, "").trim();
      if (!raw) return [];
      return JSON.parse(raw);
    } catch {
      // Try next path candidate
    }
  }
  return [];
}

function normalizeSize(size) {
  return String(size || "")
    .trim()
    .replace(/\s+/g, "")
    .toUpperCase();
}

export function getServerCatalogIndex() {
  if (cachedIndex) return cachedIndex;

  const parsedProducts = readJsonSafe("src/data/parsed_products.json");
  const ahsanProducts = readJsonSafe("src/data/brands/ahsan_products.json");
  const ajmalProducts = readJsonSafe("src/data/brands/ajmal_products.json");
  const alRehabProducts = readJsonSafe("src/data/brands/al_rehab_products.json");
  const jassProducts = readJsonSafe("src/data/brands/jass_products.json");
  const lattafaProducts = readJsonSafe("src/data/brands/lattafa_products.json");
  const rasasiProducts = readJsonSafe("src/data/brands/rasasi_products.json");
  const mainCatalog = readJsonSafe("src/data/catalog.json");

  const combined = [
    ...(Array.isArray(parsedProducts) ? parsedProducts : []),
    ...(Array.isArray(ahsanProducts) ? ahsanProducts : []),
    ...(Array.isArray(ajmalProducts) ? ajmalProducts : []),
    ...(Array.isArray(alRehabProducts) ? alRehabProducts : []),
    ...(Array.isArray(jassProducts) ? jassProducts : []),
    ...(Array.isArray(lattafaProducts) ? lattafaProducts : []),
    ...(Array.isArray(rasasiProducts) ? rasasiProducts : []),
  ];

  const byKey = new Map();
  for (const item of combined) {
    if (!item) continue;
    const keys = [item.id, item.sku, item.slug]
      .filter(Boolean)
      .map((k) => String(k).toLowerCase());
    for (const key of keys) {
      if (!byKey.has(key)) byKey.set(key, item);
    }
  }

  // Also index curated Jura collection items in catalog.json
  const juraList = Array.isArray(mainCatalog?.juraCollection)
    ? mainCatalog.juraCollection
    : [];
  for (const jura of juraList) {
    if (!jura?.id) continue;
    const key = String(jura.id).toLowerCase();
    if (!byKey.has(key)) {
      byKey.set(key, {
        id: jura.id,
        sku: `JURA-${jura.id.toUpperCase()}`,
        name: jura.title,
        ml: jura.ml || "50ML",
        price: Number(jura.price || 0),
        currency: mainCatalog?.brand?.currency || "SGD",
        inStock: true,
      });
    }
  }

  if (byKey.size > 0) {
    cachedIndex = byKey;
  } else {
    console.error(
      JSON.stringify({
        timestamp: new Date().toISOString(),
        level: "error",
        service: "catalog",
        event: "CATALOG_INDEX_EMPTY",
        cwd: process.cwd(),
      })
    );
  }
  return byKey;
}

/**
 * Recompute authoritative line items and totals strictly from server-side catalog files.
 * Client-sent prices or totals are never trusted.
 */
export function verifyAndPriceCartItems(clientItems) {
  if (!Array.isArray(clientItems) || clientItems.length === 0) {
    return { ok: false, error: "Your cart is empty." };
  }
  if (clientItems.length > 50) {
    return { ok: false, error: "Cart exceeds maximum allowed line items (50)." };
  }

  const index = getServerCatalogIndex();
  if (index.size === 0) {
    return {
      ok: false,
      statusCode: 500,
      error: "Product catalog is temporarily unavailable on the server.",
    };
  }
  const verifiedItems = [];
  let subtotal = 0;

  for (let i = 0; i < clientItems.length; i++) {
    const rawItem = clientItems[i];
    if (!rawItem || typeof rawItem !== "object") {
      return { ok: false, error: `Invalid cart item at position ${i + 1}.` };
    }

    const qty = Number(rawItem.qty);
    if (!Number.isInteger(qty) || qty < 1 || qty > 99) {
      return { ok: false, error: `Invalid quantity for item "${rawItem.name || i + 1}".` };
    }

    const lookupKeys = [
      rawItem.productId,
      rawItem.sku,
      rawItem.slug,
      rawItem.id,
    ]
      .filter(Boolean)
      .map((k) => String(k).toLowerCase());

    let catalogItem = null;
    for (const key of lookupKeys) {
      catalogItem = index.get(key);
      if (catalogItem) break;
    }

    // Also try stripping "-<ml>" suffix from composite cart IDs (e.g., "gn-001-88ML")
    if (!catalogItem && typeof rawItem.id === "string" && rawItem.id.includes("-")) {
      const stripped = rawItem.id.replace(/-[^-]+$/, "").toLowerCase();
      catalogItem = index.get(stripped) || null;
    }

    if (!catalogItem) {
      return {
        ok: false,
        error: `Product "${rawItem.name || rawItem.productId || rawItem.id}" was not found in the catalog.`,
      };
    }

    if (catalogItem.inStock === false || catalogItem.comingSoon === true) {
      return {
        ok: false,
        error: `Product "${catalogItem.name}" is currently out of stock.`,
      };
    }

    let unitPrice = Number(catalogItem.price || 0);
    let resolvedSize = catalogItem.ml || catalogItem.variation || "Standard";

    if (Array.isArray(catalogItem.sizes) && catalogItem.sizes.length > 0) {
      const requestedMl = normalizeSize(rawItem.ml);
      const matchedSize =
        catalogItem.sizes.find((s) => normalizeSize(s.ml) === requestedMl) ||
        catalogItem.sizes[0];
      if (!matchedSize || matchedSize.inStock === false) {
        return {
          ok: false,
          error: `Selected size for "${catalogItem.name}" is out of stock.`,
        };
      }
      unitPrice = Number(matchedSize.price || 0);
      resolvedSize = matchedSize.ml || resolvedSize;
    }

    if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
      return {
        ok: false,
        error: `Invalid price configuration for "${catalogItem.name}".`,
      };
    }

    const lineTotal = Number((unitPrice * qty).toFixed(2));
    subtotal = Number((subtotal + lineTotal).toFixed(2));

    verifiedItems.push({
      id: catalogItem.id,
      sku: catalogItem.sku || catalogItem.id,
      name: catalogItem.name,
      ml: resolvedSize,
      qty,
      unitPrice,
      lineTotal,
    });
  }

  return {
    ok: true,
    items: verifiedItems,
    amount: Number(subtotal.toFixed(2)),
  };
}
