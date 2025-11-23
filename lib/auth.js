// lib/auth.js
import jwt from "jsonwebtoken";
import cookie from "cookie";
import pool from "./db";

const JWT_SECRET = process.env.JWT_SECRET;

// Set auth cookie after login / register
export function setAuthCookie(res, user) {
  const token = jwt.sign(
    { userId: user.id, email: user.email },
    JWT_SECRET,
    { expiresIn: "7d" }
  );

  res.headers.append(
    "Set-Cookie",
    cookie.serialize("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    })
  );
}

// Clear auth cookie on logout
export function clearAuthCookie(res) {
  res.headers.append(
    "Set-Cookie",
    cookie.serialize("token", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    })
  );
}

// Read user info from JWT cookie
export async function getUserFromRequest(req) {
  try {
    const cookies = cookie.parse(req.headers.get("cookie") || "");
    const token = cookies.token;
    if (!token) return null;

    const payload = jwt.verify(token, JWT_SECRET);

    const [rows] = await pool.query(
      "SELECT id, name, email FROM users WHERE id = ?",
      [payload.userId]
    );

    return rows[0] || null;
  } catch {
    return null;
  }
}
