import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  XCircle,
  Loader2,
  Mail,
  ShoppingBag,
  ArrowRight,
  RefreshCw,
  Receipt,
  CreditCard,
} from "lucide-react";
import {
  PAYMENT_API_ROUTES,
  PENDING_CHECKOUT_STORAGE_KEY,
} from "../config/paymentConfig";
import { getSeoForRoute } from "../seo";
import "./OrderPlaced.css";

const FAILED_HINT_STATUSES = new Set([
  "canceled",
  "cancelled",
  "failed",
  "expired",
  "void",
  "declined",
]);

function loadPendingSnapshot() {
  try {
    const raw = localStorage.getItem(PENDING_CHECKOUT_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export default function OrderPlaced({
  orders = [],
  currency = "SGD",
  onConfirmHitPayOrder,
  onOpenCart,
}) {
  const [searchParams] = useSearchParams();
  const reference = String(
    searchParams.get("reference") || searchParams.get("ref") || ""
  ).trim();
  const rawHintStatus = String(
    searchParams.get("status") || searchParams.get("payment_status") || ""
  )
    .trim()
    .toLowerCase();

  const [pendingSnapshot] = useState(loadPendingSnapshot);
  const [serverState, setServerState] = useState(() => ({
    status: reference ? "pending" : "idle",
    invoiceSent: false,
    amount: null,
    currency,
    loading: Boolean(reference),
    error: "",
  }));
  const [retryState, setRetryState] = useState({ loading: false, error: "" });
  const syncedRef = useRef("");

  const matchingStoredOrder = useMemo(() => {
    if (!reference) return orders[0] || null;
    return orders.find((order) => order.id === reference) || null;
  }, [orders, reference]);

  const activeOrder = useMemo(() => {
    if (pendingSnapshot && (!reference || pendingSnapshot.reference === reference)) {
      return {
        reference: pendingSnapshot.reference || reference,
        amount: serverState.amount ?? pendingSnapshot.amount,
        currency: serverState.currency || pendingSnapshot.currency || currency,
        customer: pendingSnapshot.customer || null,
        items: pendingSnapshot.items || [],
      };
    }
    if (matchingStoredOrder) {
      return {
        reference: matchingStoredOrder.id,
        amount: serverState.amount ?? matchingStoredOrder.total,
        currency: serverState.currency || matchingStoredOrder.currency || currency,
        customer: matchingStoredOrder.customer || null,
        items: matchingStoredOrder.items || [],
      };
    }
    return reference
      ? {
          reference,
          amount: serverState.amount,
          currency: serverState.currency || currency,
          customer: null,
          items: [],
        }
      : null;
  }, [pendingSnapshot, matchingStoredOrder, reference, serverState, currency]);

  const verifyOrderStatus = useCallback(async () => {
    if (!reference) return null;

    const url = `${PAYMENT_API_ROUTES.orderStatus}?reference=${encodeURIComponent(reference)}`;
    const response = await fetch(url, { cache: "no-store" });
    const data = await response.json().catch(() => null);

    if (!response.ok || !data?.status) {
      throw new Error(data?.error || "Unable to verify payment status from the server.");
    }

    return data;
  }, [reference]);

  // Verify authoritative status on mount and poll briefly while pending
  useEffect(() => {
    if (!reference) return;

    let cancelled = false;
    let pollTimer = null;
    let attempts = 0;
    const MAX_AUTO_POLLS = 4;

    const runCheck = async () => {
      try {
        const data = await verifyOrderStatus();
        if (cancelled) return;

        setServerState({
          status: data.status,
          invoiceSent: Boolean(data.invoiceSent),
          amount: data.amount ?? null,
          currency: data.currency || currency,
          loading: false,
          error: "",
        });

        if (data.status === "pending" && !FAILED_HINT_STATUSES.has(rawHintStatus)) {
          attempts += 1;
          if (attempts < MAX_AUTO_POLLS) {
            pollTimer = setTimeout(runCheck, 2500);
          }
        }
      } catch (err) {
        if (cancelled) return;
        setServerState((prev) => ({
          ...prev,
          loading: false,
          error: err?.message || "Verification endpoint unavailable.",
        }));
      }
    };

    runCheck();

    return () => {
      cancelled = true;
      if (pollTimer) clearTimeout(pollTimer);
    };
  }, [reference, currency, rawHintStatus, verifyOrderStatus]);

  const handleManualRefresh = async () => {
    if (!reference || serverState.loading) return;
    setServerState((prev) => ({ ...prev, loading: true, error: "" }));
    try {
      const data = await verifyOrderStatus();
      setServerState({
        status: data.status,
        invoiceSent: Boolean(data.invoiceSent),
        amount: data.amount ?? null,
        currency: data.currency || currency,
        loading: false,
        error: "",
      });
    } catch (err) {
      setServerState((prev) => ({
        ...prev,
        loading: false,
        error: err?.message || "Verification endpoint unavailable.",
      }));
    }
  };

  // Determine strict UI outcome purely from server response (hint only narrows failed early)
  const outcome = useMemo(() => {
    if (!reference) {
      return matchingStoredOrder ? "latest_order" : "empty";
    }
    if (serverState.status === "paid") return "paid";
    if (serverState.status === "failed" || FAILED_HINT_STATUSES.has(rawHintStatus)) {
      return "failed";
    }
    return "pending";
  }, [reference, matchingStoredOrder, serverState.status, rawHintStatus]);

  // ONLY mark order paid & clear cart once the server explicitly confirms status === "paid"
  useEffect(() => {
    if (outcome !== "paid" || !reference) return;
    if (syncedRef.current === reference) return;
    syncedRef.current = reference;

    onConfirmHitPayOrder?.({
      reference,
      customer: activeOrder?.customer || null,
      items: activeOrder?.items || [],
      total: Number(activeOrder?.amount || 0),
      currency: activeOrder?.currency || currency,
      status: "Paid (HitPay)",
      clearCart: true,
    });

    try {
      if (pendingSnapshot?.reference === reference) {
        localStorage.removeItem(PENDING_CHECKOUT_STORAGE_KEY);
      }
    } catch {
      // Non-fatal storage cleanup
    }
  }, [outcome, reference, activeOrder, currency, pendingSnapshot, onConfirmHitPayOrder]);

  const handlePayAgain = async () => {
    if (retryState.loading) return;

    const retryItems = activeOrder?.items;
    const retryCustomer = activeOrder?.customer;

    if (
      !Array.isArray(retryItems) ||
      retryItems.length === 0 ||
      !retryCustomer?.email
    ) {
      onOpenCart?.();
      return;
    }

    setRetryState({ loading: true, error: "" });
    try {
      const response = await fetch(PAYMENT_API_ROUTES.createPayment, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currency: activeOrder.currency || currency,
          customer: {
            name: retryCustomer.name || "",
            email: retryCustomer.email || "",
            phone: retryCustomer.phone || "",
            address: retryCustomer.address || "",
            notes: retryCustomer.notes || "",
          },
          items: retryItems.map((item) => ({
            id: item.productId || item.id,
            productId: item.productId || item.id,
            sku: item.sku || "",
            slug: item.slug || "",
            name: item.name,
            ml: item.ml || "Standard",
            qty: item.qty || 1,
          })),
          metadata: { source: "retry_order_placed" },
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data?.checkoutUrl) {
        throw new Error(data?.error || "Could not start a new HitPay payment session.");
      }

      try {
        localStorage.setItem(
          PENDING_CHECKOUT_STORAGE_KEY,
          JSON.stringify({
            reference: data.reference,
            amount: data.amount ?? activeOrder.amount,
            currency: data.currency || currency,
            customer: retryCustomer,
            items: retryItems,
            createdAt: new Date().toISOString(),
          })
        );
      } catch {
        // Non-fatal storage error
      }

      window.location.assign(data.checkoutUrl);
    } catch (err) {
      setRetryState({
        loading: false,
        error: err?.message || "Unable to retry payment. Please review your bag.",
      });
    }
  };

  return (
    <section className="order-placed-page">
      <div className="container">
        <motion.div
          className="order-placed-card"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
        >
          <div className={`order-placed-badge is-${outcome}`}>
            {outcome === "failed" ? (
              <XCircle size={34} />
            ) : outcome === "pending" ? (
              <Loader2 size={32} className={serverState.loading ? "spin-icon" : ""} />
            ) : (
              <CheckCircle2 size={34} />
            )}
          </div>

          <span className="order-placed-eyebrow">GN JUZZI PERFUMERIES • PAYMENT STATUS</span>
          <h1 className="order-placed-title">{getSeoForRoute("/order-placed").h1}</h1>

          {outcome === "paid" && (
            <>
              <h2 className="order-status-heading">Payment Confirmed</h2>
              <p className="order-placed-lead">
                Thank you for ordering with GN Juzzi Perfumeries. Reference{" "}
                <strong>{activeOrder?.reference}</strong> is verified paid, and a{" "}
                <strong>PDF invoice has been sent to your email</strong>
                {activeOrder?.customer?.email ? ` (${activeOrder.customer.email})` : ""}.
              </p>
            </>
          )}

          {outcome === "failed" && (
            <>
              <h2 className="order-status-heading">Payment failed. Please pay again.</h2>
              <p className="order-placed-lead">
                No payment was captured for reference{" "}
                <strong>{activeOrder?.reference || "pending checkout"}</strong>, and no invoice was
                issued. Your selected fragrances remain safe so you can pay again below.
              </p>
            </>
          )}

          {outcome === "pending" && (
            <>
              <h2 className="order-status-heading">Verifying your payment...</h2>
              <p className="order-placed-lead">
                We are waiting for HitPay&apos;s signed server confirmation for reference{" "}
                <strong>{activeOrder?.reference}</strong>. Your PDF invoice will be emailed as soon
                as payment verification completes.
              </p>
            </>
          )}

          {outcome === "latest_order" && (
            <>
              <h2 className="order-status-heading">Your Recent Atelier Order</h2>
              <p className="order-placed-lead">
                Here are the details of your latest recorded order in GN Juzzi Perfumeries.
              </p>
            </>
          )}

          {outcome === "empty" && (
            <>
              <h2 className="order-status-heading">Order Confirmation Desk</h2>
              <p className="order-placed-lead">
                No active order reference was detected in this URL. Browse our fragrance collection
                or view your account order history below.
              </p>
            </>
          )}

          {(serverState.error || retryState.error) && (
            <div className="order-status-alert" role="alert">
              {retryState.error || serverState.error}
            </div>
          )}

          {activeOrder && (
            <div className="order-placed-details">
              <div className="order-detail-meta">
                <div>
                  <span className="meta-label">Order Reference</span>
                  <strong>{activeOrder.reference}</strong>
                </div>
                <div>
                  <span className="meta-label">Verified Status</span>
                  <strong className={`meta-status is-${outcome}`}>
                    {outcome === "paid"
                      ? serverState.invoiceSent
                        ? "Paid • PDF Invoice Sent"
                        : "Paid"
                      : outcome === "failed"
                      ? "Failed / Cancelled"
                      : outcome === "latest_order"
                      ? matchingStoredOrder?.status || "Recorded"
                      : "Pending Verification"}
                  </strong>
                </div>
                {activeOrder.amount !== null && activeOrder.amount !== undefined && (
                  <div>
                    <span className="meta-label">Total Amount</span>
                    <strong>
                      {activeOrder.currency} ${Number(activeOrder.amount).toFixed(2)}
                    </strong>
                  </div>
                )}
              </div>

              {activeOrder.customer && (
                <div className="order-customer-summary">
                  <div className="order-summary-heading">
                    <Mail size={15} />
                    <span>Recipient Details</span>
                  </div>
                  <p>
                    <strong>{activeOrder.customer.name}</strong>
                    {activeOrder.customer.email ? ` • ${activeOrder.customer.email}` : ""}
                    {activeOrder.customer.phone ? ` • ${activeOrder.customer.phone}` : ""}
                  </p>
                  {activeOrder.customer.address && (
                    <p className="order-address-line">{activeOrder.customer.address}</p>
                  )}
                </div>
              )}

              {Array.isArray(activeOrder.items) && activeOrder.items.length > 0 && (
                <div className="order-items-summary">
                  <div className="order-summary-heading">
                    <Receipt size={15} />
                    <span>Items Summary</span>
                  </div>
                  <ul>
                    {activeOrder.items.map((item, idx) => (
                      <li key={item.id || `${item.name}-${idx}`}>
                        <span>
                          {item.name} ({item.ml || "Standard"}) × {item.qty || 1}
                        </span>
                        <strong>
                          {activeOrder.currency} $
                          {(
                            Number(item.price ?? item.unitPrice ?? 0) * (item.qty || 1)
                          ).toFixed(2)}
                        </strong>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          <div className="order-placed-actions">
            {outcome === "failed" && (
              <>
                <button
                  type="button"
                  className="btn-primary-order"
                  onClick={handlePayAgain}
                  disabled={retryState.loading}
                >
                  {retryState.loading ? (
                    <>
                      <Loader2 size={17} className="spin-icon" />
                      <span>Starting Fresh Checkout...</span>
                    </>
                  ) : (
                    <>
                      <CreditCard size={17} />
                      <span>Pay Again</span>
                    </>
                  )}
                </button>
                {onOpenCart && (
                  <button
                    type="button"
                    className="btn-secondary-order"
                    onClick={onOpenCart}
                  >
                    <ShoppingBag size={16} />
                    <span>Open Scent Bag</span>
                  </button>
                )}
              </>
            )}

            {outcome === "pending" && (
              <>
                <button
                  type="button"
                  className="btn-primary-order"
                  onClick={handleManualRefresh}
                  disabled={serverState.loading}
                >
                  <RefreshCw
                    size={16}
                    className={serverState.loading ? "spin-icon" : ""}
                  />
                  <span>
                    {serverState.loading ? "Checking Status..." : "Refresh Payment Status"}
                  </span>
                </button>
                <Link to="/shop/perfumes" className="btn-secondary-order">
                  <span>Continue Exploring</span>
                </Link>
              </>
            )}

            {(outcome === "paid" || outcome === "latest_order" || outcome === "empty") && (
              <>
                <Link to="/account/orders" className="btn-primary-order">
                  <span>View Order History</span>
                  <ArrowRight size={17} />
                </Link>
                <Link to="/shop/perfumes" className="btn-secondary-order">
                  <span>Continue Exploring Fragrances</span>
                </Link>
              </>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
