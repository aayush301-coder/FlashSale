import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import Navbar from "../components/Navbar";
import ProductCard from "../components/product/ProductCard";
import productApi from "../api/productApi";
import "./Shop.css";

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [searchInput, setSearchInput] = useState(search);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  useEffect(() => {
    productApi
      .categories()
      .then((res) => setCategories(res.data.categories || []))
      .catch(() => setCategories([]));
  }, []);

  const load = useCallback(
    async (targetPage) => {
      setLoading(true);
      setError(null);
      try {
        const res = await productApi.list({
          search: search || undefined,
          category: category || undefined,
          page: targetPage,
          limit: 24,
        });
        setProducts(targetPage === 1 ? res.data.items : (prev) => [...prev, ...res.data.items]);
        setPage(res.data.page);
        setPages(res.data.pages);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    },
    [search, category]
  );

  useEffect(() => {
    load(1);
  }, [load]);

  function submitSearch(e) {
    e.preventDefault();
    const next = new URLSearchParams(searchParams);
    if (searchInput.trim()) next.set("search", searchInput.trim());
    else next.delete("search");
    setSearchParams(next);
  }

  function selectCategory(cat) {
    const next = new URLSearchParams(searchParams);
    if (cat) next.set("category", cat);
    else next.delete("category");
    setSearchParams(next);
  }

  return (
    <div className="shop-page">
      <Navbar />
      <div className="shop-wrap">
        <div className="shop-header">
          <h1 className="shop-title">Shop All Products</h1>
          <form className="shop-search" onSubmit={submitSearch}>
            <input
              type="text"
              placeholder="Search for clothes, laptops, mobiles, shoes, books..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
            <button type="submit">Search</button>
          </form>
        </div>

        <div className="shop-categories">
          <button className={`shop-cat-btn ${!category ? "active" : ""}`} onClick={() => selectCategory("")}>
            All
          </button>
          {categories.map((c) => (
            <button
              key={c}
              className={`shop-cat-btn ${category === c ? "active" : ""}`}
              onClick={() => selectCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>

        {loading && page === 1 && <p className="shop-status">Loading products...</p>}
        {error && <p className="shop-status shop-status--error">{error}</p>}
        {!loading && !error && products.length === 0 && (
          <p className="shop-status">No products found. Try a different search or category.</p>
        )}

        <div className="shop-grid">
          {products.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>

        {!loading && page < pages && (
          <button className="shop-load-more" onClick={() => load(page + 1)}>
            Load more
          </button>
        )}
        {loading && page > 1 && <p className="shop-status">Loading more...</p>}
      </div>
    </div>
  );
}
