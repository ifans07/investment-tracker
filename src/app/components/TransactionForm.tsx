"use client";

import { useState, useEffect } from "react";
import { X, Loader2, RefreshCw } from "lucide-react";
import { addTransaction, updateTransaction, TransactionInput } from "../actions";
import { formatCurrency } from "../utils/format";

interface Category {
  id: number;
  name: string;
  color: string;
  icon: string;
}

interface Transaction {
  id: string;
  date: Date;
  assetName: string;
  categoryId: number;
  type: string;
  quantity: number;
  price: number;
  currency: string;
  exchangeRate: number;
  fee: number;
  notes: string | null;
}

interface TransactionFormProps {
  isOpen: boolean;
  onClose: () => void;
  categories: Category[];
  rates: Record<string, number>;
  transactionToEdit?: Transaction | null;
  onSuccess: () => void;
}

export default function TransactionForm({
  isOpen,
  onClose,
  categories,
  rates,
  transactionToEdit,
  onSuccess,
}: TransactionFormProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form states
  const [date, setDate] = useState("");
  const [type, setType] = useState<"BUY" | "SELL" | "DIVIDEND" | "INTEREST">("BUY");
  const [assetName, setAssetName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [price, setPrice] = useState("");
  const [currency, setCurrency] = useState("IDR");
  const [exchangeRate, setExchangeRate] = useState("1");
  const [fee, setFee] = useState("0");
  const [notes, setNotes] = useState("");

  // Populate data if in edit mode
  useEffect(() => {
    if (transactionToEdit) {
      const d = new Date(transactionToEdit.date);
      const formattedDate = d.toISOString().split("T")[0];
      
      setDate(formattedDate);
      setType(transactionToEdit.type as any);
      setAssetName(transactionToEdit.assetName);
      setCategoryId(transactionToEdit.categoryId.toString());
      setQuantity(transactionToEdit.quantity.toString());
      setPrice(transactionToEdit.price.toString());
      setCurrency(transactionToEdit.currency);
      setExchangeRate(transactionToEdit.exchangeRate.toString());
      setFee(transactionToEdit.fee.toString());
      setNotes(transactionToEdit.notes || "");
    } else {
      // Default values
      setDate(new Date().toISOString().split("T")[0]);
      setType("BUY");
      setAssetName("");
      setCategoryId(categories[0]?.id.toString() || "");
      setQuantity("1");
      setPrice("");
      setCurrency("IDR");
      setExchangeRate("1");
      setFee("0");
      setNotes("");
    }
    setError(null);
  }, [transactionToEdit, isOpen, categories]);

  // Update exchange rate otomatis saat currency berubah
  useEffect(() => {
    if (transactionToEdit) return; // Jangan override jika mengedit transaksi lama

    const cur = currency.toUpperCase();
    if (cur === "IDR") {
      setExchangeRate("1");
    } else if (rates && rates.IDR) {
      if (cur === "USD") {
        setExchangeRate(Math.round(rates.IDR).toString());
      } else if (rates[cur]) {
        // Konversi X ke USD lalu ke IDR
        const rate = (1 / rates[cur]) * rates.IDR;
        setExchangeRate(Math.round(rate).toString());
      } else {
        setExchangeRate("1");
      }
    }
  }, [currency, rates, transactionToEdit]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Validasi
    if (!assetName.trim()) {
      setError("Nama aset harus diisi.");
      setLoading(false);
      return;
    }
    if (!categoryId) {
      setError("Silakan pilih kategori.");
      setLoading(false);
      return;
    }
    if (parseFloat(quantity) <= 0) {
      setError("Jumlah unit harus lebih besar dari 0.");
      setLoading(false);
      return;
    }
    if (parseFloat(price) < 0) {
      setError("Harga unit tidak boleh negatif.");
      setLoading(false);
      return;
    }

    const data: TransactionInput = {
      date,
      assetName: assetName.trim(),
      categoryId: parseInt(categoryId, 10),
      type,
      quantity: parseFloat(quantity),
      price: parseFloat(price),
      currency: currency.trim().toUpperCase(),
      exchangeRate: parseFloat(exchangeRate) || 1.0,
      fee: parseFloat(fee) || 0.0,
      notes: notes.trim(),
    };

    let result;
    if (transactionToEdit) {
      result = await updateTransaction(transactionToEdit.id, data);
    } else {
      result = await addTransaction(data);
    }

    if (result.success) {
      onSuccess();
      onClose();
    } else {
      setError(result.error || "Terjadi kesalahan saat menyimpan transaksi.");
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-xl rounded-2xl bg-card border border-card-border shadow-2xl p-6 relative overflow-hidden glass">
        {/* Glow effect */}
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-accent/10 rounded-full blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800/60 mb-5">
          <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <span className="text-gradient">
              {transactionToEdit ? "Ubah Pencatatan Investasi" : "Catat Transaksi Investasi"}
            </span>
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:bg-slate-800/60 hover:text-slate-100 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 bg-red-950/50 border border-red-800/40 rounded-xl text-xs text-red-400">
              {error}
            </div>
          )}

          {/* Baris 1: Tipe Transaksi */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Tipe Transaksi</label>
            <div className="grid grid-cols-4 gap-2">
              {(["BUY", "SELL", "DIVIDEND", "INTEREST"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  className={`py-2 rounded-xl text-xs font-bold transition-all border ${
                    type === t
                      ? t === "BUY"
                        ? "bg-blue-600/20 border-blue-500 text-blue-400 shadow-[0_0_10px_rgba(59,130,246,0.15)]"
                        : t === "SELL"
                        ? "bg-rose-600/20 border-rose-500 text-rose-400 shadow-[0_0_10px_rgba(244,63,94,0.15)]"
                        : t === "DIVIDEND"
                        ? "bg-emerald-600/20 border-emerald-500 text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.15)]"
                        : "bg-violet-600/20 border-violet-500 text-violet-400 shadow-[0_0_10px_rgba(139,92,246,0.15)]"
                      : "bg-slate-900/40 border-slate-800 text-slate-400 hover:bg-slate-800/40"
                  }`}
                >
                  {t === "BUY"
                    ? "BELI"
                    : t === "SELL"
                    ? "JUAL"
                    : t === "DIVIDEND"
                    ? "DIVIDEN"
                    : "BUNGA"}
                </button>
              ))}
            </div>
          </div>

          {/* Baris 2: Nama Aset & Kategori */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="assetName" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Nama Aset / Kode</label>
              <input
                id="assetName"
                type="text"
                value={assetName}
                onChange={(e) => setAssetName(e.target.value)}
                placeholder="Misal: BBRI, BTC, AAPL"
                className="w-full bg-slate-900/60 border border-slate-800 focus:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-700 transition-all uppercase"
                required
              />
            </div>
            <div>
              <label htmlFor="categoryId" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Kategori Aset</label>
              <select
                id="categoryId"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full bg-slate-900/60 border border-slate-800 focus:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:ring-1 focus:ring-slate-700 transition-all"
                required
              >
                <option value="" disabled className="bg-slate-900">Pilih Kategori</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id} className="bg-slate-900">
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Baris 3: Tanggal & Mata Uang */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="date" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Tanggal Transaksi</label>
              <input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-slate-900/60 border border-slate-800 focus:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:ring-1 focus:ring-slate-700 transition-all [color-scheme:dark]"
                required
              />
            </div>
            <div>
              <label htmlFor="currency" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Mata Uang</label>
              <select
                id="currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full bg-slate-900/60 border border-slate-800 focus:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:ring-1 focus:ring-slate-700 transition-all"
                required
              >
                <option value="IDR" className="bg-slate-900">IDR (Rupiah)</option>
                <option value="USD" className="bg-slate-900">USD (US Dollar)</option>
                <option value="SGD" className="bg-slate-900">SGD (Singapore Dollar)</option>
                <option value="EUR" className="bg-slate-900">EUR (Euro)</option>
                <option value="USDT" className="bg-slate-900">USDT (Crypto Stablecoin)</option>
              </select>
            </div>
          </div>

          {/* Baris 4: Jumlah Unit & Harga Per Unit */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              {(() => {
                const selectedCategory = categories.find(c => c.id.toString() === categoryId);
                const catName = selectedCategory ? selectedCategory.name.toLowerCase() : "";
                let unitLabel = "Jumlah Unit / Lot";
                
                if (catName.includes("reksa dana")) {
                  unitLabel = "Unit Reksa Dana";
                } else if (catName.includes("emas")) {
                  unitLabel = "Jumlah (Satuan Gram)";
                }

                return (
                  <label htmlFor="quantity" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                    {unitLabel}
                  </label>
                );
              })()}
              <input
                id="quantity"
                type="number"
                step="any"
                min="0.00000001"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="0"
                className="w-full bg-slate-900/60 border border-slate-800 focus:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-700 transition-all"
                required
              />
            </div>
            <div>
              {(() => {
                const selectedCategory = categories.find(c => c.id.toString() === categoryId);
                const catName = selectedCategory ? selectedCategory.name.toLowerCase() : "";
                let priceLabel = `Harga per Unit (${currency})`;
                
                if (catName.includes("reksa dana")) {
                  priceLabel = `NAV/NAB (${currency})`;
                } else if (catName.includes("emas")) {
                  priceLabel = `Harga per Gram (${currency})`;
                }

                return (
                  <label htmlFor="price" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                    {priceLabel}
                  </label>
                );
              })()}
              <input
                id="price"
                type="number"
                step="any"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="0.00"
                className="w-full bg-slate-900/60 border border-slate-800 focus:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-700 transition-all"
                required
              />
            </div>
          </div>

          {/* Baris 5: Nilai Tukar (Hanya tampil jika bukan IDR) & Fee */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              {currency !== "IDR" ? (
                <div>
                  <label htmlFor="exchangeRate" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                    <span>Kurs {currency} ke IDR</span>
                    {rates && rates.IDR && (
                      <span className="text-[10px] text-slate-500 font-medium">
                        Live: {Math.round(currency === "USD" ? rates.IDR : (1 / rates[currency]) * rates.IDR)}
                      </span>
                    )}
                  </label>
                  <input
                    id="exchangeRate"
                    type="number"
                    step="any"
                    min="0.01"
                    value={exchangeRate}
                    onChange={(e) => setExchangeRate(e.target.value)}
                    className="w-full bg-slate-900/60 border border-slate-800 focus:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:ring-1 focus:ring-slate-700 transition-all"
                    required
                  />
                </div>
              ) : (
                // Hidden input untuk IDR
                <input type="hidden" value="1" />
              )}
            </div>
            <div>
              <label htmlFor="fee" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                Biaya Transaksi ({currency})
              </label>
              <input
                id="fee"
                type="number"
                step="any"
                min="0"
                value={fee}
                onChange={(e) => setFee(e.target.value)}
                placeholder="0"
                className="w-full bg-slate-900/60 border border-slate-800 focus:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-700 transition-all"
              />
            </div>
          </div>

          {/* Catatan Tambahan */}
          <div>
            <label htmlFor="notes" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Catatan Tambahan (Opsional)</label>
            <textarea
              id="notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Misal: Beli di Ajaib Sekuritas, akumulasi bulanan"
              className="w-full bg-slate-900/60 border border-slate-800 focus:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-700 transition-all resize-none"
            />
          </div>

          {/* Estimasi Total */}
          {quantity && price && (
            <div className="p-3 bg-slate-900/40 border border-slate-800/60 rounded-xl text-xs flex justify-between items-center text-slate-300">
              <span>Total Estimasi Transaksi:</span>
              <span className="font-bold text-slate-100 text-sm">
                {formatCurrency(
                  parseFloat(quantity) * parseFloat(price) + (parseFloat(fee) || 0),
                  currency
                )}
                {currency !== "IDR" && exchangeRate && (
                  <span className="block text-[10px] text-slate-500 font-normal text-right mt-0.5">
                    ≈ {formatCurrency(
                      (parseFloat(quantity) * parseFloat(price) + (parseFloat(fee) || 0)) * parseFloat(exchangeRate),
                      "IDR"
                    )}
                  </span>
                )}
              </span>
            </div>
          )}

          {/* Tombol Aksi */}
          <div className="flex gap-3 pt-3 border-t border-slate-800/60">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-slate-900/60 hover:bg-slate-800/60 text-slate-300 text-sm font-semibold py-2.5 rounded-xl border border-slate-800 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800/80 text-white text-sm font-semibold py-2.5 rounded-xl transition-all shadow-[0_0_15px_rgba(59,130,246,0.3)] flex items-center justify-center gap-1.5"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Menyimpan...
                </>
              ) : (
                "Simpan Transaksi"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
