'use client';

import { useEffect, useState } from 'react';
import { MerchantPortalService, Merchant, MerchantMember } from '@/services/merchant.service';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { UserPlus, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';

const MENU_OPTIONS = [
  { key: 'merchant_portal', label: 'Dashboard Toko' },
  { key: 'store_settings', label: 'Kelola Toko & Etalase' },
  { key: 'order_tasks', label: 'Order Tasks' },
  { key: 'orders', label: 'Semua Pesanan' },
  { key: 'products', label: 'Produk Saya' },
  { key: 'purchase_orders', label: 'Purchase Orders' },
  { key: 'goods_receipts', label: 'Goods Receipts' },
  { key: 'stock_transactions', label: 'Mutasi Stok' },
  { key: 'suppliers', label: 'Suppliers' },
  { key: 'vouchers', label: 'Voucher Toko' },
  { key: 'social', label: 'Social Media' },
  { key: 'chat', label: 'Chat Pelanggan' },
  { key: 'reviews', label: 'Ulasan Produk' },
  { key: 'merchant_finance', label: 'Saldo & Withdraw' },
  { key: 'merchant_team', label: 'Tim & Akses Staff' },
];

export default function MerchantTeamPage() {
  const [merchants, setMerchants] = useState<Merchant[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [members, setMembers] = useState<MerchantMember[]>([]);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<MerchantMember['role']>('STAFF_ORDER');
  const [selectedMenus, setSelectedMenus] = useState<string[]>(['merchant_portal', 'products', 'orders', 'order_tasks']);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const toggleMenu = (key: string) => {
    setSelectedMenus((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  useEffect(() => {
    MerchantPortalService.getMyMerchants().then((list) => {
      setMerchants(list);
      if (list.length > 0) setSelectedId(list[0].id);
    });
  }, []);

  const loadMembers = async (id: number) => {
    const list = await MerchantPortalService.getMembers(id);
    setMembers(Array.isArray(list) ? list : (list as any)?.data ?? []);
  };

  useEffect(() => {
    if (selectedId) loadMembers(selectedId);
  }, [selectedId]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId || !email.trim()) return;
    setSubmitting(true);
    setMsg(null);
    try {
      await MerchantPortalService.addMember(selectedId, {
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        password: password || undefined,
        role,
        menuKeys: selectedMenus.join(','),
      });
      setFullName('');
      setEmail('');
      setPassword('');
      setMsg({ type: 'ok', text: 'Staff berhasil ditambahkan dan dapat langsung login ke Seller Center.' });
      await loadMembers(selectedId);
    } catch (err: any) {
      setMsg({ type: 'err', text: err?.message || 'Gagal menambahkan staff.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemove = async (targetUserId: number) => {
    if (!selectedId) return;
    if (!confirm('Hapus akses staff ini dari toko Anda?')) return;
    await MerchantPortalService.removeMember(selectedId, targetUserId);
    await loadMembers(selectedId);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Tim &amp; Akses Staff Toko</h1>
          <p className="text-sm text-slate-500">
            Tambahkan staff sendiri (admin order, gudang, finance) dan tentukan menu yang boleh diakses
          </p>
        </div>
        {merchants.length > 1 && (
          <select
            value={selectedId ?? ''}
            onChange={(e) => setSelectedId(Number(e.target.value))}
            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
          >
            {merchants.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
        )}
      </div>

      {msg && (
        <div
          className={`flex items-center gap-2 rounded-xl p-3.5 text-sm border ${
            msg.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-950/30 dark:border-emerald-900 dark:text-emerald-400'
              : 'bg-red-50 border-red-200 text-red-700 dark:bg-red-950/30 dark:border-red-900 dark:text-red-400'
          }`}
        >
          {msg.type === 'ok' ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <AlertCircle className="h-4 w-4 shrink-0" />}
          <span>{msg.text}</span>
        </div>
      )}

      <form onSubmit={handleAdd} className="space-y-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <Input
            placeholder="Nama Lengkap Staff *"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />
          <Input
            type="email"
            placeholder="Email Login Staff *"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            type="password"
            placeholder="Password Login Staff (min. 6) *"
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as MerchantMember['role'])}
            className="h-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm"
          >
            <option value="MANAGER">MANAGER</option>
            <option value="STAFF_INVENTORY">STAFF_INVENTORY</option>
            <option value="STAFF_ORDER">STAFF_ORDER</option>
            <option value="STAFF_FINANCE">STAFF_FINANCE</option>
            <option value="STAFF_MARKETING">STAFF_MARKETING</option>
          </select>
        </div>

        <div>
          <p className="text-xs font-medium text-slate-500 mb-2">Pilih Menu yang Boleh Diakses Staff:</p>
          <div className="flex flex-wrap gap-2">
            {MENU_OPTIONS.map((opt) => (
              <label key={opt.key} className="inline-flex items-center gap-1.5 text-xs bg-slate-100 dark:bg-slate-800 px-2.5 py-1.5 rounded-lg cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedMenus.includes(opt.key)}
                  onChange={() => toggleMenu(opt.key)}
                />
                {opt.label}
              </label>
            ))}
          </div>
        </div>

        <Button type="submit" disabled={submitting || !selectedId} className="bg-pink-600 hover:bg-pink-500 text-white">
          <UserPlus className="h-4 w-4 mr-2" />
          {submitting ? 'Menambahkan...' : 'Tambah Staff'}
        </Button>
      </form>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nama &amp; Email</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Akses Menu</TableHead>
            <TableHead className="text-right">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {members.map((m) => (
            <TableRow key={m.id}>
              <TableCell data-label="Staff">
                <p className="font-medium text-sm">{m.fullName || `User #${m.userId}`}</p>
                <p className="text-xs text-slate-500">{m.email || `ID #${m.userId}`}</p>
              </TableCell>
              <TableCell data-label="Role">
                <Badge variant={m.role === 'OWNER' ? 'default' : 'secondary'}>{m.role}</Badge>
              </TableCell>
              <TableCell data-label="Akses Menu" className="text-xs text-slate-500 max-w-xs">
                {m.role === 'OWNER' ? 'Semua Menu Merchant' : (m.menuKeys || '-')}
              </TableCell>
              <TableCell data-label="Aksi" className="text-right">
                {m.role !== 'OWNER' && (
                  <Button size="sm" variant="destructive" onClick={() => handleRemove(m.userId)}>
                    <Trash2 className="h-4 w-4 mr-1" /> Hapus
                  </Button>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
