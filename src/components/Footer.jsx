import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import "./Footer.css";

const CURRENT_YEAR = new Date().getFullYear();
const GOOGLE_MAPS_URL =
  "https://www.google.com/maps/place/GN+JUZZI+Perfumeries+Pte+Ltd/@1.3063888,103.8587504,17z/data=!3m1!4b1!4m6!3m5!1s0x31da19e375ea92e1:0x4cff95734630b560!8m2!3d1.3063888!4d103.8587504!16s%2Fg%2F11f5kbznq8?entry=ttu&g_ep=EgoyMDI2MTIwOS4wIKXMDSoASAFQAw%3D%3D";

export default function Footer({ brand }) {
  if (!brand) return null;

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link
              to="/"
              className="footer-logo-link"
              aria-label="PLOT CREATIVE PTE LTD — GN Juzzi Perfumeries Home"
            >
              <img
                src="/logo.png"
                alt="PLOT CREATIVE PTE LTD"
                width={114}
                height={40}
                decoding="async"
                loading="lazy"
                className="footer-logo-img"
              />
            </Link>
            <p className="footer-legal">GN Juzzi Perfumeries • PLOT CREATIVE PTE LTD</p>
            <a
              href={GOOGLE_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="footer-address"
              aria-label="Open GN Juzzi Perfumeries address in Google Maps"
            >
              {brand.address}
            </a>
            <a href={`tel:${brand.phone.replace(/\s+/g, "")}`} className="footer-contact">
              {brand.phone}
            </a>
          </div>

          <div className="footer-col">
            <h4>Our Company</h4>
            <Link to="/about">About Us</Link>
            <Link to="/contact">Contact Us</Link>
          </div>

          <div className="footer-col">
            <h4>Our Services</h4>
            <Link to="/workshop">Workshop</Link>
            <Link to="/contact/wholesale-enquiries">Wholesale</Link>
          </div>

          <div className="footer-col">
            <h4>Our Products</h4>
            <Link to="/shop/perfumes">Perfumes</Link>
            <Link to="/shop/candle">Candle</Link>
            <Link to="/shop/diffuser">Diffuser</Link>
            <Link to="/shop/room-spray">Room Spray</Link>
            <Link to="/shop/gifts">Gifts</Link>
            <Link to="/shop/accessories">Accessories</Link>
          </div>

          <div className="footer-col footer-connect-col">
            <h4>Stay Connected</h4>
            <p className="footer-invite">
              Follow our Singapore atelier for new small-batch releases and bespoke scent sessions.
            </p>
            <div className="footer-socials">
              <a
                href="https://www.instagram.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-pill"
                aria-label="Instagram"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
                <span>Instagram</span>
              </a>
              <a
                href="https://www.tiktok.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-pill"
                aria-label="TikTok"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
                </svg>
                <span>TikTok</span>
              </a>
            </div>

            <div className="footer-marketplace-row" aria-label="Official Online Stores">
              <a
                href="https://www.lazada.sg/shop/gnjuzzi"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-circle"
                aria-label="Lazada"
                title="Shop GN Juzzi on Lazada"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 20.5s-7-4.35-8.5-9.2C2.4 7.7 4.9 4.5 8.1 4.5c1.7 0 3.1.9 3.9 2.1.8-1.2 2.2-2.1 3.9-2.1 3.2 0 5.7 3.2 4.6 6.8-1.5 4.85-8.5 9.2-8.5 9.2z" />
                  <path d="M10.2 9.5v4.3h3.6" />
                </svg>
              </a>

              <a
                href="https://shopee.sg/gn.juzzi"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-circle"
                aria-label="Shopee"
                title="Shop GN Juzzi on Shopee"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M6 7h12l1 13H5L6 7z" />
                  <path d="M9 7a3 3 0 0 1 6 0" />
                  <path d="M13.8 11.2c-.4-.4-1.1-.6-1.8-.6-1 0-1.7.5-1.7 1.2 0 .8.8 1.1 1.8 1.3 1.1.2 1.8.6 1.8 1.4 0 .8-.8 1.3-1.9 1.3-.8 0-1.5-.3-2-.8" />
                </svg>
              </a>
            </div>

            <a
              href={GOOGLE_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="footer-studio-link"
            >
              <span>Visit Flagship Studio</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {CURRENT_YEAR} PLOT CREATIVE PTE LTD. All rights reserved.
          </span>
        </div>
      </div>
    </footer>
  );
}