import Layout from "@/components/Layout";
import prisma from "@/lib/prisma";
import { formatRupiah, getTodayRange } from "@/lib/utils";
import { TrendingUp, ShoppingBag, Package, AlertTriangle } from "lucide-react";
import Link from "next/link";

export default async function DashboardPage() {
  const todayRange = getTodayRange();

  const [todayTransactions, totalProducts, lowStockProducts, recentTransactions] =
    await Promise.all([
      prisma.transaction.findMany({
        where: { createdAt: todayRange },
      }),
      prisma.product.count(),
      prisma.product.findMany({
        where: { stock: { lte: 10 } },
        orderBy: { stock: "asc" },
        take: 5,
      }),
      prisma.transaction.findMany({
        orderBy: { createdAt: "desc" },
        take: 10,
        include: { items: { include: { product: { select: { name: true } } } } },
      }),
    ]);

  const todaySales = todayTransactions.reduce((s, t) => s + t.totalAmount, 0);
  const todayProfit = todayTransactions.reduce((s, t) => s + t.profit, 0);
  const todayCount = todayTransactions.length;
  const lowStockCount = await prisma.product.count({ where: { stock: { lte: 10 } } });

  const stats = [
    {
      label: "Penjualan Hari Ini",
      value: formatRupiah(todaySales),
      sub: `${todayCount} transaksi`,
      icon: TrendingUp,
      color: "text-blue-600 bg-blue-100",
    },
    {
      label: "Keuntungan Hari Ini",
      value: formatRupiah(todayProfit),
      sub: `${todaySales > 0 ? ((todayProfit / todaySales) * 100).toFixed(1) : 0}% margin`,
      icon: ShoppingBag,
      color: "text-green-600 bg-green-100",
    },
    {
      label: "Total Produk",
      value: totalProducts.toString(),
      sub: `${lowStockCount} stok menipis`,
      icon: Package,
      color: "text-purple-600 bg-purple-100",
    },
    {
      label: "Stok Menipis",
      value: lowStockCount.toString(),
      sub: "Butuh restock",
      icon: AlertTriangle,
      color: "text-red-600 bg-red-100",
    },
  ];

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
          <p className="text-sm text-gray-500 mt-1">Ringkasan bisnis Anda hari ini</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((s) => (
            <div
              key={s.label}
              className="bg-white rounded-xl border border-gray-200 p-4 lg:p-5 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-lg ${s.color}`}>
                  <s.icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-gray-500 truncate">{s.label}</p>
                  <p className="text-lg font-bold text-gray-900 truncate">{s.value}</p>
                  <p className="text-xs text-gray-400">{s.sub}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">Transaksi Terbaru</h3>
              <Link href="/transaksi" className="text-sm text-primary-600 hover:text-primary-700">
                Lihat Semua
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-gray-500 border-b">
                    <th className="pb-2 font-medium">ID</th>
                    <th className="pb-2 font-medium">Waktu</th>
                    <th className="pb-2 font-medium">Item</th>
                    <th className="pb-2 font-medium text-right">Total</th>
                    <th className="pb-2 font-medium text-right">Untung</th>
                  </tr>
                </thead>
                <tbody>
                  {recentTransactions.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-gray-400">
                        Belum ada transaksi hari ini
                      </td>
                    </tr>
                  ) : (
                    recentTransactions.map((t) => (
                      <tr key={t.id} className="border-b border-gray-50 hover:bg-gray-50">
                        <td className="py-2.5 font-mono text-xs text-gray-500">
                          {t.id.slice(0, 8)}
                        </td>
                        <td className="py-2.5 text-gray-600">
                          {new Date(t.createdAt).toLocaleTimeString("id-ID", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </td>
                        <td className="py-2.5 text-gray-600">{t.items.length} item</td>
                        <td className="py-2.5 text-right font-medium">
                          {formatRupiah(t.totalAmount)}
                        </td>
                        <td className="py-2.5 text-right text-green-600 font-medium">
                          {formatRupiah(t.profit)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="font-semibold text-gray-900 mb-3">Aksi Cepat</h3>
              <Link
                href="/kasir"
                className="flex items-center justify-center gap-2 w-full py-3 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors"
              >
                <ShoppingBag className="w-5 h-5" />
                Transaksi Baru
              </Link>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="font-semibold text-gray-900 mb-3">Stok Menipis</h3>
              {lowStockProducts.length === 0 ? (
                <p className="text-sm text-gray-400">Semua stok aman</p>
              ) : (
                <div className="space-y-2">
                  {lowStockProducts.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-gray-900 truncate">{p.name}</p>
                        <p className="text-xs text-gray-400">Min: {p.minStock}</p>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          p.stock === 0
                            ? "bg-red-100 text-red-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {p.stock === 0 ? "Habis" : p.stock}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
