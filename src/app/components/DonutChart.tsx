"use client";

import { useState } from "react";
import { formatCurrency, maskValue } from "../utils/format";

interface AllocationItem {
  name: string;
  color: string;
  icon: string;
  value: number;
  percentage: number;
}

interface DonutChartProps {
  allocations: AllocationItem[];
  totalValue: number;
  showValues?: boolean;
}

export default function DonutChart({ allocations, totalValue, showValues = true }: DonutChartProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  // Jika tidak ada alokasi aset
  if (allocations.length === 0 || totalValue === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 border border-dashed border-card-border rounded-2xl bg-card/20 p-6">
        <p className="text-slate-400 text-sm text-center">Belum ada data alokasi portofolio. Silakan tambahkan transaksi Beli terlebih dahulu.</p>
      </div>
    );
  }

  // Parameter Lingkaran SVG
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const strokeWidth = 24;
  const center = 100;

  // Akumulasi offset
  let accumulatedPercent = 0;

  return (
    <div className="flex flex-col md:flex-row items-center justify-between gap-8">
      {/* Visual Grafik Donut */}
      <div className="relative w-56 h-56 flex-shrink-0">
        <svg viewBox="0 0 200 200" className="w-full h-full transform -rotate-90">
          {/* Background circle */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="transparent"
            stroke="rgba(30, 41, 59, 0.3)"
            strokeWidth={strokeWidth}
          />
          {allocations.map((item, index) => {
            const percentage = item.percentage / 100;
            const strokeLength = percentage * circumference;
            const strokeOffset = circumference - (accumulatedPercent * circumference);
            accumulatedPercent += percentage;

            const isHovered = activeIndex === index;
            const scaleOffset = isHovered ? 4 : 0;

            return (
              <circle
                key={item.name}
                cx={center}
                cy={center}
                r={radius}
                fill="transparent"
                stroke={item.color}
                strokeWidth={isHovered ? strokeWidth + 4 : strokeWidth}
                strokeDasharray={`${strokeLength} ${circumference}`}
                strokeDashoffset={strokeOffset}
                strokeLinecap="round"
                className="transition-all duration-300 cursor-pointer origin-center"
                style={{
                  transform: isHovered ? "scale(1.02)" : "scale(1)",
                  filter: isHovered ? `drop-shadow(0 0 8px ${item.color}80)` : "none",
                }}
                onMouseEnter={() => setActiveIndex(index)}
                onMouseLeave={() => setActiveIndex(null)}
              />
            );
          })}
        </svg>

        {/* Label di tengah Donut */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center p-4">
          <span className="text-slate-400 text-xs uppercase tracking-wider font-semibold">
            {activeIndex !== null ? allocations[activeIndex].name : "Total Aset"}
          </span>
          <span className="text-lg md:text-xl font-bold mt-0.5 max-w-[140px] truncate text-slate-100">
            {maskValue(
              formatCurrency(
                activeIndex !== null ? allocations[activeIndex].value : totalValue,
                "IDR"
              ),
              showValues
            )}
          </span>
          <span className="text-xs text-gradient font-bold mt-0.5">
            {activeIndex !== null 
              ? `${allocations[activeIndex].percentage.toFixed(1)}%` 
              : "100%"}
          </span>
        </div>
      </div>

      {/* Daftar Keterangan (Legends) */}
      <div className="flex-1 w-full space-y-3">
        <h4 className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">Alokasi Aset</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {allocations.map((item, index) => {
            const isHovered = activeIndex === index;
            return (
              <div
                key={item.name}
                className={`flex items-center justify-between p-2.5 rounded-xl border transition-all duration-200 cursor-pointer ${
                  isHovered 
                    ? "bg-slate-800/40 border-slate-700/60 scale-[1.02] shadow-md" 
                    : "bg-slate-900/20 border-slate-800/40 hover:bg-slate-800/20 hover:border-slate-800/80"
                }`}
                onMouseEnter={() => setActiveIndex(index)}
                onMouseLeave={() => setActiveIndex(null)}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-3.5 h-3.5 rounded-full flex-shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-slate-200 text-sm font-medium truncate">{item.name}</span>
                </div>
                <div className="text-right pl-2">
                  <div className="text-slate-200 text-sm font-semibold">
                    {item.percentage.toFixed(1)}%
                  </div>
                  <div className="text-slate-400 text-[10px]">
                    {maskValue(formatCurrency(item.value, "IDR"), showValues)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
