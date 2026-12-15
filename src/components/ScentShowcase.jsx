import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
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

export default function ScentShowcase({ steps, signature, onOpenQuiz }) {
  if (!steps || !signature) return null;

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
              <img src={signature.image} alt={signature.name} loading="lazy" />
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
            <h2 className="section-title">{signature.name}</h2>
            <p className="signature-tagline">{signature.tagline}</p>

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