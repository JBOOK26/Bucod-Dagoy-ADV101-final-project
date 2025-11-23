"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Nav from "../../components/Nav";

export default function Page() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [status, setStatus] = useState(null);

  function change(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function submit(e) {
    e.preventDefault();
    setStatus(null);

    if (!form.email || !form.password || !form.name) {
      return setStatus({
        type: "error",
        text: "Name, email, and password are required",
      });
    }

    if (form.password.length < 6) {
      return setStatus({
        type: "error",
        text: "Password must be at least 6 characters",
      });
    }

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        return setStatus({
          type: "error",
          text: data.error || "Registration failed",
        });
      }

      // optional: mark “logged in” for navbar if you want
      if (typeof window !== "undefined") {
        localStorage.setItem("token", "logged-in");
        localStorage.setItem("user", JSON.stringify(data.user || {}));
      }

      setStatus({ type: "success", text: "Account created. Redirecting..." });

      setTimeout(() => {
        router.replace("/auth/login");
      }, 600);
    } catch (err) {
      console.error(err);
      setStatus({
        type: "error",
        text: "Server error. Please try again.",
      });
    }
  }

  return (
    <>
      <Nav />
      <div className="card" style={{ marginTop: 16 }}>
        <div className="page-header">
          <div>
            <h1 className="h1">Create account</h1>
            <p className="h2">Register to manage your inventory.</p>
          </div>
        </div>

        <form onSubmit={submit}>
          <div className="form-grid">
            <div>
              <label>Name</label>
              <input
                className="input"
                name="name"
                value={form.name}
                onChange={change}
              />
            </div>
            <div>
              <label>Email</label>
              <input
                className="input"
                type="email"
                name="email"
                value={form.email}
                onChange={change}
              />
            </div>
            <div>
              <label>Password</label>
              <input
                className="input"
                type="password"
                name="password"
                value={form.password}
                onChange={change}
              />
            </div>
          </div>

          <div className="row" style={{ marginTop: 10 }}>
            <button className="btn" type="submit">
              Create account
            </button>
            <button
              className="btn secondary"
              type="button"
              onClick={() => {
                setForm({ name: "", email: "", password: "" });
                setStatus(null);
              }}
            >
              Reset
            </button>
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
              style={{ marginTop: 12 }}
            >
              {status.text}
            </div>
          )}
        </form>
      </div>
    </>
  );
}
