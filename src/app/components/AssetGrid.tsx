"use client";

import { useState } from "react";
import { DollarSign, Edit, Check, X, ArrowUpRight, ArrowDownRight, Award, Loader2 } from "lucide-react";
import { formatCurrency, formatPercent, formatNumber, maskValue } from "../utils/format";
import { updateAssetPrice } from "../actions";

interface Asset {
  assetName: string;
  categoryName: string;
  categoryColor: string;
  categoryIcon: string;
  currency: string;
  quantity: number;
  totalCostIDR: number;
  totalCostOriginal: number;
  avgBuyPriceOriginal: number;
  avgBuyPriceIDR: number;
  dividendsIDR: number;
  interestIDR: number;
  lastExchangeRate: number;
  currentPriceOriginal: number;
  currentPriceIDR: number;
  currentValueIDR: number;
  currentCostBasisIDR: number;
  profitLossIDR: number;
  profitLossPercent: number;
}

interface AssetGridProps {
  assets: Asset[];
  onPriceUpdateSuccess: () => void;
  showValues?: boolean;
}

export default function AssetGrid({ assets, onPriceUpdateSuccess, showValues = true }: AssetGridProps) {
  const [editingAsset, setEditingAsset] = useState<string | null>(null);
  const [newPrice, setNewPrice] = useState("");
  const [loading, setLoading] = useState(false);

  // Mulai mengedit harga pasar aset
  const startEdit = (asset: Asset) => {
    setEditingAsset(asset.assetName);
    setNewPrice(asset.currentPriceOriginal.toString());
  };

  // Simpan harga pasar aset yang baru
  const savePrice = async (assetName: string, currency: string) => {
    const priceVal = parseFloat(newPrice);
    if (isNaN(priceVal) || priceVal < 0) {
      alert("Masukkan harga yang valid.");
      return;
    }

    setLoading(true);
    const res = await updateAssetPrice(assetName, priceVal, currency);
    if (res.success) {
      onPriceUpdateSuccess();
      setEditingAsset(null);
    } else {
      alert("Gagal memperbarui harga: " + res.error);
    }
    setLoading(false);
  };

  if (assets.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-48 border border-dashed border-card-border rounded-2xl bg-card/20 p-6">
        <p className="text-slate-400 text-sm text-center">Belum ada aset aktif di portofolio Anda. Silakan catat transaksi Beli terlebih dahulu.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {assets.map((asset) => {
        const isProfit = asset.profitLossIDR >= 0;
        const isEditing = editingAsset === asset.assetName;

        return (
          <div key={asset.assetName} className="glow-card rounded-2xl p-5 flex flex-col justify-between relative overflow-hidden">
            {/* Background Glow */}
            <div 
              className="absolute -top-12 -left-12 w-28 h-28 rounded-full blur-3xl opacity-20 pointer-events-none"
              style={{ backgroundColor: asset.categoryColor }}
            />

            <div>
              {/* Header Kartu Aset */}
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h4 className="text-lg font-bold text-slate-100 uppercase tracking-wide">{asset.assetName}</h4>
                  <span 
                    className="text-[10px] font-semibold px-2 py-0.5 rounded-full border"
                    style={{ 
                      backgroundColor: `${asset.categoryColor}15`, 
                      borderColor: `${asset.categoryColor}40`,
                      color: asset.categoryColor
                    }}
                  >
                    {asset.categoryName}
                  </span>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-400">Kepemilikan</p>
                  <p className="text-sm font-bold text-slate-200">
                    {formatNumber(asset.quantity, 6)} <span className="text-[10px] text-slate-400 font-normal">Unit</span>
                  </p>
                </div>
              </div>

              {/* Detail Harga & Perhitungan */}
              <div className="space-y-2 border-y border-slate-800/60 py-3 mb-4 text-xs">
                {/* Rata-rata Beli */}
                <div className="flex justify-between">
                  <span className="text-slate-400">Harga Rata-rata Beli:</span>
                  <span className="font-semibold text-slate-200 text-right">
                    {maskValue(formatCurrency(asset.avgBuyPriceOriginal, asset.currency), showValues)}
                    {asset.currency !== "IDR" && (
                      <span className="block text-[10px] text-slate-500 font-normal">
                        ≈ {maskValue(formatCurrency(asset.avgBuyPriceIDR, "IDR"), showValues)}
                      </span>
                    )}
                  </span>
                </div>

                {/* Harga Pasar Sekarang (Dapat Diedit) */}
                <div className="flex justify-between items-center h-8">
                  <span className="text-slate-400">Harga Pasar Saat Ini:</span>
                  {isEditing ? (
                    <div className="flex items-center gap-1.5">
                      <div className="relative">
                        <span className="absolute inset-y-0 left-0 pl-2 flex items-center text-[10px] font-semibold text-slate-500 pointer-events-none">
                          {asset.currency}
                        </span>
                        <input
                          type="number"
                          step="any"
                          value={newPrice}
                          onChange={(e) => setNewPrice(e.target.value)}
                          className="w-24 bg-slate-950 border border-slate-700 focus:border-blue-500 rounded-lg pl-9 pr-1.5 py-1 text-xs text-slate-100 font-bold focus:outline-none"
                          autoFocus
                        />
                      </div>
                      <button
                        onClick={() => savePrice(asset.assetName, asset.currency)}
                        disabled={loading}
                        className="p-1 bg-emerald-600/20 border border-emerald-500/30 rounded-lg text-emerald-400 hover:bg-emerald-600/40 transition-colors"
                        title="Simpan Harga"
                      >
                        {loading ? <Loader2 size={12} className="animate-spin" /> : <Check size={12} />}
                      </button>
                      <button
                        onClick={() => setEditingAsset(null)}
                        className="p-1 bg-slate-800 border border-slate-700 rounded-lg text-slate-400 hover:bg-slate-700 transition-colors"
                        title="Batal"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-slate-100">
                        {maskValue(formatCurrency(asset.currentPriceOriginal, asset.currency), showValues)}
                      </span>
                      <button
                        onClick={() => startEdit(asset)}
                        className="p-1 rounded-md text-slate-500 hover:bg-slate-800 hover:text-slate-300 transition-all"
                        title="Perbarui Harga Pasar"
                      >
                        <Edit size={10} />
                      </button>
                    </div>
                  )}
                </div>

                {/* Total Cost Basis */}
                <div className="flex justify-between">
                  <span className="text-slate-400">Total Modal (Cost Basis):</span>
                  <span className="font-semibold text-slate-200">
                    {maskValue(formatCurrency(asset.currentCostBasisIDR, "IDR"), showValues)}
                  </span>
                </div>
              </div>
            </div>

            {/* Bagian Bawah: Total Nilai Portofolio & Keuntungan */}
            <div>
              <div className="flex justify-between items-baseline mb-2">
                <span className="text-xs text-slate-400">Nilai Sekarang:</span>
                <span className="text-lg font-extrabold text-slate-100">
                  {maskValue(formatCurrency(asset.currentValueIDR, "IDR"), showValues)}
                </span>
              </div>

              {/* Advanced Profit / Loss Score */}
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">Total Return:</span>
                {(() => {
                  const netReturnIDR = asset.profitLossIDR + asset.dividendsIDR + asset.interestIDR;
                  const netReturnPercent = asset.currentCostBasisIDR > 0 ? (netReturnIDR / asset.currentCostBasisIDR) * 100 : 0;
                  const isNetProfit = netReturnIDR >= 0;

                  return (
                    <div className={`flex items-center gap-1.5 text-xs font-bold ${
                      isNetProfit ? "text-amber-400" : "text-rose-400"
                    }`}>
                      <span className="flex items-center gap-0.5">
                        {isNetProfit ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                        {maskValue(formatCurrency(netReturnIDR, "IDR"), showValues)}
                      </span>
                      <span className={`px-1.5 py-0.5 rounded-md font-semibold text-[10px] ${
                        isNetProfit 
                          ? "bg-amber-500/10 border border-amber-500/20" 
                          : "bg-rose-500/10 border border-rose-500/20"
                      }`}>
                        {formatPercent(netReturnPercent)}
                      </span>
                    </div>
                  );
                })()}
              </div>

              {/* Dividen / Bunga jika ada */}
              {(asset.dividendsIDR > 0 || asset.interestIDR > 0) && (
                <div className="mt-3 pt-2.5 border-t border-slate-800/40 flex justify-between items-center text-[10px] text-slate-400">
                  <span>Hasil Pasif (Dividen/Bunga):</span>
                  <span className="font-bold text-emerald-400 flex items-center gap-0.5">
                    <Award size={10} />
                    {maskValue(formatCurrency(asset.dividendsIDR + asset.interestIDR, "IDR"), showValues)}
                  </span>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
