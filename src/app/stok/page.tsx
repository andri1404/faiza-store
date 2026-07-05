"use client";

import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { formatRupiah, formatDateTime } from "@/lib/utils";
import {
  AlertTriangle, Package, Clock, Search,
} from "lucide-react";

interface Product {
  id: string;
  name: string;
  stock: number;
  minStock: number;
  sellPrice: number;
  buyPrice: number;
  updatedAt: string;
  category: { id: string; name: string } | null;
}

interface StockData {
  products: Product[];
  totalProducts: number;
  lowStockCount: number;
  outOfStockCount: number;
  lowStock: Product[];
}

export default function StokPage() {
  const [data, setData] = useState<StockData | null>(null);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("/api/stok")
      .then((r) => r.json())
      .then(setData);
  }, []);

  if (!data) {
    return (
      <Layout>
        <div className="text-center py-20 text-gray-400">Memuat...</div>
      </Layout>
    );
  }

  const filteredProducts = data.products.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    if (filter === "low") return matchSearch && p.stock <= p.minStock && p.stock > 0;
    if (filter === "empty") return matchSearch && p.stock === 0;
    return matchSearch;
  });

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Monitoring Stok</h2>
          <p className="text-sm text-gray-500 mt-1">{data.totalProducts} produk terdaftar</p>
        </div>

        {data.lowStockCount > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-red-800">Peringatan Stok!</p>
              <p className="text-sm text-red-600 mt-0.5">
                {data.outOfStockCount} produk habis, {data.lowStockCount - data.outOfStockCount} produk menipis
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-3 gap-4">
          <button
            onClick={() => setFilter("all")}
            className={`p-4 rounded-xl border text-center transition-colors ${
              filter === "all"
                ? "bg-primary-50 border-primary-200"
                : "bg-white border-gray-200 hover:bg-gray-50"
            }`}
          >
            <p className="text-2xl font-bold text-gray-900">{data.totalProducts}</p>
            <p className="text-xs text-gray-500 mt-1">Semua</p>
          </button>
          <button
            onClick={() => setFilter("low")}
            className={`p-4 rounded-xl border text-center transition-colors ${
              filter === "low"
                ? "bg-yellow-50 border-yellow-200"
                : "bg-white border-gray-200 hover:bg-gray-50"
            }`}
          >
            <p className="text-2xl font-bold text-yellow-700">{data.lowStockCount - data.outOfStockCount}</p>
            <p className="text-xs text-gray-500 mt-1">Menipis</p>
          </button>
          <button
            onClick={() => setFilter("empty")}
            className={`p-4 rounded-xl border text-center transition-colors ${
              filter === "empty"
                ? "bg-red-50 border-red-200"
                : "bg-white border-gray-200 hover:bg-gray-50"
            }`}
          >
            <p className="text-2xl font-bold text-red-700">{data.outOfStockCount}</p>
            <p className="text-xs text-gray-500 mt-1">Habis</p>
          </button>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari produk..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>

        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-500 border-b bg-gray-50">
                  <th className="px-5 py-3 font-medium">Produk</th>
                  <th className="px-5 py-3 font-medium text-center">Stok</th>
                  <th className="px-5 py-3 font-medium text-center">Min</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium text-right">Harga Jual</th>
                  <th className="px-5 py-3 font-medium">Terakhir Diupdate</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-10 text-center text-gray-400">
                      Tidak ada produk
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((p) => (
                    <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50">
                      <td className="px-5 py-3">
                        <div>
                          <p className="font-medium text-gray-900">{p.name}</p>
                          {p.category && (
                            <p className="text-xs text-gray-400">{p.category.name}</p>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-3 text-center">
                        <span
                          className={`font-medium ${
                            p.stock === 0
                              ? "text-red-600"
                              : p.stock <= p.minStock
                              ? "text-yellow-600"
                              : "text-green-600"
                          }`}
                        >
                          {p.stock}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-center text-gray-500">{p.minStock}</td>
                      <td className="px-5 py-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                            p.stock === 0
                              ? "bg-red-100 text-red-700"
                              : p.stock <= p.minStock
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-green-100 text-green-700"
                          }`}
                        >
                          {p.stock === 0 ? "Habis" : p.stock <= p.minStock ? "Menipis" : "Aman"}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right font-medium">{formatRupiah(p.sellPrice)}</td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-1 text-xs text-gray-400">
                          <Clock className="w-3 h-3" />
                          {formatDateTime(p.updatedAt)}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
}
