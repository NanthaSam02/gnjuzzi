import parsedProducts from "./parsed_products.json";
import catalogFallback from "./catalog.json";
import ajmalRawProducts from "./brands/ajmal_products.json";
import alRehabRawProducts from "./brands/al_rehab_products.json";
import jassRawProducts from "./brands/jass_products.json";
import lattafaRawProducts from "./brands/lattafa_products.json";
import rasasiProducts from "./brands/rasasi_products.json";

const brandJsonModules = import.meta.glob("./brands/*_products.json", {
  eager: true,
  query: "?raw",
  import: "default",
});

function parseBrandModule(modulePath) {
  const raw = brandJsonModules[modulePath];
  if (!raw || typeof raw !== "string") return [];
  const cleaned = raw.replace(/^\uFEFF/, "").trim();
  if (!cleaned) return [];
  try {
    const parsed = JSON.parse(cleaned);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const FALLBACK_PRODUCT_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
      <rect width="400" height="400" fill="#f3ede2"/>
      <rect x="24" y="24" width="352" height="352" rx="14" fill="none" stroke="#b88c46" stroke-opacity="0.35" stroke-width="1.5"/>
      <rect x="168" y="88" width="64" height="34" rx="4" fill="#0f2419"/>
      <rect x="178" y="122" width="44" height="14" fill="#b88c46"/>
      <rect x="128" y="136" width="144" height="164" rx="16" fill="#fbf9f5" stroke="#b88c46" stroke-width="2"/>
      <text x="200" y="212" text-anchor="middle" font-family="Georgia, serif" font-size="22" font-weight="600" letter-spacing="3" fill="#0f2419">GN JUZZI</text>
      <text x="200" y="236" text-anchor="middle" font-family="sans-serif" font-size="10" font-weight="600" letter-spacing="4" fill="#9e7432">PERFUMERIES</text>
    </svg>`
  );

export function handleProductImageError(event) {
  const img = event?.currentTarget;
  if (!img || img.dataset.fallbackApplied === "1") return;
  img.dataset.fallbackApplied = "1";
  img.src = FALLBACK_PRODUCT_IMAGE;
}

export function isValidProductImageUrl(url) {
  if (typeof url !== "string") return false;
  const trimmed = url.trim();
  if (!trimmed || /^(undefined|null)$/i.test(trimmed)) return false;
  if (/^blob:/i.test(trimmed)) return false;
  return true;
}

export function getProductImages(product) {
  if (!product) return [FALLBACK_PRODUCT_IMAGE];
  if (typeof product === "string") {
    return [isValidProductImageUrl(product) ? product.trim() : FALLBACK_PRODUCT_IMAGE];
  }

  const rawImages = Array.isArray(product.images) ? product.images : [];
  const hasBlobInImages = rawImages.some(
    (url) => typeof url === "string" && /^blob:/i.test(url.trim())
  );

  // Fall back directly to [product.image] if images is missing, empty, or contains a blob: URL
  if (!hasBlobInImages && rawImages.length > 0) {
    const seen = new Set();
    const cleanList = [];
    for (const candidate of rawImages) {
      if (!isValidProductImageUrl(candidate)) continue;
      const clean = candidate.trim();
      if (seen.has(clean)) continue;
      seen.add(clean);
      cleanList.push(clean);
      if (cleanList.length >= 3) break;
    }
    if (cleanList.length > 0) {
      return cleanList;
    }
  }

  if (isValidProductImageUrl(product.image)) {
    return [product.image.trim()];
  }

  // Last-resort recovery: filter any non-blob URLs from images even if product.image was also invalid
  if (rawImages.length > 0) {
    const filtered = rawImages
      .filter(isValidProductImageUrl)
      .map((u) => u.trim())
      .filter((u, idx, arr) => arr.indexOf(u) === idx)
      .slice(0, 3);
    if (filtered.length > 0) return filtered;
  }

  return [FALLBACK_PRODUCT_IMAGE];
}

export function resolveProductImage(product) {
  if (!product) return FALLBACK_PRODUCT_IMAGE;
  if (typeof product === "string") {
    return isValidProductImageUrl(product) ? product.trim() : FALLBACK_PRODUCT_IMAGE;
  }
  const images = getProductImages(product);
  return images[0] || FALLBACK_PRODUCT_IMAGE;
}

export function getProductSlug(product) {
  if (!product) return "";
  if (product.slug) return product.slug;
  return String(product.name || product.id || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function normalizeVariantSize(size) {
  if (size === null || size === undefined) return "";
  return String(size).trim().replace(/\s+/g, "").toUpperCase();
}

export function isVariantOutOfStock(product, variant) {
  const target = variant || product;
  if (!target) return true;
  if (product?.inStock === false || product?.comingSoon === true) return true;
  if (target?.inStock === false || target?.stock === 0) return true;
  const label = `${target?.variation || ""} ${target?.ml || ""}`;
  if (/out of stock|sold out|unavailable/i.test(label)) return true;
  if (typeof target?.price === "number" && target.price <= 0) return true;
  return false;
}

export function isCartItemOutOfStock(cartItem, productList = products) {
  if (!cartItem) return true;
  if (cartItem.inStock === false) return true;
  const catalogMatch = (productList || []).find(
    (p) =>
      p.id === cartItem.productId ||
      p.sku === cartItem.sku ||
      (cartItem.slug && p.slug === cartItem.slug) ||
      p.id === cartItem.id
  );
  if (!catalogMatch) return false;
  if (isVariantOutOfStock(catalogMatch)) return true;
  if (Array.isArray(catalogMatch.sizes) && catalogMatch.sizes.length && cartItem.ml) {
    const normalizedCartMl = normalizeVariantSize(cartItem.ml);
    const matchingSize = catalogMatch.sizes.find(
      (s) => normalizeVariantSize(s.ml) === normalizedCartMl
    );
    if (matchingSize && isVariantOutOfStock(catalogMatch, matchingSize)) return true;
  }
  return false;
}

const baseProducts =
  Array.isArray(parsedProducts) && parsedProducts.length > 0
    ? parsedProducts
    : catalogFallback?.products || [];

const ahsanProducts = parseBrandModule("./brands/ahsan_products.json");
const ajmalProducts = Array.isArray(ajmalRawProducts)
  ? ajmalRawProducts
  : parseBrandModule("./brands/ajmal_products.json");
const alRehabProducts = Array.isArray(alRehabRawProducts)
  ? alRehabRawProducts
  : parseBrandModule("./brands/al_rehab_products.json");
const jassProducts = Array.isArray(jassRawProducts)
  ? jassRawProducts
  : parseBrandModule("./brands/jass_products.json");
const lattafaProducts = Array.isArray(lattafaRawProducts)
  ? lattafaRawProducts
  : parseBrandModule("./brands/lattafa_products.json");
const resolvedRasasiProducts = Array.isArray(rasasiProducts)
  ? rasasiProducts
  : parseBrandModule("./brands/rasasi_products.json");

const brandProducts = [
  ...(Array.isArray(ahsanProducts) ? ahsanProducts : []),
  ...(Array.isArray(ajmalProducts) ? ajmalProducts : []),
  ...(Array.isArray(alRehabProducts) ? alRehabProducts : []),
  ...(Array.isArray(jassProducts) ? jassProducts : []),
  ...(Array.isArray(lattafaProducts) ? lattafaProducts : []),
  ...(Array.isArray(resolvedRasasiProducts) ? resolvedRasasiProducts : []),
];

const sourceProducts = [...baseProducts, ...brandProducts];

export const products = sourceProducts.map((item) => {
  const images = getProductImages(item);
  const primaryImage = isValidProductImageUrl(item.image)
    ? item.image.trim()
    : images[0];
  return {
    id: item.id,
    sku: item.sku,
    name: item.name,
    baseName: item.baseName,
    variation: item.variation || "",
    brand: item.brand || "GN Juzzi",
    category: item.category || "perfumes",
    scentFamily: item.scentFamily || "",
    description: item.description || "",
    price: Number(item.price || 0),
    currency: item.currency || "SGD",
    ml: item.ml || "",
    image: primaryImage,
    images,
    slug: item.slug || getProductSlug(item),
    inStock: item.inStock !== false,
  };
});

function computeCatalogSignature(list) {
  const serialized = JSON.stringify(list);
  let hash = 2166136261;
  for (let i = 0; i < serialized.length; i++) {
    hash ^= serialized.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `${list.length}:${(hash >>> 0).toString(16)}`;
}

export const CATALOG_SIGNATURE = computeCatalogSignature(products);

export default products;
