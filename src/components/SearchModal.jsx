import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Search, X, ShoppingBag, ArrowRight } from "lucide-react";
import "./SearchModal.css";

const QUICK_NOTES = ["Oud", "Jasmine", "Saffron", "Bergamot", "Sandalwood"];

export default function SearchModal({
  isOpen,
  onClose,
  catalog,
  onAddToCart,
}) {
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setQuery("");
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  const handleClose = () => {
    setQuery("");
    onClose();
  };

  const searchableItems = useMemo(() => {
    if (!catalog) return [];

    const products = (catalog.products || []).map((p) => {
      const defaultSize = p.sizes?.[0] || { ml: "50ml", price: 0 };
      return {
        id: `${p.id}-${defaultSize.ml}`,
        productId: p.id,
        name: p.name,
        category: p.category,
        description: p.description,
        notes: p.notes || [],
        ml: defaultSize.ml,
        price: defaultSize.price,
        image: p.image,
      };
    });

    const jura = (catalog.juraCollection || []).map((j) => ({
      id: `${j.id}-${j.ml}`,
      productId: j.id,
      name: j.title,
      category: "JURA Heritage",
      description: j.subtitle,
      notes: j.notes || [],
      ml: j.ml,
      price: j.price,
      image: j.image,
    }));

    return [...products, ...jura];
  }, [catalog]);

  const trimmed = query.trim().toLowerCase();

  const results = useMemo(() => {
    if (!trimmed) return searchableItems.slice(0, 4);
    return searchableItems.filter(
      (item) =>
        item.name.toLowerCase().includes(trimmed) ||
        item.category.toLowerCase().includes(trimmed) ||
        item.description.toLowerCase().includes(trimmed) ||
        item.notes.some((note) => note.toLowerCase().includes(trimmed))
    );
  }, [searchableItems, trimmed]);

  const currency = catalog?.brand?.currency || "SGD";

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="search-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
          />

          <motion.div
            className="search-overlay"
            initial={{ opacity: 0, y: -16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label="Search fragrances and notes"
          >
            <div className="search-input-row">
              <Search size={19} className="search-lead-icon" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by fragrance name or note (e.g. Oud, Jasmine, Saffron, Bergamot)..."
                aria-label="Search fragrances by name or note"
                autoFocus
              />
              <button
                type="button"
                className="icon-btn"
                onClick={handleClose}
                aria-label="Close search"
              >
                <X size={20} />
              </button>
            </div>

            <div className="search-quick-row">
              <span className="search-quick-label">Popular notes:</span>
              <div className="search-quick-pills">
                {QUICK_NOTES.map((note) => (
                  <button
                    key={note}
                    type="button"
                    className={`search-note-pill ${
                      trimmed === note.toLowerCase() ? "active" : ""
                    }`}
                    onClick={() =>
                      setQuery((prev) =>
                        prev.trim().toLowerCase() === note.toLowerCase() ? "" : note
                      )
                    }
                  >
                    {note}
                  </button>
                ))}
              </div>
            </div>

            <div className="search-results-area">
              <div className="search-results-meta">
                <span>
                  {trimmed
                    ? `${results.length} ${results.length === 1 ? "match" : "matches"} for “${query.trim()}”`
                    : "Featured Scents"}
                </span>
                <Link
                  to="/shop"
                  className="search-shop-link"
                  onClick={handleClose}
                >
                  <span>Browse Shop</span>
                  <ArrowRight size={14} />
                </Link>
              </div>

              {results.length === 0 ? (
                <div className="search-empty">
                  <p>No scents matched “{query.trim()}”.</p>
                  <span>Try searching for Oud, Jasmine, Saffron, Bergamot, or Fig.</span>
                </div>
              ) : (
                <div className="search-results-list">
                  {results.map((item) => (
                    <div key={item.id} className="search-result-item">
                      <img src={item.image} alt={item.name} />
                      <div className="search-result-info">
                        <span className="search-result-cat">{item.category}</span>
                        <h4>{item.name}</h4>
                        <div className="search-result-notes">
                          {item.notes.map((n) => (
                            <span key={n}>{n}</span>
                          ))}
                        </div>
                      </div>
                      <div className="search-result-actions">
                        <span className="search-result-price">
                          {item.ml} • {currency} ${item.price}
                        </span>
                        <button
                          type="button"
                          className="search-add-btn"
                          onClick={() =>
                            onAddToCart({
                              id: item.id,
                              productId: item.productId,
                              name: item.name,
                              ml: item.ml,
                              price: item.price,
                              image: item.image,
                            })
                          }
                        >
                          <ShoppingBag size={14} />
                          <span>Add to Bag</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
