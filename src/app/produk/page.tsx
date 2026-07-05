"use client";

import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { formatRupiah } from "@/lib/utils";
import { Package, Plus, Search } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

interface Product {
  id: string;
  name: string;
  barcode: string | null;
  image: string | null;
  buyPrice: number;
  sellPrice: number;
  stock: number;
  minStock: number;
  category: { id: string; name: string } | null;
}

export default function ProdukPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/produk")
      .then((r) => r.json())
      .then((data) => {
        setProducts(data);
        setLoading(false);
      });
  }, []);

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.barcode && p.barcode.includes(search))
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
            <h2 className="text-2xl font-bold text-gray-900">Produk</h2>
            <p className="text-sm text-gray-500 mt-1">{products.length} produk terdaftar</p>
          </div>
          <Link
            href="/produk/tambah"
            className="flex items-center gap-2 px-4 py-2.5 bg-primary-600 text-white rounded-lg font-medium text-sm hover:bg-primary-700 transition-colors"
          >
            <Plus className="w-5 h-5" />
            Tambah Produk
          </Link>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari produk..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>

        {filteredProducts.length === 0 ? (
          <div className="text-center py-20">
            <Package className="w-16 h-16 mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500 font-medium">Belum ada produk</p>
            <p className="text-sm text-gray-400 mt-1">
              Tambahkan produk pertama Anda untuk memulai
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredProducts.map((p) => (
              <Link
                key={p.id}
                href={`/produk/${p.id}/edit`}
                className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition-shadow group"
              >
                <div className="aspect-square bg-gray-100 relative">
                  {p.image ? (
                    <Image
                      src={p.image}
                      alt={p.name}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 50vw, 25vw"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <Package className="w-12 h-12 text-gray-300" />
                    </div>
                  )}
                  <span
                    className={`absolute top-2 right-2 px-2 py-0.5 rounded-full text-xs font-medium ${
                      p.stock === 0
                        ? "bg-red-100 text-red-700"
                        : p.stock <= p.minStock
                        ? "bg-yellow-100 text-yellow-700"
                        : "bg-green-100 text-green-700"
                    }`}
                  >
                    {p.stock === 0 ? "Habis" : `Stok: ${p.stock}`}
                  </span>
                </div>
                <div className="p-3">
                  <p className="text-sm font-medium text-gray-900 line-clamp-2 group-hover:text-primary-600 transition-colors">
                    {p.name}
                  </p>
                  {p.barcode && (
                    <p className="text-xs text-gray-400 font-mono mt-0.5">{p.barcode}</p>
                  )}
                  <div className="mt-2 space-y-0.5">
                    <p className="text-lg font-bold text-gray-900">{formatRupiah(p.sellPrice)}</p>
                    <p className="text-xs text-gray-400">Beli: {formatRupiah(p.buyPrice)}</p>
                  </div>
                  {p.category && (
                    <span className="inline-block mt-2 px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs">
                      {p.category.name}
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
