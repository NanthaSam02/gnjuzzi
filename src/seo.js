export const SEO_DEFAULTS = {
  siteUrl: "https://gnjuzzi.vercel.app",
  siteName: "GN Juzzi Perfumeries",
  author: "PLOT CREATIVE PTE LTD",
  publisher: "PLOT CREATIVE PTE LTD",
  robots: "index, follow",
  lang: "en",
  defaultOgImage: "https://gnjuzzi.vercel.app/banners/banner-1.jpg",
  twitterCard: "summary_large_image",
};

const BRAND_LABELS = {
  ahsan: "Ahsan",
  ajmal: "Ajmal",
  "al-rehab": "Al-Rehab",
  armaf: "Armaf",
  brut: "Brut",
  "gn-fragrance": "GN Fragrance",
  jass: "Jass",
  lattafa: "Lattafa",
  rasasi: "Rasasi",
};

const ACCOUNT_TAB_LABELS = {
  profile: "My Profile",
  "address-book": "Address Book",
  orders: "Order History",
  wishlist: "My Wishlist",
  rewards: "My Rewards",
};

const CONTACT_TOPIC_LABELS = {
  "wholesale-enquiries": "Wholesale Enquiries",
  "room-spray": "Room Spray Wholesale Enquiries",
  gifts: "Corporate & Gift Enquiries",
  "bespoke-blends": "Bespoke Blend Enquiries",
  "corporate-gifting": "Corporate Gifting Enquiries",
};

/**
 * Route-based SEO metadata & primary H1 registry for GN Juzzi Perfumeries.
 * Every public route inherits common author/publisher ("PLOT CREATIVE PTE LTD"), lang ("en"),
 * default robots ("index, follow"), and clean auto-derived canonical URLs.
 */
