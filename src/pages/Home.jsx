import { useMemo } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Hero from "../components/Hero";
import ProductCard from "../components/ProductCard";
import ScentShowcase from "../components/ScentShowcase";
import JuraCollection from "../components/JuraCollection";
import CustomInquiry from "../components/CustomInquiry";
import FaqSection from "../components/FaqSection";
import { getFaqsForRoute } from "../data/seoFaqs";

const CATEGORY_CARDS = [
  { slug: "perfumes", label: "Perfumes", subtitle: "EDP, EDT & Attar Oils" },
  { slug: "diffuser", label: "Diffuser", subtitle: "Bakhoor & Resins" },
  { slug: "room-spray", label: "Room Spray", subtitle: "Home Air Mists" },
  { slug: "gifts", label: "Gifts", subtitle: "Discovery & Combo Sets" },
  { slug: "accessories", label: "Accessories", subtitle: "Atelier & Prayer Essentials" },
];

function pickDistinctProducts(items, count, usedBases = new Set()) {
  const picked = [];
  for (const item of items) {
    if (picked.length >= count) break;
    if (item.inStock === false) continue;
    const baseKey = item.baseName || item.name;
    if (usedBases.has(baseKey)) continue;
    usedBases.add(baseKey);
    picked.push(item);
  }
  return picked;
}

export default function Home({ catalog, onAddToCart, onOpenQuiz }) {
  const allProducts = useMemo(() => catalog?.products || [], [catalog]);

  const { featuredProducts, bestsellingPerfumes, categoryCounts } = useMemo(() => {
    const used = new Set();
    const byCat = (cat) =>
      allProducts.filter((p) => (p.category || "").toLowerCase() === cat && p.inStock !== false);

    // Curated mix across real parsed_products.json categories
    const featured = [
      ...pickDistinctProducts(byCat("perfumes"), 3, used),
      ...pickDistinctProducts(byCat("diffuser"), 1, used),
      ...pickDistinctProducts(byCat("room-spray"), 1, used),
      ...pickDistinctProducts(byCat("gifts"), 1, used),
    ];
    if (featured.length < 6) {
      featured.push(
        ...pickDistinctProducts(allProducts, 6 - featured.length, used)
      );
    }

    const bestsellers = pickDistinctProducts(byCat("perfumes"), 6, used);

    const counts = allProducts.reduce((acc, item) => {
      const cat = (item.category || "perfumes").toLowerCase();
      acc[cat] = (acc[cat] || 0) + 1;
      return acc;
    }, {});

    return {
      featuredProducts: featured,
      bestsellingPerfumes: bestsellers,
      categoryCounts: counts,
    };
  }, [allProducts]);

  if (!catalog) return null;

  return (
    <main>
      <Hero data={catalog.hero} />
      <div className="section-divider" aria-hidden="true" />
      <ScentShowcase
        steps={catalog.steps}
        signature={catalog.signatureScent}
        products={allProducts}
        currency={catalog.brand.currency}
        onOpenQuiz={onOpenQuiz}
      />
      <div className="section-divider" aria-hidden="true" />
      <JuraCollection
        items={catalog.juraCollection}
        products={allProducts}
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
              View All {allProducts.length} Products
            </Link>
          </motion.div>

          <motion.div
            className="home-products-grid"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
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

      {bestsellingPerfumes.length > 0 && (
        <>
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
                    BESTSELLING PERFUMES
                  </span>
                  <h2 style={{ fontSize: "clamp(2rem, 3.2vw, 2.75rem)", marginTop: "0.35rem" }}>
                    House & Attar Favourites
                  </h2>
                </div>

                <Link to="/shop/perfumes" className="btn-secondary">
                  Browse Perfumes
                </Link>
              </motion.div>

              <motion.div
                className="home-products-grid"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              >
                {bestsellingPerfumes.map((item) => (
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
        </>
      )}

      <div className="section-divider" aria-hidden="true" />
      <section style={{ padding: "3.5rem 0" }}>
        <div className="container">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-end",
              flexWrap: "wrap",
              gap: "1rem",
              marginBottom: "1.75rem",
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
                EXPLORE CATEGORIES
              </span>
              <h2 style={{ fontSize: "clamp(1.75rem, 2.8vw, 2.35rem)", marginTop: "0.35rem" }}>
                Browse by Collection
              </h2>
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(145px, 1fr))",
              gap: "0.85rem",
            }}
          >
            {CATEGORY_CARDS.map((cat) => (
              <Link
                key={cat.slug}
                to={`/shop/${cat.slug}`}
                style={{
                  background: "var(--bg-secondary)",
                  border: "1px solid var(--border-subtle)",
                  borderRadius: "var(--radius-md)",
                  padding: "1.2rem 1.25rem",
                  textDecoration: "none",
                  color: "var(--text-primary)",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.3rem",
                }}
              >
                <span
                  style={{
                    fontSize: "0.7rem",
                    letterSpacing: "0.12em",
                    textTransform: "uppercase",
                    color: "var(--accent-gold-hover)",
                    fontWeight: 700,
                  }}
                >
                  {categoryCounts[cat.slug] || 0} Items
                </span>
                <strong style={{ fontFamily: "var(--font-display)", fontSize: "1.35rem" }}>
                  {cat.label}
                </strong>
                <span style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>
                  {cat.subtitle}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="section-divider" aria-hidden="true" />
      <CustomInquiry brand={catalog.brand} />

      <div className="section-divider" aria-hidden="true" />
      <FaqSection
        items={getFaqsForRoute("/")}
        eyebrow="FREQUENTLY ASKED QUESTIONS"
        title="Fragrance, Attar & Singapore Delivery Guide"
      />
    </main>
  );
}