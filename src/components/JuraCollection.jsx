import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingBag, MapPin } from "lucide-react";
import "./JuraCollection.css";

export default function JuraCollection({ items, currency, onAddToCart }) {
  const [activeId, setActiveId] = useState(items?.[0]?.id || "arab-street");

  if (!items || items.length === 0) return null;

  const current = items.find((item) => item.id === activeId) || items[0];

  const handleAdd = () => {
    onAddToCart({
      id: `${current.id}-${current.ml}`,
      productId: current.id,
      name: current.title,
      ml: current.ml,
      price: current.price,
      image: current.image,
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
            {items.map((item) => {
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
              <img src={current.image} alt={current.title} loading="lazy" />
            </div>

            <div className="jura-info">
              <span className="jura-location-tag">
                SINGAPORE EDITION • {current.city.toUpperCase()}
              </span>
              <h3 className="jura-title">{current.title}</h3>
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

                <button type="button" className="btn-primary" onClick={handleAdd}>
                  <ShoppingBag size={17} />
                  <span>Add to Bag</span>
                </button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}