import { useCallback, useEffect, useRef, useState } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";
import { fetchCatalog } from "./services/catalogService";
import {
  DEFAULT_CATALOG,
  cancelOrderInDb,
  changeUserPasswordInDb,
  loadDb,
  loginUser,
  logoutUser,
  payOrderInDb,
  placeOrderInDb,
  recordEnquiryInDb,
  recordExternalPaidOrderInDb,
  resetDemoDb,
  toggleWishlistInDb,
  updateDb,
} from "./services/localStore";
import AnnouncementBar from "./components/AnnouncementBar";
import Navbar from "./components/Navbar";
import SEO from "./components/SEO";
import { getFaqsForRoute } from "./data/seoFaqs";
import FullMenuDrawer from "./components/FullMenuDrawer";
import CartDrawer from "./components/CartDrawer";
import ScentQuizModal from "./components/ScentQuizModal";
import SearchModal from "./components/SearchModal";
import FloatingActions from "./components/FloatingActions";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import About from "./pages/About";
import Shop from "./pages/Shop";
import ProductDetail from "./pages/ProductDetail";
import Contact from "./pages/Contact";
import Login from "./pages/Login";
import Workshop from "./pages/Workshop";
import Blog from "./pages/Blog";
import OrderPlaced from "./pages/OrderPlaced";
import CartRoute from "./pages/CartRoute";
import "./App.css";

function SeoRouteSync() {
  const { pathname } = useLocation();
  if (pathname.startsWith("/product/")) return null;
  const faqItems = getFaqsForRoute(pathname);
  return <SEO faqItems={faqItems} />;
}

function ScrollToTop() {
  const { pathname, search, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, search, hash]);
  return null;
}

