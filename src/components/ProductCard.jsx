import { useState } from "react";
import { Link } from "react-router-dom";
import { getProductSlug } from "../utils/productSlug";
import "./ProductCard.css";

export default function ProductCard({ product, currency, onAddToCart }) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const currentSize = product.sizes[selectedIdx];
  const productSlug = getProductSlug(product);

  const handleAdd = () => {
    onAddToCart({
      id: `${product.id}-${currentSize.ml}`,
      productId: product.id,
      name: product.name,
      ml: currentSize.ml,
      price: currentSize.price,
      image: product.image,
    });
  };

  return (
    <article className="product-card">
      <Link
        to={`/product/${productSlug}`}
        className="product-img-wrap"
        aria-label={product.name}
      >
        {product.tag && <span className="product-tag">{product.tag}</span>}
        <img src={product.image} alt={product.name} loading="lazy" />
      </Link>

      <div className="product-body">
        <div className="product-top">
          <span className="product-cat">{product.category}</span>
          <span className="product-price">
            {currency} ${currentSize.price}
          </span>
        </div>

        <Link to={`/product/${productSlug}`} className="product-name-link">
          <h3 className="product-name">{product.name}</h3>
        </Link>
        <p className="product-desc">{product.description}</p>

        <div className="product-notes">
          {product.notes.map((note) => (
            <span key={note} className="note-chip">
              {note}
            </span>
          ))}
        </div>

        <div className="size-row">
          {product.sizes.map((s, idx) => (
            <button
              key={s.ml}
              type="button"
              className={`size-pill ${idx === selectedIdx ? "active" : ""}`}
              onClick={() => setSelectedIdx(idx)}
            >
              {s.ml}
            </button>
          ))}
        </div>

        <button type="button" className="add-cart-btn" onClick={handleAdd}>
          Add to Bag ({currentSize.ml})
        </button>
      </div>
    </article>
  );
}