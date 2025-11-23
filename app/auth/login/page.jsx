"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Nav from "../../components/Nav";

export default function Page() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [form, setForm] = useState({ email: "", password: "" });
  const [status, setStatus] = useState(null);
  const [next, setNext] = useState("/products");

  useEffect(() => {
    const nextParam = searchParams?.get("next");
    if (nextParam) {
      try {
        setNext(decodeURIComponent(nextParam));
      } catch {
        // ignore bad value
      }
    }
  }, [searchParams]);

  function change(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function submit(e) {
    e.preventDefault();
    setStatus(null);

    if (!form.email || !form.password) {
      return setStatus({ type: "error", text: "Email & password required" });
    }

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        return setStatus({
          type: "error",
          text: data.error || "Login failed",
        });
      }

      // keep this so navbar knows you’re “logged in”
      if (typeof window !== "undefined") {
        localStorage.setItem("token", "logged-in");
        localStorage.setItem("user", JSON.stringify(data.user || {}));
      }

      setStatus({ type: "success", text: "Signed in. Redirecting..." });

      setTimeout(() => {
        router.replace(next || "/products");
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
            <h1 className="h1">Sign in</h1>
            <p className="h2">Access your inventory dashboard.</p>
          </div>
        </div>

        <form onSubmit={submit}>
          <div className="form-grid">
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
              Sign in
            </button>
            <div className="right small">
              Don&apos;t have an account? Go to Register.
            </div>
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
