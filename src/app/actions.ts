"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import {
  sanitizeAssetName,
  sanitizeCurrency,
  sanitizeNotes,
  validateNumericRange,
  validateTransactionDate,
  validateTransactionType,
  checkRateLimit,
} from "@/lib/security";

export interface TransactionInput {
  date: string;
  assetName: string;
  categoryId: number;
  type: "BUY" | "SELL" | "DIVIDEND" | "INTEREST";
  quantity: number;
  price: number;
  currency: string;
  exchangeRate: number;
  fee: number;
  notes?: string;
}

// Helper untuk mendapatkan userId dari session
async function getUserId() {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }
  return session.user.id;
}

/**
 * Validasi dan sanitasi seluruh input transaksi di server-side.
 * Fungsi ini adalah "gerbang" utama keamanan data.
 */
function validateAndSanitizeInput(input: TransactionInput) {
  // Validasi & sanitasi nama aset
  const assetName = sanitizeAssetName(input.assetName);
  if (!assetName || assetName.length < 1 || assetName.length > 50) {
    throw new Error("Nama aset tidak valid (1-50 karakter alfanumerik)");
  }

  // Validasi tipe transaksi
  const type = validateTransactionType(input.type);

  // Validasi tanggal
  const date = validateTransactionDate(input.date);

  // Validasi mata uang
  const currency = sanitizeCurrency(input.currency);

  // Validasi angka-angka numerik
  validateNumericRange(input.quantity, "Jumlah unit", 0.00000001);
  validateNumericRange(input.price, "Harga per unit", 0);
  validateNumericRange(input.exchangeRate || 1, "Kurs", 0.0001, 9_999_999);
  validateNumericRange(input.fee || 0, "Biaya transaksi", 0);

  // Validasi category ID
  if (!Number.isInteger(input.categoryId) || input.categoryId <= 0) {
    throw new Error("Kategori tidak valid");
  }

  // Sanitasi catatan
  const notes = sanitizeNotes(input.notes, 500);

  return {
    date,
    assetName,
    categoryId: input.categoryId,
    type,
    quantity: input.quantity,
    price: input.price,
    currency,
    exchangeRate: input.exchangeRate || 1.0,
    fee: input.fee || 0.0,
    notes,
  };
}

// 1. Ambil semua kategori (Kategori tetap global)
export async function getCategories() {
  try {
    return await db.category.findMany({
      orderBy: { id: "asc" },
    });
  } catch (error) {
    console.error("Gagal mengambil kategori:", error);
    return [];
  }
}

// 2. Ambil semua transaksi
export async function getTransactions() {
  try {
    const userId = await getUserId();
    return await db.transaction.findMany({
      where: { userId },
      include: {
        category: true,
      },
      orderBy: {
        date: "desc",
      },
    });
  } catch (error) {
    console.error("Gagal mengambil transaksi:", error);
    return [];
  }
}

// 3. Tambah transaksi baru (DENGAN VALIDASI KEAMANAN)
export async function addTransaction(input: TransactionInput) {
  try {
    const userId = await getUserId();

    // Rate Limiting: Maks 30 transaksi per menit per user
    if (!checkRateLimit(`addTx:${userId}`, 30, 60_000)) {
      return { success: false, error: "Terlalu banyak transaksi. Silakan tunggu sebentar." };
    }

    // Validasi & sanitasi semua input
    const sanitized = validateAndSanitizeInput(input);

    // Verifikasi bahwa kategori benar-benar ada di database
    const category = await db.category.findUnique({
      where: { id: sanitized.categoryId },
    });
    if (!category) {
      return { success: false, error: "Kategori tidak ditemukan" };
    }

    const tx = await db.transaction.create({
      data: {
        userId,
        date: sanitized.date,
        assetName: sanitized.assetName,
        categoryId: sanitized.categoryId,
        type: sanitized.type,
        quantity: sanitized.quantity,
        price: sanitized.price,
        currency: sanitized.currency,
        exchangeRate: sanitized.exchangeRate,
        fee: sanitized.fee,
        notes: sanitized.notes,
      },
    });

    // Cari tahu apakah harga pasar saat ini sudah dicatat untuk aset ini
    const existingPrice = await db.assetPrice.findUnique({
      where: {
        assetName_userId: {
          assetName: tx.assetName,
          userId,
        },
      },
    });

    // Jika belum dicatat, buat record harga baru dengan harga transaksi
    if (!existingPrice) {
      await db.assetPrice.create({
        data: {
          userId,
          assetName: tx.assetName,
          currentPrice: tx.price,
          currency: tx.currency,
        },
      });
    }

    revalidatePath("/dashboard");
    return { success: true, transaction: tx };
  } catch (error: any) {
    console.error("Gagal menambah transaksi:", error);
    return { success: false, error: error.message };
  }
}

