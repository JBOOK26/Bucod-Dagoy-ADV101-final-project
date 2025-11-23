"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function AuthGuard({ children }) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function check() {
      try {
        const res = await fetch("/api/auth/check", {
          method: "GET",
          credentials: "include",
        });

        if (!res.ok) {
          router.replace("/auth/login");
          return;
        }

        setLoading(false);
      } catch (err) {
        console.error(err);
        router.replace("/auth/login");
      }
    }

    check();
  }, [router]);

  if (loading) {
    return (
      <div style={{ padding: 24, color: "#fff" }}>
        Checking session…
      </div>
    );
  }

  return children;
}
