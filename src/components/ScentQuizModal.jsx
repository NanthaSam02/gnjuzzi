import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, Sparkles, ShoppingBag, RotateCcw } from "lucide-react";
import { resolveProductImage, isVariantOutOfStock } from "../data/products";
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

export default function ScentQuizModal({
  isOpen,
  onClose,
  products = [],
  currency = "SGD",
  onAddToCart,
}) {
  const [stepIdx, setStepIdx] = useState(0);
  const [answers, setAnswers] = useState([]);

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

  const purchasablePerfumes = products.filter(
    (p) => !isVariantOutOfStock(p) && (p.category || "").toLowerCase() === "perfumes"
  );
  const candidates = purchasablePerfumes.length ? purchasablePerfumes : products;

  const getRecommendation = () => {
    if (!candidates.length) return null;

    const tally = answers.reduce((acc, key) => {
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});

    const topProfile = Object.entries(tally).sort((a, b) => b[1] - a[1])[0]?.[0];

    if (topProfile === "oud") {
      return (
        candidates.find((p) =>
          /oud|amber|saffron|spicy/i.test(`${p.name} ${p.scentFamily || ""}`)
        ) || candidates[0]
      );
    }
    if (topProfile === "fresh") {
      return (
        candidates.find((p) =>
          /fresh|aquatic|citrus|neroli|mint|aqua/i.test(
            `${p.name} ${p.scentFamily || ""}`
          )
        ) || candidates[0]
      );
    }
    if (topProfile === "floral") {
      return (
        candidates.find((p) =>
          /floral|jasmine|rose|musk/i.test(`${p.name} ${p.scentFamily || ""}`)
        ) || candidates[0]
      );
    }
    return candidates[0];
  };

  const isResult = stepIdx >= QUESTIONS.length;
  const currentQ = QUESTIONS[stepIdx];
  const recommended = isResult ? getRecommendation() : null;
  const defaultSize = recommended?.sizes?.[1] ||
    recommended?.sizes?.[0] || {
      ml: recommended?.ml || recommended?.variation || "Standard",
      price: recommended?.price || 0,
    };

  const handleAddRecommended = () => {
    if (!recommended || !defaultSize) return;
    onAddToCart({
      id: `${recommended.id}-${defaultSize.ml}`,
      productId: recommended.id,
      sku: recommended.sku,
      slug: recommended.slug,
      name: recommended.name,
      ml: defaultSize.ml,
      price: defaultSize.price ?? recommended.price,
      image: resolveProductImage(recommended),
      inStock: recommended.inStock !== false,
    });
    handleClose();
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
              <button type="button" className="icon-btn" onClick={handleClose} aria-label="Close quiz">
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
              recommended && (
                <div className="quiz-result">
                  <span className="quiz-progress">YOUR MATCHING SCENT</span>
                  <h3>{recommended.name}</h3>
                  <p>{recommended.description}</p>

                  <div className="quiz-result-card">
                    <img src={resolveProductImage(recommended)} alt={recommended.name} />
                    <div>
                      <strong>
                        {defaultSize.ml} • {currency} ${defaultSize.price}
                      </strong>
                      <div className="quiz-notes-row">
                        {recommended.notes.map((n) => (
                          <span key={n}>{n}</span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="quiz-result-actions">
                    <button type="button" className="btn-primary" onClick={handleAddRecommended}>
                      <ShoppingBag size={17} />
                      <span>Add Match to Bag</span>
                    </button>
                    <button type="button" className="btn-secondary" onClick={resetQuiz}>
                      <RotateCcw size={16} />
                      <span>Retake</span>
                    </button>
                  </div>
                </div>
              )
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}