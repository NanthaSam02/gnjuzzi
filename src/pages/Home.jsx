import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Hero from "../components/Hero";
import ProductCard from "../components/ProductCard";
import ScentShowcase from "../components/ScentShowcase";
import JuraCollection from "../components/JuraCollection";
import CustomInquiry from "../components/CustomInquiry";

export default function Home({ catalog, onAddToCart, onOpenQuiz }) {
  if (!catalog) return null;

  const featuredProducts = catalog.products.slice(0, 3);

  return (
    <main>
      <Hero data={catalog.hero} />
      <div className="section-divider" aria-hidden="true" />
      <ScentShowcase
        steps={catalog.steps}
        signature={catalog.signatureScent}
        onOpenQuiz={onOpenQuiz}
      />
      <div className="section-divider" aria-hidden="true" />
      <JuraCollection
        items={catalog.juraCollection}
        currency={catalog.brand.currency}
        onAddToCart={onAddToCart}
      />
      <div className="section-divider" aria-hidden="true" />
      <section style={{ padding: "4.5rem 0" }}>
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-end",
              flexWrap: "wrap",
              gap: "1rem",
              marginBottom: "2.2rem",
            }}
          >
            <div>
              <span
                style={{
                  fontSize: "0.75rem",
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  color: "var(--accent-gold-hover)",
                  fontWeight: 600,
                }}
              >
                CURATED COLLECTION
              </span>
              <h2 style={{ fontSize: "clamp(2rem, 3.2vw, 2.75rem)", marginTop: "0.35rem" }}>
                Signature Scents & Diffusers
              </h2>
            </div>

            <Link to="/shop" className="btn-secondary">
              View All Products
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
              gap: "1.75rem",
            }}
          >
            {featuredProducts.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                currency={catalog.brand.currency}
                onAddToCart={onAddToCart}
              />
            ))}
          </motion.div>
        </div>
      </section>
      <div className="section-divider" aria-hidden="true" />
      <CustomInquiry brand={catalog.brand} />
    </main>
  );
}