import catalogData from "../data/catalog.json";

export const fetchCatalog = async () => {
  // Future Spring Boot API switch point:
  // const res = await fetch("http://localhost:8080/api/catalog");
  // return res.json();
  return Promise.resolve(catalogData);
};