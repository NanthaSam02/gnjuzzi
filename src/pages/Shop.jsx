import { useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Search, SlidersHorizontal, ChevronRight, Plus } from "lucide-react";
import { getProductSlug } from "../utils/productSlug";
import "./Shop.css";

const ITEMS_PER_PAGE = 9;

const PERFUME_BRANDS = [
  { id: "ahsan", name: "Ahsan", monogram: "AHSAN", tagline: "Attar & Oils" },
  { id: "ajmal", name: "Ajmal", monogram: "AJMAL", tagline: "Heritage Oud" },
  { id: "al-rehab", name: "Al-Rehab", monogram: "AL-REHAB", tagline: "Crown Perfumes" },
  { id: "armaf", name: "Armaf", monogram: "ARMAF", tagline: "Luxury Creations" },
  { id: "brut", name: "Brut", monogram: "BRUT", tagline: "Classic Fougère" },
  { id: "gn-fragrance", name: "GN Fragrance", monogram: "GN", tagline: "Singapore Atelier" },
  { id: "jass", name: "Jass", monogram: "JASS", tagline: "Signature Extracts" },
  { id: "lattafa", name: "Lattafa", monogram: "LATTAFA", tagline: "Dubai Collection" },
  { id: "rasasi", name: "Rasasi", monogram: "RASASI", tagline: "Artisanal Blends" },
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
      "A diffuser disperses essential oils into the air, creating a soothing atmosphere and promoting relaxation.",
    bannerImage:
      "https://images.unsplash.com/photo-1602928321679-560bb453f190?auto=format&fit=crop&w=1600&q=80",
    comingSoon: true,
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
      "Elevate your space with our invigorating room spray. A burst of refreshing fragrance in every spray, instantly revitalizing your surroundings.",
    bannerImage:
      "https://images.unsplash.com/photo-1602928321679-560bb453f190?auto=format&fit=crop&w=1600&q=80",
    comingSoon: true,
  },
  gifts: {
    breadcrumb: "HOME  |  PRODUCTS  |  GIFTS",
    title: "Gifts",
    description:
      "Thoughtfully presented scent sets and bespoke gifting options.",
    bannerImage:
      "https://images.unsplash.com/photo-1602928321679-560bb453f190?auto=format&fit=crop&w=1600&q=80",
    comingSoon: true,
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

function ShopCatalogBody({
  catalog,
  normalizedSlug,
  fallbackTitle,
  meta,
  onAddToCart,
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const toolbarRef = useRef(null);

  const categoryProducts = useMemo(() => {
    if (meta.comingSoon) return [];
    return (catalog?.products || []).filter((p) => {
      if (normalizedSlug === "all" || normalizedSlug === "promotions") {
        return true;
      }
      const cat = p.category?.toLowerCase() || "";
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
      return cat === fallbackTitle.toLowerCase();
    });
  }, [catalog, meta.comingSoon, normalizedSlug, fallbackTitle]);

  const filteredAndSorted = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const filtered = q
      ? categoryProducts.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            (p.category || "").toLowerCase().includes(q) ||
            (p.notes || []).some((n) => n.toLowerCase().includes(q))
        )
      : categoryProducts;

    if (!sortBy) return filtered;

    const sorted = [...filtered];
    if (sortBy === "price-asc") {
      sorted.sort((a, b) => (a.sizes?.[0]?.price || 0) - (b.sizes?.[0]?.price || 0));
    } else if (sortBy === "price-desc") {
      sorted.sort((a, b) => (b.sizes?.[0]?.price || 0) - (a.sizes?.[0]?.price || 0));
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

  const handleSortChange = (e) => {
    setSortBy(e.target.value);
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setSearchTerm("");
    setSortBy("");
    setCurrentPage(1);
  };

  const goToPage = (page) => {
    const clamped = Math.max(1, Math.min(page, totalPages));
    setCurrentPage(clamped);
    toolbarRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (meta.comingSoon || categoryProducts.length === 0) {
    return (
      <section className="shop-exact-body">
        <div className="container">
          <motion.div
            className="coming-soon-box"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            Coming soon...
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
              disabled={!searchTerm && !sortBy}
            >
              <SlidersHorizontal size={15} aria-hidden="true" />
              <span>Filter</span>
            </button>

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
                const firstSize = item.sizes?.[0];
                const tagLabel = item.tag || item.category;
                const productSlug = getProductSlug(item);
                return (
                  <motion.article
                    key={item.id}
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
                      <img src={item.image} alt={item.name} loading="lazy" />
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
                      {firstSize && (
                        <span className="shop-exact-card-size">
                          {firstSize.ml.toUpperCase()}
                        </span>
                      )}

                      {firstSize && (
                        <div className="shop-exact-card-footer">
                          <span className="shop-exact-card-price">
                            {currency} ${firstSize.price}
                          </span>
                          <button
                            type="button"
                            className="shop-exact-add-btn"
                            onClick={() =>
                              onAddToCart({
                                id: `${item.id}-${firstSize.ml}`,
                                productId: item.id,
                                name: item.name,
                                ml: firstSize.ml,
                                price: firstSize.price,
                                image: item.image,
                              })
                            }
                          >
                            <Plus size={14} aria-hidden="true" />
                            <span>Add</span>
                          </button>
                        </div>
                      )}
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
              {Array.from({ length: totalPages }, (_, idx) => {
                const pageNum = idx + 1;
                const isActive = pageNum === safePage;
                return (
                  <button
                    key={pageNum}
                    type="button"
                    className={`shop-page-btn ${isActive ? "active" : ""}`}
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => goToPage(pageNum)}
                  >
                    {pageNum}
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
                    to="/shop/perfumes"
                    className={`brand-emblem-card brand-style-${brand.id}`}
                    aria-label={`Explore ${brand.name} perfumes`}
                  >
                    <div className="brand-emblem-crest">
                      <span className="brand-emblem-wordmark">{brand.monogram}</span>
                      <span className="brand-emblem-sub">{brand.tagline}</span>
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
  const { categorySlug } = useParams();
  const activeSlug = (categorySlug || defaultCategory || "all").toLowerCase();
  const normalizedSlug = activeSlug === "diffusers" ? "diffuser" : activeSlug;

  const fallbackTitle = formatSlugTitle(normalizedSlug);
  const meta = CATEGORY_META[normalizedSlug] || {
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
          key={normalizedSlug}
          className="container shop-exact-banner-content"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="shop-exact-breadcrumb">{meta.breadcrumb}</p>
          <h1>{meta.title}</h1>
          <p className="shop-exact-desc">{meta.description}</p>
        </motion.div>
      </section>

      {normalizedSlug === "brand-perfumes" ? (
        <BrandPerfumesBody key="brand-perfumes" />
      ) : (
        <ShopCatalogBody
          key={normalizedSlug}
          catalog={catalog}
          normalizedSlug={normalizedSlug}
          fallbackTitle={fallbackTitle}
          meta={meta}
          onAddToCart={onAddToCart}
        />
      )}
    </main>
  );
}
