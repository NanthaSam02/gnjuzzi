import { getProductSlug } from "../data/products";

export { getProductSlug };

export function findProductBySlug(products = [], slug = "") {
  if (!slug) return null;
  const target = slug.toLowerCase();
  return (
    products.find(
      (item) =>
        getProductSlug(item) === target ||
        (item.id || "").toLowerCase() === target ||
        (item.sku || "").toLowerCase() === target
    ) || null
  );
}
