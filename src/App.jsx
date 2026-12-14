
/* ==================================================
   WEEK 9 - DAY 1
   MINI-SHOP APPLICATION
   ================================================== */

import { useState, useEffect } from "react";
import {
  fetchProducts,
  fetchCategories,
  createProduct,
  deleteProduct,
} from "./api/products";

function App() {
  const params = new URLSearchParams(window.location.search);

  const [category, setCategory] = useState(
    params.get("category") || ""
  );

  const [page, setPage] = useState(
    Number(params.get("page")) || 1
  );

  const [categories, setCategories] = useState([]);
  const [productsList, setProductsList] = useState([]);
  const [productsStatus, setProductsStatus] = useState("loading");
  const [total, setTotal] = useState(0);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [error, setError] = useState("");

  const limit = 12;
  const skip = (page - 1) * limit;

  // Load products and categories in parallel
  useEffect(() => {
    const controller = new AbortController();

    async function loadShopData() {
      setProductsStatus("loading");
      setError("");

      try {
        const [productsResult, categoriesResult] =
          await Promise.all([
            fetchProducts({
              limit,
              skip,
              category,
              signal: controller.signal,
            }),
            fetchCategories({
              signal: controller.signal,
            }),
          ]);

        setProductsList(productsResult.products);
        setTotal(productsResult.total);
        setCategories(categoriesResult);
        setProductsStatus("success");
      } catch (error) {
        if (controller.signal.aborted) return;

        setError("Could not load shop data.");
        setProductsStatus("error");
      } finally {
        if (!controller.signal.aborted) {
          setLoadingCategories(false);
        }
      }
    }

    loadShopData();

    return () => controller.abort();
  }, [category, page]);

  // Keep category and page synchronized with the URL
  useEffect(() => {
    const url = new URL(window.location.href);

    if (category) {
      url.searchParams.set("category", category);
    } else {
      url.searchParams.delete("category");
    }

    url.searchParams.set("page", page);

    window.history.replaceState(null, "", url);
  }, [category, page]);

  // Add product using POST
  async function handleAddProduct(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    const newProduct = {
      title: formData.get("title"),
      price: Number(formData.get("price")),
    };

    try {
      const created = await createProduct(newProduct);

      setProductsList((previous) => [
        created,
        ...previous,
      ]);

      setTotal((previous) => previous + 1);
      form.reset();
    } catch {
      setError("Could not add product.");
    }
  }

  // Delete product with optimistic update and rollback
  async function handleDelete(id) {
    const previous = [...productsList];

    setProductsList((current) =>
      current.filter((product) => product.id !== id)
    );

    try {
      await deleteProduct(id);
      setTotal((current) => Math.max(0, current - 1));
    } catch {
      setProductsList(previous);
      setError("Could not delete product. The product was restored.");
    }
  }

  // Change category
  function handleCategoryChange(value) {
    setCategory(value);
    setPage(1);
    setProductsList([]);
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-blue-700 text-white p-6">
        <h1 className="text-3xl font-bold">
          Week 9 Mini Shop
        </h1>
        <p className="mt-2">
          React + Axios + DummyJSON
        </p>
      </header>

      <main className="max-w-6xl mx-auto p-6">

        {/* Add Product Form */}
        <form
          onSubmit={handleAddProduct}
          className="bg-white p-5 rounded-lg shadow mb-8"
        >
          <h2 className="text-xl font-bold mb-4">
            Add Product
          </h2>

          <div className="flex flex-col md:flex-row gap-3">
            <input
              name="title"
              placeholder="Product name"
              required
              className="border p-3 rounded flex-1"
            />

            <input
              name="price"
              type="number"
              min="0.01"
              step="0.01"
              placeholder="Price"
              required
              className="border p-3 rounded md:w-40"
            />

            <button
              type="submit"
              className="bg-blue-600 text-white px-6 py-3 rounded"
            >
              Add Product
            </button>
          </div>
        </form>

        {/* Products and Category */}
        <div className="flex flex-col sm:flex-row justify-between gap-4 mb-6">
          <h2 className="text-2xl font-bold">
            Products
          </h2>

          <select
            value={category}
            onChange={(event) =>
              handleCategoryChange(event.target.value)
            }
            className="border p-3 rounded bg-white"
          >
            <option value="">All Categories</option>

            {!loadingCategories &&
              categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
          </select>
        </div>

        {/* Error Message */}
        {error && (
          <p
            role="alert"
            className="bg-blue-100 text-blue-700 p-3 mb-4 rounded"
          >
            {error}
          </p>
        )}

        {/* Loading State */}
        {productsStatus === "loading" && (
          <p className="text-center py-10">
            Loading products...
          </p>
        )}

        {/* Error State */}
        {productsStatus === "error" && (
          <p className="text-blue-600">{error}</p>
        )}

        {/* Empty State */}
        {productsStatus === "success" &&
          productsList.length === 0 && (
            <p>No products found.</p>
          )}

        {/* Product List */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {productsList.map((product) => (
            <div
              key={product.id}
              className="bg-white rounded-lg shadow p-4"
            >
              {product.thumbnail && (
                <img
                  src={product.thumbnail}
                  alt={product.title}
                  className="w-full h-40 object-contain mb-3"
                />
              )}

              <h3 className="font-semibold">
                {product.title}
              </h3>

              <p className="text-blue-700 font-bold mt-2">
                ${product.price}
              </p>

              <button
                onClick={() => handleDelete(product.id)}
                className="bg-blue-600 text-white px-4 py-2 rounded mt-4 w-full"
              >
                Delete
              </button>
            </div>
          ))}
        </div>

        {/* Pagination */}
        <div className="flex justify-center items-center gap-4 mt-8">
          <button
            disabled={page === 1}
            onClick={() =>
              setPage((current) => current - 1)
            }
            className="bg-gray-800 text-white px-5 py-2 rounded disabled:opacity-40"
          >
            Previous
          </button>

          <span>Page {page}</span>

          <button
            disabled={
              productsStatus !== "success" ||
              skip + limit >= total
            }
            onClick={() =>
              setPage((current) => current + 1)
            }
            className="bg-gray-800 text-white px-5 py-2 rounded disabled:opacity-40"
          >
            Next
          </button>
        </div>

      </main>
    </div>
  );
}

export default App;
