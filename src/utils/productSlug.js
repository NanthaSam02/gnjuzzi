export function getProductSlug(product) {
  if (!product) return "";
  if (product.slug) return product.slug;
  return (product.name || product.id || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function findProductBySlug(products = [], slug = "") {
  if (!slug) return null;
  const target = slug.toLowerCase();
  return (
    products.find(
      (item) =>
        getProductSlug(item) === target ||
        (item.id || "").toLowerCase() === target
    ) || null
  );
}
