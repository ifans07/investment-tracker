"use server";

import { db } from "@/lib/db";
import bcrypt from "bcryptjs";

export async function registerUser(formData: FormData) {
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const confirmPassword = formData.get("confirmPassword") as string;

  if (!name || !email || !password || !confirmPassword) {
    return { success: false, error: "Semua kolom wajib diisi" };
  }

  if (password !== confirmPassword) {
    return { success: false, error: "Password dan konfirmasi password tidak cocok" };
  }

  if (password.length < 6) {
    return { success: false, error: "Password minimal 6 karakter" };
  }

  try {
    const existingUser = await db.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return { success: false, error: "Email sudah terdaftar" };
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await db.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
      },
    });

    return { success: true };
  } catch (error: any) {
    console.error("Registrasi gagal:", error);
    return { success: false, error: "Terjadi kesalahan sistem saat registrasi" };
  }
}
