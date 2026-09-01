/**
 * Utility library untuk keamanan & validasi input (Server-Side)
 * Melindungi dari XSS, Injection, dan Input Manipulation.
 */

// ============================================================
// 1. INPUT SANITIZATION — Membersihkan input dari karakter berbahaya
// ============================================================

/**
 * Menghapus tag HTML/script dari string untuk mencegah XSS.
 */
export function sanitizeString(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;")
    .replace(/\//g, "&#x2F;")
    .trim();
}

/**
 * Menghapus karakter non-alfanumerik berbahaya dari nama aset.
 * Hanya mengizinkan huruf, angka, titik, spasi, dan dash.
 */
export function sanitizeAssetName(input: string): string {
  return input.replace(/[^a-zA-Z0-9.\-\s]/g, "").trim().toUpperCase();
}

/**
 * Validasi dan sanitasi currency code (hanya 3-4 karakter huruf).
 */
export function sanitizeCurrency(input: string): string {
  const cleaned = input.replace(/[^a-zA-Z]/g, "").toUpperCase();
  if (cleaned.length < 2 || cleaned.length > 5) {
    throw new Error("Kode mata uang tidak valid");
  }
  return cleaned;
}

// ============================================================
// 2. INPUT VALIDATION — Memvalidasi tipe dan rentang data
// ============================================================

/**
 * Validasi email menggunakan regex standar RFC 5322.
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
  return emailRegex.test(email) && email.length <= 254;
}

/**
 * Validasi kekuatan password.
 * Minimal 8 karakter, harus mengandung huruf besar, huruf kecil, dan angka.
 */
export function validatePasswordStrength(password: string): { valid: boolean; message: string } {
  if (password.length < 8) {
    return { valid: false, message: "Password minimal 8 karakter" };
  }
  if (password.length > 128) {
    return { valid: false, message: "Password terlalu panjang (maksimal 128 karakter)" };
  }
  if (!/[A-Z]/.test(password)) {
    return { valid: false, message: "Password harus mengandung minimal 1 huruf besar" };
  }
  if (!/[a-z]/.test(password)) {
    return { valid: false, message: "Password harus mengandung minimal 1 huruf kecil" };
  }
  if (!/[0-9]/.test(password)) {
    return { valid: false, message: "Password harus mengandung minimal 1 angka" };
  }
  return { valid: true, message: "OK" };
}

/**
 * Validasi bahwa angka berada dalam rentang yang wajar.
 */
export function validateNumericRange(
  value: number, 
  fieldName: string, 
  min: number = 0, 
  max: number = 999_999_999_999
): void {
  if (typeof value !== "number" || isNaN(value)) {
    throw new Error(`${fieldName} harus berupa angka yang valid`);
  }
  if (value < min) {
    throw new Error(`${fieldName} tidak boleh kurang dari ${min}`);
  }
  if (value > max) {
    throw new Error(`${fieldName} tidak boleh lebih dari ${max}`);
  }
}

/**
 * Validasi tanggal tidak di masa depan (untuk transaksi).
 */
export function validateTransactionDate(dateStr: string): Date {
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) {
    throw new Error("Format tanggal tidak valid");
  }
  
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);
  
  if (date >= tomorrow) {
    throw new Error("Tanggal transaksi tidak boleh di masa depan");
  }
  
  // Tidak boleh lebih dari 50 tahun lalu
  const fiftyYearsAgo = new Date();
  fiftyYearsAgo.setFullYear(fiftyYearsAgo.getFullYear() - 50);
  if (date < fiftyYearsAgo) {
    throw new Error("Tanggal transaksi tidak valid (terlalu lama)");
  }
  
  return date;
}

/**
 * Validasi tipe transaksi.
 */
export function validateTransactionType(type: string): "BUY" | "SELL" | "DIVIDEND" | "INTEREST" {
  const allowedTypes = ["BUY", "SELL", "DIVIDEND", "INTEREST"] as const;
  if (!allowedTypes.includes(type as any)) {
    throw new Error(`Tipe transaksi tidak valid: ${type}`);
  }
  return type as "BUY" | "SELL" | "DIVIDEND" | "INTEREST";
}

/**
 * Sanitasi notes/catatan (membatasi panjang dan membersihkan HTML).
 */
export function sanitizeNotes(notes: string | undefined | null, maxLength: number = 500): string {
  if (!notes) return "";
  const cleaned = sanitizeString(notes);
  return cleaned.substring(0, maxLength);
}

/**
 * Validasi nama pengguna.
 */
export function validateName(name: string): string {
  const cleaned = name.trim();
  if (cleaned.length < 2) {
    throw new Error("Nama minimal 2 karakter");
  }
  if (cleaned.length > 100) {
    throw new Error("Nama terlalu panjang (maksimal 100 karakter)");
  }
  // Hanya izinkan huruf, spasi, titik, dan tanda hubung
  if (!/^[a-zA-Z\u00C0-\u024F\u1E00-\u1EFF\s.\-']+$/.test(cleaned)) {
    throw new Error("Nama hanya boleh mengandung huruf, spasi, titik, dan tanda hubung");
  }
  return cleaned;
}

// ============================================================
// 3. RATE LIMITING — Pembatasan frekuensi request (in-memory)
// ============================================================

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

const rateLimitMap = new Map<string, RateLimitEntry>();

/**
 * Implementasi rate limiter sederhana (in-memory).
 * @param key - Identifier unik (misal: IP + action)
 * @param maxRequests - Jumlah request maksimal dalam window
 * @param windowMs - Durasi window dalam milidetik (default: 60 detik)
 * @returns true jika request diizinkan, false jika rate limit terlampaui
 */
export function checkRateLimit(
  key: string, 
  maxRequests: number = 10, 
  windowMs: number = 60_000
): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(key);

  // Bersihkan entry yang sudah expired
  if (entry && now > entry.resetTime) {
    rateLimitMap.delete(key);
  }

  const current = rateLimitMap.get(key);

  if (!current) {
    rateLimitMap.set(key, { count: 1, resetTime: now + windowMs });
    return true;
  }

  if (current.count >= maxRequests) {
    return false; // Rate limit terlampaui
  }

  current.count += 1;
  return true;
}

// Bersihkan map secara periodik untuk mencegah memory leak
if (typeof setInterval !== "undefined") {
  setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of rateLimitMap.entries()) {
      if (now > entry.resetTime) {
        rateLimitMap.delete(key);
      }
    }
  }, 300_000); // Bersihkan setiap 5 menit
}
