import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  User,
  ShoppingBag,
  Menu,
  ChevronDown,
  MapPin,
  Package,
  Heart,
  Award,
  LogIn,
  LogOut,
} from "lucide-react";
import "./Navbar.css";

export default function Navbar({
  catalog,
  user,
  cartCount = 0,
  wishlistCount = 0,
  orderCount = 0,
  rewardsPoints = 0,
  onOpenCart,
  onOpenMenu,
  onOpenSearch,
  onLogout,
}) {
  const [openDropdown, setOpenDropdown] = useState(null); // "perfumes" | "wholesale" | "account" | null
  const navRef = useRef(null);
  const navigate = useNavigate();

  const brandName = catalog?.brand?.name || "GN JUZZI";
  const brandSub = catalog?.brand?.subName || "PERFUMERIES";

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    const handleEscape = (e) => {
      if (e.key === "Escape") setOpenDropdown(null);
    };
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const openMenu = (key) => setOpenDropdown(key);
  const closeMenu = () => setOpenDropdown(null);

  const goToPath = (path) => {
    setOpenDropdown(null);
    navigate(path);
  };

  return (
    <header className="gn-navbar" ref={navRef}>
      <div className="container gn-navbar-inner">
        {/* Brand Logo */}
        <Link
          to="/"
          className="gn-brand"
          aria-label={`${brandName} ${brandSub} Home`}
          onClick={() => setOpenDropdown(null)}
        >
          <img
            src="/logo.png"
            alt="GN Juzzi Perfumeries"
            width={114}
            height={40}
            decoding="async"
            loading="eager"
            className="gn-brand-logo"
          />
          <span className="sr-only">
            {brandName} {brandSub}
          </span>
        </Link>

        {/* Nav Links + Right Action Icons */}
        <div className="gn-nav-right">
          <nav className="gn-nav-links" aria-label="Primary Navigation">
            {/* Perfumes Dropdown (Hover + Click) */}
            <div
              className="gn-nav-item"
              onMouseEnter={() => openMenu("perfumes")}
              onMouseLeave={closeMenu}
            >
              <button
                type="button"
                className={`gn-nav-btn ${openDropdown === "perfumes" ? "is-open" : ""}`}
                onClick={() => goToPath("/shop/perfumes")}
                aria-expanded={openDropdown === "perfumes"}
              >
                <span>Perfumes</span>
                <ChevronDown size={14} className="gn-chevron" />
              </button>
              {openDropdown === "perfumes" && (
                <div className="gn-dropdown">
                  <button
                    type="button"
                    className="gn-dropdown-link"
                    onClick={() => goToPath("/shop/brand-perfumes")}
                  >
                    Brand Perfumes
                  </button>
                  <button
                    type="button"
                    className="gn-dropdown-link"
                    onClick={() => goToPath("/shop/niche-perfumes")}
                  >
                    Niche Perfumes
                  </button>
                </div>
              )}
            </div>

            {/* Diffuser Direct Link */}
            <div className="gn-nav-item">
              <Link
                to="/shop/diffuser"
                className="gn-nav-link"
                onClick={() => setOpenDropdown(null)}
              >
                Diffuser
              </Link>
            </div>

            {/* Wholesale Dropdown (Hover + Click) */}
            <div
              className="gn-nav-item"
              onMouseEnter={() => openMenu("wholesale")}
              onMouseLeave={closeMenu}
            >
              <button
                type="button"
                className={`gn-nav-btn ${openDropdown === "wholesale" ? "is-open" : ""}`}
                onClick={() => goToPath("/contact/wholesale-enquiries")}
                aria-expanded={openDropdown === "wholesale"}
              >
                <span>Wholesale</span>
                <ChevronDown size={14} className="gn-chevron" />
              </button>

              {openDropdown === "wholesale" && (
                <div className="gn-dropdown">
                  <button
                    type="button"
                    className="gn-dropdown-link"
                    onClick={() => goToPath("/shop/room-spray")}
                  >
                    Room Spray
                  </button>
                  <button
                    type="button"
                    className="gn-dropdown-link"
                    onClick={() => goToPath("/shop/candle")}
                  >
                    Candle
                  </button>
                  <button
                    type="button"
                    className="gn-dropdown-link"
                    onClick={() => goToPath("/shop/gifts")}
                  >
                    Gifts
                  </button>
                  <button
                    type="button"
                    className="gn-dropdown-link"
                    onClick={() => goToPath("/shop/accessories")}
                  >
                    Accessories
                  </button>
                </div>
              )}
            </div>
          </nav>

          {/* Action Icons */}
          <div className="gn-actions">
            <button
              type="button"
              className="gn-icon-btn"
              aria-label="Search"
              onClick={onOpenSearch}
            >
              <Search size={18} />
            </button>

            <div className="gn-nav-item gn-account-wrap">
              <button
                type="button"
                className={`gn-icon-btn ${openDropdown === "account" ? "is-open" : ""}`}
                aria-label="Account menu"
                aria-expanded={openDropdown === "account"}
                onClick={() =>
                  setOpenDropdown((prev) =>
                    prev === "account" ? null : "account"
                  )
                }
              >
                <User size={18} />
              </button>

              {openDropdown === "account" && (
                <div
                  className="gn-account-dropdown"
                  role="menu"
                  aria-label="Account options"
                >
                  {user && (
                    <div className="gn-account-header">
                      <span className="gn-account-greeting">Signed in as</span>
                      <strong>{user.name}</strong>
                    </div>
                  )}

                  <button
                    type="button"
                    className="gn-account-item"
                    role="menuitem"
                    onClick={() => goToPath("/account/profile")}
                  >
                    <User size={15} aria-hidden="true" />
                    <span>My Profile</span>
                  </button>

                  <button
                    type="button"
                    className="gn-account-item"
                    role="menuitem"
                    onClick={() => goToPath("/account/address-book")}
                  >
                    <MapPin size={15} aria-hidden="true" />
                    <span>Address Book</span>
                  </button>

                  <button
                    type="button"
                    className="gn-account-item"
                    role="menuitem"
                    onClick={() => goToPath("/account/orders")}
                  >
                    <Package size={15} aria-hidden="true" />
                    <span>Order History</span>
                    {orderCount > 0 && (
                      <span className="gn-account-count">{orderCount}</span>
                    )}
                  </button>

                  <button
                    type="button"
                    className="gn-account-item"
                    role="menuitem"
                    onClick={() => goToPath("/account/wishlist")}
                  >
                    <Heart size={15} aria-hidden="true" />
                    <span>My Wishlist</span>
                    {wishlistCount > 0 && (
                      <span className="gn-account-count">{wishlistCount}</span>
                    )}
                  </button>

                  <button
                    type="button"
                    className="gn-account-item"
                    role="menuitem"
                    onClick={() => {
                      setOpenDropdown(null);
                      onOpenCart?.();
                    }}
                  >
                    <ShoppingBag size={15} aria-hidden="true" />
                    <span>My Cart</span>
                    <span className="gn-account-count">{cartCount}</span>
                  </button>

                  <button
                    type="button"
                    className="gn-account-item"
                    role="menuitem"
                    onClick={() => goToPath("/account/rewards")}
                  >
                    <Award size={15} aria-hidden="true" />
                    <span>My Rewards</span>
                    <span className="gn-account-count">{rewardsPoints} pts</span>
                  </button>

                  <div className="gn-account-divider" aria-hidden="true" />

                  {user ? (
                    <button
                      type="button"
                      className="gn-account-item"
                      role="menuitem"
                      onClick={() => {
                        setOpenDropdown(null);
                        onLogout?.();
                        navigate("/login");
                      }}
                    >
                      <LogOut size={15} aria-hidden="true" />
                      <span>Logout</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="gn-account-item"
                      role="menuitem"
                      onClick={() => goToPath("/login")}
                    >
                      <LogIn size={15} aria-hidden="true" />
                      <span>Login</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              className="gn-bag-btn"
              aria-label="Shopping Bag"
              onClick={onOpenCart}
            >
              <ShoppingBag size={18} />
              <span className="gn-bag-count">({cartCount})</span>
            </button>

           <button
              type="button"
              className="gn-icon-btn"
              aria-label="Open Full Menu"
              onClick={() => {
                setOpenDropdown(null);
                onOpenMenu?.();
              }}
            >
              <Menu size={20} />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}