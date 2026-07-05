import Layout from "@/components/Layout";
import prisma from "@/lib/prisma";
import { formatRupiah, formatDateTime } from "@/lib/utils";
import { ArrowLeft, Receipt } from "lucide-react";
import Link from "next/link";

const paymentColors: Record<string, string> = {
  cash: "bg-green-100 text-green-700",
  qris: "bg-blue-100 text-blue-700",
  transfer: "bg-purple-100 text-purple-700",
};

const paymentLabels: Record<string, string> = {
  cash: "Tunai",
  qris: "QRIS",
  transfer: "Transfer",
};

export default async function TransaksiDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const transaction = await prisma.transaction.findUnique({
    where: { id },
    include: { items: { include: { product: true } } },
  });

  if (!transaction) {
    return (
      <Layout>
        <div className="text-center py-20">
          <Receipt className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500 font-medium">Transaksi tidak ditemukan</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/transaksi" className="p-2 -ml-2 rounded-lg hover:bg-gray-100">
            <ArrowLeft className="w-5 h-5 text-gray-500" />
          </Link>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Detail Transaksi</h2>
            <p className="text-sm text-gray-500 font-mono">#{transaction.id.slice(0, 8)}</p>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
          <div className="flex flex-wrap gap-3">
            <div className="flex-1 min-w-[140px]">
              <p className="text-xs text-gray-400 mb-1">Tanggal</p>
              <p className="text-sm font-medium text-gray-900">{formatDateTime(transaction.createdAt)}</p>
            </div>
            <div className="flex-1 min-w-[140px]">
              <p className="text-xs text-gray-400 mb-1">Metode</p>
              <span
                className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                  paymentColors[transaction.paymentMethod] || "bg-gray-100 text-gray-600"
                }`}
              >
                {paymentLabels[transaction.paymentMethod] || transaction.paymentMethod}
              </span>
            </div>
            {transaction.customerName && (
              <div className="flex-1 min-w-[140px]">
                <p className="text-xs text-gray-400 mb-1">Pelanggan</p>
                <p className="text-sm font-medium text-gray-900">{transaction.customerName}</p>
              </div>
            )}
            {transaction.note && (
              <div className="flex-1 min-w-[140px]">
                <p className="text-xs text-gray-400 mb-1">Catatan</p>
                <p className="text-sm font-medium text-gray-900">{transaction.note}</p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-5 py-3 border-b border-gray-100">
            <p className="text-sm font-semibold text-gray-900">
              Item ({transaction.items.length})
            </p>
          </div>
          <div className="p-5">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-500 border-b">
                  <th className="pb-2 font-medium">Produk</th>
                  <th className="pb-2 font-medium text-center">Qty</th>
                  <th className="pb-2 font-medium text-right">Harga</th>
                  <th className="pb-2 font-medium text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {transaction.items.map((item) => (
                  <tr key={item.id} className="border-b border-gray-50">
                    <td className="py-2.5">
                      <p className="text-gray-900 font-medium">{item.product.name}</p>
                      <p className="text-xs text-gray-400">Beli: {formatRupiah(item.cost)}</p>
                    </td>
                    <td className="py-2.5 text-center text-gray-600">{item.quantity}</td>
                    <td className="py-2.5 text-right text-gray-600">{formatRupiah(item.price)}</td>
                    <td className="py-2.5 text-right font-medium text-gray-900">
                      {formatRupiah(item.subtotal)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Total Penjualan</span>
            <span className="font-semibold text-gray-900">{formatRupiah(transaction.totalAmount)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Total Modal</span>
            <span className="font-medium text-gray-600">{formatRupiah(transaction.totalCost)}</span>
          </div>
          <div className="flex justify-between text-sm border-t border-gray-100 pt-3">
            <span className="font-semibold text-gray-900">Keuntungan</span>
            <span className="font-bold text-green-600">{formatRupiah(transaction.profit)}</span>
          </div>
        </div>

        <Link
          href="/transaksi"
          className="block w-full py-3 text-center text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
        >
          Kembali
        </Link>
      </div>
    </Layout>
  );
}
