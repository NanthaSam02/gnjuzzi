import { DEFAULT_CATALOG, loadDb } from "./localStore";

export const fetchCatalog = async () => {
  // Future Spring Boot API switch point:
  // const res = await fetch("http://localhost:8080/api/catalog");
  // return res.json();
  const db = loadDb();
  return Promise.resolve(db.catalog || DEFAULT_CATALOG);
};