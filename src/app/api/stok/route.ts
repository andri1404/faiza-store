import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  const products = await prisma.product.findMany({
    include: { category: true },
    orderBy: { stock: "asc" },
  });

  const lowStock = products.filter((p) => p.stock <= p.minStock);
  const outOfStock = products.filter((p) => p.stock === 0);

  return NextResponse.json({
    totalProducts: products.length,
    lowStockCount: lowStock.length,
    outOfStockCount: outOfStock.length,
    lowStock,
    products,
  });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { productId, type, quantity, note } = body;

  if (!productId || !type || !quantity) {
    return NextResponse.json({ error: "Data tidak lengkap" }, { status: 400 });
  }

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) return NextResponse.json({ error: "Produk tidak ditemukan" }, { status: 404 });

  const result = await prisma.$transaction(async (tx) => {
    const stockChange = type === "in" ? quantity : -quantity;
    const newStock = product.stock + stockChange;
    if (newStock < 0) throw new Error("Stok tidak mencukupi");

    await tx.product.update({
      where: { id: productId },
      data: { stock: newStock },
    });

    const log = await tx.stockLog.create({
      data: { productId, type, quantity, note: note || null },
    });

    return log;
  });

  return NextResponse.json(result, { status: 201 });
}
