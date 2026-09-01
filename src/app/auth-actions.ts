"use server";

import { db } from "@/lib/db";
import bcrypt from "bcryptjs";
import {
  isValidEmail,
  validatePasswordStrength,
  validateName,
  sanitizeString,
  checkRateLimit,
} from "@/lib/security";

const BCRYPT_COST = 12; // Tingkat hash lebih tinggi = lebih aman (default sebelumnya 10)

export async function registerUser(formData: FormData) {
  const rawName = formData.get("name") as string;
  const rawEmail = formData.get("email") as string;
  const password = formData.get("password") as string;
  const confirmPassword = formData.get("confirmPassword") as string;

  // 1. Validasi keberadaan semua field
  if (!rawName || !rawEmail || !password || !confirmPassword) {
    return { success: false, error: "Semua kolom wajib diisi" };
  }

  // 2. Rate Limiting: Mencegah brute force registrasi
  const rateLimitKey = `register:${rawEmail.toLowerCase().trim()}`;
  if (!checkRateLimit(rateLimitKey, 5, 300_000)) { // Maks 5 percobaan per 5 menit
    return {
      success: false,
      error: "Terlalu banyak percobaan registrasi. Silakan tunggu beberapa menit.",
    };
  }

  // 3. Sanitasi & validasi nama
  let name: string;
  try {
    name = validateName(rawName);
  } catch (err: any) {
    return { success: false, error: err.message };
  }

  // 4. Validasi format email
  const email = rawEmail.trim().toLowerCase();
  if (!isValidEmail(email)) {
    return { success: false, error: "Format email tidak valid" };
  }

  // 5. Validasi kekuatan password
  const passwordCheck = validatePasswordStrength(password);
  if (!passwordCheck.valid) {
    return { success: false, error: passwordCheck.message };
  }

  // 6. Cocokkan konfirmasi password
  if (password !== confirmPassword) {
    return {
      success: false,
      error: "Password dan konfirmasi password tidak cocok",
    };
  }

  try {
    // 7. Cek apakah email sudah ada (gunakan pesan generik untuk menghindari user enumeration)
    const existingUser = await db.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      // Pesan generik: jangan bocorkan bahwa email sudah ada (anti user-enumeration)
      return {
        success: false,
        error: "Tidak dapat mendaftarkan akun dengan informasi ini. Silakan coba email lain.",
      };
    }

    // 8. Hash password dengan cost factor yang lebih tinggi
    const hashedPassword = await bcrypt.hash(password, BCRYPT_COST);

    // 9. Simpan user baru ke database
    await db.user.create({
      data: {
        name: sanitizeString(name), // Sanitasi untuk keamanan tambahan
        email,
        password: hashedPassword,
      },
    });

    return { success: true };
  } catch (error: any) {
    // Jangan bocorkan detail error internal ke client
    console.error("Registrasi gagal:", error);
    return {
      success: false,
      error: "Terjadi kesalahan sistem saat registrasi. Silakan coba lagi.",
    };
  }
}
