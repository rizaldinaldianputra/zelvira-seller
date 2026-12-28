import Link from 'next/link';
import { ArrowLeft, ShieldCheck } from 'lucide-react';

export default function SellerPrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center">
            <img src="/logo.png" alt="Zelvira Seller Center" className="h-8 w-auto object-contain" />
          </Link>
          <Link
            href="/register-merchant"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-pink-600 hover:underline"
          >
            <ArrowLeft className="h-4 w-4" /> Kembali ke Pendaftaran
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 sm:px-6 py-10 space-y-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-10 space-y-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-pink-600/10 text-pink-600 flex items-center justify-center">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Kebijakan Privasi Mitra Seller</h1>
              <p className="text-xs text-slate-500">PT Zelvira Global Indonesia • Terakhir diperbarui: Desember 2026</p>
            </div>
          </div>

          <div className="space-y-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            <section className="space-y-1.5">
              <h2 className="font-semibold text-base text-slate-900 dark:text-white">1. Data yang Kami Kumpulkan</h2>
              <p>
                Saat Anda mendaftar sebagai Mitra Seller di Zelvira Seller Center, kami mengumpulkan data toko, alamat gudang/origin pengiriman, informasi penanggung jawab (PIC), rekening bank untuk pencairan dana, serta dokumen verifikasi (KTP, NPWP, SIUP/NIB).
              </p>
            </section>

            <section className="space-y-1.5">
              <h2 className="font-semibold text-base text-slate-900 dark:text-white">2. Penggunaan Data</h2>
              <p>
                Data digunakan untuk proses verifikasi KYB/KYC, perhitungan ongkos kirim, pemrosesan pesanan, pencairan saldo penjualan (withdraw), pencegahan penipuan, dan kepatuhan hukum yang berlaku di Indonesia.
              </p>
            </section>

            <section className="space-y-1.5">
              <h2 className="font-semibold text-base text-slate-900 dark:text-white">3. Keamanan &amp; Penyimpanan</h2>
              <p>
                Dokumen legalitas dan data sensitif disimpan secara terenkripsi pada infrastruktur kami dan hanya dapat diakses oleh tim verifikasi resmi PT Zelvira Global Indonesia serta pemilik toko yang berwenang.
              </p>
            </section>

            <section className="space-y-1.5">
              <h2 className="font-semibold text-base text-slate-900 dark:text-white">4. Hubungi Kami</h2>
              <p>
                Jika ada pertanyaan terkait kebijakan privasi ini, silakan hubungi tim dukungan resmi PT Zelvira Global Indonesia melalui portal Seller Center.
              </p>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
