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

export const db = globalForPrisma.prisma ?? getPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