// 4. Ubah transaksi (DENGAN VALIDASI KEAMANAN)
export async function updateTransaction(id: string, input: TransactionInput) {
  try {
    const userId = await getUserId();

    // Rate Limiting
    if (!checkRateLimit(`updateTx:${userId}`, 30, 60_000)) {
      return { success: false, error: "Terlalu banyak permintaan. Silakan tunggu sebentar." };
    }

    // Validasi ID format (UUID)
    if (!id || typeof id !== "string" || id.length > 40) {
      return { success: false, error: "ID transaksi tidak valid" };
    }

    // Validasi & sanitasi semua input
    const sanitized = validateAndSanitizeInput(input);

    const tx = await db.transaction.update({
      where: { id, userId }, // Pastikan hanya bisa update milik sendiri
      data: {
        date: sanitized.date,
        assetName: sanitized.assetName,
        categoryId: sanitized.categoryId,
        type: sanitized.type,
        quantity: sanitized.quantity,
        price: sanitized.price,
        currency: sanitized.currency,
        exchangeRate: sanitized.exchangeRate,
        fee: sanitized.fee,
        notes: sanitized.notes,
      },
    });

    revalidatePath("/dashboard");
    return { success: true, transaction: tx };
  } catch (error: any) {
    console.error("Gagal mengubah transaksi:", error);
    return { success: false, error: "Gagal mengubah transaksi" };
  }
}

// 5. Hapus transaksi (DENGAN VALIDASI KEAMANAN)
export async function deleteTransaction(id: string) {
  try {
    const userId = await getUserId();

    // Rate Limiting
    if (!checkRateLimit(`deleteTx:${userId}`, 20, 60_000)) {
      return { success: false, error: "Terlalu banyak permintaan. Silakan tunggu sebentar." };
    }

    // Validasi ID
    if (!id || typeof id !== "string" || id.length > 40) {
      return { success: false, error: "ID transaksi tidak valid" };
    }

    await db.transaction.delete({
      where: { id, userId }, // Pastikan milik sendiri
    });
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error: any) {
    console.error("Gagal menghapus transaksi:", error);
    return { success: false, error: "Gagal menghapus transaksi" };
  }
}

// 6. Dapatkan harga pasar semua aset milik user
export async function getAssetPrices() {
  try {
    const userId = await getUserId();
    return await db.assetPrice.findMany({
      where: { userId },
    });
  } catch (error) {
    console.error("Gagal mengambil harga aset:", error);
    return [];
  }
}

// 7. Perbarui harga pasar suatu aset (DENGAN VALIDASI KEAMANAN)
export async function updateAssetPrice(assetName: string, price: number, currency: string) {
  try {
    const userId = await getUserId();

    // Rate Limiting
    if (!checkRateLimit(`updatePrice:${userId}`, 30, 60_000)) {
      return { success: false, error: "Terlalu banyak permintaan. Silakan tunggu sebentar." };
    }

    // Validasi & sanitasi input
    const sanitizedAsset = sanitizeAssetName(assetName);
    const sanitizedCurrency = sanitizeCurrency(currency);
    validateNumericRange(price, "Harga", 0);

    const updated = await db.assetPrice.upsert({
      where: {
        assetName_userId: {
          assetName: sanitizedAsset,
          userId,
        },
      },
      update: {
        currentPrice: price,
        currency: sanitizedCurrency,
      },
      create: {
        userId,
        assetName: sanitizedAsset,
        currentPrice: price,
        currency: sanitizedCurrency,
      },
    });

    revalidatePath("/dashboard");
    return { success: true, assetPrice: updated };
  } catch (error: any) {
    console.error("Gagal memperbarui harga aset:", error);
    return { success: false, error: "Gagal memperbarui harga aset" };
  }
}

