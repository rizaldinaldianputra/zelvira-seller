"use client";

import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { Clock, AlertTriangle, LogOut, Store, Mail, ShieldAlert } from "lucide-react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminHeader from "@/components/admin/AdminHeader";
import RouteProgressBar from "@/components/admin/RouteProgressBar";
import { MerchantResubmitForm } from "@/components/admin/MerchantResubmitForm";
import { MerchantPortalService, Merchant } from "@/services/merchant.service";
import { authService } from "@/services/auth.service";
import { cn } from "@/lib/utils";

function tokenIsAlive(): boolean {
  if (typeof window === "undefined") return false;
  const token = localStorage.getItem("zelixa_token");
  if (!token || token === "undefined" || token === "null") return false;
  try {
    const payload = JSON.parse(
      atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))
    );
    if (!payload?.exp) return true;
    return payload.exp * 1000 > Date.now();
  } catch {
    return false;
  }
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [notSeller, setNotSeller] = useState(false);
  const [lockedMerchant, setLockedMerchant] = useState<Merchant | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = () => {
    authService.logout();
    router.replace("/login");
  };

  useEffect(() => {
    if (pathname === "/login" || pathname === "/admin/login" || pathname.startsWith("/auth")) {
      setAuthChecked(true);
      return;
    }
    if (!tokenIsAlive()) {
      localStorage.removeItem("zelixa_token");
      localStorage.removeItem("zelixa_user");
      window.dispatchEvent(new Event("auth-change"));
      router.replace(`/login?next=${encodeURIComponent(window.location.pathname)}`);
      return;
    }

    let isAdmin = false;
    try {
      const rawUser = localStorage.getItem("zelixa_user");
      if (rawUser) {
        const u = JSON.parse(rawUser);
        const roles: string[] = Array.isArray(u?.roles) ? u.roles : [];
        isAdmin =
          roles.includes("ROLE_ADMIN") ||
          roles.includes("ADMIN") ||
          u?.role === "ADMIN" ||
          u?.role === "ROLE_ADMIN" ||
          u?.systemRole?.name === "ADMIN";
      }
    } catch {
      isAdmin = false;
    }

    if (isAdmin) {
      setNotSeller(false);
      setLockedMerchant(null);
      setAuthChecked(true);
      return;
    }

    MerchantPortalService.getMyMerchants()
      .then((list) => {
        if (!list || list.length === 0) {
          setNotSeller(true);
          setLockedMerchant(null);
        } else {
          const active = list.find((m) => m.status === "ACTIVE");
          if (active) {
            setNotSeller(false);
            setLockedMerchant(null);
          } else {
            // Lock ALL Seller Center features until admin approves the merchant
            setNotSeller(false);
            setLockedMerchant(list[0]);
          }
        }
      })
      .catch(() => {
        setNotSeller(true);
        setLockedMerchant(null);
      })
      .finally(() => {
        setAuthChecked(true);
      });
  }, [pathname, router]);

  if (pathname === "/admin/login" || pathname === "/login") {
    return <>{children}</>;
  }

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
        <p className="text-slate-400 font-bold text-sm">Memeriksa status toko...</p>
      </div>
    );
  }

  if (notSeller) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-4 shadow-sm">
          <div className="mx-auto h-14 w-14 rounded-2xl bg-pink-50 text-pink-600 flex items-center justify-center">
            <Store className="h-7 w-7" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">Belum Terdaftar sebagai Seller</h1>
          <p className="text-sm text-slate-500">
            Akun Anda belum memiliki toko Merchant terdaftar di Zelvira Seller Center.
          </p>
          <div className="flex flex-col gap-2 pt-2">
            <Link
              href="/register-merchant"
              className="inline-flex w-full items-center justify-center rounded-xl bg-pink-600 px-5 py-3 text-sm font-semibold text-white hover:bg-pink-500 transition"
            >
              Daftar Jadi Mitra Merchant
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 transition"
            >
              <LogOut className="h-4 w-4" /> Keluar
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (lockedMerchant) {
    const isPending = lockedMerchant.status === "PENDING_REVIEW";
    const isRejected = lockedMerchant.status === "REJECTED";
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <header className="h-16 border-b border-slate-200 bg-white px-6 flex items-center justify-between">
          <img src="/logo.png" alt="Zelvira Seller Center" className="h-8 w-auto object-contain" />
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
          >
            <LogOut className="h-4 w-4" /> Keluar
          </button>
        </header>
        <main className="flex-1 flex items-center justify-center p-6">
          {isRejected ? (
            <MerchantResubmitForm
              merchant={lockedMerchant}
              onSuccess={(updated) => setLockedMerchant(updated)}
            />
          ) : !isPending ? (
            <div className="max-w-lg w-full rounded-3xl border border-rose-200/80 bg-white overflow-hidden shadow-xl shadow-rose-100/60">
              <div className="h-2 bg-linear-to-r from-rose-600 via-red-500 to-orange-500" />
              <div className="p-8 space-y-6 text-center">
                <div className="mx-auto h-16 w-16 rounded-2xl bg-rose-50 border border-rose-100 text-rose-600 flex items-center justify-center shadow-sm">
                  <ShieldAlert className="h-8 w-8" />
                </div>

                <div className="space-y-2">
                  <span className="inline-block rounded-full bg-rose-100 text-rose-700 px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
                    Akun Toko Disuspend
                  </span>
                  <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                    Toko Sedang Disuspend
                  </h1>
                  <p className="text-sm text-slate-500 leading-relaxed">
                    Akses toko <strong className="text-slate-800">{lockedMerchant.name}</strong> sementara
                    dinonaktifkan. Produk dan etalase toko Anda tidak ditampilkan ke pembeli selama masa suspend.
                  </p>
                </div>

                {lockedMerchant.rejectionReason && (
                  <div className="rounded-2xl border border-rose-200/70 bg-rose-50/70 p-4 text-left space-y-1">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-rose-600">
                      Alasan Suspend
                    </p>
                    <p className="text-sm text-rose-900 font-medium leading-relaxed">
                      {lockedMerchant.rejectionReason}
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                  <div className="rounded-xl bg-slate-50 border border-slate-100 p-3.5">
                    <p className="text-[11px] text-slate-400">Kode Merchant</p>
                    <p className="text-sm font-mono font-bold text-slate-800 mt-0.5">{lockedMerchant.code}</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-100 p-3.5">
                    <p className="text-[11px] text-slate-400">Alamat Origin</p>
                    <p className="text-sm font-semibold text-slate-800 truncate mt-0.5">
                      {[lockedMerchant.cityName, lockedMerchant.provinceName].filter(Boolean).join(", ") ||
                        lockedMerchant.addressLine ||
                        "-"}
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-5 space-y-3">
                  <p className="text-xs font-medium text-slate-600">
                    Butuh bantuan atau ingin mengajukan peninjauan ulang (banding)? Hubungi tim support kami:
                  </p>
                  <a
                    href={`mailto:support@zelvira.co.id?subject=${encodeURIComponent(`Banding Suspend Toko - ${lockedMerchant.name} (${lockedMerchant.code})`)}`}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 px-5 py-3 text-sm font-bold text-white shadow-sm transition"
                  >
                    <Mail className="h-4 w-4" />
                    support@zelvira.co.id
                  </a>
                </div>
              </div>
            </div>
          ) : (
            <div className="max-w-xl w-full rounded-3xl border border-slate-200 bg-white p-8 text-center space-y-5 shadow-sm">
            <div
              className="mx-auto h-16 w-16 rounded-2xl flex items-center justify-center bg-amber-50 text-amber-500"
            >
              <Clock className="h-8 w-8" />
            </div>
            <span
              className="inline-block rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider bg-amber-100 text-amber-700"
            >
              Menunggu Persetujuan Admin
            </span>
            <h1 className="text-2xl font-bold text-slate-900">
              {`Toko "${lockedMerchant.name}" Sedang Ditinjau`}
            </h1>
            <p className="text-sm text-slate-500 leading-relaxed">
              Terima kasih telah mendaftar di Zelvira Seller Center. Tim kami sedang memverifikasi
              data dan dokumen Anda. Estimasi proses persetujuan adalah{" "}
              <strong className="text-slate-800">1x24 – 3x24 jam kerja</strong>. Seluruh fitur
              toko terkunci dan akan terbuka otomatis setelah disetujui admin.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left pt-4 border-t border-slate-100">
              <div className="rounded-xl bg-slate-50 p-3.5">
                <p className="text-[11px] text-slate-400">Kode Merchant</p>
                <p className="text-sm font-mono font-semibold text-slate-800">{lockedMerchant.code}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3.5">
                <p className="text-[11px] text-slate-400">Alamat Origin</p>
                <p className="text-sm font-medium text-slate-800 truncate">
                  {[lockedMerchant.cityName, lockedMerchant.provinceName].filter(Boolean).join(", ") ||
                    lockedMerchant.addressLine ||
                    "-"}
                </p>
              </div>
            </div>
          </div>
          )}
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-black flex selection:bg-pink-500/30">
      <RouteProgressBar />
      <AdminSidebar
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
        isCollapsed={isCollapsed}
        setIsCollapsed={setIsCollapsed}
      />

      <main
        className={cn(
          "flex-1 flex flex-col min-w-0 admin-main",
          "main-content-transition",
          isCollapsed ? "lg:ml-20" : "lg:ml-0"
        )}
      >
        <AdminHeader
          onMenuClick={() => setIsSidebarOpen(true)}
          isCollapsed={isCollapsed}
          setIsCollapsed={setIsCollapsed}
        />
        <div className="flex-1 overflow-x-hidden overflow-y-auto bg-slate-50 dark:bg-slate-950 p-4 md:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl page-enter">{children}</div>
        </div>
      </main>
    </div>
  );
}
