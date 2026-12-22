import { Link } from "react-router-dom";
import { ShoppingBag, ArrowRight } from "lucide-react";
import { getSeoForRoute } from "../seo";

export default function CartRoute({ mode = "cart", cartCount = 0, onOpenCart }) {
  const path = mode === "checkout" ? "/checkout" : "/cart";
  const seo = getSeoForRoute(path);

  return (
    <main className="order-placed-page">
      <div className="container">
        <div className="order-placed-card">
          <div className="order-placed-badge">
            <ShoppingBag size={30} />
          </div>
          <span className="order-placed-eyebrow">GN JUZZI PERFUMERIES</span>
          <h1>{seo.h1}</h1>
          <p className="order-placed-lead">
            {cartCount > 0
              ? `You currently have ${cartCount} fragrance item${cartCount === 1 ? "" : "s"} in your bag. Open your scent bag to review quantities or complete HitPay checkout.`
              : "Your scent bag is ready whenever you wish to add artisanal perfumes, attars, or home scents."}
          </p>
          <div className="order-placed-actions">
            <button
              type="button"
              className="btn-primary-order"
              onClick={() => onOpenCart?.()}
            >
              <ShoppingBag size={17} />
              <span>{mode === "checkout" ? "Open Bag & Checkout" : "Open Scent Bag"}</span>
            </button>
            <Link to="/shop/perfumes" className="btn-secondary-order">
              <span>Explore Perfumes</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
