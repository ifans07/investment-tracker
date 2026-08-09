"use client";

import { useState } from "react";
import { Edit2, Trash2, Search, Filter, AlertCircle } from "lucide-react";
import { formatCurrency, formatDate, formatNumber, maskValue } from "../utils/format";
import { deleteTransaction } from "../actions";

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
  category: Category;
  type: string;
  quantity: number;
  price: number;
  currency: string;
  exchangeRate: number;
  fee: number;
  notes: string | null;
}

interface TransactionTableProps {
  transactions: Transaction[];
  categories: Category[];
  onEdit: (tx: Transaction) => void;
  onDeleteSuccess: () => void;
  showValues?: boolean;
}

export default function TransactionTable({
  transactions,
  categories,
  onEdit,
  onDeleteSuccess,
  showValues = true,
}: TransactionTableProps) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [selectedType, setSelectedType] = useState("ALL");
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus transaksi ini?")) return;
    setLoadingId(id);
    const res = await deleteTransaction(id);
    if (res.success) {
      onDeleteSuccess();
    } else {
      alert("Gagal menghapus transaksi: " + res.error);
    }
    setLoadingId(null);
  };

  // Filter Data
  const filteredTransactions = transactions.filter((tx) => {
    const matchesSearch =
      tx.assetName.toLowerCase().includes(search.toLowerCase()) ||
      (tx.notes && tx.notes.toLowerCase().includes(search.toLowerCase()));

    const matchesCategory =
      selectedCategory === "ALL" || tx.categoryId.toString() === selectedCategory;

    const matchesType = selectedType === "ALL" || tx.type === selectedType;

    return matchesSearch && matchesCategory && matchesType;
  });

  return (
    <div className="space-y-4">
      {/* Kontrol Filter & Pencarian */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Pencarian */}
        <div className="relative w-full md:max-w-xs">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
            <Search size={16} />
          </span>
          <input
            type="text"
            placeholder="Cari aset atau catatan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-900/40 border border-slate-800 focus:border-slate-700 rounded-xl pl-9 pr-4 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-700 transition-all"
          />
        </div>

        {/* Pemfilteran */}
        <div className="flex gap-2 w-full md:w-auto">
          {/* Filter Kategori */}
          <div className="relative flex-1 md:flex-none">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full bg-slate-900/40 border border-slate-800 focus:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:ring-1 focus:ring-slate-700 transition-all appearance-none pr-8 cursor-pointer"
            >
              <option value="ALL" className="bg-slate-950">Semua Kategori</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id.toString()} className="bg-slate-950">
                  {cat.name}
                </option>
              ))}
            </select>
            <span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-slate-500">
              <Filter size={12} />
            </span>
          </div>

          {/* Filter Tipe */}
          <div className="relative flex-1 md:flex-none">
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full bg-slate-900/40 border border-slate-800 focus:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:ring-1 focus:ring-slate-700 transition-all appearance-none pr-8 cursor-pointer"
            >
              <option value="ALL" className="bg-slate-950">Semua Tipe</option>
              <option value="BUY" className="bg-slate-950">BELI (BUY)</option>
              <option value="SELL" className="bg-slate-950">JUAL (SELL)</option>
              <option value="DIVIDEND" className="bg-slate-950">DIVIDEN</option>
              <option value="INTEREST" className="bg-slate-950">BUNGA</option>
            </select>
            <span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-slate-500">
              <Filter size={12} />
            </span>
          </div>
        </div>
      </div>

      {/* Tabel Transaksi */}
      <div className="overflow-x-auto rounded-2xl border border-card-border bg-card/40 backdrop-blur-md">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-900/40 text-slate-400 text-xs font-semibold uppercase tracking-wider">
              <th className="px-4 py-3.5">Tanggal</th>
              <th className="px-4 py-3.5">Aset</th>
              <th className="px-4 py-3.5">Kategori</th>
              <th className="px-4 py-3.5">Tipe</th>
              <th className="px-4 py-3.5 text-right">Unit / Qty</th>
              <th className="px-4 py-3.5 text-right">Harga Unit</th>
              <th className="px-4 py-3.5 text-right">Total ({transactions[0]?.currency || "IDR"})</th>
              <th className="px-4 py-3.5 text-right">Total (IDR)</th>
              <th className="px-4 py-3.5 hidden lg:table-cell">Catatan</th>
              <th className="px-4 py-3.5 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-slate-300 text-sm">
            {filteredTransactions.length === 0 ? (
              <tr>
                <td colSpan={10} className="px-4 py-12 text-center text-slate-500">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <AlertCircle size={20} className="text-slate-600" />
                    <span>Tidak ada data transaksi yang cocok dengan filter pencarian.</span>
                  </div>
                </td>
              </tr>
            ) : (
              filteredTransactions.map((tx) => {
                const totalOriginal = tx.quantity * tx.price + tx.fee;
                const totalIDR = totalOriginal * tx.exchangeRate;

                return (
                  <tr key={tx.id} className="hover:bg-slate-800/10 transition-colors">
                    {/* Tanggal */}
                    <td className="px-4 py-3.5 whitespace-nowrap text-xs font-medium text-slate-400">
                      {formatDate(tx.date)}
                    </td>

                    {/* Aset */}
                    <td className="px-4 py-3.5 font-bold uppercase tracking-wider text-slate-200">
                      {tx.assetName}
                    </td>

                    {/* Kategori */}
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className="flex items-center gap-1.5 text-xs">
                        <span
                          className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                          style={{ backgroundColor: tx.category.color }}
                        />
                        {tx.category.name}
                      </span>
                    </td>

                    {/* Tipe */}
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          tx.type === "BUY"
                            ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                            : tx.type === "SELL"
                            ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                            : tx.type === "DIVIDEND"
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            : "bg-violet-500/10 text-violet-400 border border-violet-500/20"
                        }`}
                      >
                        {tx.type === "BUY"
                          ? "BELI"
                          : tx.type === "SELL"
                          ? "JUAL"
                          : tx.type === "DIVIDEND"
                          ? "DIVIDEN"
                          : "BUNGA"}
                      </span>
                    </td>

                    {/* Quantity */}
                    <td className="px-4 py-3.5 text-right font-medium whitespace-nowrap">
                      {formatNumber(tx.quantity, 6)}
                    </td>

                    {/* Harga per Unit */}
                    <td className="px-4 py-3.5 text-right font-medium whitespace-nowrap">
                      {maskValue(formatCurrency(tx.price, tx.currency), showValues)}
                    </td>

                    {/* Total Original */}
                    <td className="px-4 py-3.5 text-right font-semibold text-slate-200 whitespace-nowrap">
                      {maskValue(formatCurrency(totalOriginal, tx.currency), showValues)}
                    </td>

                    {/* Total IDR */}
                    <td className="px-4 py-3.5 text-right font-bold text-slate-100 whitespace-nowrap">
                      {maskValue(formatCurrency(totalIDR, "IDR"), showValues)}
                    </td>

                    {/* Catatan */}
                    <td className="px-4 py-3.5 hidden lg:table-cell text-xs text-slate-400 max-w-xs truncate">
                      {tx.notes || "-"}
                    </td>

                    {/* Aksi */}
                    <td className="px-4 py-3.5 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => onEdit(tx)}
                          className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition-colors"
                          title="Ubah Transaksi"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(tx.id)}
                          disabled={loadingId === tx.id}
                          className="p-1.5 rounded-lg text-slate-400 hover:bg-rose-950/40 hover:text-rose-400 transition-colors"
                          title="Hapus Transaksi"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
