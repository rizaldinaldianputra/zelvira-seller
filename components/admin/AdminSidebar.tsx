"use client";

import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  ShoppingCart,
  Users,
  Package,
  Settings,
  ChevronLeft,
  Shield,
  ShieldCheck,
  PlusSquare,
  Zap,
  LayoutTemplate,
  Star,
  Award,
  Bell,
  BarChart3,
  MessageCircle,
  Monitor,
  Smartphone,
  Tag,
  Gift,
  LayoutGrid,
  ShoppingBag,
  Store,
  MapPin,
  ClipboardCheck,
  BookOpen,
  Boxes,
  CircleHelp,
  Search,
  TrendingUp,
  Loader2,
  PackageCheck,
  FileCheck,
  Sliders,
  Building2,
  Calendar,
  Share2,
  Calculator,
  Receipt,
  Link2,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { authService } from "@/services/auth.service";

export const NAV_GROUPS = [
  {
    title: "Seller Home",
    items: [
      { name: "Dashboard Toko", href: "/admin/merchant-portal", icon: Store, menuKey: "merchant_portal" },
      { name: "Kelola Toko & Etalase", href: "/admin/store-settings", icon: Sliders, menuKey: "store_settings" },
      { name: "Notifikasi", href: "/admin/notifications", icon: Bell, menuKey: "notifications" },
    ],
  },
  {
    title: "Pesanan",
    items: [
      { name: "Pesanan", href: "/admin/orders", icon: ShoppingCart, menuKey: "orders" },
    ],
  },
  {
    title: "Produk & Stok",
    items: [
      { name: "Produk Saya", href: "/admin/products", icon: Package, menuKey: "products" },
      { name: "Purchase Orders", href: "/admin/purchases", icon: FileCheck, menuKey: "purchase_orders" },
      { name: "Goods Receipts", href: "/admin/receipts", icon: PackageCheck, menuKey: "goods_receipts" },
      { name: "Mutasi Stok", href: "/admin/stock", icon: Boxes, menuKey: "stock_transactions" },
      { name: "Suppliers", href: "/admin/suppliers", icon: Building2, menuKey: "suppliers" },
    ],
  },
  {
    title: "Promosi & Konten",
    items: [
      { name: "Voucher Toko", href: "/admin/vouchers", icon: Tag, menuKey: "vouchers" },
      { name: "Social Media", href: "/admin/social", icon: Share2, menuKey: "social" },
      { name: "Connect Social Media", href: "/admin/social/connect", icon: Link2, menuKey: "social_connect" },
    ],
  },
  {
    title: "Pelanggan",
    items: [
      { name: "Chat Pelanggan", href: "/admin/chat", icon: MessageCircle, menuKey: "chat" },
      { name: "Ulasan Produk", href: "/admin/reviews", icon: Star, menuKey: "reviews" },
      { name: "Komplain & Retur", href: "/admin/support", icon: CircleHelp, menuKey: "support" },
    ],
  },
  {
    title: "Keuangan & Tim",
    items: [
      { name: "Saldo & Withdraw", href: "/admin/merchant-finance", icon: Receipt, menuKey: "merchant_finance" },
      { name: "Tim & Akses Staff", href: "/admin/merchant-team", icon: Users, menuKey: "merchant_team" },
    ],
  },
];