export const SEO_CONFIG = {
  "/": {
    title: "GN Juzzi Perfumeries | Artisanal Perfumes & Attars Singapore",
    description:
      "Discover small-batch artisanal perfumes, alcohol-free attar oils, bakhoor diffusers, and bespoke scent workshops crafted in Singapore by GN Juzzi Perfumeries.",
    keywords:
      "GN Juzzi Perfumeries, artisanal perfumes Singapore, alcohol-free attar, oudh oils, bakhoor diffuser, bespoke fragrance workshop",
    h1: "Craft a Scent That Speaks Before You Do",
    robots: "index, follow",
  },
  "/shop": {
    title: "Shop All Fragrances | GN Juzzi Perfumeries Singapore",
    description:
      "Browse all GN Juzzi Perfumeries creations including artisanal EDP perfumes, attar roll-on oils, bakhoor diffusers, room sprays, gift sets, and atelier accessories.",
    keywords:
      "shop perfumes Singapore, GN Juzzi catalog, attar perfume oils, home fragrances, fragrance gift sets",
    h1: "All Fragrances",
    robots: "index, follow",
  },
  "/shop/perfumes": {
    title: "Artisanal Perfumes & Attars | GN Juzzi Perfumeries",
    description:
      "Explore small-batch Eau de Parfum, pure alcohol-free attar oils, and long-lasting oriental floral sprays hand-curated at our Singapore perfumery studio.",
    keywords:
      "perfumes Singapore, EDP perfume, alcohol-free attar oil, oudh perfume, musk fragrance",
    h1: "Perfumes",
    robots: "index, follow",
  },
  "/perfumes": {
    title: "Signature Perfumes Collection | GN Juzzi Perfumeries",
    description:
      "Shop our signature perfume collection featuring layered botanical, woody oud, amber spice, and crisp citrus fragrances blended for lasting daily elegance.",
    keywords:
      "signature perfumes, botanical fragrances, woody oud perfume, long-lasting perfume Singapore",
    h1: "Perfumes",
    robots: "index, follow",
  },
  "/shop/brand-perfumes": {
    title: "Partner Perfume Brands | GN Juzzi Perfumeries Singapore",
    description:
      "Discover authentic fragrance houses curated by GN Juzzi Perfumeries including Ajmal, Lattafa, Rasasi, Armaf, Al-Rehab, Ahsan, Jass, Brut, and GN Fragrance.",
    keywords:
      "Ajmal Singapore, Lattafa perfumes Singapore, Rasasi fragrances, Al-Rehab attar, Ahsan oils, Armaf perfumes",
    h1: "Brand Perfumes",
    robots: "index, follow",
  },
  "/shop/niche-perfumes": {
    title: "Niche Perfumes & Rare Extracts | GN Juzzi Perfumeries",
    description:
      "Experience distinctive niche olfactory compositions crafted with rare saffron, aged oud, white amber, and warm resins for bold individual expression.",
    keywords:
      "niche perfumes Singapore, rare perfume extracts, artisanal oudh, luxury niche fragrance",
    h1: "Niche Perfumes",
    robots: "index, follow",
  },
  "/shop/diffuser": {
    title: "Bakhoor & Home Diffusers | GN Juzzi Perfumeries Singapore",
    description:
      "Shop aromatic bakhoor chips, resin incense, and reed diffusers crafted to infuse Singapore homes and sanctuaries with calm, warm, lingering scent trails.",
    keywords:
      "bakhoor Singapore, aromatic diffusers, agarwood incense, home scent diffuser, GN Juzzi diffuser",
    h1: "Diffuser",
    robots: "index, follow",
  },
  "/diffuser": {
    title: "Home Scents & Bakhoor Diffusers | GN Juzzi Perfumeries",
    description:
      "Explore bakhoor resins, incense burners, and botanical home diffusers designed to create a serene, welcoming atmosphere in every room.",
    keywords:
      "home fragrance diffuser, bakhoor incense Singapore, soothing essential oil diffuser",
    h1: "Diffuser",
    robots: "index, follow",
  },
  "/diffusers": {
    title: "Botanical Diffusers Collection | GN Juzzi Perfumeries",
    description:
      "Transform your living space with natural botanical diffusers, traditional bakhoor blends, and long-lasting aromatic home scents from GN Juzzi.",
    keywords:
      "botanical diffusers, bakhoor chips, home aroma collection Singapore",
    h1: "Diffuser",
    robots: "index, follow",
  },
  "/shop/candle": {
    title: "Botanical Scented Candles | GN Juzzi Perfumeries Singapore",
    description:
      "Preview GN Juzzi Perfumeries' upcoming hand-poured botanical soy and beeswax candles blended with soothing oud, sandalwood, and fresh jasmine notes.",
    keywords:
      "scented candles Singapore, luxury soy candle, oudh candle, botanical home candle",
    h1: "Candle",
    robots: "index, follow",
  },
  "/shop/room-spray": {
    title: "Botanical Room & Fabric Sprays | GN Juzzi Perfumeries",
    description:
      "Refresh your interiors and linens instantly with GN Juzzi room sprays and air fresheners formulated with crisp florals, warm woods, and clean musk notes.",
    keywords:
      "room spray Singapore, fabric mist, home air freshener, botanical linen spray",
    h1: "Room Spray",
    robots: "index, follow",
  },
  "/shop/gifts": {
    title: "Luxury Fragrance Gift Sets | GN Juzzi Perfumeries Singapore",
    description:
      "Shop thoughtful perfume discovery sets, festive gift boxes, and curated duo bundles crafted for weddings, Eid gifting, and corporate appreciation.",
    keywords:
      "perfume gift sets Singapore, fragrance discovery set, wedding door gifts perfume, festive perfume hampers",
    h1: "Gifts",
    robots: "index, follow",
  },
  "/shop/accessories": {
    title: "Fragrance & Atelier Accessories | GN Juzzi Perfumeries",
    description:
      "Browse GN Juzzi studio accessories including prayer mats, henna cones, tasbih counters, pocket atomizers, and thoughtful lifestyle essentials.",
    keywords:
      "perfume accessories Singapore, prayer mat gifts, tasbih counter, fragrance atomizer",
    h1: "Accessories",
    robots: "index, follow",
  },
  "/shop/wholesale": {
    title: "Wholesale Perfume Supply | GN Juzzi Perfumeries Singapore",
    description:
      "Partner with GN Juzzi Perfumeries for bulk attar oils, curated brand fragrance supply, event favors, and tailored corporate gifting packages.",
    keywords:
      "wholesale perfumes Singapore, bulk attar oils, corporate perfume favors, fragrance distributor",
    h1: "Wholesale",
    robots: "index, follow",
  },
  "/shop/brands/:brandSlug": {
    title: "Curated Perfume Brands | GN Juzzi Perfumeries Singapore",
    description:
      "Explore authentic international and house perfume lines at GN Juzzi Perfumeries, featuring concentrated oils, Eau de Parfum sprays, and signature gifts.",
    keywords:
      "perfume brands Singapore, authentic Arabic perfumes, attar brands, GN Juzzi collections",
    h1: "Brand Collection",
    robots: "index, follow",
  },
  "/promotions": {
    title: "Seasonal Promotions & Value Bundles | GN Juzzi Perfumeries",
    description:
      "Enjoy seasonal fragrance bundles, combo perfume sets, and special limited-time atelier offers from GN Juzzi Perfumeries in Singapore.",
    keywords:
      "perfume promotions Singapore, fragrance combo deals, GN Juzzi offers, perfume bundle discount",
    h1: "Promotions",
    robots: "index, follow",
  },
  "/product/:productSlug": {
    title: "Artisanal Fragrance Details | GN Juzzi Perfumeries Singapore",
    description:
      "Discover scent notes, bottle volumes, pricing, and craft stories behind each artisanal perfume, attar oil, and home scent at GN Juzzi Perfumeries.",
    keywords:
      "buy perfume Singapore, fragrance notes, artisanal attar oil, GN Juzzi signature scent",
    h1: "Signature Fragrance",
    robots: "index, follow",
  },
  "/about": {
    title: "About Our Craft & Heritage | GN Juzzi Perfumeries Singapore",
    description:
      "Learn about GN Juzzi Perfumeries' story in Singapore since Kampong Glam heritage inspiration—crafting luxury perfumes, pure attars, and custom blends.",
    keywords:
      "about GN Juzzi Perfumeries, Singapore perfume house, Kampong Glam perfumery, bespoke fragrance makers",
    h1: "Where luxury fragrances and cosmetics meet unrivaled quality and sophistication.",
    robots: "index, follow",
  },
  "/workshop": {
    title: "Bespoke Perfume Making Workshop | GN Juzzi Perfumeries",
    description:
      "Join hands-on artisanal perfume blending workshops in Singapore with GN Juzzi Perfumeries—learn fragrance pyramid architecture and bottle your own scent.",
    keywords:
      "perfume workshop Singapore, DIY scent blending class, bespoke perfumery course, team building fragrance workshop",
    h1: "Workshop",
    robots: "index, follow",
  },
  "/workshops": {
    title: "Fragrance Blending Workshops | GN Juzzi Perfumeries",
    description:
      "Explore interactive fragrance composition classes, private group sessions, and corporate scent workshops hosted by GN Juzzi Perfumeries Singapore.",
    keywords:
      "fragrance workshops Singapore, perfume making session, private perfume event",
    h1: "Workshop",
    robots: "index, follow",
  },
  "/blog": {
    title: "Perfumery Journal, News & Blogs | GN Juzzi Perfumeries",
    description:
      "Read fragrance guides, botanical ingredient stories, scent-layering rituals, and studio updates from GN Juzzi Perfumeries in Singapore.",
    keywords:
      "perfume blog Singapore, scent layering guide, attar vs EDP, oud fragrance notes, GN Juzzi journal",
    h1: "News & Blogs",
    robots: "index, follow",
  },
  "/contact": {
    title: "Contact Us & Studio Location | GN Juzzi Perfumeries Singapore",
    description:
      "Reach GN Juzzi Perfumeries at 1 Syed Alwi Rd, #05-01 Song Lin Building, Singapore for custom scent consultations, order assistance, and event favors.",
    keywords:
      "contact GN Juzzi Perfumeries, Song Lin Building perfumery, Singapore custom perfume inquiry, +65 8214 6439",
    h1: "Contact Us",
    robots: "index, follow",
  },
  "/contact/:topic": {
    title: "Wholesale & Custom Enquiries | GN Juzzi Perfumeries",
    description:
      "Submit wholesale fragrance, corporate gifting, wedding favors, or custom blend enquiries directly to GN Juzzi Perfumeries Singapore for prompt response.",
    keywords:
      "wholesale perfume inquiry Singapore, bespoke wedding favors, corporate scent gifting",
    h1: "Wholesale Enquiries",
    robots: "index, follow",
  },
  "/login": {
    title: "Account Sign In | GN Juzzi Perfumeries",
    description:
      "Sign in or register an atelier account with GN Juzzi Perfumeries to manage saved addresses, fragrance wishlist, order history, and reward points.",
    keywords: "GN Juzzi login, customer account, order tracking",
    h1: "Welcome Back",
    robots: "noindex, nofollow",
  },
  "/account": {
    title: "My Atelier Account | GN Juzzi Perfumeries",
    description:
      "Manage your GN Juzzi Perfumeries member profile, shipping and billing addresses, saved fragrance wishlist, and loyalty rewards.",
    keywords: "GN Juzzi account, customer dashboard, order history",
    h1: "My Profile",
    robots: "noindex, nofollow",
  },
  "/account/:tab": {
    title: "Account Settings & Orders | GN Juzzi Perfumeries",
    description:
      "View and manage your profile settings, address book, past fragrance orders, saved wishlist, and atelier loyalty rewards at GN Juzzi Perfumeries.",
    keywords: "my orders, saved wishlist, address book, atelier rewards",
    h1: "Account Dashboard",
    robots: "noindex, nofollow",
  },
  "/cart": {
    title: "Your Scent Bag | GN Juzzi Perfumeries",
    description:
      "Review the selected perfumes, attar oils, and home fragrances in your GN Juzzi Perfumeries bag before proceeding to secure checkout.",
    keywords: "shopping bag, GN Juzzi cart",
    h1: "Your Scent Bag",
    robots: "noindex, nofollow",
  },
  "/checkout": {
    title: "Secure HitPay Checkout | GN Juzzi Perfumeries",
    description:
      "Complete your GN Juzzi Perfumeries order securely via HitPay encrypted payment with automatic PDF invoice email confirmation.",
    keywords: "HitPay checkout, GN Juzzi secure payment",
    h1: "Secure Checkout",
    robots: "noindex, nofollow",
  },
  "/order-placed": {
    title: "Order Confirmation & Payment Status | GN Juzzi Perfumeries",
    description:
      "Verify your HitPay payment confirmation status, view your order reference summary, and track PDF invoice delivery for GN Juzzi Perfumeries.",
    keywords: "order confirmation, HitPay payment status, GN Juzzi invoice",
    h1: "Order Confirmation",
    robots: "noindex, nofollow",
  },
};

