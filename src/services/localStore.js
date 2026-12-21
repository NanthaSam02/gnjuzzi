import catalogData from "../data/catalog.json";
import {
  CATALOG_SIGNATURE,
  products as catalogProducts,
  isCartItemOutOfStock,
  resolveProductImage,
} from "../data/products";

export const DB_KEY = "gn_juzzi_fullstack_db_v1";

export const DEFAULT_CATALOG = {
  ...catalogData,
  catalogVersion: CATALOG_SIGNATURE,
  products: catalogProducts,
};

export function createInitialDb() {
  const sampleWhiteOudh =
    catalogProducts.find((p) => p.id === "gn-005") || catalogProducts[0];
  const sampleKasthoori =
    catalogProducts.find((p) => p.id === "gn-006") || catalogProducts[1] || catalogProducts[0];

  return {
    catalogVersion: CATALOG_SIGNATURE,
    catalog: DEFAULT_CATALOG,
    auth: {
      isAuthenticated: false,
      currentUser: null,
    },
    users: [
      {
        id: "usr-demo-01",
        name: "Alya Rahman",
        gender: "Female",
        email: "alya@gnjuzzi.com.sg",
        password: "demo",
        phone: "+65 8214 6439",
        avatar: "",
        scentPreference: "Floral & Musk",
        createdAt: "2026-01-15T09:00:00.000Z",
      },
    ],
    addresses: [
      {
        id: "addr-bill-01",
        userId: "usr-demo-01",
        type: "billing",
        label: "Primary Billing",
        recipient: "Alya Rahman",
        phone: "+65 8214 6439",
        street: "1 Syed Alwi Rd, #05-01 Song Lin Building",
        postal: "Singapore 207638",
        isDefault: true,
      },
      {
        id: "addr-ship-01",
        userId: "usr-demo-01",
        type: "shipping",
        label: "Flagship Studio Pickup",
        recipient: "Alya Rahman",
        phone: "+65 8214 6439",
        street: "1 Syed Alwi Rd, #05-01 Song Lin Building",
        postal: "Singapore 207638",
        isDefault: true,
      },
    ],
    cart: [],
    wishlist: [sampleWhiteOudh?.id, sampleKasthoori?.id].filter(Boolean),
    orders: [
      {
        id: "GNJ-2026-0108",
        date: "2026-12-10T14:30:00.000Z",
        status: "Pending Payment",
        currency: "SGD",
        total: sampleKasthoori?.price || 6.9,
        items: sampleKasthoori
          ? [
              {
                id: `${sampleKasthoori.id}-${sampleKasthoori.ml || "8ML"}`,
                productId: sampleKasthoori.id,
                sku: sampleKasthoori.sku,
                slug: sampleKasthoori.slug,
                name: sampleKasthoori.name,
                ml: sampleKasthoori.ml || "8ML",
                price: sampleKasthoori.price,
                qty: 1,
                image: resolveProductImage(sampleKasthoori),
              },
            ]
          : [],
      },
      {
        id: "GNJ-2026-0104",
        date: "2026-11-28T11:20:00.000Z",
        status: "Delivered",
        currency: "SGD",
        total: sampleWhiteOudh?.price || 6.5,
        items: sampleWhiteOudh
          ? [
              {
                id: `${sampleWhiteOudh.id}-${sampleWhiteOudh.ml || "30ML"}`,
                productId: sampleWhiteOudh.id,
                sku: sampleWhiteOudh.sku,
                slug: sampleWhiteOudh.slug,
                name: sampleWhiteOudh.name,
                ml: sampleWhiteOudh.ml || "30ML",
                price: sampleWhiteOudh.price,
                qty: 1,
                image: resolveProductImage(sampleWhiteOudh),
              },
            ]
          : [],
      },
    ],
    rewards: {
      points: 150,
      tier: "Botanical Atelier Member",
      history: [
        {
          id: "rw-01",
          label: "Welcome Atelier Bonus",
          points: 150,
          date: "2026-11-28T11:20:00.000Z",
        },
      ],
    },
    enquiries: [],
  };
}

