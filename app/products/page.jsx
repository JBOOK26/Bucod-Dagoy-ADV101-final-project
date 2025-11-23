"use client";

import { useEffect, useState } from "react";
import Nav from "../components/Nav";
import AuthGuard from "../components/AuthGuard";

function formatPrice(cents) {
  return (cents / 100).toFixed(2);
}

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState(null);
  const [search, setSearch] = useState("");

  const [form, setForm] = useState({
    name: "",
    price: "",
    stock: "",
  });

  const [editingId, setEditingId] = useState(null);

  // Load products from API
  async function loadProducts() {
    setLoading(true);
    setStatus(null);
    try {
      const res = await fetch("/api/products");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load products");
      setProducts(data);
    } catch (err) {
      console.error(err);
      setStatus({ type: "error", text: "Failed to load products." });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  function onChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  // CREATE / UPDATE
  async function handleSubmit(e) {
    e.preventDefault();
    setStatus(null);

    if (!form.name || !form.price || !form.stock) {
      return setStatus({
        type: "error",
        text: "Name, price, and stock are required.",
      });
    }

    const body = {
      name: form.name,
      price: Number(form.price),
      stock: Number(form.stock),
    };

    try {
      if (editingId) {
        const res = await fetch(`/api/products/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok)
          throw new Error(data.error || "Failed to update product");

        setStatus({ type: "success", text: "Product updated." });
      } else {
        const res = await fetch("/api/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });

        const data = await res.json();
        if (!res.ok)
          throw new Error(data.error || "Failed to add product");

        setStatus({ type: "success", text: "Product added." });
      }

      setForm({ name: "", price: "", stock: "" });
      setEditingId(null);
      await loadProducts();
    } catch (err) {
      console.error(err);
      setStatus({ type: "error", text: err.message || "Server error." });
    }
  }

  function startEdit(p) {
    setEditingId(p.id);
    setForm({
      name: p.name,
      price: (p.price_cents / 100).toString(),
      stock: p.stock.toString(),
    });
    setStatus(null);
  }

  // DELETE
  async function deleteProduct(idFromRow) {
    const numericId = Number(idFromRow);

    if (!Number.isInteger(numericId) || numericId <= 0) {
      console.error("deleteProduct called with invalid id:", idFromRow);
      setStatus({
        type: "error",
        text: "Cannot delete this product because its ID is invalid.",
      });
      return;
    }

    if (!confirm("Delete this product?")) return;

    try {
      const res = await fetch(`/api/products/${numericId}`, {
        method: "DELETE",
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok)
        throw new Error(data.error || "Failed to delete product");

      setStatus({ type: "success", text: "Product deleted." });
      await loadProducts();
    } catch (err) {
      console.error("deleteProduct error:", err);
      setStatus({
        type: "error",
        text: err.message || "Server error while deleting.",
      });
    }
  }

  // Derived stats
  const totalProducts = products.length;
  const totalStock = products.reduce((sum, p) => sum + (p.stock ?? 0), 0);
  const avgPrice =
    products.length === 0
      ? 0
      : products.reduce((sum, p) => sum + p.price_cents, 0) /
        products.length /
        100;

  const filtered = products.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (p.name || "").toLowerCase().includes(q);
  });

  return (
    <AuthGuard>
      <>
        <Nav />
        <div className="app-main">
          {/* Header + stats */}
          <section className="page-section">
            <div className="page-header">
              <div>
                <h1 className="h1">Products</h1>
                <p className="h2">
                  Manage inventory stored in your MySQL database.
                </p>
              </div>
              <span className="pill blue">Inventory overview</span>
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-label">Total products</div>
                <div className="stat-value">{totalProducts}</div>
                <div className="stat-sub">
                  Items currently in your catalog.
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-label">Total stock</div>
                <div className="stat-value">{totalStock}</div>
                <div className="stat-sub">
                  Units across all products.
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-label">Average price</div>
                <div className="stat-value">₱{avgPrice.toFixed(2)}</div>
                <div className="stat-sub">Based on listed items.</div>
              </div>
            </div>
          </section>

          {/* Form + search */}
          <section className="page-section card">
            <div className="page-header">
              <div>
                <h2 className="h1" style={{ fontSize: 18 }}>
                  {editingId ? "Edit product" : "Add product"}
                </h2>
                <p className="h2">
                  {editingId
                    ? "Update product details and save changes."
                    : "Create a new product with price and stock."}
                </p>
              </div>
              <div style={{ minWidth: 260 }}>
                <label style={{ fontSize: 12 }}>Search products</label>
                <input
                  className="input"
                  placeholder="Filter by name…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            <form onSubmit={handleSubmit} className="stack">
              <div className="form-grid">
                <div>
                  <label>Name</label>
                  <input
                    className="input"
                    name="name"
                    value={form.name}
                    onChange={onChange}
                    placeholder="e.g. Premium Coffee Beans"
                  />
                </div>
                <div>
                  <label>Price (PHP)</label>
                  <input
                    className="input"
                    name="price"
                    type="number"
                    step="0.01"
                    value={form.price}
                    onChange={onChange}
                    placeholder="e.g. 199.00"
                  />
                </div>
                <div>
                  <label>Stock</label>
                  <input
                    className="input"
                    name="stock"
                    type="number"
                    value={form.stock}
                    onChange={onChange}
                    placeholder="e.g. 50"
                  />
                </div>
              </div>

              <div className="row">
                <button className="btn" type="submit">
                  {editingId ? "Save changes" : "Add product"}
                </button>
                {editingId && (
                  <button
                    type="button"
                    className="btn secondary"
                    onClick={() => {
                      setEditingId(null);
                      setForm({ name: "", price: "", stock: "" });
                      setStatus(null);
                    }}
                  >
                    Cancel edit
                  </button>
                )}
              </div>

              {status && (
                <div
                  className={`msg ${
                    status.type === "error"
                      ? "error"
                      : status.type === "success"
                      ? "success"
                      : "info"
                  }`}
                >
                  {status.text}
                </div>
              )}
            </form>
          </section>

          {/* Table */}
          <section className="page-section card">
            <div className="row" style={{ marginBottom: 6 }}>
              <h2 className="h1" style={{ fontSize: 18, margin: 0 }}>
                Product list
              </h2>
              <span className="right small text-muted">
                Showing {filtered.length} of {products.length}
              </span>
            </div>

            {loading ? (
              <p className="small">Loading products…</p>
            ) : filtered.length === 0 ? (
              <p className="small">
                No products match this search. Try a different name.
              </p>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Price (PHP)</th>
                    <th>Stock</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((p) => (
                    <tr key={p.id}>
                      <td>{p.id}</td>
                      <td>{p.name}</td>
                      <td>₱{formatPrice(p.price_cents)}</td>
                      <td>{p.stock}</td>
                      <td>
                        <button
                          className="btn ghost"
                          type="button"
                          onClick={() => startEdit(p)}
                          style={{ marginRight: 6 }}
                        >
                          Edit
                        </button>
                          <button
                            className="btn secondary"
                            type="button"
                            onClick={() => deleteProduct(p.id)}
                          >
                            Delete
                          </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        </div>
      </>
    </AuthGuard>
  );
}