export function normalizePathname(pathname = "/") {
  const raw = String(pathname || "/").split("?")[0].split("#")[0].trim();
  if (!raw || raw === "/") return "/";
  return raw.replace(/\/+$/, "").toLowerCase();
}

export function getCanonicalUrl(pathname = "/") {
  const normalized = normalizePathname(pathname);
  return `${SEO_DEFAULTS.siteUrl}${normalized === "/" ? "/" : normalized}`;
}

function formatSlugLabel(slug = "") {
  return String(slug)
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function resolveAbsoluteImageUrl(imgPath) {
  if (!imgPath) return SEO_DEFAULTS.defaultOgImage;
  const trimmed = String(imgPath).trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const clean = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return `${SEO_DEFAULTS.siteUrl}${clean}`;
}

/**
 * Resolves full SEO metadata for any route pathname, applying common defaults,
 * dynamic parameter enrichment, and optional page-level overrides.
 */
export function getSeoForRoute(pathname = "/", overrides = {}) {
  const cleanPath = normalizePathname(pathname);
  let baseEntry = SEO_CONFIG[cleanPath];

  if (!baseEntry) {
    if (cleanPath.startsWith("/shop/brands/")) {
      const brandSlug = cleanPath.replace("/shop/brands/", "").split("/")[0];
      const brandLabel = BRAND_LABELS[brandSlug] || formatSlugLabel(brandSlug) || "Brand";
      baseEntry = {
        ...SEO_CONFIG["/shop/brands/:brandSlug"],
        title: `${brandLabel} Perfumes & Oils | GN Juzzi Perfumeries Singapore`,
        description: `Shop authentic ${brandLabel} fragrances, concentrated oils, and gift-ready sprays curated in Singapore by GN Juzzi Perfumeries.`,
        keywords: `${brandLabel} Singapore, ${brandLabel} perfumes, buy ${brandLabel} online, GN Juzzi Perfumeries`,
        h1: brandLabel,
      };
    } else if (cleanPath.startsWith("/shop/")) {
      const categorySlug = cleanPath.replace("/shop/", "").split("/")[0];
      const catLabel = formatSlugLabel(categorySlug) || "Collection";
      baseEntry = {
        ...SEO_CONFIG["/shop"],
        title: `${catLabel} | GN Juzzi Perfumeries Singapore`,
        description: `Explore curated ${catLabel.toLowerCase()} from GN Juzzi Perfumeries in Singapore—crafted with refined botanicals and lasting scent notes.`,
        h1: catLabel,
      };
    } else if (cleanPath.startsWith("/product/")) {
      const productSlug = cleanPath.replace("/product/", "").split("/")[0];
      const productTitle = formatSlugLabel(productSlug) || "Signature Fragrance";
      baseEntry = {
        ...SEO_CONFIG["/product/:productSlug"],
        title: `${productTitle} | GN Juzzi Perfumeries Singapore`,
        h1: productTitle,
      };
    } else if (cleanPath.startsWith("/contact/")) {
      const topic = cleanPath.replace("/contact/", "").split("/")[0];
      const topicLabel =
        CONTACT_TOPIC_LABELS[topic] || `${formatSlugLabel(topic)} Enquiries`;
      baseEntry = {
        ...SEO_CONFIG["/contact/:topic"],
        title: `${topicLabel} | GN Juzzi Perfumeries Singapore`,
        h1: topicLabel,
      };
    } else if (cleanPath.startsWith("/account/")) {
      const tab = cleanPath.replace("/account/", "").split("/")[0];
      const tabLabel = ACCOUNT_TAB_LABELS[tab] || formatSlugLabel(tab) || "My Account";
      baseEntry = {
        ...SEO_CONFIG["/account/:tab"],
        title: `${tabLabel} | GN Juzzi Perfumeries`,
        h1: tabLabel,
      };
    } else {
      baseEntry = SEO_CONFIG["/"];
    }
  }

  const merged = {
    ...SEO_DEFAULTS,
    ...baseEntry,
    ...overrides,
  };

  return {
    title: merged.title,
    description: merged.description,
    keywords: merged.keywords,
    h1: merged.h1,
    author: merged.author || SEO_DEFAULTS.author,
    publisher: merged.publisher || SEO_DEFAULTS.publisher,
    robots: merged.robots || SEO_DEFAULTS.robots,
    lang: merged.lang || SEO_DEFAULTS.lang,
    canonical: merged.canonical || getCanonicalUrl(cleanPath),
    ogType: merged.ogType || "website",
    ogImage: resolveAbsoluteImageUrl(merged.ogImage || merged.image),
    siteName: merged.siteName || SEO_DEFAULTS.siteName,
    twitterCard: merged.twitterCard || SEO_DEFAULTS.twitterCard,
  };
}

export default SEO_CONFIG;
