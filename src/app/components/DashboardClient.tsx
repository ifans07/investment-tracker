"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { 
  PlusCircle, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  ArrowUpRight, 
  Briefcase, 
  Calendar, 
  Layers, 
  LayoutDashboard,
  FileText,
  BadgeAlert,
  Percent,
  Coins,
  Eye,
  EyeOff,
  Edit2,
  Check,
  X,
  Wallet,
  LogOut,
  User
} from "lucide-react";
import { formatCurrency, formatPercent, maskValue } from "../utils/format";
import DonutChart from "./DonutChart";
import BarChart from "./BarChart";
import AssetGrid from "./AssetGrid";
import TransactionTable from "./TransactionTable";
import TransactionForm from "./TransactionForm";
import { updateUserSetting } from "../actions";

interface Category {
  id: number;
  name: string;
  color: string;
  icon: string;
}

interface Transaction {
  id: string;
  date: Date;
  assetName: string;
  categoryId: number;
  category: Category;
  type: string;
  quantity: number;
  price: number;
  currency: string;
  exchangeRate: number;
  fee: number;
  notes: string | null;
}

interface Asset {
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
  currentPriceOriginal: number;
  currentPriceIDR: number;
  currentValueIDR: number;
  currentCostBasisIDR: number;
  profitLossIDR: number;
  profitLossPercent: number;
}

interface Allocation {
  name: string;
  color: string;
  icon: string;
  value: number;
  percentage: number;
}

interface DashboardClientProps {
  initialCategories: Category[];
  initialTransactions: Transaction[];
  initialPortfolio: {
    success: boolean;
    summary: {
      totalInvestedIDR: number;
      totalCurrentValueIDR: number;
      totalDividendsIDR: number;
      totalInterestIDR: number;
      totalProfitLossIDR: number;
      totalProfitLossPercent: number;
      netEarningsIDR: number;
      currentMonthInvestedIDR: number;
      rates: Record<string, number>;
    };
    assets: Asset[];
    allocations: Allocation[];
  };
  initialSalary: number;
  userName: string;
}

type Tab = "overview" | "assets" | "transactions";

