import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { writeFile, unlink } from "fs/promises";
import path from "path";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      category: true,
      stockLogs: { orderBy: { createdAt: "desc" }, take: 50 },
      transactionItems: {
        include: { transaction: { select: { createdAt: true } } },
        take: 20,
      },
    },
  });
  if (!product) return NextResponse.json({ error: "Produk tidak ditemukan" }, { status: 404 });
  return NextResponse.json(product);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const formData = await req.formData();

  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Produk tidak ditemukan" }, { status: 404 });

  const name = formData.get("name") as string;
  const barcode = formData.get("barcode") as string;
  const categoryId = (formData.get("categoryId") as string) || null;
  const buyPrice = parseFloat(formData.get("buyPrice") as string) || 0;
  const sellPrice = parseFloat(formData.get("sellPrice") as string) || 0;
  const stock = formData.get("stock") ? parseInt(formData.get("stock") as string) : undefined;
  const minStock = parseInt(formData.get("minStock") as string) || 5;
  const imageFile = formData.get("image") as File | null;

  let imagePath = existing.image;

  if (imageFile && imageFile.size > 0) {
    if (existing.image) {
      const oldPath = path.join(process.cwd(), "public", existing.image);
      try { await unlink(oldPath); } catch {}
    }
    const buffer = Buffer.from(await imageFile.arrayBuffer());
    const ext = imageFile.name.split(".").pop() || "jpg";
    const filename = `product-${Date.now()}.${ext}`;
    const filepath = path.join(process.cwd(), "public", "uploads", filename);
    await writeFile(filepath, buffer);
    imagePath = `/uploads/${filename}`;
  }

  const product = await prisma.product.update({
    where: { id },
    data: {
      name,
      barcode: barcode || null,
      categoryId,
      buyPrice,
      sellPrice,
      stock,
      minStock,
      image: imagePath,
    },
    include: { category: true },
  });

  return NextResponse.json(product);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) return NextResponse.json({ error: "Produk tidak ditemukan" }, { status: 404 });

  if (product.image) {
    const oldPath = path.join(process.cwd(), "public", product.image);
    try { await unlink(oldPath); } catch {}
  }

  await prisma.product.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
