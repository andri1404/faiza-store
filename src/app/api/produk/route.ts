import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { writeFile } from "fs/promises";
import path from "path";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const search = searchParams.get("search") || "";
  const categoryId = searchParams.get("categoryId") || "";
  const lowStock = searchParams.get("lowStock") === "true";
  const barcode = searchParams.get("barcode") || "";

  const where: Record<string, unknown> = {};
  if (search) where.name = { contains: search };
  if (categoryId) where.categoryId = categoryId;
  if (barcode) where.barcode = barcode;
  if (lowStock) where.stock = { lte: prisma.product.fields.minStock };

  const products = await prisma.product.findMany({
    where,
    include: { category: true },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json(products);
}

export async function POST(req: NextRequest) {
  const formData = await req.formData();

  const name = formData.get("name") as string;
  const barcode = formData.get("barcode") as string;
  const categoryId = (formData.get("categoryId") as string) || null;
  const buyPrice = parseFloat(formData.get("buyPrice") as string) || 0;
  const sellPrice = parseFloat(formData.get("sellPrice") as string) || 0;
  const stock = parseInt(formData.get("stock") as string) || 0;
  const minStock = parseInt(formData.get("minStock") as string) || 5;
  const imageFile = formData.get("image") as File | null;

  let imagePath: string | null = null;

  if (imageFile && imageFile.size > 0) {
    const buffer = Buffer.from(await imageFile.arrayBuffer());
    const ext = imageFile.name.split(".").pop() || "jpg";
    const filename = `product-${Date.now()}.${ext}`;
    const filepath = path.join(process.cwd(), "public", "uploads", filename);
    await writeFile(filepath, buffer);
    imagePath = `/uploads/${filename}`;
  }

  const product = await prisma.product.create({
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

  if (stock > 0) {
    await prisma.stockLog.create({
      data: {
        productId: product.id,
        type: "in",
        quantity: stock,
        note: "Stok awal",
      },
    });
  }

  return NextResponse.json(product, { status: 201 });
}
