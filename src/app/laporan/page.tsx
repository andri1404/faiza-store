"use client";

import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { formatRupiah } from "@/lib/utils";
import {
  TrendingUp, ShoppingBag, Receipt, DollarSign,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from "recharts";

interface ReportData {
  summary: {
    totalSales: number;
    totalProfit: number;
    totalTransactions: number;
    avgPerTransaction: number;
  };
  daily: { date: string; sales: number; profit: number; count: number }[];
}

export default function LaporanPage() {
  const [period, setPeriod] = useState("today");
  const [data, setData] = useState<ReportData | null>(null);

  useEffect(() => {
    fetch(`/api/laporan?period=${period}`)
      .then((r) => r.json())
      .then(setData);
  }, [period]);

  const chartData = data?.daily.map((d) => ({
    name: new Date(d.date).toLocaleDateString("id-ID", { day: "numeric", month: "short" }),
    Penjualan: d.sales,
    Keuntungan: d.profit,
  })) || [];

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Laporan</h2>
          <p className="text-sm text-gray-500 mt-1">Analisis penjualan dan keuntungan</p>
        </div>

        <div className="flex gap-2 bg-white border border-gray-200 rounded-lg p-1">
          {[
            { id: "today", label: "Hari Ini" },
            { id: "week", label: "Minggu Ini" },
            { id: "month", label: "Bulan Ini" },
          ].map((p) => (
            <button
              key={p.id}
              onClick={() => setPeriod(p.id)}
              className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
                period === p.id
                  ? "bg-primary-600 text-white"
                  : "text-gray-500 hover:bg-gray-50"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {!data ? (
          <div className="text-center py-20 text-gray-400">Memuat...</div>
        ) : (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-xl border border-gray-200 p-4">
                <p className="text-xs text-gray-500 mb-1">Total Penjualan</p>
                <p className="text-xl font-bold text-gray-900">{formatRupiah(data.summary.totalSales)}</p>
                <p className="text-xs text-gray-400 mt-1">{data.summary.totalTransactions} transaksi</p>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 p-4">
                <p className="text-xs text-gray-500 mb-1">Total Keuntungan</p>
                <p className="text-xl font-bold text-green-600">{formatRupiah(data.summary.totalProfit)}</p>
                <p className="text-xs text-gray-400 mt-1">
                  {data.summary.totalSales > 0
                    ? ((data.summary.totalProfit / data.summary.totalSales) * 100).toFixed(1)
                    : 0}% margin
                </p>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 p-4">
                <p className="text-xs text-gray-500 mb-1">Total Transaksi</p>
                <p className="text-xl font-bold text-gray-900">{data.summary.totalTransactions}</p>
                <p className="text-xs text-gray-400 mt-1">sukses</p>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 p-4">
                <p className="text-xs text-gray-500 mb-1">Rata-rata per Transaksi</p>
                <p className="text-xl font-bold text-gray-900">
                  {formatRupiah(data.summary.avgPerTransaction)}
                </p>
                <p className="text-xs text-gray-400 mt-1">per transaksi</p>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="font-semibold text-gray-900 mb-4">Grafik Penjualan</h3>
              {chartData.length === 0 ? (
                <p className="text-center py-10 text-gray-400 text-sm">Belum ada data</p>
              ) : (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="#9ca3af" />
                      <YAxis tick={{ fontSize: 12 }} stroke="#9ca3af" />
                      <Tooltip />
                      <Bar dataKey="Penjualan" fill="#2563eb" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="Keuntungan" fill="#16a34a" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}
