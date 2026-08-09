import { db } from "../src/lib/db";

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
