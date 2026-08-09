export function formatCurrency(value: number, currency: string = "IDR", decimals?: number): string {
  const cur = currency.toUpperCase();
  
  if (cur === "IDR") {
    // Rupiah biasanya bulat, tapi jika ada pecahan kecil di bawah 100 rupiah bisa tampilkan decimal
    const dec = decimals !== undefined ? decimals : Math.abs(value) % 1 !== 0 ? 2 : 0;
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: dec,
      minimumFractionDigits: dec,
    }).format(value);
  }

  // Currency lainnya (USD, SGD, EUR, dll)
  const dec = decimals !== undefined ? decimals : 2;
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: cur,
      maximumFractionDigits: dec,
      minimumFractionDigits: dec,
    }).format(value);
  } catch (e) {
    // Fallback untuk currency non-ISO (USDT, BTC, ETH, dll.)
    return `${formatNumber(value, dec)} ${cur}`;
  }
}

export function formatNumber(value: number, decimals: number = 2): string {
  return new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: decimals,
    minimumFractionDigits: Math.abs(value) % 1 === 0 ? 0 : decimals,
  }).format(value);
}

export function formatDate(dateInput: Date | string): string {
  const d = new Date(dateInput);
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function formatPercent(value: number): string {
  const prefix = value > 0 ? "+" : "";
  return `${prefix}${formatNumber(value, 2)}%`;
}

export function maskValue(formattedValue: string, showValues: boolean): string {
  if (showValues) return formattedValue;
  // Ganti semua digit angka dengan karakter bulat '•'
  return formattedValue.replace(/[0-9]/g, "•");
}