export default function App() {
  const [db, setDb] = useState(loadDb);
  const [fetchedCatalog, setFetchedCatalog] = useState(
    () => loadDb().catalog || DEFAULT_CATALOG
  );
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isQuizOpen, setIsQuizOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [toastState, setToastState] = useState(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    let active = true;
    fetchCatalog().then((freshCatalog) => {
      if (!active) return;
      setFetchedCatalog(freshCatalog || DEFAULT_CATALOG);
      setDb(loadDb());
    });
    return () => {
      active = false;
    };
  }, []);

  const catalog =
    fetchedCatalog?.catalogVersion === DEFAULT_CATALOG.catalogVersion
      ? fetchedCatalog
      : DEFAULT_CATALOG;

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = (message, actionLabel = "View Bag", actionType = "cart") => {
    setToastState({ message, actionLabel, actionType });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastState(null);
    }, 3000);
  };

  const handleLogin = (credentials) => {
    const res = loginUser(credentials);
    if (res.ok) {
      setDb(res.db);
    }
    return res;
  };

  const handleLogout = () => {
    setDb(logoutUser());
  };

  const handleResetDemo = () => {
    setDb(resetDemoDb());
    showToast("Demo store data reset", null, null);
  };

  const handleUpdateProfile = (updates) => {
    setDb(
      updateDb((current) => {
        const active = current.auth?.currentUser;
        if (!active) return current;
        const nextUser = { ...active, ...updates };
        const nextUsers = current.users.map((u) =>
          u.id === active.id || u.email === active.email ? { ...u, ...updates } : u
        );
        return {
          ...current,
          users: nextUsers,
          auth: { ...current.auth, currentUser: nextUser },
        };
      })
    );
  };

  const handleSaveAddresses = (nextAddresses) => {
    setDb(
      updateDb((current) => ({
        ...current,
        addresses: nextAddresses,
      }))
    );
  };

  const handleToggleWishlist = (productId) => {
    const wasSaved = db.wishlist.includes(productId);
    setDb(toggleWishlistInDb(productId));
    showToast(
      wasSaved ? "Removed from wishlist" : "Saved to your wishlist",
      null,
      null
    );
  };

  const handleAddToCart = (item) => {
    const qtyToAdd = Math.max(1, Number(item.qty) || 1);
    setDb(
      updateDb((current) => {
        const existing = current.cart.find((i) => i.id === item.id);
        const nextCart = existing
          ? current.cart.map((i) =>
              i.id === item.id ? { ...i, qty: i.qty + qtyToAdd } : i
            )
          : [...current.cart, { ...item, qty: qtyToAdd }];
        return { ...current, cart: nextCart };
      })
    );
    showToast("Added to your scent bag", "View Bag", "cart");
  };

  const handleUpdateQty = (id, nextQty) => {
    if (nextQty <= 0) {
      handleRemoveItem(id);
      return;
    }
    setDb(
      updateDb((current) => ({
        ...current,
        cart: current.cart.map((item) =>
          item.id === id ? { ...item, qty: nextQty } : item
        ),
      }))
    );
  };

  const handleRemoveItem = (id) => {
    setDb(
      updateDb((current) => ({
        ...current,
        cart: current.cart.filter((item) => item.id !== id),
      }))
    );
  };

  const handlePlaceOrder = (channel = "Studio Order") => {
    const currency = catalog?.brand?.currency || "SGD";
    const nextDb = placeOrderInDb({ currency, channel });
    setDb(nextDb);
    setIsCartOpen(false);
    showToast("Order placed & atelier points earned", null, null);
  };

  const handleConfirmHitPayOrder = useCallback((payload) => {
    const nextDb = recordExternalPaidOrderInDb(payload);
    setDb(nextDb);
  }, []);

  const handleRecordEnquiry = (enquiry) => {
    setDb(recordEnquiryInDb(enquiry));
  };

  const handlePayOrder = (orderId) => {
    setDb(payOrderInDb(orderId));
    showToast(`Order ${orderId} marked as Paid`, null, null);
  };

  const handleCancelOrder = (orderId) => {
    setDb(cancelOrderInDb(orderId));
    showToast(`Order ${orderId} cancelled`, null, null);
  };

  const handleChangePassword = (payload) => {
    const res = changeUserPasswordInDb(payload);
    if (res.ok) {
      setDb(res.db);
    }
    return res;
  };

  const cart = db.cart;
  const user = db.auth?.isAuthenticated ? db.auth.currentUser : null;
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const openQuiz = () => setIsQuizOpen(true);

  return (
    <BrowserRouter>
      <SeoRouteSync />
      <ScrollToTop />
      <AnnouncementBar />
      <Navbar
        catalog={catalog}
        user={user}
        cartCount={totalItems}
        wishlistCount={db.wishlist.length}
        orderCount={db.orders.length}
        rewardsPoints={db.rewards?.points || 0}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenMenu={() => setIsMenuOpen(true)}
        onLogout={handleLogout}
      />

      <Routes>
        <Route
          path="/"
          element={
            <Home
              catalog={catalog}
              onAddToCart={handleAddToCart}
              onOpenQuiz={openQuiz}
            />
          }
        />
        <Route path="/about" element={<About catalog={catalog} />} />
        <Route path="/workshop" element={<Workshop />} />
        <Route path="/workshops" element={<Workshop />} />
        <Route path="/blog" element={<Blog />} />
        <Route
          path="/promotions"
          element={
            <Shop
              catalog={catalog}
              onAddToCart={handleAddToCart}
              defaultCategory="promotions"
            />
          }
        />
        <Route path="/shop" element={<Shop catalog={catalog} onAddToCart={handleAddToCart} />} />
        <Route
          path="/shop/brands/:brandSlug"
          element={<Shop catalog={catalog} onAddToCart={handleAddToCart} />}
        />
        <Route
          path="/shop/:categorySlug"
          element={<Shop catalog={catalog} onAddToCart={handleAddToCart} />}
        />
        <Route
          path="/product/:productSlug"
          element={
            <ProductDetail
              catalog={catalog}
              wishlist={db.wishlist}
              onToggleWishlist={handleToggleWishlist}
              onAddToCart={handleAddToCart}
            />
          }
        />
        <Route
          path="/contact"
          element={
            <Contact
              catalog={catalog}
              onRecordEnquiry={handleRecordEnquiry}
            />
          }
        />
        <Route
          path="/contact/:topic"
          element={
            <Contact
              catalog={catalog}
              onRecordEnquiry={handleRecordEnquiry}
            />
          }
        />
        <Route
          path="/login"
          element={
            <Login
              db={db}
              catalog={catalog}
              onLogin={handleLogin}
              onLogout={handleLogout}
              onUpdateProfile={handleUpdateProfile}
              onChangePassword={handleChangePassword}
              onSaveAddresses={handleSaveAddresses}
              onToggleWishlist={handleToggleWishlist}
              onAddToCart={handleAddToCart}
              onOpenCart={() => setIsCartOpen(true)}
              onPayOrder={handlePayOrder}
              onCancelOrder={handleCancelOrder}
              onResetDemo={handleResetDemo}
            />
          }
        />
        <Route
          path="/account"
          element={
            <Login
              db={db}
              catalog={catalog}
              onLogin={handleLogin}
              onLogout={handleLogout}
              onUpdateProfile={handleUpdateProfile}
              onChangePassword={handleChangePassword}
              onSaveAddresses={handleSaveAddresses}
              onToggleWishlist={handleToggleWishlist}
              onAddToCart={handleAddToCart}
              onOpenCart={() => setIsCartOpen(true)}
              onPayOrder={handlePayOrder}
              onCancelOrder={handleCancelOrder}
              onResetDemo={handleResetDemo}
            />
          }
        />
        <Route
          path="/account/:tab"
          element={
            <Login
              db={db}
              catalog={catalog}
              onLogin={handleLogin}
              onLogout={handleLogout}
              onUpdateProfile={handleUpdateProfile}
              onChangePassword={handleChangePassword}
              onSaveAddresses={handleSaveAddresses}
              onToggleWishlist={handleToggleWishlist}
              onAddToCart={handleAddToCart}
              onOpenCart={() => setIsCartOpen(true)}
              onPayOrder={handlePayOrder}
              onCancelOrder={handleCancelOrder}
              onResetDemo={handleResetDemo}
            />
          }
        />
        <Route
          path="/perfumes"
          element={
            <Shop
              catalog={catalog}
              onAddToCart={handleAddToCart}
              defaultCategory="perfumes"
            />
          }
        />
        <Route
          path="/diffuser"
          element={
            <Shop
              catalog={catalog}
              onAddToCart={handleAddToCart}
              defaultCategory="diffuser"
            />
          }
        />
        <Route
          path="/diffusers"
          element={
            <Shop
              catalog={catalog}
              onAddToCart={handleAddToCart}
              defaultCategory="diffuser"
            />
          }
        />
        <Route
          path="/cart"
          element={
            <CartRoute
              mode="cart"
              cartCount={totalItems}
              onOpenCart={() => setIsCartOpen(true)}
            />
          }
        />
        <Route
          path="/checkout"
          element={
            <CartRoute
              mode="checkout"
              cartCount={totalItems}
              onOpenCart={() => setIsCartOpen(true)}
            />
          }
        />
        <Route
          path="/order-placed"
          element={
            <OrderPlaced
              orders={db.orders}
              currency={catalog?.brand?.currency || "SGD"}
              onConfirmHitPayOrder={handleConfirmHitPayOrder}
              onOpenCart={() => setIsCartOpen(true)}
            />
          }
        />
        <Route
          path="*"
          element={
            <Home
              catalog={catalog}
              onAddToCart={handleAddToCart}
              onOpenQuiz={openQuiz}
            />
          }
        />
      </Routes>

      <Footer brand={catalog?.brand} />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        currency={catalog?.brand?.currency || "SGD"}
        whatsappNumber={catalog?.brand?.whatsapp || "6582146439"}
        user={user}
        addresses={db.addresses}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onPlaceOrder={handlePlaceOrder}
      />
      <ScentQuizModal
        isOpen={isQuizOpen}
        onClose={() => setIsQuizOpen(false)}
        products={catalog?.products || []}
        currency={catalog?.brand?.currency || "SGD"}
        onAddToCart={handleAddToCart}
      />
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        catalog={catalog}
        onAddToCart={handleAddToCart}
      />
      <FullMenuDrawer
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        catalog={catalog}
      />
      <FloatingActions whatsappNumber={catalog?.brand?.whatsapp || "6582146439"} />

      <AnimatePresence>
        {toastState && (
          <motion.div
            key="cart-toast"
            className="cart-toast"
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.22 }}
          >
            <span className="cart-toast-icon" aria-hidden="true">
              <Check size={15} />
            </span>
            <span>{toastState.message}</span>
            {toastState.actionLabel && (
              <button
                type="button"
                className="cart-toast-btn"
                onClick={() => {
                  const action = toastState.actionType;
                  setToastState(null);
                  if (action === "cart") setIsCartOpen(true);
                }}
              >
                {toastState.actionLabel}
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </BrowserRouter>
  );
}