function isCatalogSynced(parsed) {
  return (
    parsed?.catalogVersion === CATALOG_SIGNATURE &&
    Array.isArray(parsed?.catalog?.products) &&
    parsed.catalog.products.length === DEFAULT_CATALOG.products.length
  );
}

function normalizeDb(parsed) {
  const base = createInitialDb();
  if (!parsed || typeof parsed !== "object") return base;

  // Always sync catalog.products from parsed_products.json so edits reflect immediately
  const catalog = {
    ...DEFAULT_CATALOG,
    products: DEFAULT_CATALOG.products,
  };

  const rawAddresses = Array.isArray(parsed.addresses)
    ? parsed.addresses.map((addr) => ({
        ...addr,
        type: addr.type === "billing" ? "billing" : "shipping",
      }))
    : base.addresses;

  return {
    catalogVersion: CATALOG_SIGNATURE,
    catalog,
    auth: {
      isAuthenticated: Boolean(parsed.auth?.isAuthenticated && parsed.auth?.currentUser),
      currentUser: parsed.auth?.currentUser || null,
    },
    users: Array.isArray(parsed.users) && parsed.users.length ? parsed.users : base.users,
    addresses: rawAddresses,
    cart: Array.isArray(parsed.cart) ? parsed.cart : base.cart,
    wishlist: Array.isArray(parsed.wishlist) ? parsed.wishlist : base.wishlist,
    orders: Array.isArray(parsed.orders) ? parsed.orders : base.orders,
    rewards: {
      points:
        typeof parsed.rewards?.points === "number"
          ? parsed.rewards.points
          : base.rewards.points,
      tier: parsed.rewards?.tier || base.rewards.tier,
      history: Array.isArray(parsed.rewards?.history)
        ? parsed.rewards.history
        : base.rewards.history,
    },
    enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : base.enquiries,
  };
}

export function loadDb() {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (!raw) {
      const initial = createInitialDb();
      localStorage.setItem(DB_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw);
    const normalized = normalizeDb(parsed);
    if (!isCatalogSynced(parsed)) {
      localStorage.setItem(DB_KEY, JSON.stringify(normalized));
    }
    return normalized;
  } catch {
    return createInitialDb();
  }
}

export function saveDb(nextDb) {
  const normalized = normalizeDb(nextDb);
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(normalized));
  } catch {
    // Ignore storage quota or private browsing errors
  }
  return normalized;
}

export function updateDb(updater) {
  const current = loadDb();
  const next = typeof updater === "function" ? updater(current) : { ...current, ...updater };
  return saveDb(next);
}

function sanitizeUser(user) {
  if (!user) return null;
  const { password: _password, ...safe } = user;
  return safe;
}

