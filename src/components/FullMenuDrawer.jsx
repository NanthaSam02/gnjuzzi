import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { X, Minus, Plus, Share2, Camera, AtSign } from "lucide-react";
import "./FullMenuDrawer.css";

const PRODUCT_SUB_LINKS = [
  { label: "Brand Perfumes", to: "/shop/brand-perfumes" },
  { label: "Niche Perfumes", to: "/shop/niche-perfumes" },
  { label: "Candle", to: "/shop/candle" },
  { label: "Diffuser", to: "/shop/diffuser" },
  { label: "Room Spray", to: "/shop/room-spray" },
  { label: "Gifts", to: "/shop/gifts" },
  { label: "Accessories", to: "/shop/accessories" },
];

const MAIN_MENU_LINKS = [
  { label: "Workshop", to: "/workshop" },
  { label: "About Us", to: "/about" },
  { label: "Promotions", to: "/promotions" },
  { label: "Blog", to: "/blog" },
  { label: "Wholesale", to: "/contact/wholesale-enquiries" },
  { label: "Contact Us", to: "/contact" },
];

export default function FullMenuDrawer({ isOpen, onClose, catalog }) {
  const [productsOpen, setProductsOpen] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, onClose]);

  const brandName = catalog?.brand?.name || "GN JUZZI";
  const brandSub = catalog?.brand?.subName || "PERFUMERIES";
  const copyrightText =
    catalog?.brand?.copyright ||
    "© 2026 PLOT CREATIVE PTE LTD. ALL RIGHTS RESERVED.";

  const handleNavigate = (to) => {
    onClose();
    navigate(to);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="full-menu-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Full Navigation Menu"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Top Bar */}
          <div className="container full-menu-top">
            <Link
              to="/"
              className="full-menu-brand"
              aria-label={`${brandName} ${brandSub} Home`}
              onClick={onClose}
            >
              <span className="full-menu-logo-wrap">
                <img
                  src="/logo.png"
                  alt="GN Juzzi Perfumeries"
                  width={114}
                  height={40}
                  decoding="async"
                  loading="eager"
                  className="full-menu-logo-img"
                />
              </span>
              <span className="sr-only">
                {brandName} {brandSub}
              </span>
            </Link>

            <button
              type="button"
              className="full-menu-close"
              aria-label="Close Menu"
              onClick={onClose}
            >
              <X size={22} />
            </button>
          </div>

          {/* Main 3-Column Editorial Body */}
          <motion.div
            className="container full-menu-body"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.3, delay: 0.04, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Left Social Icons Column */}
            <div className="full-menu-socials" aria-label="Social links">
              <span className="full-menu-social-label">Follow</span>
              <div className="full-menu-social-list">
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-circle-btn"
                  aria-label="Facebook"
                >
                  <Share2 size={15} />
                </a>
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-circle-btn"
                  aria-label="Instagram"
                >
                  <Camera size={15} />
                </a>
                <a
                  href="https://tiktok.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-circle-btn"
                  aria-label="TikTok"
                >
                  <span className="full-menu-tiktok-mark" aria-hidden="true">♪</span>
                </a>
                <a
                  href="https://x.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-circle-btn"
                  aria-label="Social Handle"
                >
                  <AtSign size={15} />
                </a>
              </div>
            </div>

            {/* Center Main Navigation */}
            <nav className="full-menu-nav" aria-label="Sidebar Menu">
              <div className="full-menu-products-row">
                <button
                  type="button"
                  className="full-menu-link full-menu-products-btn"
                  aria-expanded={productsOpen}
                  onClick={() => setProductsOpen((prev) => !prev)}
                >
                  <span>Products</span>
                  <span className="full-menu-toggle-circle" aria-hidden="true">
                    {productsOpen ? <Minus size={14} /> : <Plus size={14} />}
                  </span>
                </button>
              </div>

              {MAIN_MENU_LINKS.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  className="full-menu-link"
                  onClick={() => handleNavigate(item.to)}
                >
                  {item.label}
                </button>
              ))}
            </nav>

            {/* Right Sand Sub-Panel */}
            <div className="full-menu-subpanel-wrap">
              <AnimatePresence initial={false}>
                {productsOpen && (
                  <motion.aside
                    className="full-menu-sublinks"
                    aria-label="Product Categories"
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 12 }}
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {PRODUCT_SUB_LINKS.map((sub) => (
                      <button
                        key={sub.label}
                        type="button"
                        className="full-menu-sublink"
                        onClick={() => handleNavigate(sub.to)}
                      >
                        {sub.label}
                      </button>
                    ))}
                  </motion.aside>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          {/* Bottom Copyright */}
          <div className="container full-menu-footer">{copyrightText}</div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
