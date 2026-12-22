import { useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Search, ChevronDown } from "lucide-react";
import { getSeoForRoute } from "../seo";
import "./Blog.css";

const BLOG_BANNER_IMAGE =
  "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=1600&q=80";

const BLOG_POSTS = [
  {
    id: "heritage-oud-singapore",
    tag: "CRAFT & HERITAGE",
    title: "The Art of Layering Oud in Tropical Humidity",
    summary:
      "How warm resinous woods and bright citrus top notes balance effortlessly in Singapore’s year-round climate.",
    date: "01 MAR 2024",
    readTime: "4 MIN READ",
    paragraphs: [
      "In warm, humid climates, heavy fragrances can quickly overwhelm if they lack crisp structural lift. Our perfumers pair aged smoky oud with bergamot peel, cardamom, and airy white musk so the scent opens brightly before settling into a velvety skin trail.",
      "For an effortless signature aura, apply a single mist of Botanical Neroli or Bergamot to pulse points first, then layer Velvet Oud & Saffron over your collarbone or scarf to lock in depth throughout the evening.",
    ],
  },
  {
    id: "story-behind-gn-jasmine",
    tag: "ATELIER JOURNAL",
    title: "Inside GN Jasmine: Composing a Sweet Nature Signature",
    summary:
      "A closer look at how white blossoms, green ylang leaves, and honeyed peach musk come together in our flagship floral.",
    date: "14 FEB 2024",
    readTime: "3 MIN READ",
    paragraphs: [
      "GN Jasmine was created to capture the quiet sweetness of night-blooming jasmine after rain without feeling cloying. Crisp ylang green leaves and fruity jasmine accord open the fragrance with natural dewiness.",
      "As the heart unfolds, orange blossom and wild honey add golden warmth before resting on soft peach skin and clean white musk.",
    ],
  },
  {
    id: "jura-collection-neighbourhoods",
    tag: "COLLECTION NOTES",
    title: "JURA Heritage: Bottling Singapore’s Iconic Precincts",
    summary:
      "Tracing the sensory inspirations behind Arab Street, Little India, China Town, and Marina Bay.",
    date: "22 JAN 2024",
    readTime: "5 MIN READ",
    paragraphs: [
      "Every district in Singapore carries an unmistakable olfactory memory—from spiced amber and silk shops along Arab Street to marigold garlands in Little India and quiet cedar tea houses in China Town.",
      "The JURA Heritage Collection distills those daily rituals into four wearable Eau de Parfum editions, balanced with clean modern woods for Marina Bay’s waterfront breeze.",
    ],
  },
  {
    id: "botanical-diffuser-rituals",
    tag: "HOME FRAGRANCE",
    title: "Where to Place Reed Diffusers for Long-Lasting Calm",
    summary:
      "Practical studio tips on airflow, reed rotation, and scent pairing for bedrooms, studies, and welcoming entryways.",
    date: "09 DEC 2023",
    readTime: "3 MIN READ",
    paragraphs: [
      "Unlike sprays or candles, reed diffusers work best in spaces with gentle natural air circulation—such as entry consoles or shaded hallway shelves away from direct afternoon sunlight.",
      "Flip three to four rattan reeds once a week to refresh the scent throw of Sandalwood & Fig without saturating smaller rooms.",
    ],
  },
  {
    id: "bespoke-corporate-gifting",
    tag: "BESPOKE GIFTING",
    title: "Designing Memorable Engraved Fragrances for Events",
    summary:
      "How personalised 10ML vials, attar oils, and custom-engraved flacons elevate weddings and executive gifting.",
    date: "18 NOV 2023",
    readTime: "4 MIN READ",
    paragraphs: [
      "Scent is one of the strongest anchors of memory. Whether curating keepsakes for an intimate wedding dinner or bespoke corporate hampers, custom-blended perfumes and engraved glass bottles leave a lasting personal impression.",
      "Our Song Lin Building studio works directly with hosts to select crowd-pleasing floral, tea, or warm amber profiles tailored to the occasion.",
    ],
  },
];