export default function DashboardClient({
  initialCategories,
  initialTransactions,
  initialPortfolio,
  initialSalary,
  userName,
}: DashboardClientProps) {
  const router = useRouter();
  
  // Tab Navigation State
  const [activeTab, setActiveTab] = useState<Tab>("overview");

  // Modal Form State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  // Sensor Nominal (Show/Hide) State
  const [showValues, setShowValues] = useState(true);

  // Salary Management State
  const [salary, setSalary] = useState(initialSalary);
  const [isEditingSalary, setIsEditingSalary] = useState(false);
  const [salaryInput, setSalaryInput] = useState(initialSalary.toString());
  const [savingSalary, setSavingSalary] = useState(false);

  // Load showValues from localStorage to prevent SSR mismatch
  useEffect(() => {
    const saved = localStorage.getItem("showValues");
    if (saved === "false") {
      setShowValues(false);
    }
  }, []);

  const toggleShowValues = () => {
    const newValue = !showValues;
    setShowValues(newValue);
    localStorage.setItem("showValues", String(newValue));
  };

  const handleSaveSalary = async (e: React.FormEvent) => {
    e.preventDefault();
    const salVal = parseFloat(salaryInput);
    if (isNaN(salVal) || salVal < 0) {
      alert("Masukkan nominal gaji yang valid.");
      return;
    }

    setSavingSalary(true);
    const res = await updateUserSetting("monthly_salary", salVal.toString());
    if (res.success) {
      setSalary(salVal);
      setIsEditingSalary(false);
      router.refresh();
    } else {
      alert("Gagal menyimpan gaji: " + res.error);
    }
    setSavingSalary(false);
  };

  const portfolio = initialPortfolio;
  const summary = portfolio.summary;
  const assets = portfolio.assets;
  const allocations = portfolio.allocations;

  const isProfit = summary.totalProfitLossIDR >= 0;

  // Monthly salary calculations
  const investedThisMonth = summary.currentMonthInvestedIDR;
  const remainingSalary = Math.max(0, salary - investedThisMonth);
  const investedPercent = salary > 0 ? (investedThisMonth / salary) * 100 : 0;

  // Callback setelah transaksi sukses ditambah/diubah/dihapus
  const handleSuccess = () => {
    router.refresh(); // Picu render ulang Server Component untuk data teranyar
  };

  const handleEditTransaction = (tx: Transaction) => {
    setEditingTransaction(tx);
    setIsFormOpen(true);
  };

  const handleAddTransactionClick = () => {
    setEditingTransaction(null);
    setIsFormOpen(true);
  };

  return (
    <div className="flex-1 w-full max-w-7xl mx-auto px-4 py-6 md:py-10 flex flex-col gap-6 md:gap-8">
      {/* Header Utama */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-100 flex items-center gap-2">
            <Coins className="text-blue-500" />
            <span>Finansia <span className="text-gradient">Portfolio Tracker</span></span>
          </h1>
          <p className="text-slate-400 text-xs md:text-sm mt-1 flex items-center gap-2">
            <User size={14} className="text-slate-500" />
            <span>Selamat datang, <strong className="text-slate-300">{userName}</strong></span>
          </p>
        </div>

        {/* Header Actions */}
        <div className="flex flex-wrap items-center gap-3 self-end sm:self-center">
          {/* Tombol Mata (Show/Hide Nominal) */}
          <button
            onClick={toggleShowValues}
            className="p-3 bg-slate-900/60 border border-slate-800 rounded-2xl text-slate-400 hover:text-slate-200 transition-all hover:scale-[1.02] flex items-center justify-center cursor-pointer glass"
            title={showValues ? "Sembunyikan Nominal" : "Tampilkan Nominal"}
          >
            {showValues ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>

          {/* Tambah Transaksi Button */}
          <button
            onClick={handleAddTransactionClick}
            className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-3 rounded-2xl font-bold text-sm transition-all shadow-[0_0_15px_rgba(59,130,246,0.3)] flex items-center justify-center gap-2 hover:scale-[1.02] cursor-pointer"
          >
            <PlusCircle size={16} />
            <span className="hidden sm:inline">Catat Investasi Baru</span>
            <span className="sm:hidden">Catat</span>
          </button>

          {/* Logout Button */}
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="p-3 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400 hover:text-red-300 hover:bg-red-500/20 transition-all hover:scale-[1.02] flex items-center justify-center cursor-pointer"
            title="Keluar"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>

      {/* Ringkasan Metrik Utama (Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {/* Card 1: Nilai Sekarang */}
        <div className="glow-card rounded-2xl p-5 relative overflow-hidden">
          <div className="absolute top-4 right-4 text-blue-500 opacity-20"><Briefcase size={28} /></div>
          <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Nilai Portofolio saat ini</span>
          <h3 className="text-xl md:text-2xl font-black text-slate-100 mt-2">
            {maskValue(formatCurrency(summary.totalCurrentValueIDR, "IDR"), showValues)}
          </h3>
          <div className="flex items-center gap-1.5 text-xs font-bold mt-2 text-blue-400">
            <span>Aset Aktif: {assets.length}</span>
          </div>
        </div>

        {/* Card 2: Modal Investasi */}
        <div className="glow-card rounded-2xl p-5 relative overflow-hidden">
          <div className="absolute top-4 right-4 text-indigo-500 opacity-20"><Layers size={28} /></div>
          <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Total Modal (Cost Basis)</span>
          <h3 className="text-xl md:text-2xl font-black text-slate-100 mt-2">
            {maskValue(formatCurrency(summary.totalInvestedIDR, "IDR"), showValues)}
          </h3>
          <div className="flex items-center gap-1.5 text-xs mt-2 text-slate-400">
            <span>Mata uang basis: IDR</span>
          </div>
        </div>

        {/* Card 3: Keuntungan Capital (Capital Gain/Loss) */}
        <div className="glow-card rounded-2xl p-5 relative overflow-hidden">
          <div className={`absolute top-4 right-4 opacity-20 ${isProfit ? "text-emerald-500" : "text-rose-500"}`}>
            {isProfit ? <TrendingUp size={28} /> : <TrendingDown size={28} />}
          </div>
          <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Capital Gain / Loss</span>
          <h3 className={`text-xl md:text-2xl font-black mt-2 ${isProfit ? "text-emerald-400" : "text-rose-400"}`}>
            {isProfit ? "+" : ""}
            {maskValue(formatCurrency(summary.totalProfitLossIDR, "IDR"), showValues)}
          </h3>
          <div className={`flex items-center gap-1 font-bold text-xs mt-2 ${isProfit ? "text-emerald-400" : "text-rose-400"}`}>
            {isProfit ? <ArrowUpRight size={14} /> : <TrendingDown size={14} />}
            <span>{formatPercent(summary.totalProfitLossPercent)}</span>
          </div>
        </div>

        {/* Card 4: Total Return (Net Earnings) */}
        <div className="glow-card rounded-2xl p-5 relative overflow-hidden">
          <div className="absolute top-4 right-4 text-amber-500 opacity-20"><DollarSign size={28} /></div>
          <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Total Keuntungan Bersih</span>
          <h3 className={`text-xl md:text-2xl font-black mt-2 ${summary.netEarningsIDR >= 0 ? "text-amber-400" : "text-rose-400"}`}>
            {summary.netEarningsIDR >= 0 ? "+" : ""}
            {maskValue(formatCurrency(summary.netEarningsIDR, "IDR"), showValues)}
          </h3>
          <div className="flex items-center gap-3 text-[10px] sm:text-xs text-slate-400 mt-2">
            <span>Div: {maskValue(formatCurrency(summary.totalDividendsIDR, "IDR"), showValues)}</span>
            <span>Bunga: {maskValue(formatCurrency(summary.totalInterestIDR, "IDR"), showValues)}</span>
          </div>
        </div>
      </div>

      {/* Section Gaji Bulanan */}
      <div className="glow-card rounded-3xl p-6 relative overflow-hidden">
        <div className="absolute -top-10 -left-10 w-36 h-36 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          {/* Info Gaji & Alokasi */}
          <div className="flex-1 space-y-4">
            <div className="flex items-center justify-between lg:justify-start gap-4">
              <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                <Wallet className="text-emerald-500" size={20} />
                <span>Alokasi Investasi dari Gaji</span>
              </h3>
              
              {/* Form Input / Tampilan Gaji */}
              {!isEditingSalary ? (
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-slate-300">
                    Gaji Bulanan:{" "}
                    <span className="text-emerald-400 font-extrabold text-base">
                      {salary > 0 ? maskValue(formatCurrency(salary, "IDR"), showValues) : "Belum diatur"}
                    </span>
                  </span>
                  <button
                    onClick={() => {
                      setSalaryInput(salary.toString());
                      setIsEditingSalary(true);
                    }}
                    className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition-colors"
                    title="Atur Gaji"
                  >
                    <Edit2 size={14} />
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSaveSalary} className="flex items-center gap-2">
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center text-xs font-semibold text-slate-500">
                      Rp
                    </span>
                    <input
                      type="number"
                      value={salaryInput}
                      onChange={(e) => setSalaryInput(e.target.value)}
                      placeholder="Gaji bulanan..."
                      className="w-32 bg-slate-950 border border-slate-700 focus:border-emerald-500 rounded-lg pl-8 pr-1.5 py-1 text-xs text-slate-100 font-bold focus:outline-none"
                      disabled={savingSalary}
                      autoFocus
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={savingSalary}
                    className="p-1.5 bg-emerald-600/20 border border-emerald-500/30 rounded-lg text-emerald-400 hover:bg-emerald-600/40 transition-colors"
                  >
                    {savingSalary ? <span className="animate-spin text-xs">...</span> : <Check size={12} />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditingSalary(false)}
                    className="p-1.5 bg-slate-800 border border-slate-700 rounded-lg text-slate-400 hover:bg-slate-700 transition-colors"
                  >
                    <X size={12} />
                  </button>
                </form>
              )}
            </div>

            {salary > 0 ? (
              <p className="text-slate-400 text-xs md:text-sm">
                Bulan ini, Anda telah mengalokasikan{" "}
                <span className="text-slate-200 font-bold">
                  {maskValue(formatCurrency(investedThisMonth, "IDR"), showValues)}
                </span>{" "}
                ({investedPercent.toFixed(1)}%) dari gaji Anda untuk investasi. Sisa uang gaji Anda:{" "}
                <span className="text-slate-200 font-bold">
                  {maskValue(formatCurrency(remainingSalary, "IDR"), showValues)}
                </span>
                .
              </p>
            ) : (
              <p className="text-slate-500 text-xs md:text-sm">
                Silakan klik tombol edit di atas untuk mengatur gaji bulanan Anda, sehingga Anda dapat melacak persentase uang yang disisihkan untuk investasi bulan ini.
              </p>
            )}
          </div>

          {/* Progress Bar Visualisasi */}
          {salary > 0 && (
            <div className="w-full lg:w-80 flex-shrink-0 space-y-2">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-400">Porsi Investasi Bulan Ini</span>
                <span className="text-emerald-400 font-bold">{investedPercent.toFixed(1)}%</span>
              </div>
              <div className="h-3 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800/80">
                <div 
                  className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.4)] transition-all duration-500"
                  style={{ width: `${Math.min(investedPercent, 100)}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>Terinvestasi: {maskValue(formatCurrency(investedThisMonth, "IDR"), showValues)}</span>
                <span>Gaji: {maskValue(formatCurrency(salary, "IDR"), showValues)}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Navigasi Tab */}
      <div className="flex border-b border-slate-800">
        <button
          onClick={() => setActiveTab("overview")}
          className={`py-3.5 px-5 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === "overview"
              ? "border-blue-500 text-blue-400 bg-blue-500/5 font-bold"
              : "border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/10"
          }`}
        >
          <LayoutDashboard size={16} />
          Ringkasan
        </button>
        <button
          onClick={() => setActiveTab("assets")}
          className={`py-3.5 px-5 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === "assets"
              ? "border-blue-500 text-blue-400 bg-blue-500/5 font-bold"
              : "border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/10"
          }`}
        >
          <Briefcase size={16} />
          Posisi Portofolio Aset
        </button>
        <button
          onClick={() => setActiveTab("transactions")}
          className={`py-3.5 px-5 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === "transactions"
              ? "border-blue-500 text-blue-400 bg-blue-500/5 font-bold"
              : "border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/10"
          }`}
        >
          <FileText size={16} />
          Daftar Riwayat Transaksi
        </button>
      </div>

      {/* Konten Tab */}
      <div className="flex-1">
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
            {/* Box Kiri: Alokasi Aset Donut */}
            <div className="glow-card rounded-3xl p-6">
              <h3 className="text-base font-bold text-slate-100 mb-4 flex items-center gap-2">
                <span className="w-1.5 h-4 bg-blue-500 rounded-full" />
                Alokasi Sektoral Investasi
              </h3>
              <DonutChart 
                allocations={allocations} 
                totalValue={summary.totalCurrentValueIDR} 
                showValues={showValues}
              />
            </div>

            {/* Box Kanan: Bar Performa Keuntungan */}
            <div className="glow-card rounded-3xl p-6">
              <h3 className="text-base font-bold text-slate-100 mb-4 flex items-center gap-2">
                <span className="w-1.5 h-4 bg-amber-500 rounded-full" />
                Kinerja Keuntungan Bersih per Aset
              </h3>
              <BarChart assets={assets} showValues={showValues} />
            </div>
          </div>
        )}

        {activeTab === "assets" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <span className="w-1.5 h-4 bg-emerald-500 rounded-full" />
                Daftar Kepemilikan Aset Portofolio
              </h3>
              <p className="text-[10px] text-slate-500 italic">
                *Klik ikon edit pada kolom Harga Pasar untuk memperbarui nilai investasi saat ini.
              </p>
            </div>
            <AssetGrid 
              assets={assets} 
              onPriceUpdateSuccess={handleSuccess} 
              showValues={showValues}
            />
          </div>
        )}

        {activeTab === "transactions" && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <span className="w-1.5 h-4 bg-indigo-500 rounded-full" />
              Riwayat Transaksi Investasi Anda
            </h3>
            <TransactionTable
              transactions={initialTransactions}
              categories={initialCategories}
              onEdit={handleEditTransaction}
              onDeleteSuccess={handleSuccess}
              showValues={showValues}
            />
          </div>
        )}
      </div>

      {/* Modal CRUD Form */}
      <TransactionForm
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        categories={initialCategories}
        rates={summary.rates}
        transactionToEdit={editingTransaction}
        onSuccess={handleSuccess}
      />
    </div>
  );
}
