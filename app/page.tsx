import Link from "next/link";
import {
  Store,
  Package,
  Wallet,
  Megaphone,
  Users,
  ShieldCheck,
  ArrowRight,
  Share2,
  CheckCircle2,
  TrendingUp,
  Sparkles,
} from "lucide-react";

const BENEFITS = [
  {
    icon: Package,
    title: "Kelola Produk & Stok Mandiri",
    desc: "Atur katalog, varian, SKU, harga grosir, serta mutasi stok gudang toko Anda secara real-time.",
  },
  {
    icon: Wallet,
    title: "Keuangan & Withdraw Transparan",
    desc: "Pantau saldo tertahan, saldo tersedia, riwayat komisi, dan ajukan pencairan dana kapan saja.",
  },
  {
    icon: Megaphone,
    title: "Promosi & Flash Sale Toko",
    desc: "Buat voucher toko, diskon produk, dan flash sale khusus untuk meningkatkan konversi penjualan.",
  },
  {
    icon: Share2,
    title: "Integrasi Media Sosial & AI",
    desc: "Hubungkan akun Instagram, Facebook, Threads, dan TikTok dengan AI caption generator & content calendar.",
  },
  {
    icon: Users,
    title: "Manajemen Tim & Hak Akses",
    desc: "Tambahkan staff gudang, admin order, atau finance dengan pembatasan akses menu sesuai peran.",
  },
  {
    icon: ShieldCheck,
    title: "Keamanan & Sistem Retur Jelas",
    desc: "Dilengkapi audit log aktivitas, escrow pembayaran, dan alur retur/refund yang adil bagi penjual & pembeli.",
  },
];

const STEPS = [
  {
    step: "01",
    title: "Daftar & Verifikasi Toko",
    desc: "Lengkapi profil toko, alamat gudang pengiriman, rekening bank, dan unggah dokumen verifikasi.",
  },
  {
    step: "02",
    title: "Upload Produk & Atur Stok",
    desc: "Tambahkan produk, varian, harga grosir, dan kelola inventori toko Anda secara mandiri.",
  },
  {
    step: "03",
    title: "Terima Order & Cairkan Dana",
    desc: "Proses pesanan masuk, kirim barang, dan tarik saldo penjualan langsung ke rekening Anda.",
  },
];

