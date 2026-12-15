import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, MessageCircle } from "lucide-react";
import "./FloatingActions.css";

export default function FloatingActions({ whatsappNumber = "6582146439" }) {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowTop(window.scrollY > 300);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cleanNumber = whatsappNumber.replace(/[^\d]/g, "") || "6582146439";

  return (
    <div className="floating-actions" aria-label="Quick actions">
      <a
        href={`https://wa.me/${cleanNumber}`}
        target="_blank"
        rel="noopener noreferrer"
        className="whatsapp-float-link"
        aria-label="Chat with us on WhatsApp"
      >
        <span className="whatsapp-tooltip" aria-hidden="true">
          Chat with us
        </span>
        <span className="whatsapp-circle">
          <MessageCircle size={24} />
        </span>
      </a>

      <AnimatePresence>
        {showTop && (
          <motion.button
            type="button"
            className="back-to-top-float"
            onClick={scrollToTop}
            aria-label="Back to top"
            title="Back to top"
            initial={{ opacity: 0, scale: 0.85, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            <ArrowUp size={19} />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
