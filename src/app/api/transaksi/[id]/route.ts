import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const transaction = await prisma.transaction.findUnique({
    where: { id },
    include: { items: { include: { product: true } } },
  });
  if (!transaction) return NextResponse.json({ error: "Transaksi tidak ditemukan" }, { status: 404 });
  return NextResponse.json(transaction);
}
