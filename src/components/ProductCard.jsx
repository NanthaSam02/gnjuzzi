import { useState } from "react";
import { Link } from "react-router-dom";
import { getProductSlug } from "../utils/productSlug";
import {
  resolveProductImage,
  handleProductImageError,
  isVariantOutOfStock,
} from "../data/products";
import "./ProductCard.css";

export default function ProductCard({ product, currency, onAddToCart }) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const sizes = product.sizes?.length
    ? product.sizes
    : [{ ml: product.ml || product.variation || "Standard", price: product.price || 0, inStock: product.inStock }];
  const currentSize = sizes[selectedIdx] || sizes[0];
  const productSlug = getProductSlug(product);
  const imageUrl = resolveProductImage(product);
  const outOfStock = isVariantOutOfStock(product, currentSize);

  const handleAdd = () => {
    if (outOfStock) return;
    onAddToCart({
      id: `${product.id}-${currentSize.ml}`,
      productId: product.id,
      sku: product.sku,
      slug: productSlug,
      name: product.name,
      ml: currentSize.ml,
      price: currentSize.price,
      image: imageUrl,
      inStock: !outOfStock,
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
        <img
          src={imageUrl}
          alt={product.name}
          loading="lazy"
          onError={handleProductImageError}
        />
      </Link>

      <div className="product-body">
        <div className="product-top">
          <span className="product-cat">{product.scentFamily || product.category}</span>
          <span className="product-price">
            {currency} ${currentSize.price}
          </span>
        </div>

        <Link to={`/product/${productSlug}`} className="product-name-link">
          <h3 className="product-name">{product.name}</h3>
        </Link>
        <p className="product-desc">{product.description}</p>

        <div className="product-notes">
          {(product.notes?.length
            ? product.notes
            : (product.scentFamily || "")
                .split(/,|&|\band\b/i)
                .map((s) => s.trim())
                .filter(Boolean)
                .slice(0, 3)
          ).map((note) => (
            <span key={note} className="note-chip">
              {note}
            </span>
          ))}
        </div>

        <div className="size-row">
          {sizes.map((s, idx) => (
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

        <button
          type="button"
          className="add-cart-btn"
          disabled={outOfStock}
          onClick={handleAdd}
        >
          {outOfStock ? "Out of Stock" : `Add to Bag (${currentSize.ml})`}
        </button>
      </div>
    </article>
  );
}