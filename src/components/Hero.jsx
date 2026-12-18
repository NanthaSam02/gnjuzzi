import { Link } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";
import { handleProductImageError } from "../data/products";
import "./Hero.css";

export default function Hero({ data }) {
  if (!data) return null;

  return (
    <section className="hero">
      <div className="container hero-grid">
        <div className="hero-content">
          <span className="hero-badge">
            <Sparkles size={14} />
            {data.badge}
          </span>

          <h1 className="hero-title">{data.headline}</h1>
          <p className="hero-subtext">{data.subtext}</p>

          <div className="hero-actions">
            <Link to={data.primaryBtn.to} className="btn-primary">
              {data.primaryBtn.label}
              <ArrowRight size={17} />
            </Link>
            <Link to={data.secondaryBtn.to} className="btn-secondary">
              {data.secondaryBtn.label}
            </Link>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-img-frame">
            <img
              src={data.heroImage}
              alt={data.headline}
              onError={handleProductImageError}
            />
          </div>
        </div>
      </div>
    </section>
  );
}