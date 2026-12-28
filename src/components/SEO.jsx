import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { getSeoForRoute, normalizePathname, SEO_DEFAULTS } from "../seo";

function upsertMetaTag(attrName, attrValue, content) {
  if (!content) return;
  const selector = `meta[${attrName}="${attrValue}"]`;
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", String(content));
}

function upsertCanonicalLink(href) {
  if (!href) return;
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", String(href));
}

function buildDefaultBreadcrumbs(pathname, resolvedTitle) {
  const clean = normalizePathname(pathname);
  const items = [
    { name: "Home", item: `${SEO_DEFAULTS.siteUrl}/` },
  ];

  if (clean === "/") return items;

  if (clean.startsWith("/shop/brands/")) {
    const brandName = String(resolvedTitle || "Brand").split("|")[0].trim();
    items.push({ name: "Products", item: `${SEO_DEFAULTS.siteUrl}/shop` });
    items.push({
      name: "Brand Perfumes",
      item: `${SEO_DEFAULTS.siteUrl}/shop/brand-perfumes`,
    });
    items.push({ name: brandName, item: `${SEO_DEFAULTS.siteUrl}${clean}` });
    return items;
  }

  if (clean.startsWith("/shop/")) {
    const label = String(resolvedTitle || "Collection").split("|")[0].trim();
    items.push({ name: "Products", item: `${SEO_DEFAULTS.siteUrl}/shop` });
    items.push({ name: label, item: `${SEO_DEFAULTS.siteUrl}${clean}` });
    return items;
  }

  const label = String(resolvedTitle || "").split("|")[0].trim() || clean.slice(1);
  items.push({ name: label, item: `${SEO_DEFAULTS.siteUrl}${clean}` });
  return items;
}

function buildSchemaEntries({
  pathname,
  resolved,
  breadcrumbs,
  productSchema,
  faqItems,
}) {
  const schemas = [];

  // 1. Organization / LocalBusiness Schema
  schemas.push({
    key: "organization",
    data: {
      "@context": "https://schema.org",
      "@type": ["Organization", "LocalBusiness"],
      name: "PLOT CREATIVE PTE LTD",
      legalName: "PLOT CREATIVE PTE LTD",
      alternateName: "GN Juzzi Perfumeries",
      url: SEO_DEFAULTS.siteUrl,
      logo: `${SEO_DEFAULTS.siteUrl}/logo.png`,
      image: SEO_DEFAULTS.defaultOgImage,
      telephone: "+65 8214 6439",
      email: "hello@gnjuzzi.com.sg",
      priceRange: "$$",
      currenciesAccepted: "SGD",
      address: {
        "@type": "PostalAddress",
        streetAddress: "1 Syed Alwi Rd, #05-01 Song Lin Building",
        addressLocality: "Singapore",
        postalCode: "207638",
        addressCountry: "SG",
      },
      contactPoint: {
        "@type": "ContactPoint",
        telephone: "+65 8214 6439",
        email: "hello@gnjuzzi.com.sg",
        contactType: "customer service",
        availableLanguage: ["English"],
      },
    },
  });

  // 2. WebSite Schema
  schemas.push({
    key: "website",
    data: {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "GN Juzzi Perfumeries",
      url: SEO_DEFAULTS.siteUrl,
      inLanguage: resolved.lang,
      author: {
        "@type": "Organization",
        name: resolved.author,
      },
      publisher: {
        "@type": "Organization",
        name: resolved.publisher,
      },
    },
  });

  // 3. BreadcrumbList Schema
  const crumbTrail =
    Array.isArray(breadcrumbs) && breadcrumbs.length > 0
      ? breadcrumbs
      : buildDefaultBreadcrumbs(pathname, resolved.h1 || resolved.title);

  schemas.push({
    key: "breadcrumbs",
    data: {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: crumbTrail.map((crumb, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: crumb.name,
        item: crumb.item,
      })),
    },
  });

  // 4. Product + Offer Schema (on product detail pages)
  if (productSchema && productSchema.name) {
    const rawImageList = Array.isArray(productSchema.images) && productSchema.images.length > 0
      ? productSchema.images
      : productSchema.image
      ? [productSchema.image]
      : [resolved.ogImage];
    const resolvedImages = rawImageList.map((img) => {
      const clean = String(img || "").trim();
      if (!clean) return resolved.ogImage;
      return /^https?:\/\//i.test(clean)
        ? clean
        : `${SEO_DEFAULTS.siteUrl}${clean.startsWith("/") ? clean : `/${clean}`}`;
    });

    const additionalProperties = [];
    if (productSchema.scentFamily) {
      additionalProperties.push({
        "@type": "PropertyValue",
        name: "Scent Family",
        value: productSchema.scentFamily,
      });
    }
    if (productSchema.ml) {
      additionalProperties.push({
        "@type": "PropertyValue",
        name: "Volume",
        value: productSchema.ml,
      });
    }

    schemas.push({
      key: "product",
      data: {
        "@context": "https://schema.org",
        "@type": "Product",
        name: productSchema.name,
        image: resolvedImages,
        description: productSchema.description || resolved.description,
        sku: productSchema.sku || productSchema.id || undefined,
        category: productSchema.scentFamily
          ? `${productSchema.category || "Perfumes"} - ${productSchema.scentFamily}`
          : productSchema.category || "Perfumes",
        ...(additionalProperties.length > 0
          ? { additionalProperty: additionalProperties }
          : {}),
        brand: {
          "@type": "Brand",
          name: productSchema.brand || "GN Juzzi Perfumeries",
        },
        manufacturer: {
          "@type": "Organization",
          name: "PLOT CREATIVE PTE LTD",
        },
        offers: {
          "@type": "Offer",
          url: resolved.canonical,
          priceCurrency: productSchema.currency || "SGD",
          price: Number(productSchema.price || 0).toFixed(2),
          availability: productSchema.inStock
            ? "https://schema.org/InStock"
            : "https://schema.org/OutOfStock",
          seller: {
            "@type": "Organization",
            name: "PLOT CREATIVE PTE LTD",
          },
        },
      },
    });
  }

  // 5. FAQPage Schema (matches visible Q&A blocks)
  if (Array.isArray(faqItems) && faqItems.length > 0) {
    schemas.push({
      key: "faq",
      data: {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqItems.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      },
    });
  }

  return schemas;
}

