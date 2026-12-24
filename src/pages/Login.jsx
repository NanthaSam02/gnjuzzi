import { useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { getSeoForRoute } from "../seo";
import { AnimatePresence, motion } from "framer-motion";
import {
  User,
  MapPin,
  Package,
  Heart,
  Award,
  LogOut,
  CheckCircle2,
  ShoppingBag,
  Sparkles,
  RotateCcw,
  Trash2,
  Plus,
  Camera,
  Eye,
  EyeOff,
  Pencil,
  Search,
  X,
} from "lucide-react";
import { getProductSlug } from "../utils/productSlug";
import { handleProductImageError, resolveProductImage } from "../data/products";
import "./Login.css";

const ACCOUNT_TABS = [
  { id: "profile", label: "MY PROFILE", icon: User },
  { id: "address-book", label: "ADDRESS BOOK", icon: MapPin },
  { id: "orders", label: "ORDER HISTORY", icon: Package },
  { id: "wishlist", label: "WISHLIST", icon: Heart },
  { id: "rewards", label: "MY REWARDS", icon: Award },
];

function formatDate(iso) {
  try {
    const d = new Date(iso);
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yyyy = d.getFullYear();
    return `${dd}-${mm}-${yyyy}`;
  } catch {
    return "";
  }
}

function parseDdMmYyyy(value) {
  const match = /^(\d{2})-(\d{2})-(\d{4})$/.exec((value || "").trim());
  if (!match) return null;
  const day = Number(match[1]);
  const month = Number(match[2]) - 1;
  const year = Number(match[3]);
  const date = new Date(year, month, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

function AuthForm({ redirectTab, onLogin }) {
  const [mode, setMode] = useState("signin");
  const [name, setName] = useState("");
  const [gender, setGender] = useState("Female");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg("");
    const result = onLogin({
      mode,
      name,
      gender,
      email,
      password,
      phone,
    });

    if (!result?.ok) {
      setErrorMsg(result?.error || "Could not sign in. Please check your details.");
      return;
    }

    navigate(`/account/${redirectTab || "profile"}`);
  };

  const handleDemoLogin = () => {
    setErrorMsg("");
    const result = onLogin({
      mode: "signin",
      email: "alya@gnjuzzi.com.sg",
      password: "demo",
    });
    if (result?.ok) {
      navigate(`/account/${redirectTab || "profile"}`);
    }
  };

  return (
    <motion.div
      className="auth-card"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "signin"}
          className={`auth-tab-btn ${mode === "signin" ? "active" : ""}`}
          onClick={() => {
            setMode("signin");
            setErrorMsg("");
          }}
        >
          Sign In
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "register"}
          className={`auth-tab-btn ${mode === "register" ? "active" : ""}`}
          onClick={() => {
            setMode("register");
            setErrorMsg("");
          }}
        >
          Create Account
        </button>
      </div>

      <form className="auth-form" onSubmit={handleSubmit}>
        {mode === "register" && (
          <>
            <div className="auth-field">
              <label htmlFor="auth-name">Full Name*</label>
              <input
                id="auth-name"
                type="text"
                placeholder="Your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="auth-field">
              <span className="auth-field-label">Gender*</span>
              <div className="gender-radio-row">
                <label className="gender-radio-option">
                  <input
                    type="radio"
                    name="auth-gender"
                    value="Male"
                    checked={gender === "Male"}
                    onChange={(e) => setGender(e.target.value)}
                  />
                  <span>Male</span>
                </label>
                <label className="gender-radio-option">
                  <input
                    type="radio"
                    name="auth-gender"
                    value="Female"
                    checked={gender === "Female"}
                    onChange={(e) => setGender(e.target.value)}
                  />
                  <span>Female</span>
                </label>
              </div>
            </div>
          </>
        )}

        <div className="auth-field">
          <label htmlFor="auth-email">Email Address*</label>
          <input
            id="auth-email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        {mode === "register" && (
          <div className="auth-field">
            <label htmlFor="auth-phone">Phone Number</label>
            <input
              id="auth-phone"
              type="tel"
              placeholder="+65 8000 0000"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
        )}

        <div className="auth-field">
          <label htmlFor="auth-password">Password*</label>
          <input
            id="auth-password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={4}
            required
          />
        </div>

        {errorMsg && <p className="auth-error-msg">{errorMsg}</p>}

        <button type="submit" className="auth-submit-btn">
          {mode === "signin" ? "SIGN IN TO ATELIER" : "CREATE ATELIER ACCOUNT"}
        </button>

        {mode === "signin" && (
          <button
            type="button"
            className="auth-demo-btn"
            onClick={handleDemoLogin}
          >
            Sign in with Demo Member (alya@gnjuzzi.com.sg)
          </button>
        )}
      </form>
    </motion.div>
  );
}

