'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { MerchantPortalService, Merchant, MerchantWallet } from '@/services/merchant.service';
import { Badge } from '@/components/ui/badge';
import { Store, MapPin, Wallet, Users, Package, ShoppingCart, ArrowRight, Clock, AlertTriangle } from 'lucide-react';

export default function MerchantPortalPage() {
  const [merchants, setMerchants] = useState<Merchant[]>([]);
  const [selected, setSelected] = useState<Merchant | null>(null);
  const [wallet, setWallet] = useState<MerchantWallet | null>(null);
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
    if (selected?.id) {
      MerchantPortalService.getWallet(selected.id).then(setWallet).catch(() => setWallet(null));
    }
  }, [selected?.id]);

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

  if (selected.status === 'PENDING_REVIEW') {
    return (
      <div className="max-w-2xl mx-auto py-8 space-y-6">
        <div className="rounded-3xl border border-amber-200 dark:border-amber-900/50 bg-white dark:bg-slate-900 p-8 text-center space-y-4 shadow-sm">
          <div className="mx-auto h-16 w-16 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-500 flex items-center justify-center">
            <Clock className="h-8 w-8" />
          </div>
          <Badge variant="secondary" className="bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400">
            Menunggu Persetujuan Admin
          </Badge>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Pengajuan Toko &ldquo;{selected.name}&rdquo; Sedang Ditinjau
          </h1>
          <p className="text-sm text-slate-500 leading-relaxed max-w-lg mx-auto">
            Terima kasih telah mendaftar di Zelvira Seller Center. Tim kami sedang memverifikasi data toko dan dokumen Anda. Estimasi proses persetujuan adalah{' '}
            <span className="font-semibold text-slate-800 dark:text-slate-200">1x24 – 3x24 jam kerja</span>.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-3.5">
              <p className="text-[11px] text-slate-400">Kode Merchant</p>
              <p className="text-sm font-mono font-semibold text-slate-800 dark:text-slate-200">{selected.code}</p>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-3.5">
              <p className="text-[11px] text-slate-400">Alamat Origin</p>
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                {[selected.cityName, selected.provinceName].filter(Boolean).join(', ') || selected.addressLine || '-'}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-3.5">
              <p className="text-[11px] text-slate-400">PIC Toko</p>
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                {selected.picName || '-'} {selected.picPhone ? `(${selected.picPhone})` : ''}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-3.5">
              <p className="text-[11px] text-slate-400">Rekening Pencairan</p>
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                {selected.bankName || '-'} {selected.accountNumber || ''}
              </p>
            </div>
          </div>
          <p className="text-xs text-slate-400 pt-2">
            Fitur pengelolaan produk, pesanan, promosi, keuangan, dan tim akan terbuka otomatis setelah toko Anda disetujui.
          </p>
        </div>
      </div>
    );
  }

  if (selected.status === 'REJECTED' || selected.status === 'SUSPENDED') {
    return (
      <div className="max-w-xl mx-auto py-8">
        <div className="rounded-3xl border border-red-200 dark:border-red-900/50 bg-white dark:bg-slate-900 p-8 text-center space-y-4 shadow-sm">
          <div className="mx-auto h-14 w-14 rounded-2xl bg-red-50 dark:bg-red-950/40 text-red-500 flex items-center justify-center">
            <AlertTriangle className="h-7 w-7" />
          </div>
          <Badge variant="destructive">{selected.status}</Badge>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">
            {selected.status === 'REJECTED' ? 'Pengajuan Toko Ditolak' : 'Toko Sedang Disuspend'}
          </h1>
          <p className="text-sm text-slate-500">
            {selected.rejectionReason || 'Silakan hubungi tim dukungan Zelvira untuk informasi lebih lanjut.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-2xl bg-pink-600/10 text-pink-600 flex items-center justify-center">
            <Store className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{selected.name}</h1>
              <Badge variant={selected.status === 'ACTIVE' ? 'default' : 'secondary'}>{selected.status}</Badge>
            </div>
            <p className="text-xs text-slate-500 font-mono">{selected.code}</p>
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-1">
          <p className="text-xs text-slate-500 flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" /> Alamat Origin Pengiriman</p>
          <p className="text-sm font-medium text-slate-900 dark:text-white">{selected.addressLine || '-'}</p>
          <p className="text-xs text-slate-500">{[selected.cityName, selected.provinceName].filter(Boolean).join(', ')}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-1">
          <p className="text-xs text-slate-500 flex items-center gap-1.5"><Wallet className="h-3.5 w-3.5" /> Saldo Tersedia</p>
          <p className="text-2xl font-bold text-emerald-600">
            Rp {Number(wallet?.availableBalance ?? 0).toLocaleString('id-ID')}
          </p>
          <p className="text-xs text-slate-500">Rekening: {selected.bankName || '-'} {selected.accountNumber || ''}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-1">
          <p className="text-xs text-slate-500">PIC Toko</p>
          <p className="text-sm font-medium text-slate-900 dark:text-white">{selected.picName || '-'}</p>
          <p className="text-xs text-slate-500">{selected.picPhone || '-'}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { title: 'Master Produk', desc: 'Kelola produk & stok toko', href: '/admin/products', icon: Package },
          { title: 'Order Masuk', desc: 'Proses pesanan pembeli', href: '/admin/orders', icon: ShoppingCart },
          { title: 'Keuangan & Withdraw', desc: 'Tarik saldo penjualan', href: '/admin/merchant-finance', icon: Wallet },
          { title: 'Tim Merchant', desc: 'Atur staff & akses menu', href: '/admin/merchant-team', icon: Users },
        ].map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-pink-500/50 transition flex items-center justify-between"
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
