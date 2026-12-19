import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  Sparkles,
  ShoppingBag,
  RotateCcw,
  ArrowRight,
} from "lucide-react";
import {
  products as allCatalogProducts,
  getProductSlug,
  resolveProductImage,
  handleProductImageError,
  isVariantOutOfStock,
} from "../data/products";
import "./ScentQuizModal.css";

const QUESTIONS = [
  {
    id: "mood",
    question: "What mood do you want your scent to carry?",
    options: [
      { label: "Bold, warm & evening-ready", score: "oud" },
      { label: "Fresh, airy & daytime crisp", score: "fresh" },
      { label: "Soft floral, sweet & comforting", score: "floral" },
    ],
  },
  {
    id: "setting",
    question: "Where will you wear or use this most?",
    options: [
      { label: "Special nights & events", score: "oud" },
      { label: "Daily work / tropical weather", score: "fresh" },
      { label: "Personal space & relaxed days", score: "floral" },
    ],
  },
  {
    id: "vibe",
    question: "Which aroma family pulls you in first?",
    options: [
      { label: "Rich woods, amber & spice", score: "oud" },
      { label: "Citrus, tea & clean greens", score: "fresh" },
      { label: "Jasmine, blossom & soft musk", score: "floral" },
    ],
  },
];

const PROFILE_META = {
  oud: {
    label: "Rich Woody, Amber & Spiced",
    regex: /\b(oud|oudh|wood|woody|amber|spice|spicy|saffron|oriental|tobacco|cedar|sandal)\b/gi,
  },
  fresh: {
    label: "Crisp Fresh, Citrus & Aquatic",
    regex: /\b(fresh|citrus|aquatic|aqua|mint|green|tea|bergamot|neroli|aromatic|fruity)\b/gi,
  },
  floral: {
    label: "Soft Floral, Sweet & Musky",
    regex: /\b(floral|sweet|vanilla|musk|musky|jasmine|rose|powdery|gourmand|choco)\b/gi,
  },
};

function getScentTags(product) {
  if (Array.isArray(product?.notes) && product.notes.length) {
    return product.notes.slice(0, 3);
  }
  const fam = product?.scentFamily || "";
  if (!fam || /^not specified$/i.test(fam.trim())) {
    return product?.brand ? [product.brand] : [];
  }
  return fam
    .split(/,|&|\band\b/i)
    .map((s) => s.replace(/\.$/, "").trim())
    .filter(Boolean)
    .slice(0, 3);
}

