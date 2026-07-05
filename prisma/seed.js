const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  const categories = await Promise.all([
    prisma.category.create({ data: { name: "Makanan" } }),
    prisma.category.create({ data: { name: "Minuman" } }),
    prisma.category.create({ data: { name: "Snack" } }),
    prisma.category.create({ data: { name: "Kebutuhan Pokok" } }),
    prisma.category.create({ data: { name: "Rokok" } }),
  ]);

  console.log(`Created ${categories.length} categories`);

  const products = await Promise.all([
    prisma.product.create({
      data: {
        name: "Indomie Goreng",
        barcode: "8998866600303",
        categoryId: categories[0].id,
        buyPrice: 2500,
        sellPrice: 3500,
        stock: 48,
        minStock: 10,
      },
    }),
    prisma.product.create({
      data: {
        name: "Beras 1kg",
        barcode: "8991002100109",
        categoryId: categories[3].id,
        buyPrice: 12500,
        sellPrice: 15000,
        stock: 25,
        minStock: 5,
      },
    }),
    prisma.product.create({
      data: {
        name: "Aqua 600ml",
        barcode: "8996001600300",
        categoryId: categories[1].id,
        buyPrice: 2500,
        sellPrice: 4000,
        stock: 36,
        minStock: 12,
      },
    }),
    prisma.product.create({
      data: {
        name: "Chitato Sapi Panggang",
        barcode: "8998969100232",
        categoryId: categories[2].id,
        buyPrice: 8000,
        sellPrice: 11000,
        stock: 15,
        minStock: 5,
      },
    }),
    prisma.product.create({
      data: {
        name: "Sari Roti Tawar",
        barcode: "8997007100081",
        categoryId: categories[0].id,
        buyPrice: 10000,
        sellPrice: 14000,
        stock: 8,
        minStock: 5,
      },
    }),
    prisma.product.create({
      data: {
        name: "Teh Botol Sosro",
        barcode: "8996001601307",
        categoryId: categories[1].id,
        buyPrice: 4000,
        sellPrice: 6000,
        stock: 24,
        minStock: 10,
      },
    }),
    prisma.product.create({
      data: {
        name: "Sampoerna Mild 16",
        barcode: "8999900110000",
        categoryId: categories[4].id,
        buyPrice: 29000,
        sellPrice: 33000,
        stock: 18,
        minStock: 5,
      },
    }),
    prisma.product.create({
      data: {
        name: "Minyak Goreng Bimoli 1L",
        barcode: "8996001302004",
        categoryId: categories[3].id,
        buyPrice: 18000,
        sellPrice: 22000,
        stock: 12,
        minStock: 3,
      },
    }),
    prisma.product.create({
      data: {
        name: "Telur Ayam 1 Butir",
        barcode: null,
        categoryId: categories[3].id,
        buyPrice: 1800,
        sellPrice: 2500,
        stock: 60,
        minStock: 20,
      },
    }),
    prisma.product.create({
      data: {
        name: "Good Day Cappuccino",
        barcode: "8991002105555",
        categoryId: categories[1].id,
        buyPrice: 1500,
        sellPrice: 2500,
        stock: 30,
        minStock: 10,
      },
    }),
    prisma.product.create({
      data: {
        name: "Oreo 137g",
        barcode: "8992696401806",
        categoryId: categories[2].id,
        buyPrice: 7000,
        sellPrice: 10000,
        stock: 3,
        minStock: 5,
      },
    }),
    prisma.product.create({
      data: {
        name: "Gula Pasir 1kg",
        barcode: "8997008100165",
        categoryId: categories[3].id,
        buyPrice: 14500,
        sellPrice: 17500,
        stock: 0,
        minStock: 5,
      },
    }),
  ]);

  console.log(`Created ${products.length} products`);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const tx1 = await prisma.transaction.create({
    data: {
      totalAmount: 31000,
      totalCost: 22000,
      profit: 9000,
      paymentMethod: "cash",
      customerName: "Budi",
      items: {
        create: [
          { productId: products[0].id, quantity: 2, price: 3500, cost: 2500, subtotal: 7000 },
          { productId: products[3].id, quantity: 1, price: 11000, cost: 8000, subtotal: 11000 },
          { productId: products[2].id, quantity: 2, price: 4000, cost: 2500, subtotal: 8000 },
          { productId: products[7].id, quantity: 1, price: 2500, cost: 1800, subtotal: 2500 },
          { productId: products[9].id, quantity: 1, price: 2500, cost: 1500, subtotal: 2500 },
        ],
      },
    },
  });

  await prisma.product.update({ where: { id: products[0].id }, data: { stock: { decrement: 2 } } });
  await prisma.product.update({ where: { id: products[3].id }, data: { stock: { decrement: 1 } } });
  await prisma.product.update({ where: { id: products[2].id }, data: { stock: { decrement: 2 } } });
  await prisma.product.update({ where: { id: products[7].id }, data: { stock: { decrement: 1 } } });
  await prisma.product.update({ where: { id: products[9].id }, data: { stock: { decrement: 1 } } });

  const tx2 = await prisma.transaction.create({
    data: {
      totalAmount: 50500,
      totalCost: 36000,
      profit: 14500,
      paymentMethod: "qris",
      items: {
        create: [
          { productId: products[1].id, quantity: 1, price: 15000, cost: 12500, subtotal: 15000 },
          { productId: products[6].id, quantity: 1, price: 33000, cost: 29000, subtotal: 33000 },
          { productId: products[9].id, quantity: 1, price: 2500, cost: 1500, subtotal: 2500 },
        ],
      },
    },
  });

  await prisma.product.update({ where: { id: products[1].id }, data: { stock: { decrement: 1 } } });
  await prisma.product.update({ where: { id: products[6].id }, data: { stock: { decrement: 1 } } });
  await prisma.product.update({ where: { id: products[9].id }, data: { stock: { decrement: 1 } } });

  const tx3 = await prisma.transaction.create({
    data: {
      totalAmount: 18000,
      totalCost: 11500,
      profit: 6500,
      paymentMethod: "cash",
      customerName: "Ani",
      note: "Pesan via WA",
      items: {
        create: [
          { productId: products[0].id, quantity: 2, price: 3500, cost: 2500, subtotal: 7000 },
          { productId: products[4].id, quantity: 1, price: 11000, cost: 9000, subtotal: 11000 },
        ],
      },
    },
  });

  await prisma.product.update({ where: { id: products[0].id }, data: { stock: { decrement: 2 } } });
  await prisma.product.update({ where: { id: products[4].id }, data: { stock: { decrement: 1 } } });

  console.log("Created 3 sample transactions");
  console.log("Seeding complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
