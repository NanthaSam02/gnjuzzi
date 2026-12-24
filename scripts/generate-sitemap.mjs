import fs from "node:fs";
import path from "node:path";

const SITE_URL = "https://gnjuzzi.vercel.app";
const LASTMOD = new Date().toISOString().slice(0, 10);

const STATIC_ROUTES = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/shop", changefreq: "weekly", priority: "0.9" },
  { path: "/shop/perfumes", changefreq: "weekly", priority: "0.9" },
  { path: "/shop/brand-perfumes", changefreq: "weekly", priority: "0.8" },
  { path: "/shop/niche-perfumes", changefreq: "weekly", priority: "0.8" },
  { path: "/shop/diffuser", changefreq: "weekly", priority: "0.8" },
  { path: "/shop/candle", changefreq: "monthly", priority: "0.6" },
  { path: "/shop/room-spray", changefreq: "weekly", priority: "0.8" },
  { path: "/shop/gifts", changefreq: "weekly", priority: "0.8" },
  { path: "/shop/accessories", changefreq: "weekly", priority: "0.7" },
  { path: "/shop/brands/ahsan", changefreq: "weekly", priority: "0.7" },
  { path: "/shop/brands/ajmal", changefreq: "weekly", priority: "0.7" },
  { path: "/shop/brands/al-rehab", changefreq: "weekly", priority: "0.7" },
  { path: "/shop/brands/armaf", changefreq: "weekly", priority: "0.7" },
  { path: "/shop/brands/brut", changefreq: "weekly", priority: "0.7" },
  { path: "/shop/brands/gn-fragrance", changefreq: "weekly", priority: "0.7" },
  { path: "/shop/brands/jass", changefreq: "weekly", priority: "0.7" },
  { path: "/shop/brands/lattafa", changefreq: "weekly", priority: "0.7" },
  { path: "/shop/brands/rasasi", changefreq: "weekly", priority: "0.7" },
  { path: "/promotions", changefreq: "weekly", priority: "0.8" },
  { path: "/about", changefreq: "monthly", priority: "0.8" },
  { path: "/workshop", changefreq: "monthly", priority: "0.8" },
  { path: "/blog", changefreq: "weekly", priority: "0.8" },
  { path: "/contact", changefreq: "monthly", priority: "0.8" },
  { path: "/contact/wholesale-enquiries", changefreq: "monthly", priority: "0.7" },
];

function escapeXml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function readJsonSafe(filePath) {
  if (!fs.existsSync(filePath)) return [];
  const txt = fs.readFileSync(filePath, "utf8").replace(/^\uFEFF/, "").trim();
  if (!txt) return [];
  const parsed = JSON.parse(txt);
  return Array.isArray(parsed) ? parsed : [];
}

const parsed = readJsonSafe("src/data/parsed_products.json");
const brandFiles = fs
  .readdirSync("src/data/brands")
  .filter((f) => f.endsWith("_products.json"));
const brandItems = brandFiles.flatMap((f) =>
  readJsonSafe(path.join("src/data/brands", f))
);

const allProducts = [...parsed, ...brandItems];
const seenProductUrls = new Set();
const productEntries = [];

for (const item of allProducts) {
  const slug =
    item.slug ||
    String(item.name || item.id || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  if (!slug) continue;
  const routePath = `/product/${slug}`;
  if (seenProductUrls.has(routePath)) continue;
  seenProductUrls.add(routePath);
  productEntries.push({ path: routePath, changefreq: "weekly", priority: "0.6" });
}

const allEntries = [...STATIC_ROUTES, ...productEntries];
const xmlLines = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...allEntries.map(
    (entry) => `  <url>
    <loc>${escapeXml(`${SITE_URL}${entry.path}`)}</loc>
    <lastmod>${LASTMOD}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
  ),
  "</urlset>",
  "",
];

fs.writeFileSync("public/sitemap.xml", xmlLines.join("\n"), "utf8");
console.log(
  `[sitemap] Generated public/sitemap.xml with ${allEntries.length} URLs (${STATIC_ROUTES.length} static + ${productEntries.length} products)`
);
