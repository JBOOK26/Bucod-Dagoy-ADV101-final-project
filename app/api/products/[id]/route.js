import pool from "../../../../lib/db";

export async function DELETE(request, context) {
  // ✅ Fix for Next.js 13–16 where params is a Promise
  const { id } = await context.params;

  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return new Response(
      JSON.stringify({ error: "Invalid id" }),
      { status: 400 }
    );
  }

  try {
    const [result] = await pool.query(
      "DELETE FROM products WHERE id = ?",
      [numericId]
    );

    if (result.affectedRows === 0) {
      return new Response(
        JSON.stringify({ error: "Product not found" }),
        { status: 404 }
      );
    }

    return new Response(
      JSON.stringify({ message: "Product deleted" }),
      { status: 200 }
    );
  } catch (err) {
    console.error("DELETE /api/products/[id] error:", err);
    return new Response(
      JSON.stringify({ error: "Server error" }),
      { status: 500 }
    );
  }
}

export async function PUT(request, context) {
  const { id } = await context.params;

  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return new Response(
      JSON.stringify({ error: "Invalid id" }),
      { status: 400 }
    );
  }

  const body = await request.json();
  const { name, price, stock } = body;

  if (!name || isNaN(price) || isNaN(stock)) {
    return new Response(
      JSON.stringify({ error: "Invalid update data" }),
      { status: 400 }
    );
  }

  try {
    const [result] = await pool.query(
      "UPDATE products SET name=?, price_cents=?, stock=? WHERE id=?",
      [name, Math.round(price * 100), stock, numericId]
    );

    if (result.affectedRows === 0) {
      return new Response(
        JSON.stringify({ error: "Product not found" }),
        { status: 404 }
      );
    }

    return new Response(
      JSON.stringify({ message: "Product updated" }),
      { status: 200 }
    );
  } catch (err) {
    console.error("PUT /api/products/[id] error:", err);
    return new Response(
      JSON.stringify({ error: "Server error" }),
      { status: 500 }
    );
  }
}
