import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  Plus,
  Minus,
  Trash2,
  MessageCircle,
  CheckCircle2,
  ShieldCheck,
  ArrowLeft,
  Loader2,
  Lock,
} from "lucide-react";
import { isCartItemOutOfStock, resolveProductImage } from "../data/products";
import {
  PAYMENT_API_ROUTES,
  PENDING_CHECKOUT_STORAGE_KEY,
} from "../config/paymentConfig";
import "./CartDrawer.css";

function getDefaultShippingString(addresses = []) {
  const list = Array.isArray(addresses) ? addresses : [];
  const shipping =
    list.find((addr) => addr.type === "shipping" && addr.isDefault) ||
    list.find((addr) => addr.type === "shipping") ||
    list[0];
  if (!shipping) return "";
  return [shipping.street, shipping.postal].filter(Boolean).join(", ");
}

export default function CartDrawer({
  isOpen,
  onClose,
  cart,
  currency,
  whatsappNumber,
  user,
  addresses,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrder,
}) {
  const [step, setStep] = useState("bag");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [customerOverrides, setCustomerOverrides] = useState({});

  const defaultAddress = useMemo(
    () => getDefaultShippingString(addresses),
    [addresses]
  );

  const customer = useMemo(
    () => ({
      name: customerOverrides.name ?? user?.name ?? "",
      email: customerOverrides.email ?? user?.email ?? "",
      phone: customerOverrides.phone ?? user?.phone ?? "",
      address: customerOverrides.address ?? defaultAddress ?? "",
      notes: customerOverrides.notes ?? "",
    }),
    [customerOverrides, user, defaultAddress]
  );

  const handleCloseDrawer = () => {
    setStep("bag");
    setCheckoutError("");
    setIsSubmitting(false);
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setStep("bag");
        setCheckoutError("");
        setIsSubmitting(false);
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  const purchasableCart = cart.filter((item) => !isCartItemOutOfStock(item));
  const subtotal = Number(
    purchasableCart
      .reduce((sum, item) => sum + Number(item.price || 0) * item.qty, 0)
      .toFixed(2)
  );

  const handleWhatsAppOrder = () => {
    if (purchasableCart.length === 0) return;

    const lines = purchasableCart.map(
      (item, i) =>
        `${i + 1}. ${item.name} (${item.ml}) x ${item.qty} = ${currency} $${(
          Number(item.price || 0) * item.qty
        ).toFixed(2)}`
    );

    const message = [
      "Hi GN Juzzi Perfumeries! I would like to place an order:",
      "",
      ...lines,
      "",
      `Total: ${currency} $${subtotal.toFixed(2)}`,
    ].join("\n");

    const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener,noreferrer");
    onPlaceOrder?.("WhatsApp");
  };

  const handleFieldChange = (field) => (e) => {
    const val = e.target.value;
    setCustomerOverrides((prev) => ({ ...prev, [field]: val }));
    if (checkoutError) setCheckoutError("");
  };

  const handleHitPaySubmit = async (e) => {
    e.preventDefault();
    if (purchasableCart.length === 0 || isSubmitting) return;

    const trimmed = {
      name: customer.name.trim(),
      email: customer.email.trim(),
      phone: customer.phone.trim(),
      address: customer.address.trim(),
      notes: customer.notes.trim(),
    };

    if (trimmed.name.length < 2) {
      setCheckoutError("Please enter the recipient's full name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed.email)) {
      setCheckoutError("Please enter a valid email address to receive your PDF invoice.");
      return;
    }
    if (trimmed.phone.replace(/\D/g, "").length < 6) {
      setCheckoutError("Please enter a valid phone number.");
      return;
    }
    if (trimmed.address.length < 5) {
      setCheckoutError("Please provide your shipping or studio collection address.");
      return;
    }

    setIsSubmitting(true);
    setCheckoutError("");

    try {
      const response = await fetch(PAYMENT_API_ROUTES.createPayment, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currency,
          customer: trimmed,
          items: purchasableCart.map((item) => ({
            id: item.productId || item.id,
            productId: item.productId || item.id,
            sku: item.sku || "",
            slug: item.slug || "",
            name: item.name,
            ml: item.ml || "Standard",
            qty: item.qty || 1,
          })),
          metadata: {
            source: "web_storefront",
            userId: user?.id || "",
          },
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data?.checkoutUrl) {
        throw new Error(
          data?.error || "Could not start HitPay checkout. Please check your details and try again."
        );
      }

      try {
        localStorage.setItem(
          PENDING_CHECKOUT_STORAGE_KEY,
          JSON.stringify({
            reference: data.reference,
            amount: data.amount ?? subtotal,
            currency: data.currency || currency,
            customer: trimmed,
            items: purchasableCart,
            createdAt: new Date().toISOString(),
          })
        );
      } catch {
        // Ignore storage quota errors cleanly
      }

      window.location.assign(data.checkoutUrl);
    } catch (err) {
      setCheckoutError(err?.message || "Payment initialization failed. Please try again.");
      setIsSubmitting(false);
    }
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
            onClick={handleCloseDrawer}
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
              <div className="cart-header-title">
                {step === "checkout" && (
                  <button
                    type="button"
                    className="cart-back-btn"
                    onClick={() => setStep("bag")}
                    aria-label="Back to bag items"
                  >
                    <ArrowLeft size={16} />
                  </button>
                )}
                <h3>{step === "checkout" ? "Secure Checkout" : "Your Scent Bag"}</h3>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={handleCloseDrawer}
                aria-label="Close bag"
              >
                <X size={20} />
              </button>
            </div>

            {step === "bag" ? (
              <>
                <div className="cart-items">
                  {cart.length === 0 ? (
                    <div className="cart-empty">
                      <p>Your bag is currently empty.</p>
                      <span>Pick a fragrance or diffuser to get started.</span>
                    </div>
                  ) : (
                    cart.map((item) => {
                      const itemOos = isCartItemOutOfStock(item);
                      return (
                        <div key={item.id} className="cart-item">
                          <img
                            src={resolveProductImage(item.image)}
                            alt={item.name}
                            className="cart-item-img"
                          />
                          <div className="cart-item-info">
                            <h4>{item.name}</h4>
                            <span className="cart-item-meta">
                              {item.ml} • {currency} ${Number(item.price || 0).toFixed(2)}
                              {itemOos ? " • Out of Stock" : ""}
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
                      );
                    })
                  )}
                </div>

                {cart.length > 0 && (
                  <div className="cart-footer">
                    <div className="cart-subtotal">
                      <span>Subtotal</span>
                      <strong>
                        {currency} ${subtotal.toFixed(2)}
                      </strong>
                    </div>

                    <div className="cart-checkout-actions">
                      <button
                        type="button"
                        className="hitpay-checkout-btn"
                        disabled={purchasableCart.length === 0}
                        onClick={() => setStep("checkout")}
                      >
                        <ShieldCheck size={18} />
                        <span>Pay Online with HitPay</span>
                      </button>

                      <button
                        type="button"
                        className="whatsapp-checkout-btn"
                        disabled={purchasableCart.length === 0}
                        onClick={handleWhatsAppOrder}
                      >
                        <MessageCircle size={18} />
                        <span>Order via WhatsApp</span>
                      </button>

                      <button
                        type="button"
                        className="studio-checkout-btn"
                        disabled={purchasableCart.length === 0}
                        onClick={() => onPlaceOrder?.("Studio Order")}
                      >
                        <CheckCircle2 size={16} />
                        <span>Save Studio Collection Order</span>
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <form className="cart-checkout-form" onSubmit={handleHitPaySubmit} noValidate>
                <div className="cart-checkout-scroll">
                  <div className="checkout-security-note">
                    <Lock size={15} />
                    <span>
                      Prices are verified server-side and processed via HitPay encrypted checkout
                      (PayNow, Cards, Apple Pay). A PDF invoice is emailed automatically.
                    </span>
                  </div>

                  {checkoutError && (
                    <div className="checkout-error-banner" role="alert">
                      {checkoutError}
                    </div>
                  )}

                  <div className="checkout-field">
                    <label htmlFor="checkout-name">Full Name *</label>
                    <input
                      id="checkout-name"
                      type="text"
                      value={customer.name}
                      onChange={handleFieldChange("name")}
                      placeholder="e.g. Alya Rahman"
                      required
                    />
                  </div>

                  <div className="checkout-field">
                    <label htmlFor="checkout-email">Email Address (for PDF Invoice) *</label>
                    <input
                      id="checkout-email"
                      type="email"
                      value={customer.email}
                      onChange={handleFieldChange("email")}
                      placeholder="you@example.com"
                      required
                    />
                  </div>

                  <div className="checkout-field">
                    <label htmlFor="checkout-phone">Phone Number *</label>
                    <input
                      id="checkout-phone"
                      type="tel"
                      value={customer.phone}
                      onChange={handleFieldChange("phone")}
                      placeholder="+65 8123 4567"
                      required
                    />
                  </div>

                  <div className="checkout-field">
                    <label htmlFor="checkout-address">Shipping / Collection Address *</label>
                    <textarea
                      id="checkout-address"
                      rows={3}
                      value={customer.address}
                      onChange={handleFieldChange("address")}
                      placeholder="Unit no., street name, postal code (Singapore)"
                      required
                    />
                  </div>

                  <div className="checkout-field">
                    <label htmlFor="checkout-notes">Order Notes (Optional)</label>
                    <input
                      id="checkout-notes"
                      type="text"
                      value={customer.notes}
                      onChange={handleFieldChange("notes")}
                      placeholder="Gift wrap, delivery timing preference..."
                    />
                  </div>
                </div>

                <div className="cart-footer">
                  <div className="cart-subtotal">
                    <span>Verified Total</span>
                    <strong>
                      {currency} ${subtotal.toFixed(2)}
                    </strong>
                  </div>

                  <div className="cart-checkout-actions">
                    <button
                      type="submit"
                      className="hitpay-checkout-btn"
                      disabled={isSubmitting || purchasableCart.length === 0}
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 size={18} className="spin-icon" />
                          <span>Connecting to HitPay...</span>
                        </>
                      ) : (
                        <>
                          <ShieldCheck size={18} />
                          <span>
                            Pay {currency} ${subtotal.toFixed(2)} with HitPay
                          </span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      className="checkout-secondary-link"
                      onClick={() => setStep("bag")}
                      disabled={isSubmitting}
                    >
                      Edit Items in Bag
                    </button>
                  </div>
                </div>
              </form>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
