import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { getSeoForRoute } from "../seo";
import FaqSection from "../components/FaqSection";
import { getFaqsForRoute } from "../data/seoFaqs";
import "./About.css";

const DIFFERENCE_PILLARS = [
  {
    num: "01",
    title: "Uncompromising Quality",
    desc: "Carefully selected ingredients and small-batch craftsmanship focused on lasting depth and balance.",
  },
  {
    num: "02",
    title: "Diverse Selection",
    desc: "From signature floral and woody perfumes to home diffusers and heritage-inspired editions.",
  },
  {
    num: "03",
    title: "Personalised Assistance",
    desc: "Guided scent recommendations and tailored choices so every fragrance feels distinctly yours.",
  },
  {
    num: "04",
    title: "Global Access",
    desc: "Rooted in Singapore with seamless ordering and thoughtful service for scent lovers everywhere.",
  },
  {
    num: "05",
    title: "Customer Satisfaction",
    desc: "Responsive support, transparent guidance, and a refined experience from discovery to delivery.",
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 22 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      delay: i * 0.08,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
};

export default function About() {
  const seo = getSeoForRoute("/about");
  return (
    <main className="about-page">
      {/* 1. Intro & Wide Craft Visual */}
      <section className="about-hero">
        <div className="container">
          <motion.div
            className="about-hero-top"
            initial="hidden"
            animate="visible"
            variants={fadeUp}
          >
            <span className="about-eyebrow">WELCOME TO GN JUZZI PERFUMERIES</span>
            <h1 className="about-hero-title">{seo.h1}</h1>
          </motion.div>

          <motion.div
            className="about-hero-media"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.12 }}
          >
            <img
              src="https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=1400&q=80"
              alt="Artisanal fragrance bottles and perfumery craft"
            />
          </motion.div>
        </div>
      </section>

      {/* 2. Company History */}
      <section className="about-history">
        <div className="container">
          <div className="about-history-grid">
            <motion.div
              className="about-history-copy"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.25 }}
              variants={fadeUp}
            >
              <span className="about-eyebrow">COMPANY HISTORY</span>
              <h2>
                Our Legacy Of Excellence: A Journey Of Perfume And Beauty
              </h2>
              <p>
                Operated in Singapore by <strong>PLOT CREATIVE PTE LTD</strong>, we
                focus with unwavering commitment to quality on building lasting
                partnerships with skilled perfumers, creators, and discerning
                clients who value character in every drop.
              </p>
              <p>
                Our curated collection reflects luxury, sophistication, and
                modern craft—inviting you into a world of timeless scents and
                memorable sensory moments.
              </p>
            </motion.div>

            <motion.div
              className="about-history-media"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.6 }}
            >
              <img
                src="https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1000&q=80"
                alt="Signature fragrance bottle collection"
                loading="lazy"
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* 3. Experience The Difference */}
      <section className="about-difference">
        <div className="container">
          <motion.div
            className="about-center-head"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={fadeUp}
          >
            <h2>Experience The Difference</h2>
          </motion.div>

          <div className="difference-grid">
            {DIFFERENCE_PILLARS.map((item, idx) => (
              <motion.article
                key={item.num}
                className="difference-card"
                custom={idx}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                variants={fadeUp}
                whileHover={{ y: -4 }}
              >
                <span className="difference-num">{item.num}</span>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Product Range Banner */}
      <section className="about-range-banner">
        <div className="container">
          <div className="range-banner-box">
            <img
              src="https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=1400&q=80"
              alt="GN Juzzi fragrance collection"
              loading="lazy"
            />
            <div className="range-banner-overlay" />
            <div className="range-banner-content">
              <span className="range-eyebrow">OUR PRODUCT RANGE</span>
              <h2>
                Discover a world of fragrance and beauty: unveiling our
                exquisite range
              </h2>
              <Link to="/shop" className="range-cta-btn">
                <span>SHOP NOW</span>
                <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <FaqSection
        items={getFaqsForRoute("/about")}
        eyebrow="ATELIER QUESTIONS"
        title="About GN Juzzi Perfumeries"
      />
    </main>
  );
}