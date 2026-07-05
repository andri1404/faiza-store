"use client";

import { useState, useRef, useEffect, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Layout from "@/components/Layout";
import { formatRupiah } from "@/lib/utils";
import {
  ArrowLeft,
  Camera,
  ImagePlus,
  Save,
  Barcode,
  X,
} from "lucide-react";
import Link from "next/link";

export default function TambahProdukPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);

  useEffect(() => {
    fetch("/api/kategori")
      .then((r) => r.json())
      .then(setCategories);
  }, []);

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      setPreview(URL.createObjectURL(file));
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const form = new FormData(e.currentTarget);

    try {
      const res = await fetch("/api/produk", { method: "POST", body: form });
      if (res.ok) {
        router.push("/produk");
      } else {
        alert("Gagal menyimpan produk");
      }
    } catch {
      alert("Gagal menyimpan produk");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Layout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/produk" className="p-2 -ml-2 rounded-lg hover:bg-gray-100">
            <ArrowLeft className="w-5 h-5 text-gray-500" />
          </Link>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Tambah Produk</h2>
            <p className="text-sm text-gray-500">Daftarkan produk baru</p>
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
                {preview ? (
                  <>
                    <img
                      src={preview}
                      alt="Preview"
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
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Nama Produk *</label>
              <input
                name="name"
                required
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Contoh: Indomie Goreng"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Barcode</label>
              <div className="flex gap-2">
                <input
                  name="barcode"
                  className="flex-1 px-3 py-2.5 border border-gray-200 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Scan atau masukkan barcode"
                />
                <button
                  type="button"
                  className="px-3 py-2.5 bg-white border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50"
                  title="Scan barcode"
                >
                  <Barcode className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Kategori</label>
              <select
                name="categoryId"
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
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="0"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Harga Jual *</label>
                <input
                  name="sellPrice"
                  type="number"
                  required
                  min="0"
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="0"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Stok Awal *</label>
                <input
                  name="stock"
                  type="number"
                  required
                  min="0"
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="0"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Stok Minimum</label>
                <input
                  name="minStock"
                  type="number"
                  min="1"
                  defaultValue="5"
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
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
              {loading ? "Menyimpan..." : "Simpan Produk"}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
}
