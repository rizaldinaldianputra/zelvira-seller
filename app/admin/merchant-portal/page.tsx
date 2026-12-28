'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { MerchantPortalService, Merchant, MerchantWallet } from '@/services/merchant.service';
import { apiClient as api } from '@/services/api.client';
import { Badge } from '@/components/ui/badge';
import {
  Store,
  MapPin,
  Wallet,
  Users,
  Package,
  ShoppingCart,
  ArrowRight,
  TrendingUp,
  Sliders,
  MessageCircle,
} from 'lucide-react';

export default function MerchantPortalPage() {
  const [merchants, setMerchants] = useState<Merchant[]>([]);
  const [selected, setSelected] = useState<Merchant | null>(null);
  const [wallet, setWallet] = useState<MerchantWallet | null>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [productCount, setProductCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    MerchantPortalService.getMyMerchants()
      .then((list) => {
        setMerchants(list);
        if (list.length > 0) setSelected(list[0]);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selected?.id) return;
    MerchantPortalService.getWallet(selected.id).then(setWallet).catch(() => setWallet(null));

    api
      .get('/v1/orders')
      .then((res: any) => {
        const list = Array.isArray(res) ? res : res?.data?.content ?? res?.data ?? [];
        setOrders(Array.isArray(list) ? list : []);
      })
      .catch(() => setOrders([]));

    api
      .get(`/merchants/${selected.id}/products`, { params: { page: 0, size: 1 } })
      .then((res: any) => {
        const data = res?.data ?? res;
        setProductCount(data?.totalElements ?? data?.content?.length ?? 0);
      })
      .catch(() => setProductCount(0));
  }, [selected?.id]);

  const salesChartData = useMemo(() => {
    const days: { date: string; label: string; penjualan: number; order: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric' });
      days.push({ date: iso, label, penjualan: 0, order: 0 });
    }
    orders.forEach((o) => {
      const created = String(o?.createdAt || '').slice(0, 10);
      const slot = days.find((d) => d.date === created);
      if (slot) {
        slot.penjualan += Number(o?.totalAmount || 0);
        slot.order += 1;
      }
    });
    return days;
  }, [orders]);

  const statusChartData = useMemo(() => {
    const counts: Record<string, number> = {};
    orders.forEach((o) => {
      const s = String(o?.status || 'UNKNOWN').toUpperCase();
      counts[s] = (counts[s] || 0) + 1;
    });
    const entries = Object.entries(counts).map(([status, jumlah]) => ({ status, jumlah }));
    return entries.length > 0 ? entries : [{ status: 'Belum ada', jumlah: 0 }];
  }, [orders]);

  const totalOrderAmount = useMemo(
    () => orders.reduce((sum, o) => sum + Number(o?.totalAmount || 0), 0),
    [orders]
  );

  if (loading) {
    return <div className="py-12 text-center text-sm text-slate-500">Memuat Seller Center...</div>;
  }

  if (!selected) {
    return (
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center space-y-3">
        <Store className="h-10 w-10 text-pink-600 mx-auto" />
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Belum Ada Toko Merchant</h2>
        <p className="text-sm text-slate-500">Akun Anda belum terhubung dengan merchant aktif.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-pink-600 to-rose-500 text-white flex items-center justify-center shadow-lg shadow-pink-600/20 overflow-hidden">
            {selected.logoUrl ? (
              <img src={selected.logoUrl} alt={selected.name} className="h-full w-full object-cover" />
            ) : (
              <Store className="h-6 w-6" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{selected.name}</h1>
              <Badge variant={selected.status === 'ACTIVE' ? 'default' : 'secondary'}>{selected.status}</Badge>
            </div>
            <p className="text-xs text-slate-500 font-mono">
              {selected.code}
              {selected.cityName ? ` • ${selected.cityName}` : ''}
            </p>
          </div>
        </div>

        {merchants.length > 1 && (
          <select
            value={selected.id}
            onChange={(e) => setSelected(merchants.find((m) => m.id === Number(e.target.value)) || null)}
            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
          >
            {merchants.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
        )}
      </div>

      {/* Gradient Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl p-5 text-white bg-gradient-to-br from-pink-600 via-rose-500 to-orange-400 shadow-lg shadow-pink-600/20">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-white/85">Saldo Tersedia</span>
            <Wallet className="h-5 w-5 text-white/80" />
          </div>
          <p className="text-2xl font-extrabold mt-2">
            Rp {Number(wallet?.availableBalance ?? 0).toLocaleString('id-ID')}
          </p>
          <p className="text-[11px] text-white/80 mt-1">
            Siap ditarik ke {selected.bankName || 'rekening'}
          </p>
        </div>

        <div className="rounded-2xl p-5 text-white bg-gradient-to-br from-emerald-600 via-teal-500 to-cyan-500 shadow-lg shadow-emerald-600/20">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-white/85">Total Penjualan</span>
            <TrendingUp className="h-5 w-5 text-white/80" />
          </div>
          <p className="text-2xl font-extrabold mt-2">
            Rp {Number(totalOrderAmount || wallet?.totalEarned || 0).toLocaleString('id-ID')}
          </p>
          <p className="text-[11px] text-white/80 mt-1">Akumulasi omzet toko</p>
        </div>

        <div className="rounded-2xl p-5 text-white bg-gradient-to-br from-violet-600 via-indigo-500 to-blue-500 shadow-lg shadow-indigo-600/20">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-white/85">Total Pesanan</span>
            <ShoppingCart className="h-5 w-5 text-white/80" />
          </div>
          <p className="text-2xl font-extrabold mt-2">{orders.length}</p>
          <p className="text-[11px] text-white/80 mt-1">Order masuk ke toko Anda</p>
        </div>

        <div className="rounded-2xl p-5 text-white bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500 shadow-lg shadow-orange-500/20">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-white/85">Produk Aktif</span>
            <Package className="h-5 w-5 text-white/80" />
          </div>
          <p className="text-2xl font-extrabold mt-2">{productCount}</p>
          <p className="text-[11px] text-white/80 mt-1">Katalog siap dijual</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
          <div className="mb-4">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Grafik Penjualan (7 Hari Terakhir)</h2>
            <p className="text-xs text-slate-500">Total nilai transaksi harian toko Anda</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesChartData}>
                <defs>
                  <linearGradient id="sellerSalesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ec4899" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#ec4899" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke="#94a3b8" />
                <YAxis tick={{ fontSize: 11 }} stroke="#94a3b8" />
                <Tooltip
                  formatter={(v: any) => [`Rp ${Number(v).toLocaleString('id-ID')}`, 'Penjualan']}
                />
                <Area
                  type="monotone"
                  dataKey="penjualan"
                  stroke="#ec4899"
                  strokeWidth={2.5}
                  fill="url(#sellerSalesGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
          <div className="mb-4">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Distribusi Status Order</h2>
            <p className="text-xs text-slate-500">Jumlah pesanan per status</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                <XAxis dataKey="status" tick={{ fontSize: 10 }} stroke="#94a3b8" />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} stroke="#94a3b8" />
                <Tooltip />
                <Bar dataKey="jumlah" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Store Info Strip */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-1">
          <p className="text-xs text-slate-500 flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-pink-600" /> Alamat Origin Pengiriman
          </p>
          <p className="text-sm font-medium text-slate-900 dark:text-white">{selected.addressLine || '-'}</p>
          <p className="text-xs text-slate-500">{[selected.cityName, selected.provinceName].filter(Boolean).join(', ')}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-1">
          <p className="text-xs text-slate-500">PIC &amp; Operasional Toko</p>
          <p className="text-sm font-medium text-slate-900 dark:text-white">
            {selected.picName || '-'} {selected.picPhone ? `• ${selected.picPhone}` : ''}
          </p>
          <p className="text-xs text-slate-500">
            Jam Buka: {selected.operatingHours || 'Belum diatur'}
            {selected.isHolidayMode ? ' • MODE LIBUR' : ''}
          </p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { title: 'Produk Saya', desc: 'Kelola katalog & stok', href: '/admin/products', icon: Package },
          { title: 'Order Masuk', desc: 'Proses pesanan', href: '/admin/orders', icon: ShoppingCart },
          { title: 'Chat Pelanggan', desc: 'Balas pesan pembeli', href: '/admin/chat', icon: MessageCircle },
          { title: 'Keuangan & Withdraw', desc: 'Tarik saldo', href: '/admin/merchant-finance', icon: Wallet },
          { title: 'Kelola Toko', desc: 'Logo, banner, jam buka', href: '/admin/store-settings', icon: Sliders },
        ].map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-pink-500/50 hover:shadow-sm transition flex items-center justify-between"
          >
            <div className="space-y-1">
              <card.icon className="h-5 w-5 text-pink-600" />
              <p className="font-semibold text-sm text-slate-900 dark:text-white">{card.title}</p>
              <p className="text-xs text-slate-500">{card.desc}</p>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400" />
          </Link>
        ))}
      </div>
    </div>
  );
}
