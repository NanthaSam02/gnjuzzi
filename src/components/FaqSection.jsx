import { useState } from "react";
import { ChevronDown } from "lucide-react";
import "./FaqSection.css";

export default function FaqSection({
  items = [],
  eyebrow = "FREQUENTLY ASKED QUESTIONS",
  title = "Quick Answers",
  compact = false,
}) {
  const [openIndex, setOpenIndex] = useState(0);

  if (!Array.isArray(items) || items.length === 0) return null;

  return (
    <section
      className={`gn-faq-section ${compact ? "is-compact" : ""}`}
      aria-label={title}
    >
      <div className={compact ? "" : "container"}>
        <div className="gn-faq-header">
          <span className="gn-faq-eyebrow">{eyebrow}</span>
          <h2 className="gn-faq-title">{title}</h2>
        </div>

        <div className="gn-faq-list">
          {items.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.question}
                className={`gn-faq-item ${isOpen ? "is-open" : ""}`}
              >
                <button
                  type="button"
                  className="gn-faq-trigger"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                >
                  <span className="gn-faq-q">{item.question}</span>
                  <ChevronDown
                    size={18}
                    className={`gn-faq-chevron ${isOpen ? "rotated" : ""}`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div className="gn-faq-panel">
                    <p>{item.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
