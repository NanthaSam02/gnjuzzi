import { useMemo, useRef, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Search, SlidersHorizontal, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { getProductSlug } from "../utils/productSlug";
import { getSeoForRoute } from "../seo";
import {
  resolveProductImage,
  handleProductImageError,
  isVariantOutOfStock,
} from "../data/products";
import "./Shop.css";

const ITEMS_PER_PAGE = 9;

function getVisiblePages(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages = [1];
  const left = Math.max(2, currentPage - 1);
  const right = Math.min(totalPages - 1, currentPage + 1);
  if (left > 2) pages.push("ellipsis-left");
  for (let p = left; p <= right; p++) pages.push(p);
  if (right < totalPages - 1) pages.push("ellipsis-right");
  pages.push(totalPages);
  return pages;
}

const PERFUME_BRANDS = [
  { id: "ahsan", name: "Ahsan", monogram: "AHSAN", tagline: "Attar & Oils", logo: "/brands/ahsan.png" },
  { id: "ajmal", name: "Ajmal", monogram: "AJMAL", tagline: "Heritage Oud", logo: "/brands/ajmal.jpg" },
  { id: "al-rehab", name: "Al-Rehab", monogram: "AL-REHAB", tagline: "Crown Perfumes", logo: "/brands/al-rehab.png" },
  { id: "armaf", name: "Armaf", monogram: "ARMAF", tagline: "Luxury Creations", logo: "/brands/armaf.png" },
  { id: "brut", name: "Brut", monogram: "BRUT", tagline: "Classic Fougère", logo: "/brands/brut.png" },
  { id: "gn-fragrance", name: "GN Fragrance", monogram: "GN", tagline: "Singapore Atelier", logo: "/brands/gn-fragrance.jpg" },
  { id: "jass", name: "Jass", monogram: "JASS", tagline: "Signature Extracts", logo: "/brands/jass.png" },
  { id: "lattafa", name: "Lattafa", monogram: "LATTAFA", tagline: "Dubai Collection", logo: "/brands/lattafa.png" },
  { id: "rasasi", name: "Rasasi", monogram: "RASASI", tagline: "Artisanal Blends", logo: "/brands/rasasi.png" },
];

const CATEGORY_META = {
  all: {
    breadcrumb: "HOME  |  PRODUCTS",
    title: "All Fragrances",
    description:
      "Small-batch artisanal perfumes, botanical blends, and signature creations crafted in Singapore.",
    bannerImage:
      "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=1600&q=80",
    comingSoon: false,
  },
  perfumes: {
    breadcrumb: "HOME  |  PRODUCTS  |  PERFUMES",
    title: "Perfumes",
    description:
      "Small-batch artisanal fragrances blended for lasting presence and character.",
    bannerImage:
      "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1600&q=80",
    comingSoon: false,
  },
  "brand-perfumes": {
    breadcrumb: "HOME  |  PRODUCTS  |  BRAND PERFUMES",
    title: "Brand Perfumes",
    description:
      "Signature house creations crafted with balanced top, heart, and base notes.",
    bannerImage:
      "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=1600&q=80",
    comingSoon: false,
  },
  "niche-perfumes": {
    breadcrumb: "HOME  |  PRODUCTS  |  NICHE PERFUMES",
    title: "Niche Perfumes",
    description:
      "Distinctive, rare olfactory compositions designed for individual expression.",
    bannerImage:
      "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=1600&q=80",
    comingSoon: false,
  },
  diffuser: {
    breadcrumb: "HOME  |  PRODUCTS  |  DIFFUSER",
    title: "Diffuser",
    description:
      "Bakhoor, oudh resins, and aromatic burners crafted to infuse rooms with warm lingering fragrance.",
    bannerImage:
      "https://images.unsplash.com/photo-1602928321679-560bb453f190?auto=format&fit=crop&w=1600&q=80",
    comingSoon: false,
  },
  candle: {
    breadcrumb: "HOME  |  PRODUCTS  |  CANDLE",
    title: "Candle",
    description:
      "Hand-poured botanical wax candles formulated to fill intimate rooms with warm, lingering notes.",
    bannerImage:
      "https://images.unsplash.com/photo-1602928321679-560bb453f190?auto=format&fit=crop&w=1600&q=80",
    comingSoon: true,
  },
  wholesale: {
    breadcrumb: "HOME  |  WHOLESALE",
    title: "Wholesale",
    description:
      "Curated fragrance supply, bulk orders, and tailored partnerships.",
    bannerImage:
      "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=1600&q=80",
    comingSoon: false,
  },
  "room-spray": {
    breadcrumb: "HOME  |  PRODUCTS  |  ROOM SPRAY",
    title: "Room Spray",
    description:
      "Elevate your space with our invigorating room sprays and air fresheners for instant botanical freshness.",
    bannerImage:
      "https://images.unsplash.com/photo-1602928321679-560bb453f190?auto=format&fit=crop&w=1600&q=80",
    comingSoon: false,
  },
  gifts: {
    breadcrumb: "HOME  |  PRODUCTS  |  GIFTS",
    title: "Gifts",
    description:
      "Thoughtfully curated perfume discovery sets, festive combos, and exclusive gift collections.",
    bannerImage:
      "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=1600&q=80",
    comingSoon: false,
  },
  accessories: {
    breadcrumb: "HOME  |  PRODUCTS  |  ACCESSORIES",
    title: "Accessories",
    description:
      "Atelier essentials, prayer mats, henna cones, tasbih counters, traditional wear, and wellness items.",
    bannerImage:
      "https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?auto=format&fit=crop&w=1600&q=80",
    comingSoon: false,
  },
  promotions: {
    breadcrumb: "HOME  |  PROMOTIONS",
    title: "Promotions",
    description:
      "Seasonal atelier editions, curated gift bundles, and limited-time fragrance offers.",
    bannerImage:
      "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1600&q=80",
    comingSoon: false,
  },
};

function formatSlugTitle(slug) {
  return slug
    .split("-")
    .map((word) => (word ? word[0].toUpperCase() + word.slice(1) : ""))
    .join(" ");
}

function normalizeToken(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function matchesBrandExplicit(product, brandSlug) {
  const target = normalizeToken(brandSlug);
  if (!target) return true;
  const productBrand = normalizeToken(product.brand);
  if (productBrand === target) return true;
  if (target === "gn-fragrance" && (productBrand === "gn-juzzi" || productBrand === "gn-fragrance")) {
    return true;
  }
  if (target === "gn-juzzi" && (productBrand === "gn-juzzi" || productBrand === "gn-fragrance")) {
    return true;
  }
  return false;
}

function matchesBrandNameFallback(product, brandSlug) {
  const target = normalizeToken(brandSlug);
  if (!target) return true;
  const haystack = `${product.brand || ""} ${product.name || ""} ${product.baseName || ""}`.toLowerCase();
  if (target === "al-rehab") return /\bal[-\s]?rehab\b/.test(haystack);
  if (target === "gn-fragrance" || target === "gn-juzzi") return /\bgn\b/.test(haystack);
  const escaped = target.replace(/-/g, "[\\s-]+");
  return new RegExp(`\\b${escaped}\\b`, "i").test(haystack);
}

function ShopCatalogBody({
  catalog,
  normalizedSlug,
  normalizedBrandSlug = "",
  fallbackTitle,
  meta,
  onAddToCart,
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [brandFilter, setBrandFilter] = useState("");
  const [sortBy, setSortBy] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const toolbarRef = useRef(null);

  const activeBrand = normalizedBrandSlug || brandFilter;

  const categoryProducts = useMemo(() => {
    if (meta.comingSoon) return [];
    const allProducts = catalog?.products || [];
    const hasExplicitForBrand = activeBrand
      ? allProducts.some((p) => matchesBrandExplicit(p, activeBrand))
      : false;
    const matchesActiveBrand = (p) =>
      hasExplicitForBrand
        ? matchesBrandExplicit(p, activeBrand)
        : matchesBrandNameFallback(p, activeBrand);

    return allProducts.filter((p) => {
      if (normalizedBrandSlug) {
        return matchesActiveBrand(p);
      }
      if (brandFilter && !matchesActiveBrand(p)) {
        return false;
      }
      if (normalizedSlug === "all" || normalizedSlug === "promotions") {
        return true;
      }
      const cat = (p.category || "").toLowerCase();
      if (
        normalizedSlug === "perfumes" ||
        normalizedSlug === "brand-perfumes" ||
        normalizedSlug === "niche-perfumes"
      ) {
        return cat === "perfumes" || cat.includes("perfume");
      }
      if (normalizedSlug === "wholesale") {
        return cat === "wholesale" || cat.includes("perfume");
      }
      return cat === normalizedSlug || cat === fallbackTitle.toLowerCase();
    });
  }, [
    catalog,
    meta.comingSoon,
    normalizedSlug,
    normalizedBrandSlug,
    brandFilter,
    activeBrand,
    fallbackTitle,
  ]);

  const filteredAndSorted = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const filtered = q
      ? categoryProducts.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            (p.baseName || "").toLowerCase().includes(q) ||
            (p.variation || "").toLowerCase().includes(q) ||
            (p.brand || "").toLowerCase().includes(q) ||
            (p.sku || "").toLowerCase().includes(q) ||
            (p.scentFamily || "").toLowerCase().includes(q) ||
            (p.category || "").toLowerCase().includes(q) ||
            (p.notes || []).some((n) => n.toLowerCase().includes(q))
        )
      : categoryProducts;

    if (!sortBy) return filtered;

    const sorted = [...filtered];
    if (sortBy === "price-asc") {
      sorted.sort((a, b) => (a.price ?? a.sizes?.[0]?.price ?? 0) - (b.price ?? b.sizes?.[0]?.price ?? 0));
    } else if (sortBy === "price-desc") {
      sorted.sort((a, b) => (b.price ?? b.sizes?.[0]?.price ?? 0) - (a.price ?? a.sizes?.[0]?.price ?? 0));
    } else if (sortBy === "name-asc") {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    }
    return sorted;
  }, [categoryProducts, searchTerm, sortBy]);

  const totalProducts = filteredAndSorted.length;
  const totalPages = Math.max(1, Math.ceil(totalProducts / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const paginatedProducts = filteredAndSorted.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );
  const currency = catalog?.brand?.currency || "SGD";

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const handleBrandFilterChange = (e) => {
    setBrandFilter(e.target.value);
    setCurrentPage(1);
  };

  const handleSortChange = (e) => {
    setSortBy(e.target.value);
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setSearchTerm("");
    setBrandFilter("");
    setSortBy("");
    setCurrentPage(1);
  };

  const goToPage = (page) => {
    const clamped = Math.max(1, Math.min(page, totalPages));
    setCurrentPage(clamped);
    toolbarRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (meta.comingSoon || (!activeBrand && !searchTerm && categoryProducts.length === 0)) {
    return (
      <section className="shop-exact-body">
        <div className="container">
          <motion.div
            className="coming-soon-box"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            {normalizedBrandSlug
              ? `No ${fallbackTitle} products available yet.`
              : "Coming soon..."}
          </motion.div>
        </div>
      </section>
    );
  }

  return (
    <section className="shop-exact-body" ref={toolbarRef}>
      <div className="container">
        {/* Search, Filter & Sort Toolbar */}
        <div className="shop-toolbar">
          <div className="shop-search-field">
            <input
              type="search"
              value={searchTerm}
              onChange={handleSearchChange}
              placeholder="Search"
              aria-label="Search products"
            />
            <Search size={16} className="shop-search-icon" aria-hidden="true" />
          </div>

          <div className="shop-toolbar-controls">
            <button
              type="button"
              className="shop-filter-reset-btn"
              onClick={handleResetFilters}
              disabled={!searchTerm && !sortBy && !brandFilter}
            >
              <SlidersHorizontal size={15} aria-hidden="true" />
              <span>Filter</span>
            </button>

            {!normalizedBrandSlug && (
              <>
                <span className="shop-toolbar-divider" aria-hidden="true">|</span>
                <label htmlFor="shop-brand-select" className="shop-sort-label">
                  Brand
                </label>
                <select
                  id="shop-brand-select"
                  className="shop-sort-select"
                  value={brandFilter}
                  onChange={handleBrandFilterChange}
                >
                  <option value="">ALL BRANDS</option>
                  {PERFUME_BRANDS.map((brand) => (
                    <option key={brand.id} value={brand.id}>
                      {brand.name.toUpperCase()}
                    </option>
                  ))}
                </select>
              </>
            )}

            <span className="shop-toolbar-divider" aria-hidden="true">|</span>

            <label htmlFor="shop-sort-select" className="shop-sort-label">
              Sort By
            </label>
            <select
              id="shop-sort-select"
              className="shop-sort-select"
              value={sortBy}
              onChange={handleSortChange}
            >
              <option value="">PLEASE SELECT</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name-asc">Name: A to Z</option>
            </select>
          </div>
        </div>

        {/* Product Grid */}
        <AnimatePresence mode="wait">
          {paginatedProducts.length === 0 ? (
            <motion.div
              key="empty-search"
              className="coming-soon-box"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
            >
              No matching fragrances found.{" "}
              <button
                type="button"
                className="shop-inline-reset"
                onClick={handleResetFilters}
              >
                Reset filters
              </button>
            </motion.div>
          ) : (
            <motion.div
              key={`${safePage}-${sortBy}-${searchTerm.trim()}`}
              className="shop-exact-grid"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            >
              {paginatedProducts.map((item, idx) => {
                const firstSize = item.sizes?.[0] || {
                  ml: item.ml || item.variation || "Standard",
                  price: item.price,
                  inStock: item.inStock,
                };
                const itemOutOfStock = isVariantOutOfStock(item, firstSize);
                const cleanScent =
                  item.scentFamily && !/^not specified$/i.test(item.scentFamily)
                    ? item.scentFamily
                    : "";
                const tagLabel =
                  cleanScent ||
                  item.tag ||
                  (item.brand && item.brand !== "GN Juzzi" ? item.brand : "") ||
                  item.category;
                const productSlug = getProductSlug(item);
                const imageUrl = resolveProductImage(item);
                const itemPrice = item.price ?? firstSize.price ?? 0;
                const itemSizeLabel = (item.ml || firstSize.ml || item.variation || "").toUpperCase();
                return (
                  <motion.article
                    key={productSlug || item.id}
                    className="shop-exact-card"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.3,
                      delay: Math.min(idx * 0.025, 0.25),
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    <Link
                      to={`/product/${productSlug}`}
                      className="shop-exact-card-media"
                      aria-label={item.name}
                    >
                      <img
                        src={imageUrl}
                        alt={item.name}
                        loading="lazy"
                        onError={handleProductImageError}
                      />
                    </Link>

                    <div className="shop-exact-card-info">
                      {tagLabel && (
                        <span className="shop-exact-card-tag">{tagLabel}</span>
                      )}
                      <Link
                        to={`/product/${productSlug}`}
                        className="shop-exact-card-link"
                      >
                        <h3 className="shop-exact-card-title">{item.name}</h3>
                      </Link>
                      {itemSizeLabel && (
                        <span className="shop-exact-card-size">
                          {itemSizeLabel}
                        </span>
                      )}

                      <div className="shop-exact-card-footer">
                        <span className="shop-exact-card-price">
                          {currency} ${Number(itemPrice).toFixed(2).replace(/\.00$/, "")}
                        </span>
                        <button
                          type="button"
                          className="shop-exact-add-btn"
                          disabled={itemOutOfStock}
                          onClick={() =>
                            onAddToCart({
                              id: `${item.id}-${firstSize.ml || "STD"}`,
                              productId: item.id,
                              sku: item.sku,
                              slug: productSlug,
                              name: item.name,
                              ml: firstSize.ml || "Standard",
                              price: itemPrice,
                              image: imageUrl,
                              inStock: !itemOutOfStock,
                            })
                          }
                        >
                          <Plus size={14} aria-hidden="true" />
                          <span>{itemOutOfStock ? "Out of Stock" : "Add"}</span>
                        </button>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Pagination & Count Footer */}
        <div className="shop-pagination-wrap">
          {totalPages > 1 && (
            <nav className="shop-pagination" aria-label="Catalog pagination">
              <button
                type="button"
                className="shop-page-btn"
                aria-label="Previous page"
                disabled={safePage <= 1}
                onClick={() => goToPage(safePage - 1)}
              >
                <ChevronLeft size={16} />
              </button>

              {getVisiblePages(safePage, totalPages).map((entry) => {
                if (typeof entry === "string") {
                  return (
                    <span key={entry} className="shop-page-ellipsis" aria-hidden="true">
                      …
                    </span>
                  );
                }
                const isActive = entry === safePage;
                return (
                  <button
                    key={entry}
                    type="button"
                    className={`shop-page-btn ${isActive ? "active" : ""}`}
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => goToPage(entry)}
                  >
                    {entry}
                  </button>
                );
              })}

              <button
                type="button"
                className="shop-page-btn"
                aria-label="Next page"
                disabled={safePage >= totalPages}
                onClick={() => goToPage(safePage + 1)}
              >
                <ChevronRight size={16} />
              </button>
            </nav>
          )}

          <p className="shop-count-label">
            SHOWING {paginatedProducts.length} OF {totalProducts} PRODUCTS
          </p>
        </div>
      </div>
    </section>
  );
}

function BrandPerfumesBody() {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("");
  const [failedLogos, setFailedLogos] = useState({});

  const filteredBrands = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = q
      ? PERFUME_BRANDS.filter(
          (b) =>
            b.name.toLowerCase().includes(q) ||
            b.tagline.toLowerCase().includes(q)
        )
      : PERFUME_BRANDS;

    if (!sortBy) return list;
    const sorted = [...list];
    if (sortBy === "name-asc") {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === "name-desc") {
      sorted.sort((a, b) => b.name.localeCompare(a.name));
    }
    return sorted;
  }, [searchTerm, sortBy]);

  const handleReset = () => {
    setSearchTerm("");
    setSortBy("");
  };

  return (
    <section className="shop-exact-body">
      <div className="container">
        <div className="shop-toolbar">
          <div className="shop-search-field">
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="SEARCH"
              aria-label="Search brands"
            />
            <Search size={16} className="shop-search-icon" aria-hidden="true" />
          </div>

          <div className="shop-toolbar-controls">
            <button
              type="button"
              className="shop-filter-reset-btn"
              onClick={handleReset}
              disabled={!searchTerm && !sortBy}
            >
              <SlidersHorizontal size={15} aria-hidden="true" />
              <span>Filters</span>
            </button>

            <span className="shop-toolbar-divider" aria-hidden="true">|</span>

            <label htmlFor="brand-sort-select" className="shop-sort-label">
              Sort By
            </label>
            <select
              id="brand-sort-select"
              className="shop-sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="">PLEASE SELECT</option>
              <option value="name-asc">Name: A to Z</option>
              <option value="name-desc">Name: Z to A</option>
            </select>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {filteredBrands.length === 0 ? (
            <motion.div
              key="empty-brands"
              className="coming-soon-box"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              No matching brands found.{" "}
              <button
                type="button"
                className="shop-inline-reset"
                onClick={handleReset}
              >
                Reset filters
              </button>
            </motion.div>
          ) : (
            <motion.div
              key={`${sortBy}-${searchTerm.trim()}`}
              className="brand-logos-grid"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            >
              {filteredBrands.map((brand, idx) => (
                <motion.div
                  key={brand.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.28,
                    delay: Math.min(idx * 0.03, 0.22),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <Link
                    to={`/shop/brands/${brand.id}`}
                    className={`brand-emblem-card brand-style-${brand.id}`}
                    aria-label={`Explore ${brand.name} perfumes`}
                  >
                    <div className="brand-emblem-crest">
                      {!failedLogos[brand.id] && brand.logo ? (
                        <img
                          src={brand.logo}
                          alt={`${brand.name} perfumes logo`}
                          loading="lazy"
                          decoding="async"
                          className="brand-emblem-img"
                          onError={() =>
                            setFailedLogos((prev) => ({
                              ...prev,
                              [brand.id]: true,
                            }))
                          }
                        />
                      ) : (
                        <>
                          <span className="brand-emblem-wordmark">{brand.monogram}</span>
                          <span className="brand-emblem-sub">{brand.tagline}</span>
                        </>
                      )}
                    </div>
                    <span className="brand-emblem-name">{brand.name}</span>
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="shop-pagination-wrap">
          <p className="shop-count-label">
            SHOWING {filteredBrands.length} OF {PERFUME_BRANDS.length} BRANDS
          </p>
        </div>
      </div>
    </section>
  );
}

export default function Shop({ catalog, onAddToCart, defaultCategory = "all" }) {
  const { categorySlug, brandSlug } = useParams();
  const { pathname } = useLocation();
  const seo = getSeoForRoute(pathname);
  const normalizedBrandSlug = normalizeToken(brandSlug);
  const activeSlug = (categorySlug || defaultCategory || "all").toLowerCase();
  const normalizedSlug = activeSlug === "diffusers" ? "diffuser" : activeSlug;

  const matchedBrand = PERFUME_BRANDS.find((b) => b.id === normalizedBrandSlug);
  const brandTitle =
    matchedBrand?.name || (normalizedBrandSlug ? formatSlugTitle(normalizedBrandSlug) : "");
  const fallbackTitle = normalizedBrandSlug ? brandTitle : formatSlugTitle(normalizedSlug);

  const meta = normalizedBrandSlug
    ? {
        breadcrumb: `HOME  |  BRANDS  |  ${brandTitle.toUpperCase()}`,
        title: brandTitle,
        description: matchedBrand?.tagline
          ? `${matchedBrand.tagline} — curated ${brandTitle} fragrances, attars, and blends available at GN Juzzi Perfumeries.`
          : `Curated fragrances and blends by ${brandTitle} available at GN Juzzi Perfumeries.`,
        bannerImage:
          "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=1600&q=80",
        comingSoon: false,
      }
    : CATEGORY_META[normalizedSlug] || {
        breadcrumb: `HOME  |  PRODUCTS  |  ${fallbackTitle.toUpperCase()}`,
        title: fallbackTitle,
        description:
          "A diffuser disperses essential oils into the air, creating a soothing atmosphere and promoting relaxation.",
        bannerImage:
          "https://images.unsplash.com/photo-1602928321679-560bb453f190?auto=format&fit=crop&w=1600&q=80",
        comingSoon: true,
      };

  return (
    <main className="shop-exact-page">
      {/* Top Banner */}
      <section className="shop-exact-banner">
        <img
          src={meta.bannerImage}
          alt={meta.title}
          className="shop-exact-banner-img"
        />
        <div className="shop-exact-banner-overlay" />
        <motion.div
          key={normalizedBrandSlug ? `brand-${normalizedBrandSlug}` : normalizedSlug}
          className="container shop-exact-banner-content"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="shop-exact-breadcrumb">{meta.breadcrumb}</p>
          <h1>{seo.h1 || meta.title}</h1>
          <p className="shop-exact-desc">{meta.description}</p>
        </motion.div>
      </section>

      {!normalizedBrandSlug && normalizedSlug === "brand-perfumes" ? (
        <BrandPerfumesBody key="brand-perfumes" />
      ) : (
        <ShopCatalogBody
          key={normalizedBrandSlug ? `brand-${normalizedBrandSlug}` : normalizedSlug}
          catalog={catalog}
          normalizedSlug={normalizedSlug}
          normalizedBrandSlug={normalizedBrandSlug}
          fallbackTitle={fallbackTitle}
          meta={meta}
          onAddToCart={onAddToCart}
        />
      )}
    </main>
  );
}