export default function Blog() {
  const { pathname } = useLocation();
  const seo = getSeoForRoute(pathname);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("");
  const [expandedId, setExpandedId] = useState(BLOG_POSTS[0].id);

  const filteredBlogs = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const filtered = q
      ? BLOG_POSTS.filter(
          (post) =>
            post.title.toLowerCase().includes(q) ||
            post.summary.toLowerCase().includes(q) ||
            post.tag.toLowerCase().includes(q)
        )
      : BLOG_POSTS;

    if (!sortBy) return filtered;
    const sorted = [...filtered];
    if (sortBy === "title-asc") {
      sorted.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === "title-desc") {
      sorted.sort((a, b) => b.title.localeCompare(a.title));
    }
    return sorted;
  }, [searchTerm, sortBy]);

  const togglePost = (id) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <main className="blog-page">
      {/* Top Hero Banner */}
      <section className="blog-banner">
        <img
          src={BLOG_BANNER_IMAGE}
          alt="Amber essential oil and perfume dropper bottles"
          className="blog-banner-img"
        />
        <div className="blog-banner-overlay" />

        <motion.div
          className="container blog-banner-content"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
          <nav className="blog-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">HOME</Link>
            <span aria-hidden="true">|</span>
            <span>NEWS &amp; BLOGS</span>
          </nav>
          <h1>{seo.h1}</h1>
          <p className="blog-desc">
            Stories from our Singapore perfumery studio—exploring botanical
            ingredients, scent-layering rituals, and heritage inspirations.
          </p>
        </motion.div>
      </section>

      {/* Toolbar & Editorial List */}
      <section className="blog-body">
        <div className="container">
          <div className="blog-toolbar">
            <div className="blog-search-field">
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="SEARCH"
                aria-label="Search blog articles"
              />
              <Search size={16} className="blog-search-icon" aria-hidden="true" />
            </div>

            <div className="blog-sort-controls">
              <label htmlFor="blog-sort-select" className="blog-sort-label">
                Sort By
              </label>
              <select
                id="blog-sort-select"
                className="blog-sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="">PLEASE SELECT</option>
                <option value="title-asc">Title: A to Z</option>
                <option value="title-desc">Title: Z to A</option>
              </select>
            </div>
          </div>

          {filteredBlogs.length === 0 ? (
            <div className="blog-empty-box">
              <span>No articles matched “{searchTerm.trim()}”.</span>
              <button
                type="button"
                className="blog-reset-btn"
                onClick={() => {
                  setSearchTerm("");
                  setSortBy("");
                }}
              >
                Reset search
              </button>
            </div>
          ) : (
            <div className="blog-list">
              {filteredBlogs.map((post) => {
                const isOpen = expandedId === post.id;
                return (
                  <article
                    key={post.id}
                    className={`blog-row ${isOpen ? "is-expanded" : ""}`}
                  >
                    <button
                      type="button"
                      className="blog-row-trigger"
                      aria-expanded={isOpen}
                      onClick={() => togglePost(post.id)}
                    >
                      <div className="blog-col-title">
                        <span className="blog-row-tag">{post.tag}</span>
                        <h2>{post.title}</h2>
                      </div>

                      <div className="blog-col-summary">
                        <p>{post.summary}</p>
                      </div>

                      <div className="blog-col-date">
                        <span>{post.date}</span>
                        <ChevronDown
                          size={16}
                          className="blog-row-chevron"
                          aria-hidden="true"
                        />
                      </div>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          className="blog-row-preview"
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                        >
                          <div className="blog-preview-inner">
                            <span className="blog-read-time">{post.readTime}</span>
                            {post.paragraphs.map((para, idx) => (
                              <p key={idx}>{para}</p>
                            ))}
                            <div className="blog-preview-links">
                              <Link to="/shop/perfumes" className="blog-cta-link">
                                Explore Perfumes
                              </Link>
                              <Link to="/workshop" className="blog-cta-link">
                                Discover Workshops
                              </Link>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </article>
                );
              })}
            </div>
          )}

          <p className="blog-count-label">
            SHOWING {filteredBlogs.length} OF {BLOG_POSTS.length} BLOGS
          </p>
        </div>
      </section>
    </main>
  );
}