function PasswordInput({ id, label, value, onChange, placeholder }) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="auth-field">
      <label htmlFor={id}>{label}</label>
      <div className="password-input-wrap">
        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required
        />
        <button
          type="button"
          className="password-eye-btn"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
    </div>
  );
}

function ProfilePanel({
  user,
  enquiriesCount,
  onUpdateProfile,
  onChangePassword,
  onResetDemo,
}) {
  const fileInputRef = useRef(null);
  const [name, setName] = useState(user.name || "");
  const [gender, setGender] = useState(user.gender || "Female");
  const [email, setEmail] = useState(user.email || "");
  const [phone, setPhone] = useState(user.phone || "");
  const [showPasswordFields, setShowPasswordFields] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [feedback, setFeedback] = useState(null);

  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setFeedback({ type: "error", text: "Please select a valid image file." });
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onUpdateProfile({ avatar: reader.result });
        setFeedback({ type: "success", text: "Profile photo updated and saved." });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e) => {
    e.preventDefault();
    setFeedback(null);

    if (showPasswordFields) {
      if (newPassword.length < 4) {
        setFeedback({
          type: "error",
          text: "New password must be at least 4 characters.",
        });
        return;
      }
      if (newPassword !== confirmPassword) {
        setFeedback({
          type: "error",
          text: "New password and confirmation do not match.",
        });
        return;
      }
      const pwResult = onChangePassword?.({ currentPassword, newPassword });
      if (!pwResult?.ok) {
        setFeedback({
          type: "error",
          text: pwResult?.error || "Could not update password.",
        });
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setShowPasswordFields(false);
    }

    onUpdateProfile({ name, gender, email, phone });
    setFeedback({ type: "success", text: "Changes saved to your local profile." });
  };

  return (
    <div className="account-panel">
      <h2>My Profile</h2>
      <p className="account-panel-sub">
        Update your personal details, profile photograph, and account password.
      </p>

      <div className="profile-split-layout">
        {/* Left: Profile Photo Frame */}
        <div className="profile-avatar-col">
          <div className="profile-avatar-frame">
            {user.avatar ? (
              <img src={user.avatar} alt={user.name || "Profile"} />
            ) : (
              <div className="profile-avatar-placeholder">
                <User size={42} strokeWidth={1.4} />
              </div>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="profile-file-input"
            onChange={handleAvatarUpload}
            aria-label="Upload profile picture"
          />

          <button
            type="button"
            className="upload-pic-btn"
            onClick={() => fileInputRef.current?.click()}
          >
            <Camera size={14} aria-hidden="true" />
            <span>UPLOAD PROFILE PIC</span>
          </button>

          {user.avatar && (
            <button
              type="button"
              className="remove-pic-btn"
              onClick={() => onUpdateProfile({ avatar: "" })}
            >
              Remove photo
            </button>
          )}
        </div>

        {/* Right: Profile Form */}
        <form className="profile-fields-col" onSubmit={handleSave}>
          <div className="account-form-grid">
            <div className="auth-field">
              <label htmlFor="prof-name">Full Name*</label>
              <input
                id="prof-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="auth-field">
              <span className="auth-field-label">Gender*</span>
              <div className="gender-radio-row">
                <label className="gender-radio-option">
                  <input
                    type="radio"
                    name="profile-gender"
                    value="Male"
                    checked={gender === "Male"}
                    onChange={(e) => setGender(e.target.value)}
                  />
                  <span>Male</span>
                </label>
                <label className="gender-radio-option">
                  <input
                    type="radio"
                    name="profile-gender"
                    value="Female"
                    checked={gender === "Female"}
                    onChange={(e) => setGender(e.target.value)}
                  />
                  <span>Female</span>
                </label>
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="prof-email">Email Address*</label>
              <input
                id="prof-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="prof-phone">Phone Number*</label>
              <input
                id="prof-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="change-pw-toggle-row">
            <label className="change-pw-checkbox">
              <input
                type="checkbox"
                checked={showPasswordFields}
                onChange={(e) => {
                  setShowPasswordFields(e.target.checked);
                  setFeedback(null);
                }}
              />
              <span>Change Password</span>
            </label>
          </div>

          <AnimatePresence initial={false}>
            {showPasswordFields && (
              <motion.div
                className="change-pw-panel"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.22 }}
              >
                <div className="change-pw-grid">
                  <PasswordInput
                    id="prof-current-pw"
                    label="Current Password*"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Current password"
                  />
                  <PasswordInput
                    id="prof-new-pw"
                    label="New Password*"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="New password"
                  />
                  <PasswordInput
                    id="prof-confirm-pw"
                    label="Confirm Password*"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {feedback && (
            <div
              className={`profile-feedback ${
                feedback.type === "error" ? "is-error" : "is-success"
              }`}
            >
              {feedback.type === "success" && <CheckCircle2 size={16} />}
              <span>{feedback.text}</span>
            </div>
          )}

          <div className="account-save-row">
            <button type="submit" className="auth-submit-btn account-save-btn">
              Save Changes
            </button>
          </div>
        </form>
      </div>

      <div className="account-settings-divider" />

      <div className="account-demo-reset-box">
        <div>
          <h3>Storefront Demo Data</h3>
          <p>
            Saved enquiries recorded: <strong>{enquiriesCount}</strong>. Reset
            all local session, cart, address, wishlist, and order data to
            default demo state.
          </p>
        </div>
        <button
          type="button"
          className="account-reset-demo-btn"
          onClick={onResetDemo}
        >
          <RotateCcw size={15} aria-hidden="true" />
          <span>Reset Demo Data</span>
        </button>
      </div>
    </div>
  );
}

function AddressSectionCard({
  title,
  type,
  items,
  user,
  onSaveSection,
}) {
  const [editingId, setEditingId] = useState(null); // null | "new" | address.id
  const [label, setLabel] = useState("");
  const [recipient, setRecipient] = useState(user.name || "");
  const [phone, setPhone] = useState(user.phone || "");
  const [street, setStreet] = useState("");
  const [postal, setPostal] = useState("");

  const openAddForm = () => {
    setEditingId("new");
    setLabel(type === "billing" ? "Billing Address" : "Shipping Address");
    setRecipient(user.name || "");
    setPhone(user.phone || "");
    setStreet("");
    setPostal("");
  };

  const openEditForm = (addr) => {
    setEditingId(addr.id);
    setLabel(addr.label || "");
    setRecipient(addr.recipient || "");
    setPhone(addr.phone || "");
    setStreet(addr.street || "");
    setPostal(addr.postal || "");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingId === "new") {
      const created = {
        id: `addr-${type}-${Date.now()}`,
        userId: user.id,
        type,
        label: label.trim() || (type === "billing" ? "Billing" : "Shipping"),
        recipient: recipient.trim() || user.name,
        phone: phone.trim() || user.phone,
        street: street.trim(),
        postal: postal.trim(),
        isDefault: items.length === 0,
      };
      onSaveSection(type, [...items, created]);
    } else {
      const updated = items.map((addr) =>
        addr.id === editingId
          ? {
              ...addr,
              label: label.trim() || addr.label,
              recipient: recipient.trim(),
              phone: phone.trim(),
              street: street.trim(),
              postal: postal.trim(),
            }
          : addr
      );
      onSaveSection(type, updated);
    }
    setEditingId(null);
  };

  const handleDelete = (id) => {
    const remaining = items.filter((addr) => addr.id !== id);
    if (remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
      remaining[0] = { ...remaining[0], isDefault: true };
    }
    onSaveSection(type, remaining);
  };

  return (
    <section className="address-section-card">
      <div className="address-section-header">
        <h3>{title}</h3>
        <button
          type="button"
          className="address-add-new-btn"
          onClick={editingId ? () => setEditingId(null) : openAddForm}
        >
          <Plus size={14} aria-hidden="true" />
          <span>{editingId ? "CLOSE" : "ADD NEW"}</span>
        </button>
      </div>

      {editingId && (
        <form className="address-new-form" onSubmit={handleSubmit}>
          <div className="account-form-grid">
            <div className="auth-field">
              <label htmlFor={`${type}-label`}>Label</label>
              <input
                id={`${type}-label`}
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
              />
            </div>
            <div className="auth-field">
              <label htmlFor={`${type}-recipient`}>Recipient Name*</label>
              <input
                id={`${type}-recipient`}
                type="text"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                required
              />
            </div>
            <div className="auth-field">
              <label htmlFor={`${type}-street`}>Street Address &amp; Unit*</label>
              <input
                id={`${type}-street`}
                type="text"
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                required
              />
            </div>
            <div className="auth-field">
              <label htmlFor={`${type}-postal`}>City &amp; Postal Code*</label>
              <input
                id={`${type}-postal`}
                type="text"
                value={postal}
                onChange={(e) => setPostal(e.target.value)}
                required
              />
            </div>
            <div className="auth-field">
              <label htmlFor={`${type}-phone`}>Phone Number</label>
              <input
                id={`${type}-phone`}
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </div>
          <div className="account-save-row">
            <button type="submit" className="auth-submit-btn account-save-btn">
              {editingId === "new" ? "SAVE ADDRESS" : "UPDATE ADDRESS"}
            </button>
          </div>
        </form>
      )}

      {items.length === 0 ? (
        <p className="address-empty-note">No {type} address saved yet.</p>
      ) : (
        <div className="address-section-list">
          {items.map((addr) => (
            <div
              key={addr.id}
              className={`address-card ${addr.isDefault ? "is-default" : ""}`}
            >
              <div className="address-card-top">
                <span className="address-label">{addr.label}</span>
                {addr.isDefault && (
                  <span className="address-default-badge">Default</span>
                )}
              </div>
              <strong>{addr.recipient}</strong>
              <p>{addr.street}</p>
              <p>{addr.postal}</p>
              {addr.phone && <p className="address-phone">{addr.phone}</p>}

              <div className="address-card-actions">
                <button
                  type="button"
                  className="address-edit-btn"
                  onClick={() => openEditForm(addr)}
                >
                  <Pencil size={13} aria-hidden="true" />
                  <span>EDIT</span>
                </button>
                <button
                  type="button"
                  className="address-delete-btn"
                  onClick={() => handleDelete(addr.id)}
                >
                  <Trash2 size={13} aria-hidden="true" />
                  <span>DELETE</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function AddressPanel({ user, addresses, onSaveAddresses }) {
  const billingItems = addresses.filter((a) => a.type === "billing");
  const shippingItems = addresses.filter((a) => a.type !== "billing");

  const handleSaveSection = (sectionType, nextSectionItems) => {
    const otherItems =
      sectionType === "billing" ? shippingItems : billingItems;
    onSaveAddresses([...otherItems, ...nextSectionItems]);
  };

  return (
    <div className="account-panel">
      <h2>Address Book</h2>
      <p className="account-panel-sub">
        Manage your Billing Details and Shipping Details saved in your local account.
      </p>

      <div className="address-book-sections">
        <AddressSectionCard
          title="Billing Details"
          type="billing"
          items={billingItems}
          user={user}
          onSaveSection={handleSaveSection}
        />
        <AddressSectionCard
          title="Shipping Details"
          type="shipping"
          items={shippingItems}
          user={user}
          onSaveSection={handleSaveSection}
        />
      </div>
    </div>
  );
}

function OrderHistoryPanel({ orders, currency, onPayOrder, onCancelOrder }) {
  const [sortOrder, setSortOrder] = useState("LATEST");
  const [fromDateStr, setFromDateStr] = useState("");
  const [toDateStr, setToDateStr] = useState("");
  const [keyword, setKeyword] = useState("");
  const [viewingOrder, setViewingOrder] = useState(null);

  const fromDate = parseDdMmYyyy(fromDateStr);
  const toDate = parseDdMmYyyy(toDateStr);

  const filteredOrders = orders
    .filter((order) => {
      const orderDate = new Date(order.date);
      if (fromDate && orderDate < fromDate) return false;
      if (toDate) {
        const endOfDay = new Date(toDate);
        endOfDay.setHours(23, 59, 59, 999);
        if (orderDate > endOfDay) return false;
      }

      const q = keyword.trim().toLowerCase();
      if (!q) return true;
      return (
        order.id.toLowerCase().includes(q) ||
        order.status.toLowerCase().includes(q) ||
        order.items.some((item) => item.name.toLowerCase().includes(q))
      );
    })
    .sort((a, b) => {
      const diff = new Date(a.date).getTime() - new Date(b.date).getTime();
      return sortOrder === "OLDEST" ? diff : -diff;
    });

  const activeOrderModal = viewingOrder
    ? orders.find((o) => o.id === viewingOrder.id) || viewingOrder
    : null;

  return (
    <div className="account-panel">
      <h2>Order History</h2>
      <p className="account-panel-sub">
        Filter by date, sort order, or keyword and manage studio orders.
      </p>

      {/* Filter Toolbar */}
      <div className="orders-toolbar">
        <div className="orders-filter-group">
          <label htmlFor="order-sort">Sort By</label>
          <select
            id="order-sort"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
          >
            <option value="LATEST">LATEST</option>
            <option value="OLDEST">OLDEST</option>
          </select>
        </div>

        <div className="orders-filter-group">
          <label htmlFor="order-from">From</label>
          <input
            id="order-from"
            type="text"
            placeholder="DD-MM-YYYY"
            value={fromDateStr}
            onChange={(e) => setFromDateStr(e.target.value)}
          />
        </div>

        <div className="orders-filter-group">
          <label htmlFor="order-to">To</label>
          <input
            id="order-to"
            type="text"
            placeholder="DD-MM-YYYY"
            value={toDateStr}
            onChange={(e) => setToDateStr(e.target.value)}
          />
        </div>

        <div className="orders-filter-group orders-search-group">
          <label htmlFor="order-keyword">Search</label>
          <div className="orders-keyword-wrap">
            <input
              id="order-keyword"
              type="search"
              placeholder="SEARCH BY KEYWORDS"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
            <Search size={15} className="orders-search-icon" aria-hidden="true" />
          </div>
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="account-empty-box">
          <p>No orders match your filter criteria.</p>
          {(keyword || fromDateStr || toDateStr) && (
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setKeyword("");
                setFromDateStr("");
                setToDateStr("");
                setSortOrder("LATEST");
              }}
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="orders-table-wrap">
          <table className="orders-table">
            <thead>
              <tr>
                <th>Order No.</th>
                <th>Date</th>
                <th>Total</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => {
                const canPay = order.status === "Pending Payment";
                const canCancel =
                  order.status !== "Cancelled" && order.status !== "Delivered";
                const statusSlug = order.status.toLowerCase().replace(/\s+/g, "-");

                return (
                  <tr key={order.id}>
                    <td className="order-no-cell">{order.id}</td>
                    <td>{formatDate(order.date)}</td>
                    <td className="order-total-cell">
                      {order.currency || currency} ${order.total}
                    </td>
                    <td>
                      <span className={`order-status-pill status-${statusSlug}`}>
                        {order.status}
                      </span>
                    </td>
                    <td>
                      <div className="order-actions-row">
                        {canPay && (
                          <button
                            type="button"
                            className="order-action-btn pay"
                            onClick={() => onPayOrder(order.id)}
                          >
                            PAY
                          </button>
                        )}
                        <button
                          type="button"
                          className="order-action-btn view"
                          onClick={() => setViewingOrder(order)}
                        >
                          VIEW ORDER
                        </button>
                        {canCancel && (
                          <button
                            type="button"
                            className="order-action-btn cancel"
                            onClick={() => onCancelOrder(order.id)}
                          >
                            CANCEL
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Order Details Modal */}
      <AnimatePresence>
        {activeOrderModal && (
          <>
            <motion.div
              className="order-modal-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setViewingOrder(null)}
            />
            <motion.div
              className="order-modal"
              role="dialog"
              aria-modal="true"
              aria-label={`Order details for ${activeOrderModal.id}`}
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.22 }}
            >
              <div className="order-modal-head">
                <div>
                  <span className="account-eyebrow">ORDER SUMMARY</span>
                  <h3>{activeOrderModal.id}</h3>
                  <span className="order-modal-meta">
                    {formatDate(activeOrderModal.date)} • {activeOrderModal.status}
                  </span>
                </div>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Close order details"
                  onClick={() => setViewingOrder(null)}
                >
                  <X size={20} />
                </button>
              </div>

              <div className="order-modal-items">
                {activeOrderModal.items.map((item) => (
                  <div key={`${activeOrderModal.id}-${item.id}`} className="order-modal-item">
                    {item.image && (
                      <img
                        src={resolveProductImage(item.image)}
                        alt={item.name}
                        onError={handleProductImageError}
                      />
                    )}
                    <div className="order-modal-item-info">
                      <strong>{item.name}</strong>
                      <span>
                        {item.ml} × {item.qty}
                      </span>
                    </div>
                    <strong className="order-modal-line-total">
                      {activeOrderModal.currency || currency} ${item.price * item.qty}
                    </strong>
                  </div>
                ))}
              </div>

              <div className="order-modal-foot">
                <span>Order Total</span>
                <strong>
                  {activeOrderModal.currency || currency} ${activeOrderModal.total}
                </strong>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Login({
  db,
  catalog,
  onLogin,
  onLogout,
  onUpdateProfile,
  onChangePassword,
  onSaveAddresses,
  onToggleWishlist,
  onAddToCart,
  onOpenCart,
  onPayOrder,
  onCancelOrder,
  onResetDemo,
}) {
  const { tab } = useParams();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const seo = getSeoForRoute(pathname);
  const activeTab = ACCOUNT_TABS.some((t) => t.id === tab) ? tab : "profile";
  const currency = catalog?.brand?.currency || "SGD";
  const user = db.auth?.isAuthenticated ? db.auth.currentUser : null;

  if (!user) {
    const requestedLabel = ACCOUNT_TABS.find((t) => t.id === tab)?.label;
    return (
      <main className="account-page">
        <section className="account-hero">
          <div className="container">
            <span className="account-eyebrow">GN JUZZI ATELIER ACCOUNT</span>
            <h1>{seo.h1}</h1>
            <p>
              {requestedLabel
                ? `Sign in or create an account to view ${requestedLabel}.`
                : "Sign in to manage your scent profile, saved addresses, wishlist, orders, and atelier rewards."}
            </p>
          </div>
        </section>

        <section className="account-body">
          <div className="container account-auth-wrap">
            <AuthForm redirectTab={tab || "profile"} onLogin={onLogin} />
          </div>
        </section>
      </main>
    );
  }

  const wishlistIds = db.wishlist || [];
  const wishlistProducts = (catalog?.products || []).filter((p) =>
    wishlistIds.includes(p.id)
  );
  const orders = db.orders || [];
  const rewards = db.rewards || {
    points: 0,
    tier: "Botanical Atelier Member",
    history: [],
  };

  return (
    <main className="account-page">
      <section className="account-hero">
        <div className="container">
          <span className="account-eyebrow">
            HOME  |  ACCOUNT  |  {activeTab.replace("-", " ").toUpperCase()}
          </span>
          <h1>{seo.h1}</h1>
          <p>
            Hello, {user.name} ({user.email}) • {rewards.points} Atelier Points •{" "}
            {wishlistProducts.length} Saved Scents
          </p>
        </div>
      </section>

      <section className="account-body">
        <div className="container">
          <div className="account-dashboard-grid">
            <aside className="account-sidebar" aria-label="Account navigation">
              {ACCOUNT_TABS.slice(0, 4).map((item) => {
                const Icon = item.icon;
                const isActive = item.id === activeTab;
                return (
                  <Link
                    key={item.id}
                    to={`/account/${item.id}`}
                    className={`account-nav-item ${isActive ? "active" : ""}`}
                  >
                    <Icon size={17} aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}

              <button
                type="button"
                className="account-nav-item"
                onClick={() => onOpenCart?.()}
              >
                <ShoppingBag size={17} aria-hidden="true" />
                <span>MY CART ({(db.cart || []).reduce((s, i) => s + i.qty, 0)})</span>
              </button>

              {(() => {
                const rewardsTab = ACCOUNT_TABS[4];
                const Icon = rewardsTab.icon;
                const isActive = rewardsTab.id === activeTab;
                return (
                  <Link
                    to={`/account/${rewardsTab.id}`}
                    className={`account-nav-item ${isActive ? "active" : ""}`}
                  >
                    <Icon size={17} aria-hidden="true" />
                    <span>{rewardsTab.label}</span>
                  </Link>
                );
              })()}

              <button
                type="button"
                className="account-nav-item account-logout-btn"
                onClick={() => {
                  onLogout();
                  navigate("/login");
                }}
              >
                <LogOut size={17} aria-hidden="true" />
                <span>LOGOUT</span>
              </button>
            </aside>

            <div className="account-content-card">
              {activeTab === "profile" && (
                <ProfilePanel
                  key={user.email}
                  user={user}
                  enquiriesCount={(db.enquiries || []).length}
                  onUpdateProfile={onUpdateProfile}
                  onChangePassword={onChangePassword}
                  onResetDemo={onResetDemo}
                />
              )}

              {activeTab === "address-book" && (
                <AddressPanel
                  key={`${user.email}-addr`}
                  user={user}
                  addresses={db.addresses || []}
                  onSaveAddresses={onSaveAddresses}
                />
              )}

              {activeTab === "orders" && (
                <OrderHistoryPanel
                  orders={orders}
                  currency={currency}
                  onPayOrder={onPayOrder}
                  onCancelOrder={onCancelOrder}
                />
              )}

              {activeTab === "wishlist" && (
                <div className="account-panel">
                  <h2>My Wishlist</h2>
                  <p className="account-panel-sub">
                    Saved signature fragrances ready to add to your scent bag.
                  </p>
                  {wishlistProducts.length === 0 ? (
                    <div className="account-empty-box">
                      <p>Your wishlist is currently empty.</p>
                      <Link to="/shop/perfumes" className="btn-primary">
                        Browse Perfumes
                      </Link>
                    </div>
                  ) : (
                    <div className="account-wishlist-grid">
                      {wishlistProducts.map((item) => {
                        const firstSize = item.sizes?.[0] || {
                          ml: item.ml || item.variation || "Standard",
                          price: item.price || 0,
                        };
                        const primaryImg = resolveProductImage(item);
                        return (
                          <div key={item.id} className="wishlist-item-card">
                            <Link to={`/product/${getProductSlug(item)}`}>
                              <img
                                src={primaryImg}
                                alt={item.name}
                                loading="lazy"
                                onError={handleProductImageError}
                              />
                            </Link>
                            <div className="wishlist-item-info">
                              <Link to={`/product/${getProductSlug(item)}`}>
                                <h3>{item.name}</h3>
                              </Link>
                              <span>
                                {firstSize.ml} • {currency} ${firstSize.price}
                              </span>
                              <div className="wishlist-item-actions">
                                <button
                                  type="button"
                                  className="wishlist-add-btn"
                                  onClick={() =>
                                    onAddToCart({
                                      id: `${item.id}-${firstSize.ml}`,
                                      productId: item.id,
                                      sku: item.sku,
                                      slug: getProductSlug(item),
                                      name: item.name,
                                      ml: firstSize.ml,
                                      price: firstSize.price,
                                      image: primaryImg,
                                      inStock: item.inStock !== false,
                                    })
                                  }
                                >
                                  <ShoppingBag size={14} />
                                  <span>Add to Bag</span>
                                </button>
                                <button
                                  type="button"
                                  className="wishlist-remove-btn"
                                  onClick={() => onToggleWishlist(item.id)}
                                >
                                  Remove
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {activeTab === "rewards" && (
                <div className="account-panel">
                  <h2>My Rewards</h2>
                  <p className="account-panel-sub">
                    Earn botanical atelier points with every bottle and studio order.
                  </p>

                  <div className="rewards-banner">
                    <div>
                      <span className="rewards-tier">
                        {(rewards.tier || "BOTANICAL ATELIER MEMBER").toUpperCase()}
                      </span>
                      <strong className="rewards-points">
                        {rewards.points} Points
                      </strong>
                    </div>
                    <Sparkles size={28} className="rewards-icon" aria-hidden="true" />
                  </div>

                  <div className="rewards-perks">
                    <div className="perk-row">
                      <strong>300 Points</strong>
                      <span>Complimentary 10ML Discovery Vial on your next order</span>
                    </div>
                    <div className="perk-row">
                      <strong>600 Points</strong>
                      <span>Priority invitation to seasonal scent blending sessions</span>
                    </div>
                  </div>

                  {rewards.history?.length > 0 && (
                    <div className="rewards-ledger">
                      <h3>Points History</h3>
                      {rewards.history.map((entry) => (
                        <div key={entry.id} className="rewards-ledger-row">
                          <div>
                            <strong>{entry.label}</strong>
                            <span>{formatDate(entry.date)}</span>
                          </div>
                          <span className="rewards-earned">+{entry.points} pts</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
