import pool from "@/lib/db";
import { NextResponse } from "next/server";

// GET /api/sales/:id – sale details
export async function GET(_, { params }) {
  try {
    const saleId = params.id;

    const [[sale]] = await pool.query(
      "SELECT id, total_cents, created_at FROM sales WHERE id = ?",
      [saleId]
    );

    if (!sale)
      return NextResponse.json({ error: "Sale not found" }, { status: 404 });

    const [items] = await pool.query(
      `SELECT si.quantity, si.price_cents, p.name
       FROM sale_items si
       JOIN products p ON si.product_id = p.id
       WHERE si.sale_id = ?`,
      [saleId]
    );

    return NextResponse.json({ sale, items });
  } catch (err) {
    console.error("GET sale details error:", err);
    return NextResponse.json(
      { error: "Failed to load sale details" },
      { status: 500 }
    );
  }
}

// DELETE /api/sales/:id – delete sale
export async function DELETE(_, { params }) {
  try {
    const saleId = params.id;

    await pool.query("DELETE FROM sale_items WHERE sale_id = ?", [saleId]);
    await pool.query("DELETE FROM sales WHERE id = ?", [saleId]);

    return NextResponse.json({ message: "Sale deleted" });
  } catch (err) {
    console.error("DELETE sale error:", err);
    return NextResponse.json(
      { error: "Failed to delete sale" },
      { status: 500 }
    );
  }
}
