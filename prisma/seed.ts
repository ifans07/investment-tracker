// import { db } from "../src/lib/db";
import { PrismaClient } from "@prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function getPrismaClient() {
  const connectionString =
    process.env.DATABASE_URL ||
    "mysql://root:@localhost:3306/investment_tracker";

  // Parse connection string
  let host = "localhost";
  let port = 3306;
  let user = "root";
  let password = "";
  let database = "investment_tracker";

  try {
    const url = new URL(connectionString);
    host = url.hostname || host;
    port = url.port ? parseInt(url.port, 10) : port;
    user = url.username || user;
    password = url.password ? decodeURIComponent(url.password) : password;
    database = url.pathname ? url.pathname.replace(/^\//, "") : database;
  } catch (e) {
    console.error("Gagal parse DATABASE_URL, menggunakan default:", e);
  }

  const adapter = new PrismaMariaDb({
    host,
    port,
    user,
    password,
    database,
    connectionLimit: 10,
    connectTimeout: 10000,
  });

  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

const db = globalForPrisma.prisma ?? getPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;

async function main() {
  const defaultCategories = [
    { name: "Saham", color: "#3B82F6", icon: "TrendingUp" },
    { name: "Kripto", color: "#F59E0B", icon: "Coins" },
    { name: "Emas", color: "#EAB308", icon: "Sparkles" },
    { name: "Reksa Dana", color: "#10B981", icon: "Briefcase" },
    { name: "Deposito", color: "#8B5CF6", icon: "ShieldCheck" },
    { name: "Properti", color: "#EF4444", icon: "Home" },
  ];

  console.log("Mulai melakukan seeding kategori...");

  for (const cat of defaultCategories) {
    const category = await db.category.upsert({
      where: { name: cat.name },
      update: { color: cat.color, icon: cat.icon },
      create: cat,
    });
    console.log(`Kategori ${category.name} berhasil disiapkan.`);
  }

  console.log("Seeding selesai!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
