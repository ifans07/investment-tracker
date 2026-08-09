import { getCategories, getTransactions, getPortfolioSummary, getUserSetting } from "../actions";
import DashboardClient from "../components/DashboardClient";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function Home() {
  const session = await auth();
  
  if (!session?.user) {
    redirect("/login");
  }

  const [categories, transactions, portfolio, salaryStr] = await Promise.all([
    getCategories(),
    getTransactions(),
    getPortfolioSummary(),
    getUserSetting("monthly_salary", "0"),
  ]);

  const initialSalary = parseFloat(salaryStr) || 0;

  return (
    <main className="min-h-screen flex flex-col">
      <DashboardClient
        userName={session.user.name || "User"}
        initialCategories={categories}
        initialTransactions={transactions as any}
        initialPortfolio={portfolio as any}
        initialSalary={initialSalary}
      />
    </main>
  );
}

