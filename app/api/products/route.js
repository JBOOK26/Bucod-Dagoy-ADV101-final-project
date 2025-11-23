// app/api/products/route.js
import { NextResponse } from "next/server";
import pool from "@/lib/db";

// GET /api/products – list all products
export async function GET() {
  try {
    const [rows] = await pool.query(
      "SELECT id, name, price_cents, stock FROM products ORDER BY id DESC"
    );
    return NextResponse.json(rows);
  } catch (err) {
    console.error("GET /products error:", err);
    return NextResponse.json(
      { error: "Server error while loading products" },
      { status: 500 }
    );
  }
}

// POST /api/products – create product
export async function POST(req) {
  try {
    const { name, price, stock } = await req.json();

    if (!name || price == null || stock == null) {
      return NextResponse.json(
        { error: "Name, price, and stock are required" },
        { status: 400 }
      );
    }

    const price_cents = Math.round(Number(price) * 100);
    const stockInt = Number(stock);

    const [result] = await pool.query(
      "INSERT INTO products (name, price_cents, stock) VALUES (?, ?, ?)",
      [name, price_cents, stockInt]
    );

    return NextResponse.json(
      { id: result.insertId, name, price_cents, stock: stockInt },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /products error:", err);
    return NextResponse.json(
      { error: "Server error while creating product" },
      { status: 500 }
    );
  }
}
