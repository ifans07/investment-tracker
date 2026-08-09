"use client";

import { formatCurrency, formatPercent, maskValue } from "../utils/format";

interface AssetPerformance {
  assetName: string;
  categoryName: string;
  profitLossIDR: number;
  profitLossPercent: number;
  categoryColor: string;
}

interface BarChartProps {
  assets: AssetPerformance[];
  showValues?: boolean;
}

export default function BarChart({ assets, showValues = true }: BarChartProps) {
  // Hanya ambil aset yang memiliki modal atau untung/rugi (bisa dividen/bunga saja)
  const activeAssets = [...assets]
    .filter((a) => a.profitLossIDR !== 0)
    .sort((a, b) => b.profitLossIDR - a.profitLossIDR); // Urutkan dari untung terbesar ke rugi terbesar

  if (activeAssets.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 border border-dashed border-card-border rounded-2xl bg-card/20 p-6">
        <p className="text-slate-400 text-sm text-center">Belum ada performa keuntungan yang tercatat. Transaksi beli dengan perbandingan harga pasar akan memunculkan data di sini.</p>
      </div>
    );
  }

  // Cari keuntungan/kerugian maksimum mutlak untuk normalisasi lebar bar
  const maxAbsVal = Math.max(...activeAssets.map((a) => Math.abs(a.profitLossIDR)), 1);

  return (
    <div className="space-y-4">
      <h4 className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-3">Keuntungan / Kerugian Aset (IDR)</h4>
      <div className="space-y-3.5">
        {activeAssets.map((asset) => {
          const isProfit = asset.profitLossIDR >= 0;
          const percentOfMax = (Math.abs(asset.profitLossIDR) / maxAbsVal) * 100;
          
          return (
            <div key={asset.assetName} className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 p-2 rounded-xl bg-slate-900/10 hover:bg-slate-900/35 transition-colors border border-transparent hover:border-slate-800/40">
              {/* Nama Aset */}
              <div className="sm:w-32 flex-shrink-0 flex items-center justify-between sm:justify-start gap-2">
                <span className="text-sm font-bold text-slate-100 uppercase tracking-wide">{asset.assetName}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full font-medium text-slate-400 bg-slate-800/60 border border-slate-700/40">
                  {asset.categoryName}
                </span>
              </div>

              {/* Bar Grafik */}
              <div className="flex-1 h-5 flex items-center relative min-w-[120px]">
                {/* Garis tengah pembatas (Zero line) */}
                <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-slate-700/60 z-10" />
                
                {isProfit ? (
                  // Bar ke kanan untuk Profit
                  <div className="absolute left-1/2 w-1/2 h-full flex items-center">
                    <div 
                      className="h-3 rounded-r-md bg-gradient-to-r from-emerald-600 to-teal-500 origin-left transition-all duration-500 shadow-[0_0_8px_rgba(16,185,129,0.3)]"
                      style={{ width: `${Math.max(percentOfMax / 2, 2)}%` }}
                    />
                  </div>
                ) : (
                  // Bar ke kiri untuk Loss
                  <div className="absolute right-1/2 w-1/2 h-full flex items-center justify-end">
                    <div 
                      className="h-3 rounded-l-md bg-gradient-to-l from-rose-600 to-red-500 origin-right transition-all duration-500 shadow-[0_0_8px_rgba(244,63,94,0.3)]"
                      style={{ width: `${Math.max(percentOfMax / 2, 2)}%` }}
                    />
                  </div>
                )}
              </div>

              {/* Nilai Untung/Rugi */}
              <div className="sm:w-44 text-right flex-shrink-0 flex sm:flex-col items-center justify-between sm:justify-center sm:items-end gap-1.5 sm:gap-0">
                <span className={`text-xs font-bold ${isProfit ? "text-emerald-400" : "text-rose-400"}`}>
                  {isProfit ? "+" : ""}
                  {maskValue(formatCurrency(asset.profitLossIDR, "IDR"), showValues)}
                </span>
                <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md ${
                  isProfit ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                }`}>
                  {formatPercent(asset.profitLossPercent)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