export default function SellerLandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-slate-200/60 bg-white/95 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/95">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <Link href="/" className="flex shrink-0 items-center">
            <img src="/logo.png" alt="Zelvira" className="h-10 w-auto object-contain sm:h-12" />
          </Link>

          {/* Navigation */}
          <nav className="hidden items-center gap-8 md:flex">
            <a
              href="#keunggulan"
              className="text-sm font-medium text-slate-600 transition-colors hover:text-pink-600 dark:text-slate-300"
            >
              Keunggulan
            </a>

            <a
              href="#cara-gabung"
              className="text-sm font-medium text-slate-600 transition-colors hover:text-pink-600 dark:text-slate-300"
            >
              Cara Gabung
            </a>
          </nav>

          {/* Actions */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <Link
              href="/register-merchant"
              className="rounded-lg border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-pink-600 hover:text-pink-600 dark:border-slate-700 dark:text-slate-200 sm:px-4 sm:text-sm"
            >
              Daftar Mitra
            </Link>

            <Link
              href="/admin/login"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-pink-600 px-3 py-2.5 text-xs font-semibold !text-white transition hover:bg-pink-700 sm:px-5 sm:text-sm"
            >
              Masuk Seller
              <ArrowRight className="hidden h-4 w-4 sm:block" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-white dark:bg-slate-950">
        {/* Background */}
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute left-1/2 top-0 h-[450px] w-[700px] -translate-x-1/2 rounded-full bg-pink-100/70 blur-[120px] dark:bg-pink-950/30" />
          <div className="absolute inset-0 bg-[radial-gradient(#94a3b820_1px,transparent_1px)] [background-size:24px_24px]" />
        </div>

        <div className="mx-auto max-w-7xl px-4 py-20 text-center sm:px-6 sm:py-28 lg:px-8 lg:py-32">
          {/* Heading */}
          <h1 className="mx-auto max-w-5xl text-4xl font-bold leading-[1.15] tracking-tight text-slate-900 sm:text-5xl lg:text-7xl dark:text-white">
            Tumbuhkan Bisnis Anda.
            <span className="mt-2 block bg-gradient-to-r from-pink-600 to-rose-500 bg-clip-text text-transparent">
              Bersama Zelvira.
            </span>
          </h1>

          {/* Description */}
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-500 sm:text-lg dark:text-slate-400">
            Mulai berjualan dan kelola produk, pesanan, promosi, serta pencairan dana dalam satu
            dashboard yang mudah digunakan.
          </p>

          {/* Actions */}
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/register-merchant"
              className="group inline-flex w-full items-center justify-center gap-3 rounded-xl bg-pink-600 px-7 py-3.5 text-sm font-semibold !text-white shadow-lg shadow-pink-600/20 transition-all hover:-translate-y-0.5 hover:bg-pink-700 sm:w-auto"
            >
              Mulai Berjualan
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>

            <Link
              href="/admin/login"
              className="inline-flex w-full items-center justify-center rounded-xl border border-slate-200 bg-white px-7 py-3.5 text-sm font-semibold text-slate-700 transition-all hover:border-pink-300 hover:text-pink-600 dark:border-slate-800 dark:bg-slate-900 dark:text-white sm:w-auto"
            >
              Masuk ke Seller Center
            </Link>
          </div>

          {/* Benefits */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-7 gap-y-3">
            {["Pendaftaran Gratis", "Kelola Toko Mandiri", "Pencairan Dana Transparan"].map(
              (item) => (
                <div
                  key={item}
                  className="flex items-center gap-2 text-xs font-medium text-slate-500 sm:text-sm dark:text-slate-400"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                  {item}
                </div>
              ),
            )}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section id="keunggulan" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold">
            Keuntungan Menjadi Mitra Seller Zelvira
          </h2>
          <p className="text-sm sm:text-base text-slate-500 mt-2">
            Semua alat yang Anda butuhkan untuk mengelola dan membesarkan toko online
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {BENEFITS.map((item) => (
            <div
              key={item.title}
              className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3 shadow-sm hover:border-pink-500/40 hover:shadow-md transition"
            >
              <div className="h-11 w-11 rounded-xl bg-pink-600/10 text-pink-600 flex items-center justify-center group-hover:bg-pink-600 group-hover:text-white transition">
                <item.icon className="h-5 w-5" />
              </div>
              <h3 className="font-semibold text-base">{item.title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Steps */}
      <section
        id="cara-gabung"
        className="bg-white dark:bg-slate-900/50 border-y border-slate-200 dark:border-slate-800 py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold">3 Langkah Mudah Mulai Berjualan</h2>
            <p className="text-sm sm:text-base text-slate-500 mt-2">
              Proses cepat dan langsung terhubung dengan ribuan pelanggan Zelvira
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {STEPS.map((s) => (
              <div
                key={s.step}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-6 space-y-3"
              >
                <span className="inline-block text-xs font-bold font-mono px-2.5 py-1 rounded-lg bg-pink-600/10 text-pink-600">
                  LANGKAH {s.step}
                </span>
                <h3 className="font-semibold text-lg">{s.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 w-full">
        <div className="rounded-3xl bg-gradient-to-r from-pink-600 to-rose-600 p-8 sm:p-12 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl shadow-pink-600/20">
          <div className="space-y-2 text-center md:text-left">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider bg-white/15 px-3 py-1 rounded-full">
              <TrendingUp className="h-3.5 w-3.5" /> Mulai Sekarang
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold">Siap Mengembangkan Toko Anda?</h2>
            <p className="text-sm sm:text-base text-pink-100 max-w-xl">
              Daftarkan toko Anda hari ini dan nikmati kemudahan mengelola bisnis di Zelvira Seller
              Center.
            </p>
          </div>
          <Link
            href="/register-merchant"
            className="shrink-0 inline-flex items-center gap-2 rounded-xl bg-white text-pink-600 px-6 py-3.5 text-sm font-bold hover:bg-pink-50 transition"
          >
            Daftar Jadi Mitra <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 mt-auto">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <img
              src="/logo.png"
              alt="Zelvira Seller Center"
              className="h-8 w-auto object-contain"
            />
            <p className="text-xs text-slate-500 leading-relaxed max-w-xs">
              Platform marketplace multi-vendor untuk membantu mitra mengelola produk, stok,
              pesanan, dan keuangan secara mandiri.
            </p>
          </div>
          <div className="space-y-2 text-xs">
            <p className="font-semibold text-slate-900 dark:text-white uppercase tracking-wider">
              Navigasi
            </p>
            <div className="flex flex-col gap-1.5 text-slate-500">
              <a href="#keunggulan" className="hover:text-pink-600 transition">
                Keunggulan
              </a>
              <a href="#cara-gabung" className="hover:text-pink-600 transition">
                Cara Gabung
              </a>
            </div>
          </div>
          <div className="space-y-2 text-xs">
            <p className="font-semibold text-slate-900 dark:text-white uppercase tracking-wider">
              Akses Mitra
            </p>
            <div className="flex flex-col gap-1.5 text-slate-500">
              <Link href="/register-merchant" className="hover:text-pink-600 transition">
                Daftar Jadi Mitra
              </Link>
              <Link href="/admin/login" className="hover:text-pink-600 transition">
                Masuk Dashboard Seller
              </Link>
            </div>
          </div>
          <div className="space-y-2 text-xs">
            <p className="font-semibold text-slate-900 dark:text-white uppercase tracking-wider">
              Legal
            </p>
            <div className="flex flex-col gap-1.5 text-slate-500">
              <Link href="/terms" className="hover:text-pink-600 transition">
                Ketentuan Layanan (Terms of Service)
              </Link>
              <Link href="/privacy-policy" className="hover:text-pink-600 transition">
                Kebijakan Privasi (Privacy Policy)
              </Link>
            </div>
          </div>
        </div>
        <div className="border-t border-slate-200/80 dark:border-slate-800/80 py-4">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
            <p>© {new Date().getFullYear()} Zelvira Seller Center. All rights reserved.</p>
            <div className="flex items-center gap-4">
              <Link href="/terms" className="hover:text-pink-600 transition">
                Terms of Service
              </Link>
              <Link href="/privacy-policy" className="hover:text-pink-600 transition">
                Privacy Policy
              </Link>
              <span className="font-medium text-slate-600 dark:text-slate-400">
                Dikelola oleh PT Zelvira Global Indonesia
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
