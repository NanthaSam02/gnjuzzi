import { motion } from "framer-motion";
import { MessageCircle, Sparkles } from "lucide-react";
import "./CustomInquiry.css";

const BESPOKE_OFFERINGS = ["Attar", "Bespoke Engravings", "Event Favours"];

export default function CustomInquiry({ brand }) {
  const whatsappNumber = brand?.whatsapp || "6582146439";
  const displayPhone = brand?.phone || "+65 8214 6439";

  const inquiryMessage =
    "Hi GN Juzzi Perfumeries! I would like to inquire about a custom blend, attar, bespoke engraving, or corporate/event favours.";
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(inquiryMessage)}`;

  return (
    <section className="custom-inquiry-section">
      <div className="container">
        <motion.div
          className="custom-inquiry-card"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="inquiry-left">
            <span className="eyebrow">BESPOKE ATELIER & GIFTING</span>
            <h2 className="inquiry-title">
              Looking for a Custom Blend or Corporate Gift?
            </h2>
            <p className="inquiry-desc">
              From intimate celebrations to executive gifting, our Singapore
              perfumers compose signature scents tailored to your occasion,
              presentation, and heritage preferences.
            </p>

            <div className="inquiry-highlights">
              {BESPOKE_OFFERINGS.map((item) => (
                <span key={item} className="inquiry-pill">
                  <Sparkles size={13} aria-hidden="true" />
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="inquiry-right">
            <span className="inquiry-atelier-label">DIRECT PERFUMER CONSULTATION</span>
            <p className="inquiry-atelier-note">
              Share your event date, bottle count, or preferred aroma profile
              and our team will curate sample recommendations within 24 hours.
            </p>
            <div className="inquiry-actions">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inquiry-wa-btn"
              >
                <MessageCircle size={18} />
                <span>Inquire via WhatsApp</span>
              </a>
              <span className="inquiry-phone">Concierge: {displayPhone}</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
