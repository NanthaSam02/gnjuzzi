import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, Plus, Minus, Trash2, MessageCircle, CheckCircle2 } from "lucide-react";
import "./CartDrawer.css";

export default function CartDrawer({
  isOpen,
  onClose,
  cart,
  currency,
  whatsappNumber,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrder,
}) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  const handleWhatsAppOrder = () => {
    if (cart.length === 0) return;

    const lines = cart.map(
      (item, i) =>
        `${i + 1}. ${item.name} (${item.ml}) x ${item.qty} = ${currency} $${item.price * item.qty}`
    );

    const message = [
      "Hi GN Juzzi Perfumeries! I would like to place an order:",
      "",
      ...lines,
      "",
      `Total: ${currency} $${subtotal}`,
    ].join("\n");

    const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener,noreferrer");
    onPlaceOrder?.("WhatsApp");
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="cart-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          <motion.aside
            className="cart-drawer"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            aria-label="Shopping Bag"
          >
            <div className="cart-header">
              <h3>Your Scent Bag</h3>
              <button type="button" className="icon-btn" onClick={onClose} aria-label="Close bag">
                <X size={20} />
              </button>
            </div>

            <div className="cart-items">
              {cart.length === 0 ? (
                <div className="cart-empty">
                  <p>Your bag is currently empty.</p>
                  <span>Pick a fragrance or diffuser to get started.</span>
                </div>
              ) : (
                cart.map((item) => (
                  <div key={item.id} className="cart-item">
                    <img src={item.image} alt={item.name} className="cart-item-img" />
                    <div className="cart-item-info">
                      <h4>{item.name}</h4>
                      <span className="cart-item-meta">
                        {item.ml} • {currency} ${item.price}
                      </span>

                      <div className="qty-controls">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, item.qty - 1)}
                          aria-label="Decrease quantity"
                        >
                          <Minus size={14} />
                        </button>
                        <span>{item.qty}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, item.qty + 1)}
                          aria-label="Increase quantity"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="remove-btn"
                      onClick={() => onRemoveItem(item.id)}
                      aria-label="Remove item"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="cart-footer">
                <div className="cart-subtotal">
                  <span>Subtotal</span>
                  <strong>
                    {currency} ${subtotal}
                  </strong>
                </div>

                <div className="cart-checkout-actions">
                  <button
                    type="button"
                    className="studio-checkout-btn"
                    onClick={() => onPlaceOrder?.("Studio Order")}
                  >
                    <CheckCircle2 size={17} />
                    <span>Place Studio Order</span>
                  </button>

                  <button
                    type="button"
                    className="whatsapp-checkout-btn"
                    onClick={handleWhatsAppOrder}
                  >
                    <MessageCircle size={18} />
                    <span>Order via WhatsApp</span>
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}