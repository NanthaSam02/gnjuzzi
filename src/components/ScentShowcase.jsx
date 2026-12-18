import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Sparkles, ArrowRight } from "lucide-react";
import {
  getProductSlug,
  resolveProductImage,
  handleProductImageError,
} from "../data/products";
import "./ScentShowcase.css";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      delay: i * 0.1,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
};

export default function ScentShowcase({
  steps,
  signature,
  products = [],
  currency = "SGD",
  onOpenQuiz,
}) {
  if (!steps || !signature) return null;

  const spotlightProduct =
    products.find((p) => /gn jasmine.*50ml/i.test(p.name)) ||
    products.find((p) => /gn jasmine/i.test(p.name)) ||
    products.find((p) => (p.category || "").toLowerCase() === "perfumes") ||
    null;

  const spotlightSlug = spotlightProduct ? getProductSlug(spotlightProduct) : "";
  const spotlightImage = spotlightProduct
    ? resolveProductImage(spotlightProduct)
    : resolveProductImage(signature.image);
  const spotlightTitle = spotlightProduct?.name || signature.name;
  const spotlightTagline = spotlightProduct
    ? `${spotlightProduct.scentFamily || signature.tagline} • ${spotlightProduct.ml || "50ML"} • ${currency} $${spotlightProduct.price}`
    : signature.tagline;

  return (
    <section className="scent-showcase">
      <div className="container">
        {/* Part A: 3 Steps Personalised Scent */}
        <div className="steps-block">
          <motion.div
            className="section-head"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={fadeUp}
          >
            <span className="eyebrow">BESPOKE EXPERIENCE</span>
            <h2 className="section-title">
              Create Your Personalised Scent in 3 Steps
            </h2>
          </motion.div>

          <div className="steps-grid">
            {steps.map((item, idx) => (
              <motion.article
                key={item.step}
                className="step-card"
                custom={idx}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.25 }}
                variants={fadeUp}
                whileHover={{ y: -5 }}
              >
                <span className="step-num">STEP {item.step}</span>
                <h3 className="step-title">{item.title}</h3>
                <p className="step-desc">{item.desc}</p>
              </motion.article>
            ))}
          </div>

     <motion.div
            className="steps-cta-wrap"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={fadeUp}
          >
            <button type="button" className="btn-primary" onClick={onOpenQuiz}>
              <Sparkles size={17} />
              <span>Take Personality Quiz</span>
            </button>
          </motion.div>
        </div>

        {/* Part B: Signature Scent Spotlight (GN Jasmine) */}
        <div className="signature-block">
          <motion.div
            className="signature-visual"
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="signature-img-box">
              {spotlightSlug ? (
                <Link to={`/product/${spotlightSlug}`} aria-label={spotlightTitle}>
                  <img
                    src={spotlightImage}
                    alt={spotlightTitle}
                    loading="lazy"
                    onError={handleProductImageError}
                  />
                </Link>
              ) : (
                <img
                  src={spotlightImage}
                  alt={spotlightTitle}
                  loading="lazy"
                  onError={handleProductImageError}
                />
              )}
            </div>

            {signature.badges?.[0] && (
              <motion.span
                className="float-pill pill-top"
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
              >
                <Sparkles size={14} />
                {signature.badges[0]}
              </motion.span>
            )}

            {signature.badges?.[1] && (
              <motion.span
                className="float-pill pill-bottom"
                animate={{ y: [0, 6, 0] }}
                transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
              >
                <Sparkles size={14} />
                {signature.badges[1]}
              </motion.span>
            )}
          </motion.div>

          <motion.div
            className="signature-details"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            variants={fadeUp}
          >
            <span className="eyebrow">SIGNATURE SPOTLIGHT</span>
            <h2 className="section-title">
              {spotlightSlug ? (
                <Link
                  to={`/product/${spotlightSlug}`}
                  style={{ color: "inherit", textDecoration: "none" }}
                >
                  {spotlightTitle}
                </Link>
              ) : (
                spotlightTitle
              )}
            </h2>
            <p className="signature-tagline">{spotlightTagline}</p>

            {spotlightSlug && (
              <div style={{ marginTop: "1rem" }}>
                <Link to={`/product/${spotlightSlug}`} className="btn-secondary">
                  <span>View Signature Scent</span>
                  <ArrowRight size={15} />
                </Link>
              </div>
            )}

            <div className="notes-pyramid">
              <div className="note-row">
                <span className="note-label">Top Notes</span>
                <p className="note-value">{signature.notes.top}</p>
              </div>
              <div className="note-row">
                <span className="note-label">Middle Notes</span>
                <p className="note-value">{signature.notes.middle}</p>
              </div>
              <div className="note-row">
                <span className="note-label">Base Notes</span>
                <p className="note-value">{signature.notes.base}</p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}