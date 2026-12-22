import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Clock,
  Truck,
  ArrowRight,
  Heart,
} from "lucide-react";
import { findProductBySlug, getProductSlug } from "../utils/productSlug";
import {
  resolveProductImage,
  handleProductImageError,
  isVariantOutOfStock,
  normalizeVariantSize,
} from "../data/products";
import SEO from "../components/SEO";
import FaqSection from "../components/FaqSection";
import { getProductFaqs } from "../data/seoFaqs";
import { getSeoForRoute, SEO_DEFAULTS } from "../seo";
import "./ProductDetail.css";

const DETAIL_TABS = [
  { id: "notes", label: "Fragrance Notes" },
  { id: "longevity", label: "Longevity & Craft" },
  { id: "delivery", label: "Delivery & Atelier" },
];

function ProductDetailContent({
  catalog,
  product,
  wishlist = [],
  onToggleWishlist,
  onAddToCart,
}) {
  const sizes = product.sizes?.length
    ? product.sizes
    : [
        {
          ml: normalizeVariantSize(product.ml) || product.variation || "Standard",
          price: product.price ?? 88,
          inStock: product.inStock !== false,
        },
      ];
  const images = product.images?.length
    ? product.images.map((img) => resolveProductImage(img))
    : [resolveProductImage(product)];

  const [selectedSizeIdx, setSelectedSizeIdx] = useState(0);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState("notes");

  const isWishlisted = wishlist.includes(product.id);

  const currentSize = sizes[selectedSizeIdx] || sizes[0];
  const currentImage = images[selectedImageIdx] || images[0];
  const outOfStock = isVariantOutOfStock(product, currentSize);
  const currency = catalog?.brand?.currency || "SGD";

  const categorySlug = (product.category || "perfumes").toLowerCase();
  const categoryLabel = categorySlug.replace(/-/g, " ").toUpperCase();

  const cleanScentFamily =
    product.scentFamily && !/^not specified$/i.test(product.scentFamily)
      ? product.scentFamily
      : "";
  const eyebrowLead =
    cleanScentFamily ||
    product.tag ||
    (product.brand && product.brand !== "GN Juzzi" ? product.brand : "SIGNATURE");
  const eyebrow = `${eyebrowLead.toUpperCase()} • ${categoryLabel}${
    product.sku ? ` • ${product.sku}` : ""
  }`;

  const topNote = product.notes?.[0] || "Bright Botanical Citrus";
  const heartNote = product.notes?.[1] || "Warm Floral Heart";
  const baseNote = product.notes?.[2] || "Velvet Woods & Musk";

  const siblingVariations = (catalog?.products || []).filter(
    (p) => p.baseName && p.baseName === product.baseName && p.variation
  );

  const seenRelatedBase = new Set([product.baseName || product.name]);
  const relatedProducts = (catalog?.products || [])
    .filter((p) => {
      if (p.id === product.id) return false;
      if ((p.category || "").toLowerCase() !== categorySlug) return false;
      const key = p.baseName || p.name;
      if (seenRelatedBase.has(key)) return false;
      seenRelatedBase.add(key);
      return true;
    })
    .slice(0, 6);

  const handleAddToBag = () => {
    if (outOfStock) return;
    onAddToCart({
      id: `${product.id}-${currentSize.ml}`,
      productId: product.id,
      sku: product.sku,
      slug: getProductSlug(product),
      name: product.name,
      ml: currentSize.ml,
      price: currentSize.price ?? product.price,
      image: currentImage,
      qty: quantity,
      inStock: !outOfStock,
    });
  };

  const productFaqs = getProductFaqs(product, currentSize, currency, outOfStock);
  const productSlugValue = getProductSlug(product);
  const productBreadcrumbs = [
    { name: "Home", item: `${SEO_DEFAULTS.siteUrl}/` },
    { name: "Products", item: `${SEO_DEFAULTS.siteUrl}/shop` },
    {
      name: categorySlug.replace(/-/g, " "),
      item: `${SEO_DEFAULTS.siteUrl}/shop/${categorySlug}`,
    },
    {
      name: product.name,
      item: `${SEO_DEFAULTS.siteUrl}/product/${productSlugValue}`,
    },
  ];
  const productDescription = (
    product.description ||
    `Shop ${product.name} (${currentSize.ml || "Signature"}) by ${product.brand || "GN Juzzi Perfumeries"} in Singapore. Authentic artisanal perfume crafted for lasting wear.`
  ).slice(0, 160);

  return (
    <main className="product-detail-page">
      <SEO
        title={`${product.name} | GN Juzzi Perfumeries Singapore`}
        description={productDescription}
        keywords={`${product.name}, ${product.brand || "GN Juzzi"}, ${product.category || "Perfumes"}, ${cleanScentFamily || "Artisanal Fragrance"}, buy perfume Singapore`}
        h1={product.name}
        ogImage={currentImage}
        ogType="product"
        breadcrumbs={productBreadcrumbs}
        productSchema={{
          id: product.id,
          sku: product.sku,
          name: product.name,
          image: currentImage,
          description: productDescription,
          brand: product.brand || "GN Juzzi Perfumeries",
          category: product.category || "Perfumes",
          currency,
          price: currentSize.price ?? product.price,
          inStock: !outOfStock,
        }}
        faqItems={productFaqs}
      />
      {/* Breadcrumb Bar */}
      <div className="container product-breadcrumb-wrap">
        <nav className="product-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">HOME</Link>
          <span aria-hidden="true">|</span>
          <Link to="/shop">PRODUCTS</Link>
          <span aria-hidden="true">|</span>
          <Link to={`/shop/${categorySlug}`}>{categoryLabel}</Link>
          <span aria-hidden="true">|</span>
          <span className="product-breadcrumb-current">
            {product.name.toUpperCase()}
          </span>
        </nav>
      </div>

      {/* Upper Two-Column Product Showcase */}
      <section className="product-showcase-section">
        <div className="container">
          <div className="product-showcase-grid">
            {/* Left Column: Bottle Visuals */}
            <motion.div
              className="product-gallery-col"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="product-main-frame">
                <img
                  src={currentImage}
                  alt={product.name}
                  loading="lazy"
                  onError={handleProductImageError}
                />
              </div>

              {images.length > 1 && (
                <div className="product-thumbs" role="list" aria-label="Product angles">
                  {images.map((imgSrc, idx) => (
                    <button
                      key={`${imgSrc}-${idx}`}
                      type="button"
                      className={`product-thumb-btn ${
                        idx === selectedImageIdx ? "active" : ""
                      }`}
                      onClick={() => setSelectedImageIdx(idx)}
                      aria-label={`View image ${idx + 1}`}
                    >
                      <img
                        src={imgSrc}
                        alt={`${product.name} view ${idx + 1}`}
                        loading="lazy"
                        onError={handleProductImageError}
                      />
                    </button>
                  ))}
                </div>
              )}
            </motion.div>

            {/* Right Column: Details, Size Pills, Stepper, Notes Tabs */}
            <motion.div
              className="product-info-col"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="product-detail-eyebrow">{eyebrow}</span>
              <h1 className="product-detail-title">{product.name}</h1>

              <div className="product-detail-price-row">
                <span className="product-detail-price">
                  {currency} ${currentSize.price}
                </span>
                <span className="product-detail-volume">
                  {currentSize.ml.toUpperCase()} • Small-Batch Artisanal Blend
                </span>
              </div>

              <p className="product-detail-desc">
                {product.description ||
                  `Authentic ${product.brand || "GN Juzzi"} fragrance creation blended for lasting presence and daily wear.`}
              </p>

              {/* Sibling Variations (when Excel product has multiple variations) */}
              {siblingVariations.length > 1 && (
                <div className="product-option-block">
                  <span className="product-option-label">Select Variation</span>
                  <div className="product-size-pills" aria-label="Product variations">
                    {siblingVariations.map((variant) => {
                      const isCurrent = variant.id === product.id;
                      return (
                        <Link
                          key={variant.id}
                          to={`/product/${getProductSlug(variant)}`}
                          className={`product-size-pill ${isCurrent ? "active" : ""}`}
                        >
                          {variant.variation}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Size Selector Pills */}
              <div className="product-option-block">
                <span className="product-option-label">Select Volume</span>
                <div className="product-size-pills" role="radiogroup" aria-label="Bottle size">
                  {sizes.map((size, idx) => (
                    <button
                      key={size.ml}
                      type="button"
                      role="radio"
                      aria-checked={idx === selectedSizeIdx}
                      className={`product-size-pill ${
                        idx === selectedSizeIdx ? "active" : ""
                      }`}
                      onClick={() => setSelectedSizeIdx(idx)}
                    >
                      {String(size.ml).toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantity Stepper + ADD TO BAG */}
              <div className="product-purchase-row">
                <div className="product-qty-stepper" aria-label="Quantity">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1 || outOfStock}
                  >
                    <Minus size={15} />
                  </button>
                  <span>{quantity}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQuantity((q) => q + 1)}
                    disabled={outOfStock}
                  >
                    <Plus size={15} />
                  </button>
                </div>

                <button
                  type="button"
                  className="product-add-bag-btn"
                  disabled={outOfStock}
                  onClick={handleAddToBag}
                >
                  <ShoppingBag size={17} />
                  <span>{outOfStock ? "OUT OF STOCK" : "ADD TO BAG"}</span>
                </button>

                <button
                  type="button"
                  className={`product-wishlist-btn ${isWishlisted ? "active" : ""}`}
                  aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
                  aria-pressed={isWishlisted}
                  onClick={() => onToggleWishlist?.(product.id)}
                >
                  <Heart size={18} fill={isWishlisted ? "currentColor" : "none"} />
                </button>
              </div>

              {/* Fragrance Notes & Details Tabs */}
              <div className="product-details-tabs">
                <div className="product-tabs-header" role="tablist" aria-label="Product details">
                  {DETAIL_TABS.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={activeTab === tab.id}
                      className={`product-tab-btn ${
                        activeTab === tab.id ? "active" : ""
                      }`}
                      onClick={() => setActiveTab(tab.id)}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <AnimatePresence mode="wait">
                  {activeTab === "notes" && (
                    <motion.div
                      key="notes"
                      className="product-tab-panel"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="notes-breakdown-grid">
                        <div className="note-tier-card">
                          <span className="note-tier-label">Top Notes</span>
                          <p className="note-tier-value">{topNote}</p>
                        </div>
                        <div className="note-tier-card">
                          <span className="note-tier-label">Heart Notes</span>
                          <p className="note-tier-value">{heartNote}</p>
                        </div>
                        <div className="note-tier-card">
                          <span className="note-tier-label">Base Notes</span>
                          <p className="note-tier-value">{baseNote}</p>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {activeTab === "longevity" && (
                    <motion.div
                      key="longevity"
                      className="product-tab-panel"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="detail-info-list">
                        <div className="detail-info-row">
                          <Sparkles size={16} aria-hidden="true" />
                          <span>
                            Hand-blended in small batches at our Singapore studio using concentrated aromatic oils.
                          </span>
                        </div>
                        <div className="detail-info-row">
                          <Clock size={16} aria-hidden="true" />
                          <span>
                            Long-lasting skin projection (6–8+ hours), balanced for tropical humidity.
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {activeTab === "delivery" && (
                    <motion.div
                      key="delivery"
                      className="product-tab-panel"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="detail-info-list">
                        <div className="detail-info-row">
                          <Truck size={16} aria-hidden="true" />
                          <span>
                            Complimentary Singapore courier delivery on orders above SGD $120.
                          </span>
                        </div>
                        <div className="detail-info-row">
                          <Sparkles size={16} aria-hidden="true" />
                          <span>
                            Studio collection available at 1 Syed Alwi Rd, #05-01 Song Lin Building.
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Scannable Specs Grid for AEO / Quick Reference */}
              <dl className="product-quick-specs" aria-label="Fragrance specifications">
                <div>
                  <dt>House / Brand</dt>
                  <dd>{product.brand || "GN Juzzi"}</dd>
                </div>
                <div>
                  <dt>Category</dt>
                  <dd>{categoryLabel}</dd>
                </div>
                <div>
                  <dt>Selected Size</dt>
                  <dd>{String(currentSize.ml || "Standard").toUpperCase()}</dd>
                </div>
                {cleanScentFamily && (
                  <div>
                    <dt>Scent Family</dt>
                    <dd>{cleanScentFamily}</dd>
                  </div>
                )}
                <div>
                  <dt>Availability</dt>
                  <dd>{outOfStock ? "Out of Stock" : "In Stock (Singapore)"}</dd>
                </div>
                <div>
                  <dt>SKU</dt>
                  <dd>{product.sku || product.id}</dd>
                </div>
              </dl>
            </motion.div>
          </div>
        </div>
      </section>

      <div className="section-divider" aria-hidden="true" />

      <div className="container">
        <FaqSection
          items={productFaqs}
          eyebrow="PRODUCT QUESTIONS"
          title="Fragrance Care, Availability & Delivery"
          compact
        />
      </div>

      <div className="section-divider" aria-hidden="true" />

      {/* Lower Section: You May Also Like */}
      {relatedProducts.length > 0 && (
        <section className="related-products-section">
          <div className="container">
            <div className="related-header">
              <div>
                <span className="eyebrow">YOU MAY ALSO LIKE</span>
                <h2 className="related-title">More Fragrances to Explore</h2>
              </div>

              <Link to="/shop/perfumes" className="related-view-all">
                <span>View All Perfumes</span>
                <ArrowRight size={16} />
              </Link>
            </div>

            <div className="related-grid">
              {relatedProducts.map((item, idx) => {
                const firstSize = item.sizes?.[0] || {
                  ml: item.ml || item.variation || "Standard",
                  price: item.price,
                };
                const slug = getProductSlug(item);
                const imageUrl = resolveProductImage(item);
                return (
                  <motion.article
                    key={item.id}
                    className="related-card"
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      duration: 0.35,
                      delay: Math.min(idx * 0.04, 0.2),
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    <Link
                      to={`/product/${slug}`}
                      className="related-card-media"
                      aria-label={item.name}
                    >
                      <img
                        src={imageUrl}
                        alt={item.name}
                        loading="lazy"
                        onError={handleProductImageError}
                      />
                    </Link>

                    <div className="related-card-body">
                      <Link to={`/product/${slug}`} className="related-card-name">
                        <h3>{item.name}</h3>
                      </Link>
                      {firstSize && (
                        <span className="related-card-size">
                          {String(firstSize.ml).toUpperCase()}
                        </span>
                      )}

                      {firstSize && (
                        <div className="related-card-footer">
                          <span className="related-card-price">
                            {currency} ${firstSize.price ?? item.price}
                          </span>
                          <button
                            type="button"
                            className="related-add-btn"
                            onClick={() =>
                              onAddToCart({
                                id: `${item.id}-${firstSize.ml}`,
                                productId: item.id,
                                sku: item.sku,
                                slug,
                                name: item.name,
                                ml: firstSize.ml,
                                price: firstSize.price ?? item.price,
                                image: imageUrl,
                                inStock: item.inStock !== false,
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
            </div>
          </div>
        </section>
      )}
    </main>
  );
}

export default function ProductDetail({
  catalog,
  wishlist = [],
  onToggleWishlist,
  onAddToCart,
}) {
  const { productSlug } = useParams();

  if (!catalog) return null;

  const product = findProductBySlug(catalog.products || [], productSlug);

  if (!product) {
    const notFoundSeo = getSeoForRoute("/product/:productSlug");
    return (
      <main className="product-detail-page">
        <SEO
          title="Fragrance Not Found | GN Juzzi Perfumeries"
          description={notFoundSeo.description}
          robots="noindex, nofollow"
        />
        <div className="container product-not-found">
          <span className="product-detail-eyebrow">FRAGRANCE NOT FOUND</span>
          <h1>{notFoundSeo.h1}</h1>
          <p>
            Explore our full collection of small-batch artisanal perfumes and
            signature creations.
          </p>
          <Link to="/shop/perfumes" className="btn-primary">
            Browse Perfumes
          </Link>
        </div>
      </main>
    );
  }

  return (
    <ProductDetailContent
      key={getProductSlug(product)}
      catalog={catalog}
      product={product}
      wishlist={wishlist}
      onToggleWishlist={onToggleWishlist}
      onAddToCart={onAddToCart}
    />
  );
}
