"use client";

import { useState, useEffect, useCallback } from "react";
import Layout from "@/components/Layout";
import { formatRupiah } from "@/lib/utils";
import {
  Search, Minus, Plus, Trash2, ShoppingCart,
  Banknote, QrCode, CreditCard, CheckCircle,
  X, Package,
} from "lucide-react";

interface Product {
  id: string;
  name: string;
  barcode: string | null;
  sellPrice: number;
  buyPrice: number;
  stock: number;
  category: { id: string; name: string } | null;
}

interface CartItem {
  product: Product;
  quantity: number;
}

interface Category {
  id: string;
  name: string;
}

export default function KasirPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [showPayment, setShowPayment] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [customerName, setCustomerName] = useState("");
  const [paidAmount, setPaidAmount] = useState(0);
  const [processing, setProcessing] = useState(false);
  const [completedTransaction, setCompletedTransaction] = useState<any>(null);

  useEffect(() => {
    fetch("/api/produk").then(r => r.json()).then(setProducts);
    fetch("/api/kategori").then(r => r.json()).then(setCategories);
  }, []);

  const filteredProducts = products.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.barcode && p.barcode.includes(search));
    const matchCategory = !selectedCategory || p.category?.id === selectedCategory;
    return matchSearch && matchCategory;
  });

  const addToCart = useCallback((product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) return prev;
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  }, []);

  const updateQty = useCallback((productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id !== productId) return item;
          const newQty = item.quantity + delta;
          if (newQty <= 0) return null;
          if (newQty > item.product.stock) return item;
          return { ...item, quantity: newQty };
        })
        .filter(Boolean) as CartItem[]
    );
  }, []);

  const subtotal = cart.reduce((s, i) => s + i.product.sellPrice * i.quantity, 0);
  const totalCost = cart.reduce((s, i) => s + i.product.buyPrice * i.quantity, 0);
  const profit = subtotal - totalCost;
  const change = paidAmount - subtotal;

  async function handleCheckout() {
    setProcessing(true);
    try {
      const res = await fetch("/api/transaksi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart.map((item) => ({
            productId: item.product.id,
            quantity: item.quantity,
          })),
          paymentMethod,
          customerName: customerName || null,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setCompletedTransaction(data);
      } else {
        const err = await res.json();
        alert(err.error || "Gagal memproses transaksi");
      }
    } catch {
      alert("Gagal memproses transaksi");
    } finally {
      setProcessing(false);
    }
  }

  function resetCart() {
    setCart([]);
    setShowPayment(false);
    setPaidAmount(0);
    setCustomerName("");
    setCompletedTransaction(null);
    fetch("/api/produk").then(r => r.json()).then(setProducts);
  }

  return (
    <Layout>
      <div className="h-[calc(100vh-5rem)] flex flex-col lg:flex-row gap-4">
        {/* Left: Product grid */}
        <div className="flex-1 flex flex-col min-h-0">
          <div className="flex gap-2 mb-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari produk atau scan barcode..."
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2.5 bg-white border border-gray-200 rounded-lg text-sm text-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500 max-w-[140px]"
            >
              <option value="">Semua</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="flex-1 overflow-y-auto">
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2">
              {filteredProducts.map((p) => (
                <button
                  key={p.id}
                  onClick={() => p.stock > 0 && addToCart(p)}
                  disabled={p.stock === 0}
                  className={`text-left bg-white rounded-lg border p-3 transition-colors ${
                    p.stock === 0
                      ? "opacity-50 cursor-not-allowed border-gray-100"
                      : "border-gray-200 hover:border-primary-300 hover:shadow-sm cursor-pointer"
                  }`}
                >
                  <p className="text-sm font-medium text-gray-900 line-clamp-2">{p.name}</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {p.stock === 0 ? "Habis" : `Stok: ${p.stock}`}
                  </p>
                  <p className="text-sm font-bold text-primary-600 mt-1">{formatRupiah(p.sellPrice)}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Cart */}
        <div className="w-full lg:w-96 flex flex-col bg-white rounded-xl border border-gray-200 overflow-hidden min-h-0">
          <div className="p-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <ShoppingCart className="w-5 h-5" />
              Keranjang ({cart.length})
            </h3>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {cart.length === 0 ? (
              <div className="text-center py-12">
                <Package className="w-12 h-12 mx-auto text-gray-200 mb-3" />
                <p className="text-sm text-gray-400">Keranjang kosong</p>
                <p className="text-xs text-gray-300 mt-1">Klik produk untuk menambahkan</p>
              </div>
            ) : (
              cart.map((item) => (
                <div key={item.product.id} className="flex items-center gap-3 py-2 border-b border-gray-50">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {item.product.name}
                    </p>
                    <p className="text-xs text-gray-400">{formatRupiah(item.product.sellPrice)}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => updateQty(item.product.id, -1)}
                      className="p-1 rounded hover:bg-gray-100"
                    >
                      <Minus className="w-3.5 h-3.5 text-gray-400" />
                    </button>
                    <span className="w-7 text-center text-sm font-medium">{item.quantity}</span>
                    <button
                      onClick={() => updateQty(item.product.id, 1)}
                      className="p-1 rounded hover:bg-gray-100"
                    >
                      <Plus className="w-3.5 h-3.5 text-gray-400" />
                    </button>
                  </div>
                  <p className="text-sm font-medium text-gray-900 w-20 text-right">
                    {formatRupiah(item.product.sellPrice * item.quantity)}
                  </p>
                  <button
                    onClick={() => removeFromCart(item.product.id)}
                    className="p-1 rounded hover:bg-red-50"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-gray-300 hover:text-red-400" />
                  </button>
                </div>
              ))
            )}
          </div>

          {cart.length > 0 && (
            <div className="border-t border-gray-100 p-4 space-y-3">
              <div className="space-y-1 text-sm">
                <div className="flex justify-between text-gray-500">
                  <span>Subtotal</span>
                  <span>{formatRupiah(subtotal)}</span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>Total Modal</span>
                  <span>{formatRupiah(totalCost)}</span>
                </div>
                <div className="flex justify-between font-semibold text-green-600">
                  <span>Estimasi Keuntungan</span>
                  <span>{formatRupiah(profit)}</span>
                </div>
              </div>
              <button
                onClick={() => {
                  setPaidAmount(subtotal);
                  setShowPayment(true);
                }}
                className="w-full py-3 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors"
              >
                Bayar {formatRupiah(subtotal)}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Payment Modal */}
      {showPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">Pembayaran</h3>
              <button onClick={() => setShowPayment(false)} className="p-1 rounded-lg hover:bg-gray-100">
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <div className="bg-gray-50 rounded-xl p-4 text-center">
              <p className="text-sm text-gray-500">Total Pembayaran</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{formatRupiah(subtotal)}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Metode Pembayaran</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: "cash", label: "Tunai", icon: Banknote },
                  { id: "qris", label: "QRIS", icon: QrCode },
                  { id: "transfer", label: "Transfer", icon: CreditCard },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id)}
                    className={`flex flex-col items-center gap-1 p-3 rounded-lg border text-sm ${
                      paymentMethod === m.id
                        ? "border-primary-500 bg-primary-50 text-primary-700"
                        : "border-gray-200 text-gray-500 hover:bg-gray-50"
                    }`}
                  >
                    <m.icon className="w-5 h-5" />
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {paymentMethod === "cash" && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Uang Diterima</label>
                <input
                  type="number"
                  value={paidAmount || ""}
                  onChange={(e) => setPaidAmount(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-lg font-medium focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="0"
                />
                {change > 0 && (
                  <p className="mt-2 text-sm text-green-600 font-medium">
                    Kembalian: {formatRupiah(change)}
                  </p>
                )}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Nama Pelanggan</label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Opsional"
              />
            </div>

            <button
              onClick={handleCheckout}
              disabled={processing || (paymentMethod === "cash" && paidAmount < subtotal)}
              className="w-full py-3 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 disabled:opacity-50 transition-colors"
            >
              {processing ? "Memproses..." : `Bayar ${formatRupiah(subtotal)}`}
            </button>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {completedTransaction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 text-center space-y-4">
            <CheckCircle className="w-16 h-16 mx-auto text-green-500" />
            <div>
              <h3 className="text-lg font-bold text-gray-900">Transaksi Berhasil!</h3>
              <p className="text-sm text-gray-500 mt-1">
                {formatRupiah(completedTransaction.totalAmount)} - {completedTransaction.items.length} item
              </p>
            </div>
            <div className="bg-gray-50 rounded-xl p-4 text-left space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Total</span>
                <span className="font-medium">{formatRupiah(completedTransaction.totalAmount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Keuntungan</span>
                <span className="font-medium text-green-600">{formatRupiah(completedTransaction.profit)}</span>
              </div>
              {paymentMethod === "cash" && change > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Kembalian</span>
                  <span className="font-medium">{formatRupiah(change)}</span>
                </div>
              )}
            </div>
            <button
              onClick={resetCart}
              className="w-full py-3 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700"
            >
              Selesai
            </button>
          </div>
        </div>
      )}
    </Layout>
  );
}
