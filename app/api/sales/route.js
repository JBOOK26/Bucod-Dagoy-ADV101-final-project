import pool from "@/lib/db";
import { NextResponse } from "next/server";

// GET /api/sales – list all sales
export async function GET() {
  try {
    const [rows] = await pool.query(
      `SELECT s.id, s.total_cents, s.created_at,
        (SELECT SUM(quantity) FROM sale_items WHERE sale_id = s.id) AS total_items
       FROM sales s ORDER BY s.id DESC`
    );

    return NextResponse.json(rows);
  } catch (err) {
    console.error("GET sales error:", err);
    return NextResponse.json({ error: "Failed to load sales" }, { status: 500 });
  }
}

// POST /api/sales – create new sale
export async function POST(request) {
  try {
    const { items } = await request.json();

    if (!items || items.length === 0)
      return NextResponse.json(
        { error: "No items provided" },
        { status: 400 }
      );

    let totalCents = 0;
    const conn = await pool.getConnection();
    await conn.beginTransaction();

    // Calculate total
    for (const item of items) {
      const [product] = await conn.query(
        "SELECT price_cents, stock FROM products WHERE id = ?",
        [item.product_id]
      );

      if (product.length === 0)
        throw new Error("Product not found");

      if (item.quantity > product[0].stock)
        throw new Error("Quantity exceeds stock");

      totalCents += product[0].price_cents * item.quantity;
    }

    // Insert sale
    const [saleResult] = await conn.query(
      "INSERT INTO sales (total_cents) VALUES (?)",
      [totalCents]
    );

    const saleId = saleResult.insertId;

    // Insert sale items + update stock
    for (const item of items) {
      const [product] = await conn.query(
        "SELECT price_cents FROM products WHERE id = ?",
        [item.product_id]
      );

      await conn.query(
        "INSERT INTO sale_items (sale_id, product_id, quantity, price_cents) VALUES (?, ?, ?, ?)",
        [saleId, item.product_id, item.quantity, product[0].price_cents]
      );

      await conn.query(
        "UPDATE products SET stock = stock - ? WHERE id = ?",
        [item.quantity, item.product_id]
      );
    }

    await conn.commit();
    conn.release();

    return NextResponse.json({ sale_id: saleId, total_cents: totalCents });
  } catch (err) {
    console.error("POST sales error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