export default function AdminSidebar({
  isOpen,
  setIsOpen,
  isCollapsed,
  setIsCollapsed,
}: {
  isOpen: boolean;
  setIsOpen: (v: boolean) => void;
  isCollapsed: boolean;
  setIsCollapsed: (v: boolean) => void;
}) {
  const pathname = usePathname();
  const [user, setUser] = useState<any>(null);
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  useEffect(() => {
    const userData = authService.getUser();
    setUser(userData);

    const handleAuthChange = () => {
      setUser(authService.getUser());
    };
    window.addEventListener("auth-change", handleAuthChange);
    return () => window.removeEventListener("auth-change", handleAuthChange);
  }, []);

  // Clear pending spinner when pathname updates
  useEffect(() => {
    setPendingHref(null);
  }, [pathname]);

  const userRoles = user?.roles || [];
  const userTaskGroup = user?.taskGroup || "";
  const isAdmin =
    userRoles.includes("ROLE_ADMIN") ||
    userRoles.includes("ADMIN") ||
    user?.role === "ADMIN" ||
    user?.role === "ROLE_ADMIN" ||
    user?.systemRole?.name === "ADMIN";

  const isMerchant =
    userRoles.includes("ROLE_MERCHANT") ||
    userRoles.includes("MERCHANT") ||
    user?.role === "MERCHANT" ||
    user?.role === "ROLE_MERCHANT" ||
    user?.systemRole?.name === "MERCHANT";
  const MERCHANT_ALLOWED_KEYS = new Set([
    "dashboard",
    "merchant_portal",
    "store_settings",
    "notifications",
    "orders",
    "products",
    "purchase_orders",
    "goods_receipts",
    "stock_transactions",
    "suppliers",
    "vouchers",
    "social",
    "social_connect",
    "chat",
    "reviews",
    "support",
    "merchant_finance",
    "merchant_team",
    "profile",
  ]);

  const isItemVisible = (item: any) => {
    // 1. Super admin role gets unrestricted access
    if (isAdmin) return true;
    if (isMerchant) return MERCHANT_ALLOWED_KEYS.has(item.menuKey);

    // 2. Dynamic RBAC based on assigned SystemRole permissions
    if (user?.systemRole?.permissions && user.systemRole.permissions.length > 0) {
      if (user.systemRole.name === "ADMIN") return true;

      const perm = user.systemRole.permissions.find((p: any) => p.menuKey === item.menuKey);
      if (perm) {
        return !!perm.canView;
      }
    }

    // 3. Standard role fallback
    if (item.roleRequired) {
      const required = item.roleRequired;
      const requiredClean = required.replace("ROLE_", "");
      if (!userRoles.includes(required) && !userRoles.includes(requiredClean)) {
        return false;
      }
    }
    if (item.restrictedTo) {
      if (isAdmin) return true;
      if (!item.restrictedTo.includes(userTaskGroup)) return false;
    }
    return true;
  };

  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    Overview: true,
    "Sales & Products": true,
    "Ecommerce Configuration": true,
    "Procurement & Supply": true,
    "Users & Customers": true,
    "Marketing & Promo": true,
    "Content Management": true,
    "Analytics & Settings": true,
  });

  const toggleGroup = (title: string) => {
    setExpandedGroups((prev) => ({
      ...prev,
      [title]: !prev[title],
    }));
  };

  return (
    <>
      {/* Mobile Overlay */}
      <div
        onClick={() => setIsOpen(false)}
        className={`fixed inset-0 z-40 bg-black/30 backdrop-blur-xs lg:hidden transition-opacity duration-200 ${
          isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      />

      {/* Sidebar Content */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 border-r border-slate-200 bg-white/95 backdrop-blur-xl sidebar-transition lg:static dark:border-white/5 dark:bg-slate-900/95 min-h-screen h-full flex flex-col shrink-0",
          isOpen ? "translate-x-0" : "-translate-x-full",
          isCollapsed ? "lg:w-20" : "lg:w-72 lg:translate-x-0",
          !isOpen && "lg:translate-x-0",
        )}
      >
        <div
          className={cn(
            "flex items-center justify-between border-b border-slate-100 dark:border-white/10 shrink-0 transition-all duration-300",
            isCollapsed ? "h-16 px-2 py-2" : "h-16 px-4 py-2 w-full",
          )}
        >
          <Link
            href="/admin"
            className="w-full flex items-center justify-center group overflow-hidden"
          >
            {!isCollapsed ? (
              <div className="flex items-center justify-center py-1">
                <img
                  src="/logo.png"
                  alt="Zelixa Logo"
                  className="h-10 w-auto max-w-[175px] object-contain transition-transform duration-300 group-hover:scale-105"
                />
              </div>
            ) : (
              <img
                src="/logo.png"
                alt="Zelixa Logo"
                className="w-9 h-9 object-contain transition-transform duration-300 group-hover:scale-110"
              />
            )}
          </Link>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsOpen(false)}
            className="lg:hidden text-slate-500 shrink-0 ml-1 h-8 w-8"
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>
        </div>

        <nav className="p-3.5 space-y-3 flex-1 max-lg:h-[calc(100vh-4rem)] max-lg:overflow-y-auto lg:h-auto lg:overflow-visible scrollbar-thin">
          {NAV_GROUPS.map((group) => {
            const visibleItems = group.items.filter(isItemVisible);
            if (visibleItems.length === 0) return null;

            const isExpanded = expandedGroups[group.title] ?? false;

            return (
              <div key={group.title} className="space-y-1">
                {!isCollapsed && (
                  <button
                    onClick={() => toggleGroup(group.title)}
                    className="w-full flex items-center justify-between px-3 py-1.5 text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider hover:text-pink-600 dark:hover:text-pink-400 transition-colors group cursor-pointer"
                  >
                    <span>{group.title}</span>
                    <ChevronLeft
                      size={12}
                      className={cn(
                        "transition-transform duration-200 text-slate-400",
                        isExpanded ? "-rotate-90" : "rotate-0",
                      )}
                    />
                  </button>
                )}

                {(isExpanded || isCollapsed) && (
                  <div className="space-y-0.5">
                    {visibleItems.map((item) => {
                      // Check if another navigation item has a more specific prefix matching the current route
                      const hasMoreSpecificMatch = NAV_GROUPS.some((g) =>
                        g.items.some(
                          (other) =>
                            other.href !== item.href &&
                            other.href.length > item.href.length &&
                            (pathname === other.href || pathname.startsWith(other.href + "/")),
                        ),
                      );

                      const isActive =
                        pathname === item.href ||
                        (pathname.startsWith(item.href + "/") &&
                          item.href !== "/admin" &&
                          !hasMoreSpecificMatch);

                      const isPending = pendingHref === item.href;

                      return (
                        <Link
                          key={item.name}
                          href={item.href}
                          prefetch={true}
                          onClick={() => {
                            if (pathname !== item.href) {
                              setPendingHref(item.href);
                            }
                            if (typeof window !== "undefined" && window.innerWidth < 1024) {
                              setIsOpen(false);
                            }
                          }}
                          className={cn(
                            "group flex items-center gap-3 px-3 py-2 rounded-xl transition-all duration-150 relative",
                            isActive
                              ? "bg-pink-600 text-white shadow-sm shadow-pink-600/30"
                              : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white",
                          )}
                        >
                          <item.icon
                            size={18}
                            className={cn(
                              "transition-transform shrink-0",
                              isActive
                                ? "text-white"
                                : "text-slate-400 dark:text-slate-400 group-hover:text-pink-600 dark:group-hover:text-pink-400",
                            )}
                          />

                          {!isCollapsed && (
                            <div className="flex items-center justify-between flex-1 min-w-0">
                              <span
                                className={cn(
                                  "text-sm truncate",
                                  isActive ? "font-semibold text-white" : "font-medium",
                                )}
                              >
                                {item.name}
                              </span>

                              {isPending && (
                                <Loader2
                                  size={13}
                                  className="animate-spin text-pink-400 shrink-0 ml-2"
                                />
                              )}
                            </div>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
