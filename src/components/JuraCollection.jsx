import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingBag, MapPin } from "lucide-react";
import {
  getProductSlug,
  resolveProductImage,
  handleProductImageError,
} from "../data/products";
import "./JuraCollection.css";

const CITY_PATTERNS = {
  "arab-street": /arab\s*stre+t/i,
  "little-india": /little\s*india/i,
  "china-town": /china\s*town/i,
  "marina-bay": /marina\s*bay/i,
};

export default function JuraCollection({
  items = [],
  products = [],
  currency = "SGD",
  onAddToCart,
}) {
  const resolvedItems = useMemo(() => {
    const juraSetFallback = products.find((p) => /jura singapore edition/i.test(p.name));

    return (items || []).map((tab) => {
      const pattern = CITY_PATTERNS[tab.id];
      const matched =
        (pattern &&
          products.find((p) =>
            pattern.test(`${p.variation || ""} ${p.name || ""}`)
          )) ||
        juraSetFallback;

      if (!matched) {
        return {
          ...tab,
          productId: tab.id,
          sku: "",
          slug: "",
          inStock: true,
        };
      }

      return {
        ...tab,
        productId: matched.id,
        sku: matched.sku || "",
        slug: getProductSlug(matched),
        title: matched.name,
        subtitle: matched.scentFamily
          ? `${matched.scentFamily} • ${tab.subtitle}`
          : tab.subtitle,
        ml: matched.ml || tab.ml || "15ML",
        price: matched.price ?? tab.price,
        image: resolveProductImage(matched),
        inStock: matched.inStock !== false,
      };
    });
  }, [items, products]);

  const [activeId, setActiveId] = useState(
    () => resolvedItems[0]?.id || "arab-street"
  );

  if (!resolvedItems.length) return null;

  const current =
    resolvedItems.find((item) => item.id === activeId) || resolvedItems[0];

  const handleAdd = () => {
    onAddToCart({
      id: `${current.productId}-${current.ml}`,
      productId: current.productId,
      sku: current.sku,
      slug: current.slug,
      name: current.title,
      ml: current.ml,
      price: current.price,
      image: current.image,
      inStock: current.inStock,
    });
  };

  return (
    <section className="jura-section">
      <div className="container">
        <div className="jura-header">
          <div>
            <span className="eyebrow">NEW PRODUCT LAUNCH</span>
            <h2 className="section-title">JURA Heritage Collection</h2>
          </div>

          <div className="jura-tabs" role="tablist" aria-label="Jura Heritage Locations">
            {resolvedItems.map((item) => {
              const isActive = item.id === current.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`jura-tab ${isActive ? "active" : ""}`}
                  onClick={() => setActiveId(item.id)}
                >
                  <MapPin size={14} />
                  <span>{item.city}</span>
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            className="jura-stage"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="jura-visual">
              {current.slug ? (
                <Link to={`/product/${current.slug}`} aria-label={current.title}>
                  <img
                    src={current.image}
                    alt={current.title}
                    loading="lazy"
                    onError={handleProductImageError}
                  />
                </Link>
              ) : (
                <img
                  src={current.image}
                  alt={current.title}
                  loading="lazy"
                  onError={handleProductImageError}
                />
              )}
            </div>

            <div className="jura-info">
              <span className="jura-location-tag">
                SINGAPORE EDITION • {current.city.toUpperCase()}
              </span>
              <h3 className="jura-title">
                {current.slug ? (
                  <Link
                    to={`/product/${current.slug}`}
                    style={{ color: "inherit", textDecoration: "none" }}
                  >
                    {current.title}
                  </Link>
                ) : (
                  current.title
                )}
              </h3>
              <p className="jura-subtitle">{current.subtitle}</p>

              <div className="jura-notes">
                {current.notes.map((n) => (
                  <span key={n} className="jura-note-badge">
                    {n}
                  </span>
                ))}
              </div>

              <div className="jura-footer-row">
                <div className="jura-price-box">
                  <span className="jura-ml">{current.ml}</span>
                  <strong className="jura-price">
                    {currency} ${current.price}
                  </strong>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
                  {current.slug && (
                    <Link
                      to={`/product/${current.slug}`}
                      className="btn-secondary"
                      style={{ borderColor: "rgba(251, 249, 245, 0.35)", color: "#fbf9f5" }}
                    >
                      View Details
                    </Link>
                  )}
                  <button
                    type="button"
                    className="btn-primary"
                    disabled={!current.inStock}
                    onClick={handleAdd}
                  >
                    <ShoppingBag size={17} />
                    <span>{current.inStock ? "Add to Bag" : "Out of Stock"}</span>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}