export async function getLatestRates() {
  try {
    const res = await fetch("https://open.er-api.com/v6/latest/USD", {
      next: { revalidate: 3600 },
    });
    if (!res.ok) throw new Error("Gagal mengambil exchange rate API");
    const data = await res.json();
    return {
      success: true,
      rates: data.rates,
      updatedAt: data.time_last_update_utc,
    };
  } catch (error) {
    console.error("Menggunakan fallback exchange rate karena error:", error);
    return {
      success: false,
      rates: {
        IDR: 16300,
        USD: 1.0,
        SGD: 1.34,
        EUR: 0.92,
      } as Record<string, number>,
      updatedAt: new Date().toUTCString(),
    };
  }
}

export async function getPortfolioSummary() {
  try {
    const userId = await getUserId();

    const [transactions, assetPricesResult, ratesResult] = await Promise.all([
      db.transaction.findMany({ where: { userId }, include: { category: true } }),
      db.assetPrice.findMany({ where: { userId } }),
      getLatestRates(),
    ]);

    const assetPricesMap = new Map(assetPricesResult.map((ap) => [ap.assetName, ap]));
    const apiRates = ratesResult.rates;

    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();
    let currentMonthInvestedIDR = 0;

    for (const tx of transactions) {
      const txDate = new Date(tx.date);
      if (
        txDate.getFullYear() === currentYear &&
        txDate.getMonth() === currentMonth &&
        tx.type === "BUY"
      ) {
        currentMonthInvestedIDR += (tx.quantity * tx.price + tx.fee) * tx.exchangeRate;
      }
    }

    const getRateToIDR = (currency: string, fallbackRate: number = 1.0): number => {
      const cur = currency.toUpperCase();
      if (cur === "IDR") return 1.0;
      if (apiRates && apiRates[cur] && apiRates.IDR) {
        return (1 / apiRates[cur]) * apiRates.IDR;
      }
      return fallbackRate;
    };

    const assetsData: Record<
      string,
      {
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
      }
    > = {};

    const sortedTx = [...transactions].sort(
      (a, b) => a.date.getTime() - b.date.getTime()
    );

    for (const tx of sortedTx) {
      const assetName = tx.assetName;
      if (!assetsData[assetName]) {
        assetsData[assetName] = {
          assetName,
          categoryName: tx.category.name,
          categoryColor: tx.category.color,
          categoryIcon: tx.category.icon,
          currency: tx.currency,
          quantity: 0,
          totalCostIDR: 0,
          totalCostOriginal: 0,
          avgBuyPriceOriginal: 0,
          avgBuyPriceIDR: 0,
          dividendsIDR: 0,
          interestIDR: 0,
          lastExchangeRate: tx.exchangeRate,
        };
      }

      const asset = assetsData[assetName];
      asset.lastExchangeRate = tx.exchangeRate;

      const txCostOriginal = tx.quantity * tx.price + tx.fee;
      const txCostIDR = txCostOriginal * tx.exchangeRate;

      if (tx.type === "BUY") {
        const newQty = asset.quantity + tx.quantity;
        if (newQty > 0) {
          const oldCostOriginal = asset.quantity * asset.avgBuyPriceOriginal;
          const oldCostIDR = asset.quantity * asset.avgBuyPriceIDR;

          asset.avgBuyPriceOriginal = (oldCostOriginal + (tx.quantity * tx.price)) / newQty;
          asset.avgBuyPriceIDR = (oldCostIDR + (tx.quantity * tx.price * tx.exchangeRate)) / newQty;
        }
        asset.quantity = newQty;
        asset.totalCostIDR += txCostIDR;
        asset.totalCostOriginal += txCostOriginal;
      } else if (tx.type === "SELL") {
        const newQty = Math.max(0, asset.quantity - tx.quantity);
        if (asset.quantity > 0) {
          const ratio = newQty / asset.quantity;
          asset.totalCostIDR *= ratio;
          asset.totalCostOriginal *= ratio;
        }
        asset.quantity = newQty;
      } else if (tx.type === "DIVIDEND") {
        asset.dividendsIDR += tx.quantity * tx.price * tx.exchangeRate;
      } else if (tx.type === "INTEREST") {
        asset.interestIDR += tx.quantity * tx.price * tx.exchangeRate;
      }
    }

    let totalInvestedIDR = 0;
    let totalCurrentValueIDR = 0;
    let totalDividendsIDR = 0;
    let totalInterestIDR = 0;

    const portfolioAssets = Object.values(assetsData)
      .filter((asset) => asset.quantity > 0 || asset.dividendsIDR > 0 || asset.interestIDR > 0)
      .map((asset) => {
        const ap = assetPricesMap.get(asset.assetName);
        const currentPriceOriginal = ap ? ap.currentPrice : asset.avgBuyPriceOriginal;
        const currentExchangeRate = getRateToIDR(asset.currency, asset.lastExchangeRate);

        const currentPriceIDR = currentPriceOriginal * currentExchangeRate;
        const currentValueIDR = asset.quantity * currentPriceIDR;
        const currentCostBasisIDR = asset.quantity * asset.avgBuyPriceIDR;

        const profitLossIDR = currentValueIDR - currentCostBasisIDR;
        const profitLossPercent = currentCostBasisIDR > 0 ? (profitLossIDR / currentCostBasisIDR) * 100 : 0;

        totalInvestedIDR += currentCostBasisIDR;
        totalCurrentValueIDR += currentValueIDR;
        totalDividendsIDR += asset.dividendsIDR;
        totalInterestIDR += asset.interestIDR;

        return {
          ...asset,
          currentPriceOriginal,
          currentPriceIDR,
          currentValueIDR,
          currentCostBasisIDR,
          profitLossIDR,
          profitLossPercent,
        };
      });

    const categoryAllocationMap: Record<string, { name: string; color: string; icon: string; value: number }> = {};
    portfolioAssets.forEach((asset) => {
      if (asset.quantity <= 0) return;
      const catName = asset.categoryName;
      if (!categoryAllocationMap[catName]) {
        categoryAllocationMap[catName] = {
          name: catName,
          color: asset.categoryColor,
          icon: asset.categoryIcon,
          value: 0,
        };
      }
      categoryAllocationMap[catName].value += asset.currentValueIDR;
    });

    const categoryAllocations = Object.values(categoryAllocationMap);
    const totalAllocationsValue = categoryAllocations.reduce((sum, item) => sum + item.value, 0);

    const categoryAllocationsWithPercent = categoryAllocations.map((item) => ({
      ...item,
      percentage: totalAllocationsValue > 0 ? (item.value / totalAllocationsValue) * 100 : 0,
    }));

    const totalProfitLossIDR = totalCurrentValueIDR - totalInvestedIDR;
    const totalProfitLossPercent = totalInvestedIDR > 0 ? (totalProfitLossIDR / totalInvestedIDR) * 100 : 0;
    const netEarningsIDR = totalProfitLossIDR + totalDividendsIDR + totalInterestIDR;

    return {
      success: true,
      summary: {
        totalInvestedIDR,
        totalCurrentValueIDR,
        totalDividendsIDR,
        totalInterestIDR,
        totalProfitLossIDR,
        totalProfitLossPercent,
        netEarningsIDR,
        currentMonthInvestedIDR,
        rates: apiRates || {},
      },
      assets: portfolioAssets,
      allocations: categoryAllocationsWithPercent,
    };
  } catch (error: any) {
    console.error("Gagal menghitung ringkasan portofolio:", error);
    return {
      success: false,
      error: error.message,
      summary: {
        totalInvestedIDR: 0,
        totalCurrentValueIDR: 0,
        totalDividendsIDR: 0,
        totalInterestIDR: 0,
        totalProfitLossIDR: 0,
        totalProfitLossPercent: 0,
        netEarningsIDR: 0,
        currentMonthInvestedIDR: 0,
        rates: {},
      },
      assets: [],
      allocations: [],
    };
  }
}

// 10. Ambil pengaturan user
export async function getUserSetting(key: string, defaultValue: string = ""): Promise<string> {
  try {
    const userId = await getUserId();
    const setting = await db.userSetting.findUnique({
      where: {
        key_userId: {
          key,
          userId,
        },
      },
    });
    return setting ? setting.value : defaultValue;
  } catch (error) {
    console.error(`Gagal mengambil user setting untuk key ${key}:`, error);
    return defaultValue;
  }
}

// 11. Perbarui pengaturan user
export async function updateUserSetting(key: string, value: string) {
  try {
    const userId = await getUserId();
    const setting = await db.userSetting.upsert({
      where: {
        key_userId: {
          key,
          userId,
        },
      },
      update: { value },
      create: { key, userId, value },
    });
    revalidatePath("/dashboard");
    return { success: true, setting };
  } catch (error: any) {
    console.error(`Gagal memperbarui user setting untuk key ${key}:`, error);
    return { success: false, error: error.message };
  }
}
