"use client";

import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { formatRupiah, formatDateTime } from "@/lib/utils";
import { Receipt, Search } from "lucide-react";
import Link from "next/link";

interface Transaction {
  id: string;
  totalAmount: number;
  totalCost: number;
  profit: number;
  paymentMethod: string;
  customerName: string | null;
  note: string | null;
  createdAt: string;
  items: { product: { name: string } }[];
}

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

export default function TransaksiPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/transaksi")
      .then((r) => r.json())
      .then((data) => {
        setTransactions(data);
        setLoading(false);
      });
  }, []);

  const filteredTransactions = transactions.filter(
    (t) =>
      t.id.toLowerCase().includes(search.toLowerCase()) ||
      (t.customerName && t.customerName.toLowerCase().includes(search.toLowerCase()))
  );

  if (loading) {
    return (
      <Layout>
        <div className="text-center py-20 text-gray-400">Memuat...</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Transaksi</h2>
            <p className="text-sm text-gray-500 mt-1">
              {transactions.length} transaksi tercatat
            </p>
          </div>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari transaksi..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="text-center py-20">
            <Receipt className="w-16 h-16 mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500 font-medium">Belum ada transaksi</p>
            <p className="text-sm text-gray-400 mt-1">Mulai transaksi dari halaman Kasir</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredTransactions.map((t) => (
              <Link
                key={t.id}
                href={`/transaksi/${t.id}`}
                className="block bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-gray-400">#{t.id.slice(0, 8)}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          paymentColors[t.paymentMethod] || "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {paymentLabels[t.paymentMethod] || t.paymentMethod}
                      </span>
                    </div>
                    <p className="text-lg font-bold text-gray-900">{formatRupiah(t.totalAmount)}</p>
                    <p className="text-xs text-gray-400">
                      {formatDateTime(t.createdAt)} - {t.items.length} item
                      {t.customerName && ` - ${t.customerName}`}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-green-600">{formatRupiah(t.profit)}</p>
                    <p className="text-xs text-gray-400">keuntungan</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
