"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authService } from "@/services/auth.service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowRight, Loader2, AlertCircle, ShoppingBag, Wallet, TrendingUp } from "lucide-react";

export default function SellerLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError("");
    setLoading(true);
    try {
      await authService.login({ email, password });
      router.push("/admin/merchant-portal");
    } catch (err: any) {
      setError(err?.response?.data?.message || "Email atau password salah.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-dvh bg-white text-slate-900 grid lg:grid-cols-[460px_minmax(0,1fr)]">
      {/* Left Panel: Branding */}
      <aside className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-gradient-to-br from-pink-700 via-pink-600 to-rose-500 p-12 text-white">
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full border border-white/20" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-white/10" />

        <Link href="/" className="relative inline-flex">
          <img src="/logo.png" alt="Zelvira" className="h-12 w-auto object-contain" />
        </Link>

        <div className="relative space-y-8">
          <div className="space-y-3">
            <h2 className="text-4xl font-bold leading-tight">
              Selamat datang kembali di Zelvira Seller Center.
            </h2>
            <p className="text-sm text-white/80 leading-relaxed">
              Pantau pesanan masuk, kelola stok gudang, dan cairkan pendapatan toko Anda dengan
              mudah.
            </p>
          </div>

          <div className="space-y-5">
            {[
              {
                icon: ShoppingBag,
                title: "Pesanan & Stok Real-Time",
                desc: "Proses order dan mutasi gudang dalam satu layar.",
              },
              {
                icon: TrendingUp,
                title: "Analitik & Promosi Toko",
                desc: "Tingkatkan penjualan dengan voucher dan flash sale.",
              },
              {
                icon: Wallet,
                title: "Saldo & Withdraw Transparan",
                desc: "Pantau komisi dan tarik saldo ke rekening Anda.",
              },
            ].map((item) => (
              <div key={item.title} className="flex items-start gap-3.5">
                <div className="h-10 w-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                  <item.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold">{item.title}</p>
                  <p className="text-xs text-white/75 mt-0.5">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-xs text-white/60">
          © {new Date().getFullYear()} PT Zelvira Global Indonesia. All rights reserved.
        </p>
      </aside>

      {/* Right Panel: Form */}
      <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-20">
        <div className="mx-auto w-full max-w-md space-y-8">
          <div className="lg:hidden">
            <Link href="/">
              <img src="/logo.png" alt="Zelvira" className="h-9 w-auto object-contain" />
            </Link>
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Masuk Seller Center
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Gunakan akun merchant atau staff toko Anda untuk melanjutkan.
            </p>
          </div>

          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-600 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Email</label>
              <Input
                type="email"
                required
                placeholder="email@tokoanda.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-11 rounded-xl bg-white text-slate-900 border-slate-200"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Password</label>
              <Input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11 rounded-xl bg-white text-slate-900 border-slate-200"
              />
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="h-12 w-full rounded-xl bg-pink-600 text-sm font-semibold !text-white hover:bg-pink-700 transition"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Memproses...
                </>
              ) : (
                <>
                  Masuk ke Dashboard Seller <ArrowRight className="ml-2 h-4 w-4 text-white" />
                </>
              )}
            </Button>
          </form>

          <p className="text-center text-sm text-slate-500">
            Belum punya toko di Zelvira?{" "}
            <Link href="/register-merchant" className="font-semibold text-pink-600 hover:underline">
              Daftar Mitra Sekarang
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
