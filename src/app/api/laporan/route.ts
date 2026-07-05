import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getTodayRange } from "@/lib/utils";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const period = searchParams.get("period") || "today";
  const from = searchParams.get("from");
  const to = searchParams.get("to");

  let dateFilter: Record<string, unknown> = {};

  if (from && to) {
    const start = new Date(from);
    start.setHours(0, 0, 0, 0);
    const end = new Date(to);
    end.setHours(23, 59, 59, 999);
    dateFilter = { gte: start, lte: end };
  } else if (period === "today") {
    dateFilter = getTodayRange();
  } else if (period === "week") {
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);
    dateFilter = { gte: startOfWeek, lte: now };
  } else if (period === "month") {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    dateFilter = { gte: startOfMonth, lte: now };
  }

  const transactions = await prisma.transaction.findMany({
    where: { createdAt: dateFilter },
    include: { items: { include: { product: { select: { name: true } } } } },
    orderBy: { createdAt: "desc" },
  });

  const totalSales = transactions.reduce((sum, t) => sum + t.totalAmount, 0);
  const totalProfit = transactions.reduce((sum, t) => sum + t.profit, 0);
  const totalTransactions = transactions.length;
  const avgPerTransaction = totalTransactions > 0 ? totalSales / totalTransactions : 0;

  const dailySales: Record<string, { sales: number; profit: number; count: number }> = {};
  for (const t of transactions) {
    const day = new Date(t.createdAt).toISOString().split("T")[0];
    if (!dailySales[day]) dailySales[day] = { sales: 0, profit: 0, count: 0 };
    dailySales[day].sales += t.totalAmount;
    dailySales[day].profit += t.profit;
    dailySales[day].count += 1;
  }

  return NextResponse.json({
    summary: {
      totalSales,
      totalProfit,
      totalTransactions,
      avgPerTransaction,
    },
    daily: Object.entries(dailySales)
      .map(([date, data]) => ({ date, ...data }))
      .sort((a, b) => a.date.localeCompare(b.date)),
  });
}
