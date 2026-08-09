import Link from "next/link";
import { ArrowRight, ShieldCheck, PieChart, Wallet, BarChart3, ChevronRight } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col font-sans">
      {/* Navbar */}
      <nav className="w-full border-b border-slate-800/60 bg-slate-950/80 backdrop-blur-md fixed top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
              <PieChart className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl text-white tracking-tight">Finansia</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-slate-300 hover:text-white font-medium px-4 py-2 transition-colors">
              Masuk
            </Link>
            <Link href="/register" className="bg-blue-600 hover:bg-blue-500 text-white font-medium px-5 py-2.5 rounded-full transition-all shadow-lg shadow-blue-500/20">
              Daftar Gratis
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-1 pt-32 pb-20 relative overflow-hidden">
        {/* Glow Effects */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-blue-600/20 blur-[120px] rounded-full pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800/50 border border-slate-700/50 text-blue-400 text-sm font-medium mb-8">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
            </span>
            Finansia v2.0 Telah Rilis
          </div>
          
          <h1 className="text-5xl md:text-7xl font-extrabold text-white tracking-tight mb-8 leading-tight">
            Kendalikan Masa Depan <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-500">
              Keuangan Anda
            </span>
          </h1>
          
          <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-12">
            Aplikasi pencatatan portofolio investasi tercanggih. Pantau saham, reksa dana, kripto, dan alokasi gaji bulanan Anda dalam satu dashboard premium.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/register" className="w-full sm:w-auto bg-white text-slate-900 hover:bg-slate-100 font-semibold px-8 py-4 rounded-full transition-all flex items-center justify-center gap-2 group">
              Mulai Sekarang 
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link href="#features" className="w-full sm:w-auto bg-slate-800/50 hover:bg-slate-800 text-white font-medium px-8 py-4 rounded-full border border-slate-700 transition-all flex items-center justify-center gap-2">
              Pelajari Fitur
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Dashboard Preview */}
          <div className="mt-20 relative rounded-2xl border border-slate-800 bg-slate-900/50 p-2 shadow-2xl shadow-blue-900/20 backdrop-blur-sm max-w-5xl mx-auto">
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent z-10 rounded-2xl"></div>
            <div className="rounded-xl overflow-hidden bg-slate-950 border border-slate-800 relative">
              {/* Dummy Topbar */}
              <div className="h-12 border-b border-slate-800 bg-slate-900 flex items-center px-4 gap-2">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-slate-700"></div>
                  <div className="w-3 h-3 rounded-full bg-slate-700"></div>
                  <div className="w-3 h-3 rounded-full bg-slate-700"></div>
                </div>
              </div>
              {/* Dummy Content */}
              <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-6 opacity-60">
                <div className="col-span-1 md:col-span-2 space-y-6">
                  <div className="h-40 rounded-xl bg-slate-800/50 border border-slate-700/50"></div>
                  <div className="h-64 rounded-xl bg-slate-800/50 border border-slate-700/50"></div>
                </div>
                <div className="space-y-6">
                  <div className="h-32 rounded-xl bg-slate-800/50 border border-slate-700/50"></div>
                  <div className="h-72 rounded-xl bg-slate-800/50 border border-slate-700/50"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Features Section */}
        <div id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-32 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-white mb-4">Dirancang untuk Investor Modern</h2>
            <p className="text-slate-400 max-w-2xl mx-auto">Semua alat yang Anda butuhkan untuk memantau, menganalisis, dan menumbuhkan kekayaan Anda.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-slate-900/50 border border-slate-800 p-8 rounded-3xl hover:bg-slate-800/50 transition-colors">
              <div className="w-12 h-12 bg-blue-500/10 rounded-2xl flex items-center justify-center mb-6 border border-blue-500/20">
                <Wallet className="w-6 h-6 text-blue-400" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">Multi Mata Uang</h3>
              <p className="text-slate-400 leading-relaxed">Kelola aset dalam IDR, USD, atau Kripto. Semua otomatis dikonversi ke nilai tukar saat ini.</p>
            </div>

            <div className="bg-slate-900/50 border border-slate-800 p-8 rounded-3xl hover:bg-slate-800/50 transition-colors">
              <div className="w-12 h-12 bg-indigo-500/10 rounded-2xl flex items-center justify-center mb-6 border border-indigo-500/20">
                <BarChart3 className="w-6 h-6 text-indigo-400" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">Analitik Mendalam</h3>
              <p className="text-slate-400 leading-relaxed">Visualisasikan pertumbuhan portofolio dan diversifikasi aset dengan grafik yang indah dan interaktif.</p>
            </div>

            <div className="bg-slate-900/50 border border-slate-800 p-8 rounded-3xl hover:bg-slate-800/50 transition-colors">
              <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center mb-6 border border-emerald-500/20">
                <ShieldCheck className="w-6 h-6 text-emerald-400" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">Privasi & Keamanan</h3>
              <p className="text-slate-400 leading-relaxed">Data Anda aman dengan sistem autentikasi modern. Dilengkapi dengan mode privasi (sensor nominal).</p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-950 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-slate-500">
          <p>&copy; {new Date().getFullYear()} Finansia. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
