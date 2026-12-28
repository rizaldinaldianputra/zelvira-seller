'use client';

import { useEffect, useState } from 'react';
import { MerchantPortalService, Merchant } from '@/services/merchant.service';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Store, Save, ExternalLink, CheckCircle2, AlertCircle } from 'lucide-react';

export default function StoreSettingsPage() {
  const [merchants, setMerchants] = useState<Merchant[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [form, setForm] = useState<Partial<Merchant>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    MerchantPortalService.getMyMerchants()
      .then((list) => {
        setMerchants(list);
        if (list.length > 0) {
          setSelectedId(list[0].id);
          setForm(list[0]);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSelectMerchant = (id: number) => {
    setSelectedId(id);
    const found = merchants.find((m) => m.id === id);
    if (found) setForm(found);
    setMsg(null);
  };

  const handleChange = (field: keyof Merchant, value: any) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId) return;
    setSaving(true);
    setMsg(null);
    try {
      const updated = await MerchantPortalService.updateMerchant(selectedId, form);
      setForm(updated);
      setMerchants((prev) => prev.map((m) => (m.id === selectedId ? updated : m)));
      setMsg({ type: 'ok', text: 'Pengaturan toko & etalase berhasil disimpan.' });
    } catch (err: any) {
      setMsg({ type: 'err', text: err?.message || 'Gagal menyimpan pengaturan toko.' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="py-12 text-center text-sm text-slate-500">Memuat pengaturan toko...</div>;
  }

  if (!selectedId) {
    return <div className="py-12 text-center text-sm text-slate-500">Toko belum tersedia.</div>;
  }

  const storefrontUrl = `${process.env.NEXT_PUBLIC_WEB_URL || 'https://zelvira.co.id'}/merchant/${form.slug || ''}`;

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-pink-600/10 text-pink-600 flex items-center justify-center">
            <Store className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Kelola Toko &amp; Etalase</h1>
            <p className="text-sm text-slate-500">Atur profil toko, banner, jam operasional, mode libur, dan rekening</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {merchants.length > 1 && (
            <select
              value={selectedId}
              onChange={(e) => handleSelectMerchant(Number(e.target.value))}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
            >
              {merchants.map((m) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
          )}
          {form.slug && (
            <a
              href={storefrontUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold hover:border-pink-500 transition"
            >
              Lihat Etalase <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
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

      <form onSubmit={handleSave} className="space-y-6">
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">Profil &amp; Tampilan Etalase</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Nama Toko</label>
              <Input value={form.name || ''} onChange={(e) => handleChange('name', e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Jam Operasional</label>
              <Input
                placeholder="Senin–Sabtu, 08:00–17:00"
                value={form.operatingHours || ''}
                onChange={(e) => handleChange('operatingHours', e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">URL Logo Toko</label>
              <Input value={form.logoUrl || ''} onChange={(e) => handleChange('logoUrl', e.target.value)} placeholder="https://..." />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">URL Banner Etalase</label>
              <Input value={form.bannerUrl || ''} onChange={(e) => handleChange('bannerUrl', e.target.value)} placeholder="https://..." />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Deskripsi Toko</label>
            <textarea
              rows={3}
              value={form.description || ''}
              onChange={(e) => handleChange('description', e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <label className="flex items-center gap-2.5 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={!!form.isHolidayMode}
              onChange={(e) => handleChange('isHolidayMode', e.target.checked)}
            />
            <span className="font-medium text-slate-700 dark:text-slate-200">Aktifkan Mode Libur Toko</span>
          </label>
        </section>

        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">Kontak PIC &amp; Alamat Origin</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Nama PIC</label>
              <Input value={form.picName || ''} onChange={(e) => handleChange('picName', e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">No. WhatsApp PIC</label>
              <Input value={form.picPhone || ''} onChange={(e) => handleChange('picPhone', e.target.value)} />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Alamat Lengkap Gudang / Toko</label>
            <Input value={form.addressLine || ''} onChange={(e) => handleChange('addressLine', e.target.value)} />
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">Rekening Pencairan (Withdraw)</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Nama Bank</label>
              <Input value={form.bankName || ''} onChange={(e) => handleChange('bankName', e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">No. Rekening</label>
              <Input value={form.accountNumber || ''} onChange={(e) => handleChange('accountNumber', e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Atas Nama</label>
              <Input value={form.accountHolderName || ''} onChange={(e) => handleChange('accountHolderName', e.target.value)} />
            </div>
          </div>
        </section>

        <Button type="submit" disabled={saving} className="bg-pink-600 hover:bg-pink-500 text-white px-6 py-2.5 rounded-xl">
          <Save className="h-4 w-4 mr-2" />
          {saving ? 'Menyimpan...' : 'Simpan Pengaturan Toko'}
        </Button>
      </form>
    </div>
  );
}
