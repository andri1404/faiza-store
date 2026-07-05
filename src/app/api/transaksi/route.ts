import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getDayRange } from "@/lib/utils";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date");
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const search = searchParams.get("search") || "";

  const where: Record<string, unknown> = {};

  if (date) {
    where.createdAt = getDayRange(new Date(date));
  } else if (from && to) {
    const start = new Date(from);
    start.setHours(0, 0, 0, 0);
    const end = new Date(to);
    end.setHours(23, 59, 59, 999);
    where.createdAt = { gte: start, lte: end };
  }

  if (search) {
    where.id = { contains: search };
  }

  const transactions = await prisma.transaction.findMany({
    where,
    include: { items: { include: { product: { select: { name: true } } } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(transactions);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { items, paymentMethod, customerName, note } = body;

  if (!items || !Array.isArray(items) || items.length === 0) {
    return NextResponse.json({ error: "Keranjang kosong" }, { status: 400 });
  }

  const transaction = await prisma.$transaction(async (tx) => {
    let totalAmount = 0;
    let totalCost = 0;

    const txItems = [];

    for (const item of items) {
      const product = await tx.product.findUnique({ where: { id: item.productId } });
      if (!product) throw new Error(`Produk ${item.productId} tidak ditemukan`);
      if (product.stock < item.quantity) throw new Error(`Stok ${product.name} tidak mencukupi`);

      const subtotal = product.sellPrice * item.quantity;
      const cost = product.buyPrice * item.quantity;

      totalAmount += subtotal;
      totalCost += cost;

      txItems.push({
        productId: product.id,
        quantity: item.quantity,
        price: product.sellPrice,
        cost: product.buyPrice,
        subtotal,
      });

      await tx.product.update({
        where: { id: product.id },
        data: { stock: { decrement: item.quantity } },
      });

      await tx.stockLog.create({
        data: {
          productId: product.id,
          type: "out",
          quantity: item.quantity,
          note: `Penjualan`,
        },
      });
    }

    const profit = totalAmount - totalCost;

    return tx.transaction.create({
      data: {
        totalAmount,
        totalCost,
        profit,
        paymentMethod: paymentMethod || "cash",
        customerName: customerName || null,
        note: note || null,
        items: { create: txItems },
      },
      include: {
        items: { include: { product: { select: { name: true } } } },
      },
    });
  });

  return NextResponse.json(transaction, { status: 201 });
}
