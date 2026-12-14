/* ==================================================
   WEEK 9 - DAY 1
   PRODUCT API SERVICE
   ================================================== */

import { api } from "./client";

// Fetch all products
export async function fetchProducts({
  limit = 12,
  skip = 0,
  category = "",
  signal,
} = {}) {
  const endpoint = category
    ? `/products/category/${encodeURIComponent(category)}`
    : "/products";

  const { data } = await api.get(endpoint, {
    params: { limit, skip },
    signal,
  });

  return data;
}

// Fetch one product
export async function fetchProduct(id, { signal } = {}) {
  const { data } = await api.get(`/products/${id}`, { signal });
  return data;
}

// Fetch product categories
export async function fetchCategories({ signal } = {}) {
  const { data } = await api.get("/products/category-list", { signal });
  return data;
}

// Fetch products by category
export async function fetchProductsByCategory(category, { signal } = {}) {
  const { data } = await api.get(
    `/products/category/${encodeURIComponent(category)}`,
    { signal }
  );
  return data;
}

// Search products
export async function searchProducts(query, { signal } = {}) {
  const { data } = await api.get("/products/search", {
    params: { q: query },
    signal,
  });
  return data;
}

// Create a product
export async function createProduct(product) {
  const { data } = await api.post("/products/add", product);
  return data;
}

// Delete a product
export async function deleteProduct(id) {
  const { data } = await api.delete(`/products/${id}`);
  return data;
}