/**
 * Reusable SEO & JSON-LD manager component.
 * Resolves metadata from src/seo.js for the current route and injects dynamic,
 * deduplicated structured data scripts cleanly on every route navigation.
 */
export default function SEO({
  title,
  description,
  keywords,
  h1,
  robots,
  canonical,
  image,
  ogImage,
  ogType,
  author,
  publisher,
  lang,
  breadcrumbs,
  productSchema,
  faqItems,
} = {}) {
  const { pathname } = useLocation();

  const resolved = getSeoForRoute(pathname, {
    ...(title ? { title } : {}),
    ...(description ? { description } : {}),
    ...(keywords ? { keywords } : {}),
    ...(h1 ? { h1 } : {}),
    ...(robots ? { robots } : {}),
    ...(canonical ? { canonical } : {}),
    ...(ogImage || image ? { ogImage: ogImage || image } : {}),
    ...(ogType ? { ogType } : {}),
    ...(author ? { author } : {}),
    ...(publisher ? { publisher } : {}),
    ...(lang ? { lang } : {}),
  });

  const serializedSchemas = JSON.stringify(
    buildSchemaEntries({
      pathname,
      resolved,
      breadcrumbs,
      productSchema,
      faqItems,
    })
  );

  useEffect(() => {
    document.documentElement.lang = resolved.lang;
    document.title = resolved.title;

    upsertMetaTag("name", "description", resolved.description);
    upsertMetaTag("name", "keywords", resolved.keywords);
    upsertMetaTag("name", "author", resolved.author);
    upsertMetaTag("name", "publisher", resolved.publisher);
    upsertMetaTag("name", "robots", resolved.robots);

    upsertCanonicalLink(resolved.canonical);

    upsertMetaTag("property", "og:title", resolved.title);
    upsertMetaTag("property", "og:description", resolved.description);
    upsertMetaTag("property", "og:url", resolved.canonical);
    upsertMetaTag("property", "og:type", resolved.ogType);
    upsertMetaTag("property", "og:image", resolved.ogImage);
    upsertMetaTag("property", "og:site_name", resolved.siteName);

    upsertMetaTag("name", "twitter:card", resolved.twitterCard);
    upsertMetaTag("name", "twitter:title", resolved.title);
    upsertMetaTag("name", "twitter:description", resolved.description);
    upsertMetaTag("name", "twitter:image", resolved.ogImage);
  }, [
    resolved.lang,
    resolved.title,
    resolved.description,
    resolved.keywords,
    resolved.author,
    resolved.publisher,
    resolved.robots,
    resolved.canonical,
    resolved.ogType,
    resolved.ogImage,
    resolved.siteName,
    resolved.twitterCard,
  ]);

  // Replace managed JSON-LD script tags atomically so zero duplicates exist across route transitions
  useEffect(() => {
    const existing = document.head.querySelectorAll(
      'script[type="application/ld+json"][data-seo-schema]'
    );
    existing.forEach((node) => node.remove());

    const entries = JSON.parse(serializedSchemas);
    const createdNodes = entries.map(({ key, data }) => {
      const script = document.createElement("script");
      script.type = "application/ld+json";
      script.setAttribute("data-seo-schema", key);
      script.textContent = JSON.stringify(data);
      document.head.appendChild(script);
      return script;
    });

    return () => {
      createdNodes.forEach((node) => node.remove());
    };
  }, [serializedSchemas]);

  return null;
}
