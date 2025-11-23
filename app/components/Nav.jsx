"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function Nav() {
  const [signedIn, setSignedIn] = useState(false);
  const [theme, setTheme] = useState("light");
  const router = useRouter();

  // Check auth + theme on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      setSignedIn(!!localStorage.getItem("token"));

      const stored = localStorage.getItem("theme");
      const initial = stored === "dark" ? "dark" : "light";
      setTheme(initial);
      document.documentElement.setAttribute("data-theme", initial);
    }

    function onStorage() {
      setSignedIn(!!localStorage.getItem("token"));
    }

    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  function handleLogout() {
    localStorage.removeItem("token");
    setSignedIn(false);
    router.push("/auth/login");
  }

  function toggleTheme() {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    localStorage.setItem("theme", next);
    document.documentElement.setAttribute("data-theme", next);
  }

  return (
    <header className="nav">
      <div className="nav-left">
        <Link href="/" className="nav-brand">
          Inventory
        </Link>
        <span className="small">• lightweight</span>
      </div>

      <div className="nav-links">
        <Link href="/products">Products</Link>
        <Link href="/sales/new">Record Sale</Link>
        <Link href="/sales">Sales</Link>

        {signedIn ? (
          <button className="btn ghost" onClick={handleLogout}>
            Logout
          </button>
        ) : (
          <>
            <Link href="/auth/login">Login</Link>
            <Link href="/auth/register">Register</Link>
          </>
        )}

        <button className="theme-toggle" type="button" onClick={toggleTheme}>
          <span>{theme === "light" ? "🌙" : "☀️"}</span>
          <span>{theme === "light" ? "Dark" : "Light"}</span>
        </button>
      </div>
    </header>
  );
}