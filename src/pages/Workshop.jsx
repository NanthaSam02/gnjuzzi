import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { getSeoForRoute } from "../seo";
import "./Workshop.css";

const WORKSHOP_BANNER_IMAGE =
  "https://images.unsplash.com/photo-1602928321679-560bb453f190?auto=format&fit=crop&w=1600&q=80";

export default function Workshop() {
  const { pathname } = useLocation();
  const seo = getSeoForRoute(pathname);
  return (
    <main className="workshop-page">
      {/* Top Hero Banner */}
      <section className="workshop-banner">
        <img
          src={WORKSHOP_BANNER_IMAGE}
          alt="Scented candle and wooden aroma sticks in studio"
          className="workshop-banner-img"
        />
        <div className="workshop-banner-overlay" />

        <motion.div
          className="container workshop-banner-content"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
          <nav className="workshop-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">HOME</Link>
            <span aria-hidden="true">|</span>
            <span>WORKSHOP</span>
          </nav>
          <h1>{seo.h1}</h1>
          <p className="workshop-desc">
            Dive into our workshop: hands-on, interactive, and transformative.
            Gain practical skills, foster creativity, and leave inspired for your
            journey ahead.
          </p>
        </motion.div>
      </section>

      {/* Main Body Section */}
      <section className="workshop-body">
        <div className="container">
          <motion.h2
            className="workshop-coming-soon"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          >
            Coming soon...
          </motion.h2>
        </div>
      </section>
    </main>
  );
}