export function loginUser({ email, password, name, phone, gender = "Female", mode = "signin" }) {
  const cleanEmail = (email || "").trim().toLowerCase();
  if (!cleanEmail) {
    return { ok: false, error: "Please enter a valid email address." };
  }

  const db = loadDb();
  const existing = db.users.find(
    (u) => (u.email || "").toLowerCase() === cleanEmail
  );

  if (mode === "register") {
    if (existing) {
      return {
        ok: false,
        error: "An account with this email already exists. Please sign in.",
      };
    }

    const cleanName =
      (name || "").trim() ||
      cleanEmail
        .split("@")[0]
        .replace(/[._-]+/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase());

    const newUser = {
      id: `usr-${Date.now()}`,
      name: cleanName,
      gender,
      email: cleanEmail,
      password: password || "demo",
      phone: (phone || "").trim() || "+65 8214 6439",
      avatar: "",
      scentPreference: "Floral & Musk",
      createdAt: new Date().toISOString(),
    };

    const nextShipping = {
      id: `addr-ship-${Date.now()}`,
      userId: newUser.id,
      type: "shipping",
      label: "Primary Shipping",
      recipient: cleanName,
      phone: newUser.phone,
      street: "1 Syed Alwi Rd, #05-01 Song Lin Building",
      postal: "Singapore 207638",
      isDefault: true,
    };

    const nextBilling = {
      id: `addr-bill-${Date.now()}`,
      userId: newUser.id,
      type: "billing",
      label: "Primary Billing",
      recipient: cleanName,
      phone: newUser.phone,
      street: "1 Syed Alwi Rd, #05-01 Song Lin Building",
      postal: "Singapore 207638",
      isDefault: true,
    };

    const safeUser = sanitizeUser(newUser);
    const nextDb = saveDb({
      ...db,
      users: [...db.users, newUser],
      addresses: [...db.addresses, nextBilling, nextShipping],
      auth: {
        isAuthenticated: true,
        currentUser: safeUser,
      },
    });

    return { ok: true, db: nextDb, user: safeUser };
  }

  // Sign In flow
  if (existing) {
    if (existing.password && password && existing.password !== password) {
      return { ok: false, error: "Incorrect password for this account." };
    }
    const safeUser = sanitizeUser(existing);
    const nextDb = saveDb({
      ...db,
      auth: {
        isAuthenticated: true,
        currentUser: safeUser,
      },
    });
    return { ok: true, db: nextDb, user: safeUser };
  }

  // Convenience demo fallback for unregistered email on Sign In
  const derivedName = cleanEmail
    .split("@")[0]
    .replace(/[._-]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

  const guestMember = {
    id: `usr-${Date.now()}`,
    name: derivedName || "Atelier Guest",
    gender: "Female",
    email: cleanEmail,
    password: password || "demo",
    phone: "+65 8214 6439",
    avatar: "",
    scentPreference: "Floral & Musk",
    createdAt: new Date().toISOString(),
  };

  const safeUser = sanitizeUser(guestMember);
  const nextDb = saveDb({
    ...db,
    users: [...db.users, guestMember],
    auth: {
      isAuthenticated: true,
      currentUser: safeUser,
    },
  });

  return { ok: true, db: nextDb, user: safeUser };
}

export function changeUserPasswordInDb({ currentPassword, newPassword }) {
  const db = loadDb();
  const active = db.auth?.currentUser;
  if (!active) {
    return { ok: false, error: "No active session found." };
  }

  const userRecord = db.users.find(
    (u) => u.id === active.id || u.email === active.email
  );
  if (!userRecord) {
    return { ok: false, error: "User record not found." };
  }

  if (userRecord.password !== currentPassword) {
    return { ok: false, error: "Current password is incorrect." };
  }

  const nextDb = saveDb({
    ...db,
    users: db.users.map((u) =>
      u.id === userRecord.id ? { ...u, password: newPassword } : u
    ),
  });

  return { ok: true, db: nextDb };
}

export function logoutUser() {
  return updateDb((db) => ({
    ...db,
    auth: {
      isAuthenticated: false,
      currentUser: null,
    },
  }));
}

export function resetDemoDb() {
  return saveDb(createInitialDb());
}

export function toggleWishlistInDb(productId) {
  return updateDb((db) => {
    const exists = db.wishlist.includes(productId);
    const wishlist = exists
      ? db.wishlist.filter((id) => id !== productId)
      : [...db.wishlist, productId];
    return { ...db, wishlist };
  });
}

export function placeOrderInDb({ currency = "SGD", channel = "Studio Order" } = {}) {
  return updateDb((db) => {
    const catalogList = db.catalog?.products || catalogProducts;
    const purchasableItems = db.cart.filter(
      (item) => !isCartItemOutOfStock(item, catalogList)
    );
    if (!purchasableItems.length) return db;
    const total = Number(
      purchasableItems
        .reduce((sum, item) => sum + Number(item.price || 0) * item.qty, 0)
        .toFixed(2)
    );
    const earnedPoints = Math.max(10, Math.round(total));
    const orderId = `GNJ-${new Date().getFullYear()}-${String(
      Math.floor(1000 + Math.random() * 9000)
    )}`;

    const newOrder = {
      id: orderId,
      date: new Date().toISOString(),
      status: channel === "WhatsApp" ? "Sent via WhatsApp" : "Pending Payment",
      currency,
      total,
      items: purchasableItems.map((item) => ({ ...item })),
    };

    const nextPoints = (db.rewards?.points || 0) + earnedPoints;
    const nextTier =
      nextPoints >= 600
        ? "Reserve Atelier Patron"
        : nextPoints >= 300
        ? "Signature Member"
        : "Botanical Atelier Member";

    return {
      ...db,
      cart: [],
      orders: [newOrder, ...db.orders],
      rewards: {
        points: nextPoints,
        tier: nextTier,
        history: [
          {
            id: `rw-${Date.now()}`,
            label: `Order ${orderId}`,
            points: earnedPoints,
            date: newOrder.date,
          },
          ...(db.rewards?.history || []),
        ],
      },
    };
  });
}

export function payOrderInDb(orderId) {
  return updateDb((db) => ({
    ...db,
    orders: db.orders.map((order) =>
      order.id === orderId ? { ...order, status: "Paid" } : order
    ),
  }));
}

export function clearCartInDb() {
  return updateDb((db) => ({
    ...db,
    cart: [],
  }));
}

export function recordExternalPaidOrderInDb({
  reference,
  customer,
  items = [],
  total = 0,
  currency = "SGD",
  status = "Paid (HitPay)",
  clearCart = true,
} = {}) {
  if (!reference) return loadDb();
  return updateDb((db) => {
    const existing = (db.orders || []).find((order) => order.id === reference);
    if (existing) {
      return {
        ...db,
        cart: clearCart ? [] : db.cart,
        orders: db.orders.map((order) =>
          order.id === reference ? { ...order, status } : order
        ),
      };
    }

    const orderItems = Array.isArray(items) && items.length > 0 ? items : db.cart || [];
    const resolvedTotal = Number(
      total > 0
        ? total
        : orderItems.reduce(
            (sum, item) => sum + Number(item.price ?? item.unitPrice ?? 0) * (item.qty || 1),
            0
          )
    );
    const earnedPoints = Math.max(10, Math.round(resolvedTotal));
    const createdAt = new Date().toISOString();

    const newOrder = {
      id: reference,
      date: createdAt,
      status,
      currency,
      total: Number(resolvedTotal.toFixed(2)),
      customer: customer || undefined,
      items: orderItems.map((item) => ({
        ...item,
        price: Number(item.price ?? item.unitPrice ?? 0),
      })),
    };

    const nextPoints = (db.rewards?.points || 0) + earnedPoints;
    const nextTier =
      nextPoints >= 600
        ? "Reserve Atelier Patron"
        : nextPoints >= 300
        ? "Signature Member"
        : "Botanical Atelier Member";

    return {
      ...db,
      cart: clearCart ? [] : db.cart,
      orders: [newOrder, ...(db.orders || [])],
      rewards: {
        points: nextPoints,
        tier: nextTier,
        history: [
          {
            id: `rw-${Date.now()}`,
            label: `Order ${reference}`,
            points: earnedPoints,
            date: createdAt,
          },
          ...(db.rewards?.history || []),
        ],
      },
    };
  });
}

export function cancelOrderInDb(orderId) {
  return updateDb((db) => ({
    ...db,
    orders: db.orders.map((order) =>
      order.id === orderId ? { ...order, status: "Cancelled" } : order
    ),
  }));
}

export function recordEnquiryInDb(enquiry) {
  return updateDb((db) => ({
    ...db,
    enquiries: [
      {
        id: `enq-${Date.now()}`,
        ...enquiry,
        createdAt: new Date().toISOString(),
      },
      ...db.enquiries,
    ],
  }));
}
