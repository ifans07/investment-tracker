import NextAuth from "next-auth";
import { authConfig } from "./auth.config";
import Credentials from "next-auth/providers/credentials";
import { db } from "@/lib/db";
import bcrypt from "bcryptjs";
import { checkRateLimit } from "@/lib/security";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const email = (credentials.email as string).trim().toLowerCase();
        const password = credentials.password as string;

        // Rate Limiting: Blokir brute force login (maks 10 percobaan per 5 menit per email)
        const rateLimitKey = `login:${email}`;
        if (!checkRateLimit(rateLimitKey, 10, 300_000)) {
          console.warn(`Rate limit exceeded for login: ${email}`);
          return null;
        }

        try {
          const user = await db.user.findUnique({
            where: { email },
          });

          // Gunakan timing-safe comparison: selalu jalankan bcrypt.compare
          // meskipun user tidak ditemukan, untuk mencegah timing attack.
          if (!user) {
            // Hash dummy agar waktu eksekusi tetap konsisten
            await bcrypt.compare(password, "$2a$12$fakehashfakehashfakehashfakehashfakehashfakehashfake");
            return null;
          }

          const passwordMatch = await bcrypt.compare(password, user.password);

          if (!passwordMatch) return null;

          return {
            id: user.id,
            name: user.name,
            email: user.email,
          };
        } catch (error) {
          // Jangan bocorkan detail error ke client
          console.error("Auth error:", error);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    ...authConfig.callbacks,
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    session({ session, token }) {
      if (token.id) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },
  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60, // Sesi kedaluwarsa setelah 24 jam (sebelumnya default 30 hari)
  },
});
