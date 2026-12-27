import Link from 'next/link';
import { Store, Package, Wallet, Megaphone, Users, ShieldCheck, ArrowRight, Share2 } from 'lucide-react';

const BENEFITS = [
  {
    icon: Package,
    title: 'Kelola Produk & Stok Mandiri',
    desc: 'Atur katalog, varian, SKU, harga grosir, serta mutasi stok gudang toko Anda secara real-time.',
  },
  {
    icon: Wallet,
    title: 'Keuangan & Withdraw Transparan',
    desc: 'Pantau saldo tertahan, saldo tersedia, riwayat komisi, dan ajukan pencairan dana kapan saja.',
  },
  {
    icon: Megaphone,
    title: 'Promosi & Flash Sale Toko',
    desc: 'Buat voucher toko, diskon produk, dan flash sale khusus untuk meningkatkan konversi penjualan.',
  },
  {
    icon: Share2,
    title: 'Integrasi Media Sosial & AI',
    desc: 'Hubungkan akun Instagram, Facebook, Threads, dan TikTok dengan AI caption generator & content calendar.',
  },
  {
    icon: Users,
    title: 'Manajemen Tim & Hak Akses',
    desc: 'Tambahkan staff gudang, admin order, atau finance dengan pembatasan akses menu sesuai peran.',
  },
  {
    icon: ShieldCheck,
    title: 'Keamanan & Sistem Retur Jelas',
    desc: 'Dilengkapi audit log aktivitas, escrow pembayaran, dan alur retur/refund yang adil bagi penjual & pembeli.',
  },
];

export default function SellerLandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-pink-600 text-white flex items-center justify-center">
              <Store className="h-5 w-5" />
            </div>
            <span className="font-bold text-lg tracking-tight">Zelvira Seller Center</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/register-merchant"
              className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-pink-600 transition px-3 py-2"
            >
              Daftar Mitra
            </Link>
            <Link
              href="/admin/login"
              className="inline-flex items-center gap-1.5 rounded-xl bg-pink-600 px-4 py-2 text-sm font-semibold text-white hover:bg-pink-500 transition"
            >
              Masuk Seller <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24 text-center space-y-6">
        <span className="inline-block rounded-full bg-pink-600/10 text-pink-600 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider">
          Platform Marketplace Multi-Vendor
        </span>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight max-w-3xl mx-auto">
          Kembangkan Bisnis Anda Bersama <span className="text-pink-600">Zelvira Seller Center</span>
        </h1>
        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
          Kelola toko, inventori, pesanan, promosi, hingga pencairan dana dalam satu dashboard modern yang terintegrasi.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            href="/register-merchant"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-pink-600 px-6 py-3 text-sm font-semibold text-white hover:bg-pink-500 transition"
          >
            Buka Toko Gratis <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/admin/login"
            className="w-full sm:w-auto inline-flex items-center justify-center rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-6 py-3 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            Login ke Dashboard Seller
          </Link>
        </div>
      </section>

      {/* Benefits */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-20 flex-1">
        <div className="text-center mb-10">
          <h2 className="text-2xl font-bold">Keuntungan Menjadi Mitra Seller Zelvira</h2>
          <p className="text-sm text-slate-500 mt-1">Fitur lengkap untuk mendukung pertumbuhan toko Anda</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {BENEFITS.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3 shadow-sm"
            >
              <div className="h-10 w-10 rounded-xl bg-pink-600/10 text-pink-600 flex items-center justify-center">
                <item.icon className="h-5 w-5" />
              </div>
              <h3 className="font-semibold text-base">{item.title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-6">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Zelvira Seller Center. All rights reserved.</p>
          <p className="font-medium text-slate-600 dark:text-slate-400">
            Dikelola oleh PT Zelvira Global Indonesia
          </p>
        </div>
      </footer>
    </div>
  );
}
