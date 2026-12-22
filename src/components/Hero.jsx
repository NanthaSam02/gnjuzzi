import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import HERO_BANNERS, { HERO_AUTOPLAY_MS } from "../data/heroBanners";
import { handleProductImageError } from "../data/products";
import { getSeoForRoute } from "../seo";
import "./Hero.css";

const SWIPE_THRESHOLD_PX = 40;

const textStaggerContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.18,
    },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.35, ease: "easeInOut" },
  },
};

const textStaggerItem = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

export default function Hero({ data, banners = HERO_BANNERS }) {
  const slides = useMemo(() => {
    if (Array.isArray(banners) && banners.length > 0) return banners;
    if (data?.heroImage) {
      return [
        {
          id: "hero-fallback",
          image: data.heroImage,
          alt: data.headline || "GN Juzzi Perfumeries",
          badge: data.badge,
          title: data.headline,
          subtitle: data.subtext,
          primaryBtn: data.primaryBtn || { label: "Explore Collection", to: "/shop" },
          secondaryBtn: data.secondaryBtn || { label: "About Our Craft", to: "/about" },
        },
      ];
    }
    return [];
  }, [banners, data]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [resetTick, setResetTick] = useState(0);
  const [isMobileViewport, setIsMobileViewport] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(max-width: 768px)").matches
      : false
  );
  const pointerStartXRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;
    const mq = window.matchMedia("(max-width: 768px)");
    const onChange = (e) => setIsMobileViewport(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const slideCount = slides.length;
  const safeIndex = slideCount > 0 ? currentIndex % slideCount : 0;

  const goToSlide = useCallback(
    (nextIdx) => {
      if (slideCount <= 1) return;
      const wrapped = ((nextIdx % slideCount) + slideCount) % slideCount;
      setCurrentIndex(wrapped);
      setResetTick((tick) => tick + 1);
    },
    [slideCount]
  );

  const handleNext = useCallback(() => {
    goToSlide(safeIndex + 1);
  }, [goToSlide, safeIndex]);

  const handlePrev = useCallback(() => {
    goToSlide(safeIndex - 1);
  }, [goToSlide, safeIndex]);

  // Auto-advance every 5 seconds; pauses on hover and resets timer on manual interaction
  useEffect(() => {
    if (slideCount <= 1 || isPaused) return undefined;
    const timerId = window.setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slideCount);
    }, HERO_AUTOPLAY_MS);

    return () => window.clearInterval(timerId);
  }, [slideCount, isPaused, resetTick]);

  const handleTouchStart = (e) => {
    pointerStartXRef.current = e.touches?.[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    if (pointerStartXRef.current === null) return;
    const endX = e.changedTouches?.[0]?.clientX;
    if (typeof endX !== "number") {
      pointerStartXRef.current = null;
      return;
    }
    const deltaX = endX - pointerStartXRef.current;
    pointerStartXRef.current = null;
    if (Math.abs(deltaX) < SWIPE_THRESHOLD_PX) return;
    if (deltaX < 0) {
      handleNext();
    } else {
      handlePrev();
    }
  };

  const handlePointerDown = (e) => {
    if (e.pointerType === "touch") return;
    if (e.target.closest("a, button")) return;
    pointerStartXRef.current = e.clientX;
  };

  const handlePointerUp = (e) => {
    if (e.pointerType === "touch" || pointerStartXRef.current === null) return;
    const deltaX = e.clientX - pointerStartXRef.current;
    pointerStartXRef.current = null;
    if (Math.abs(deltaX) < SWIPE_THRESHOLD_PX) return;
    if (deltaX < 0) {
      handleNext();
    } else {
      handlePrev();
    }
  };

  if (slideCount === 0) return null;

  const activeSlide = slides[safeIndex];
  const homeSeoH1 = getSeoForRoute("/").h1;
  const desktopUsesH1 = safeIndex === 0 && !isMobileViewport;
  const mobileUsesH1 = safeIndex === 0 && isMobileViewport;

  return (
    <section
      className="hero"
      aria-roledescription="carousel"
      aria-label="Featured collections"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {safeIndex > 0 && <h1 className="sr-only">{homeSeoH1}</h1>}
      <div className="container">
        <div
          className="hero-carousel-stage"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => {
            pointerStartXRef.current = null;
          }}
        >
          {/* All banner slides mounted and stacked for smooth 1.4s opacity crossfade + Ken Burns zoom */}
          {slides.map((slide, idx) => {
            const isActive = idx === safeIndex;
            return (
              <div
                key={slide.id || idx}
                className={`hero-slide ${isActive ? "is-active" : ""}`}
                aria-hidden={!isActive}
              >
                <img
                  src={slide.image}
                  alt={slide.alt || slide.title}
                  draggable={false}
                  onError={handleProductImageError}
                />
              </div>
            );
          })}
          <div className="hero-slide-scrim" aria-hidden="true" />

          {/* Desktop staggered text fade overlay */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSlide.id || safeIndex}
              className="hero-overlay-bar"
              variants={textStaggerContainer}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <div className="hero-overlay-text">
                {activeSlide.badge && (
                  <motion.span className="hero-badge" variants={textStaggerItem}>
                    <Sparkles size={13} aria-hidden="true" />
                    <span>{activeSlide.badge}</span>
                  </motion.span>
                )}
                {activeSlide.title &&
                  (desktopUsesH1 ? (
                    <motion.h1 className="hero-overlay-title" variants={textStaggerItem}>
                      {homeSeoH1}
                    </motion.h1>
                  ) : (
                    <motion.h2 className="hero-overlay-title" variants={textStaggerItem}>
                      {activeSlide.title}
                    </motion.h2>
                  ))}
              </div>

              <motion.div className="hero-actions" variants={textStaggerItem}>
                {activeSlide.primaryBtn && (
                  <Link to={activeSlide.primaryBtn.to} className="btn-primary">
                    <span>{activeSlide.primaryBtn.label}</span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                )}
                {activeSlide.secondaryBtn && (
                  <Link
                    to={activeSlide.secondaryBtn.to}
                    className="btn-secondary hero-secondary-cta"
                  >
                    {activeSlide.secondaryBtn.label}
                  </Link>
                )}
              </motion.div>
            </motion.div>
          </AnimatePresence>

          {/* Prev / Next Navigation Arrows */}
          {slideCount > 1 && (
            <>
              <button
                type="button"
                className="hero-nav-btn hero-nav-prev"
                aria-label="Previous banner"
                onClick={handlePrev}
              >
                <ChevronLeft size={20} aria-hidden="true" />
              </button>

              <button
                type="button"
                className="hero-nav-btn hero-nav-next"
                aria-label="Next banner"
                onClick={handleNext}
              >
                <ChevronRight size={20} aria-hidden="true" />
              </button>

              {/* Pagination Dots */}
              <div className="hero-dots" role="tablist" aria-label="Select banner slide">
                {slides.map((slide, idx) => {
                  const isActive = idx === safeIndex;
                  return (
                    <button
                      key={slide.id || idx}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Show banner ${idx + 1} of ${slideCount}`}
                      className={`hero-dot ${isActive ? "active" : ""}`}
                      onClick={() => goToSlide(idx)}
                    />
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Clean mobile staggered text panel below banner */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`mobile-${activeSlide.id || safeIndex}`}
            className="hero-mobile-panel"
            variants={textStaggerContainer}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            {activeSlide.badge && (
              <motion.span
                className="hero-badge hero-badge-mobile"
                variants={textStaggerItem}
              >
                <Sparkles size={13} aria-hidden="true" />
                <span>{activeSlide.badge}</span>
              </motion.span>
            )}
            {activeSlide.title &&
              (mobileUsesH1 ? (
                <motion.h1 className="hero-mobile-title" variants={textStaggerItem}>
                  {homeSeoH1}
                </motion.h1>
              ) : (
                <motion.h2 className="hero-mobile-title" variants={textStaggerItem}>
                  {activeSlide.title}
                </motion.h2>
              ))}
            {activeSlide.subtitle && (
              <motion.p className="hero-mobile-subtext" variants={textStaggerItem}>
                {activeSlide.subtitle}
              </motion.p>
            )}
            <motion.div className="hero-actions" variants={textStaggerItem}>
              {activeSlide.primaryBtn && (
                <Link to={activeSlide.primaryBtn.to} className="btn-primary">
                  <span>{activeSlide.primaryBtn.label}</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              )}
              {activeSlide.secondaryBtn && (
                <Link to={activeSlide.secondaryBtn.to} className="btn-secondary">
                  {activeSlide.secondaryBtn.label}
                </Link>
              )}
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
