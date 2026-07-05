"use client";

import { useState, useEffect, useRef, FormEvent } from "react";
import { useRouter, useParams } from "next/navigation";
import Layout from "@/components/Layout";
import { formatRupiah, formatDateTime } from "@/lib/utils";
import {
  ArrowLeft, Save, Camera, ImagePlus, X,
  Plus, Minus, Clock,
} from "lucide-react";
import Link from "next/link";

interface Product {
  id: string;
  name: string;
  barcode: string | null;
  image: string | null;
  buyPrice: number;
  sellPrice: number;
  stock: number;
  minStock: number;
  categoryId: string | null;
  category: { id: string; name: string } | null;
  stockLogs: { id: string; type: string; quantity: number; note: string | null; createdAt: string }[];
}

interface Category {
  id: string;
  name: string;
}

export default function EditProdukPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [product, setProduct] = useState<Product | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [adjustQty, setAdjustQty] = useState(0);
  const [adjustNote, setAdjustNote] = useState("");
  const [adjustType, setAdjustType] = useState<"in" | "out">("in");

  useEffect(() => {
    fetch(`/api/produk/${id}`).then(r => r.json()).then(setProduct);
    fetch("/api/kategori").then(r => r.json()).then(setCategories);
  }, [id]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const form = new FormData(e.currentTarget);

    try {
      const res = await fetch(`/api/produk/${id}`, { method: "PUT", body: form });
      if (res.ok) {
        router.push("/produk");
      } else {
        alert("Gagal menyimpan perubahan");
      }
    } catch {
      alert("Gagal menyimpan perubahan");
    } finally {
      setLoading(false);
    }
  }

  async function handleStockAdjust() {
    if (adjustQty === 0) return;
    try {
      const res = await fetch("/api/stok", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: id,
          type: adjustType,
          quantity: adjustQty,
          note: adjustNote || "Penyesuaian stok",
        }),
      });
      if (res.ok) {
        setAdjustQty(0);
        setAdjustNote("");
        const updated = await fetch(`/api/produk/${id}`).then(r => r.json());
        setProduct(updated);
      } else {
        alert("Gagal menyesuaikan stok");
      }
    } catch {
      alert("Gagal menyesuaikan stok");
    }
  }

  if (!product) {
    return (
      <Layout>
        <div className="text-center py-20 text-gray-400">Memuat...</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/produk" className="p-2 -ml-2 rounded-lg hover:bg-gray-100">
            <ArrowLeft className="w-5 h-5 text-gray-500" />
          </Link>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Edit Produk</h2>
            <p className="text-sm text-gray-500">{product.name}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Foto Produk</label>
              <div
                onClick={() => fileInputRef.current?.click()}
                className="relative w-full aspect-video bg-gray-50 border-2 border-dashed border-gray-200 rounded-lg flex items-center justify-center cursor-pointer hover:border-primary-300 hover:bg-primary-50/50 transition-colors overflow-hidden"
              >
                {(preview || product.image) ? (
                  <>
                    <img
                      src={preview || product.image || ""}
                      alt={product.name}
                      className="w-full h-full object-contain"
                    />
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); setPreview(null); }}
                      className="absolute top-2 right-2 p-1 bg-white/80 rounded-full hover:bg-white"
                    >
                      <X className="w-4 h-4 text-gray-500" />
                    </button>
                  </>
                ) : (
                  <div className="text-center">
                    <ImagePlus className="w-10 h-10 mx-auto text-gray-300 mb-2" />
                    <p className="text-sm text-gray-400">Klik untuk upload foto</p>
                    <div className="flex items-center justify-center gap-2 mt-2">
                      <Camera className="w-4 h-4 text-primary-500" />
                      <span className="text-xs text-primary-500">atau ambil foto</span>
                    </div>
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  name="image"
                  accept="image/*"
                  capture="environment"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) setPreview(URL.createObjectURL(file));
                  }}
                  className="hidden"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Nama Produk *</label>
              <input
                name="name"
                required
                defaultValue={product.name}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Barcode</label>
              <input
                name="barcode"
                defaultValue={product.barcode || ""}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Kategori</label>
              <select
                name="categoryId"
                defaultValue={product.categoryId || ""}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="">Tanpa Kategori</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Harga Beli *</label>
                <input
                  name="buyPrice"
                  type="number"
                  required
                  min="0"
                  defaultValue={product.buyPrice}
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Harga Jual *</label>
                <input
                  name="sellPrice"
                  type="number"
                  required
                  min="0"
                  defaultValue={product.sellPrice}
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Stok Minimum</label>
              <input
                name="minStock"
                type="number"
                min="1"
                defaultValue={product.minStock}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="flex gap-3">
            <Link
              href="/produk"
              className="flex-1 py-3 text-center text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
            >
              Batal
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 py-3 bg-primary-600 text-white rounded-lg font-medium text-sm hover:bg-primary-700 disabled:opacity-50 transition-colors"
            >
              <Save className="w-5 h-5" />
              {loading ? "Menyimpan..." : "Simpan Perubahan"}
            </button>
          </div>
        </form>

        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
          <h3 className="font-semibold text-gray-900">Penyesuaian Stok</h3>
          <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-500">Stok Saat Ini:</p>
            <span
              className={`text-lg font-bold ${
                product.stock === 0
                  ? "text-red-600"
                  : product.stock <= product.minStock
                  ? "text-yellow-600"
                  : "text-green-600"
              }`}
            >
              {product.stock}
            </span>
          </div>

          <div className="flex gap-3">
            <div className="flex-1">
              <label className="block text-xs text-gray-500 mb-1">Tipe</label>
              <select
                value={adjustType}
                onChange={(e) => setAdjustType(e.target.value as "in" | "out")}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="in">Stok Masuk</option>
                <option value="out">Stok Keluar</option>
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-xs text-gray-500 mb-1">Jumlah</label>
              <input
                type="number"
                min="1"
                value={adjustQty || ""}
                onChange={(e) => setAdjustQty(parseInt(e.target.value) || 0)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="0"
              />
            </div>
            <div className="flex-1">
              <label className="block text-xs text-gray-500 mb-1">Catatan</label>
              <input
                type="text"
                value={adjustNote}
                onChange={(e) => setAdjustNote(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Opsional"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => { setAdjustType("in"); setAdjustQty(1); handleStockAdjust(); }}
              className="flex items-center gap-1 px-3 py-1.5 bg-green-50 text-green-700 rounded-lg text-sm hover:bg-green-100"
            >
              <Plus className="w-4 h-4" /> +1
            </button>
            <button
              type="button"
              onClick={() => { setAdjustType("out"); setAdjustQty(1); handleStockAdjust(); }}
              className="flex items-center gap-1 px-3 py-1.5 bg-red-50 text-red-700 rounded-lg text-sm hover:bg-red-100"
            >
              <Minus className="w-4 h-4" /> -1
            </button>
            <button
              type="button"
              onClick={handleStockAdjust}
              className="ml-auto px-4 py-1.5 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700"
            >
              Terapkan
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Riwayat Stok</h3>
          {product.stockLogs.length === 0 ? (
            <p className="text-sm text-gray-400">Belum ada riwayat stok</p>
          ) : (
            <div className="space-y-2">
              {product.stockLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        log.type === "in" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                      }`}
                    >
                      {log.type === "in" ? "Masuk" : "Keluar"}
                    </span>
                    <span className="text-sm text-gray-700">
                      {log.type === "in" ? "+" : "-"}
                      {log.quantity}
                    </span>
                    {log.note && <span className="text-xs text-gray-400">{log.note}</span>}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <Clock className="w-3 h-3" />
                    {formatDateTime(log.createdAt)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
