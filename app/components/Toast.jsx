"use client";
import { useEffect, useState } from "react";

export default function Toast({ message, type = "info", onClose }) {
  const [visible, setVisible] = useState(!!message);

  useEffect(() => {
    setVisible(!!message);
    if (message) {
      const t = setTimeout(() => {
        setVisible(false);
        onClose?.();
      }, 3000);
      return () => clearTimeout(t);
    }
  }, [message, onClose]);

  if (!message || !visible) return null;

  return (
    <div style={{
      position: "fixed",
      right: 18,
      bottom: 22,
      zIndex: 9999,
      minWidth: 240
    }}>
      <div className={`msg ${type === "error" ? "error" : type === "success" ? "success" : "info"}`}>
        {message}
      </div>
    </div>
  );
}