function getRecommendations(sourceList, answers) {
  const inStockAll = (sourceList || []).filter((p) => !isVariantOutOfStock(p));
  const perfumesFirst = inStockAll.filter(
    (p) => (p.category || "").toLowerCase() === "perfumes"
  );
  const pool = perfumesFirst.length ? perfumesFirst : inStockAll;
  if (!pool.length) return [];

  const tally = answers.reduce((acc, key) => {
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  const rankedProfiles = Object.entries(tally)
    .sort((a, b) => b[1] - a[1])
    .map(([key]) => key);

  const primaryProfile = rankedProfiles[0] || "oud";
  const primaryRegex = PROFILE_META[primaryProfile]?.regex || PROFILE_META.oud.regex;

  const scored = pool.map((item, idx) => {
    const text = `${item.scentFamily || ""} ${item.name || ""} ${item.description || ""}`;
    const primaryHits = (text.match(primaryRegex) || []).length;
    const secondaryHits = rankedProfiles.slice(1).reduce((sum, key) => {
      const re = PROFILE_META[key]?.regex;
      return sum + (re ? (text.match(re) || []).length : 0);
    }, 0);
    const score = primaryHits * 10 + secondaryHits * 3;
    return { item, score, idx };
  });

  scored.sort((a, b) => b.score - a.score || a.idx - b.idx);

  const picked = [];
  const usedBases = new Set();
  for (const entry of scored) {
    if (picked.length >= 3) break;
    const baseKey = (entry.item.baseName || entry.item.name || "").toLowerCase();
    if (usedBases.has(baseKey)) continue;
    usedBases.add(baseKey);
    picked.push(entry.item);
  }

  // Safe fallback: top 3 in-stock products if strict uniqueness left fewer than 3
  if (picked.length < 3) {
    for (const item of inStockAll) {
      if (picked.length >= 3) break;
      if (!picked.some((p) => p.id === item.id)) {
        picked.push(item);
      }
    }
  }

  return picked;
}

export default function ScentQuizModal({
  isOpen,
  onClose,
  products = [],
  currency = "SGD",
  onAddToCart,
}) {
  const [stepIdx, setStepIdx] = useState(0);
  const [answers, setAnswers] = useState([]);

  const sourceProducts = useMemo(
    () => (Array.isArray(products) && products.length ? products : allCatalogProducts),
    [products]
  );

  const resetQuiz = () => {
    setStepIdx(0);
    setAnswers([]);
  };

  const handleClose = () => {
    resetQuiz();
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setStepIdx(0);
        setAnswers([]);
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  const handleSelect = (score) => {
    const nextAnswers = [...answers, score];
    setAnswers(nextAnswers);

    if (stepIdx + 1 < QUESTIONS.length) {
      setStepIdx(stepIdx + 1);
    } else {
      setStepIdx(QUESTIONS.length);
    }
  };

  const isResult = stepIdx >= QUESTIONS.length;
  const currentQ = QUESTIONS[stepIdx];

  const recommendations = useMemo(
    () => (isResult ? getRecommendations(sourceProducts, answers) : []),
    [isResult, sourceProducts, answers]
  );

  const dominantProfile = useMemo(() => {
    const tally = answers.reduce((acc, key) => {
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});
    const topKey = Object.entries(tally).sort((a, b) => b[1] - a[1])[0]?.[0];
    return PROFILE_META[topKey]?.label || "Curated Atelier Picks";
  }, [answers]);

  const handleAddItem = (item) => {
    const sizeLabel = item?.ml || item?.sizes?.[0]?.ml || item?.variation || "Standard";
    const priceVal = Number(item?.price ?? item?.sizes?.[0]?.price ?? 0);
    onAddToCart({
      id: `${item.id}-${sizeLabel}`,
      productId: item.id,
      sku: item.sku,
      slug: getProductSlug(item),
      name: item.name,
      ml: sizeLabel,
      price: priceVal,
      image: resolveProductImage(item),
      inStock: item.inStock !== false,
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="quiz-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
          />

          <motion.div
            className="quiz-modal"
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.25 }}
            role="dialog"
            aria-modal="true"
            aria-label="Scent Personality Quiz"
          >
            <div className="quiz-top">
              <span className="quiz-badge">
                <Sparkles size={14} />
                SCENT PERSONALITY QUIZ
              </span>
              <button
                type="button"
                className="icon-btn"
                onClick={handleClose}
                aria-label="Close quiz"
              >
                <X size={20} />
              </button>
            </div>

            {!isResult ? (
              <div className="quiz-body">
                <span className="quiz-progress">
                  Question {stepIdx + 1} of {QUESTIONS.length}
                </span>
                <h3>{currentQ.question}</h3>

                <div className="quiz-options">
                  {currentQ.options.map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      className="quiz-option-btn"
                      onClick={() => handleSelect(opt.score)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="quiz-result">
                <span className="quiz-progress">
                  YOUR MATCHING SCENTS • {dominantProfile.toUpperCase()}
                </span>
                <h3>Recommended For You</h3>
                <p>
                  Handpicked from our atelier collection to match your aroma
                  preferences.
                </p>

                {recommendations.length === 0 ? (
                  <p className="quiz-empty-note">
                    No catalog products loaded yet. Browse the shop to explore all scents.
                  </p>
                ) : (
                  <div className="quiz-results-list">
                    {recommendations.map((item) => {
                      const slug = getProductSlug(item);
                      const sizeLabel =
                        item.ml || item.sizes?.[0]?.ml || item.variation || "Standard";
                      const priceVal = Number(
                        item.price ?? item.sizes?.[0]?.price ?? 0
                      )
                        .toFixed(2)
                        .replace(/\.00$/, "");
                      const tags = getScentTags(item);

                      return (
                        <div key={item.id} className="quiz-result-card">
                          <Link
                            to={`/product/${slug}`}
                            className="quiz-result-thumb"
                            onClick={handleClose}
                            aria-label={item.name}
                          >
                            <img
                              src={resolveProductImage(item)}
                              alt={item.name}
                              loading="lazy"
                              onError={handleProductImageError}
                            />
                          </Link>

                          <div className="quiz-result-info">
                            <Link
                              to={`/product/${slug}`}
                              className="quiz-result-title-link"
                              onClick={handleClose}
                            >
                              <h4>{item.name}</h4>
                            </Link>
                            <strong className="quiz-result-price">
                              {sizeLabel} • {item.currency || currency} ${priceVal}
                            </strong>
                            {tags.length > 0 && (
                              <div className="quiz-notes-row">
                                {tags.map((n) => (
                                  <span key={n}>{n}</span>
                                ))}
                              </div>
                            )}

                            <div className="quiz-card-links">
                              <Link
                                to={`/product/${slug}`}
                                className="quiz-view-link"
                                onClick={handleClose}
                              >
                                <span>View Product</span>
                                <ArrowRight size={13} />
                              </Link>

                              <button
                                type="button"
                                className="quiz-card-add-btn"
                                onClick={() => handleAddItem(item)}
                              >
                                <ShoppingBag size={13} />
                                <span>Add to Bag</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="quiz-result-actions">
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={resetQuiz}
                  >
                    <RotateCcw size={16} />
                    <span>Retake Quiz</span>
                  </button>
                  <Link
                    to="/shop/perfumes"
                    className="btn-primary"
                    onClick={handleClose}
                  >
                    <span>Explore All Perfumes</span>
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
