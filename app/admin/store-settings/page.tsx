'use client';

import { useEffect, useState } from 'react';
import { MerchantPortalService, Merchant } from '@/services/merchant.service';
import { apiClient as api } from '@/services/api.client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Store, Save, ExternalLink, CheckCircle2, AlertCircle, Upload, Clock } from 'lucide-react';

function parseOperatingHours(val?: string): { open: string; close: string } {
  if (!val) return { open: '08:00', close: '17:00' };
  const matches = val.match(/\d{2}:\d{2}/g);
  if (matches && matches.length >= 2) {
    return { open: matches[0], close: matches[1] };
  }
  return { open: '08:00', close: '17:00' };
}

export default function StoreSettingsPage() {
  const [merchants, setMerchants] = useState<Merchant[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [form, setForm] = useState<Partial<Merchant>>({});
  const [openTime, setOpenTime] = useState('08:00');
  const [closeTime, setCloseTime] = useState('17:00');
  const [uploadingField, setUploadingField] = useState<'logoUrl' | 'bannerUrl' | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const applyMerchant = (m: Merchant) => {
    setSelectedId(m.id);
    setForm(m);
    const parsed = parseOperatingHours(m.operatingHours);
    setOpenTime(parsed.open);
    setCloseTime(parsed.close);
  };

  useEffect(() => {
    MerchantPortalService.getMyMerchants()
      .then((list) => {
        setMerchants(list);
        if (list.length > 0) applyMerchant(list[0]);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSelectMerchant = (id: number) => {
    const found = merchants.find((m) => m.id === id);
    if (found) applyMerchant(found);
    setMsg(null);
  };

  const handleChange = (field: keyof Merchant, value: any) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleImageUpload = async (field: 'logoUrl' | 'bannerUrl', file?: File) => {
    if (!file) return;
    setUploadingField(field);
    setMsg(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res: any = await api.post('/v1/upload', fd);
      const url = res?.url ?? res?.data?.url ?? res?.data ?? res?.path;
      if (!url || typeof url !== 'string') {
        throw new Error('URL hasil upload tidak ditemukan.');
      }
      setForm((prev) => ({ ...prev, [field]: url }));
      setMsg({ type: 'ok', text: `${field === 'logoUrl' ? 'Logo' : 'Banner'} berhasil diunggah. Klik Simpan untuk menerapkan.` });
    } catch (err: any) {
      setMsg({ type: 'err', text: err?.message || 'Gagal mengunggah gambar.' });
    } finally {
      setUploadingField(null);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId) return;
    setSaving(true);
    setMsg(null);
    try {
      const payload: Partial<Merchant> = {
        ...form,
        operatingHours: `${openTime} - ${closeTime}`,
      };
      const updated = await MerchantPortalService.updateMerchant(selectedId, payload);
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
            <p className="text-sm text-slate-500">Atur profil toko, logo, banner, jam operasional, mode libur, dan rekening</p>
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
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">Profil &amp; Tampilan Etalase</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Nama Toko</label>
              <Input value={form.name || ''} onChange={(e) => handleChange('name', e.target.value)} required />
            </div>

            {/* Jam Operasional Time Picker */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-pink-600" /> Jam Operasional (Buka – Tutup)
              </label>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  type="time"
                  value={openTime}
                  onChange={(e) => setOpenTime(e.target.value)}
                  required
                />
                <Input
                  type="time"
                  value={closeTime}
                  onChange={(e) => setCloseTime(e.target.value)}
                  required
                />
              </div>
            </div>
          </div>

          {/* Upload Logo & Banner */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Logo Toko</span>
                <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-pink-50 dark:bg-pink-950/30 px-3 py-1.5 text-xs font-semibold text-pink-600 hover:bg-pink-100 transition">
                  <Upload className="h-3.5 w-3.5" />
                  {uploadingField === 'logoUrl' ? 'Mengunggah...' : 'Upload Logo'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploadingField !== null}
                    onChange={(e) => handleImageUpload('logoUrl', e.target.files?.[0])}
                  />
                </label>
              </div>
              {form.logoUrl ? (
                <img
                  src={form.logoUrl}
                  alt="Logo Toko"
                  className="h-24 w-24 rounded-xl object-cover border border-slate-200 dark:border-slate-700 bg-slate-50"
                />
              ) : (
                <div className="h-24 w-24 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[11px] text-slate-400">
                  Belum ada logo
                </div>
              )}
            </div>

            <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Banner Etalase</span>
                <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-pink-50 dark:bg-pink-950/30 px-3 py-1.5 text-xs font-semibold text-pink-600 hover:bg-pink-100 transition">
                  <Upload className="h-3.5 w-3.5" />
                  {uploadingField === 'bannerUrl' ? 'Mengunggah...' : 'Upload Banner'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploadingField !== null}
                    onChange={(e) => handleImageUpload('bannerUrl', e.target.files?.[0])}
                  />
                </label>
              </div>
              {form.bannerUrl ? (
                <img
                  src={form.bannerUrl}
                  alt="Banner Etalase"
                  className="h-24 w-full rounded-xl object-cover border border-slate-200 dark:border-slate-700 bg-slate-50"
                />
              ) : (
                <div className="h-24 w-full rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[11px] text-slate-400">
                  Belum ada banner
                </div>
              )}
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

        <Button type="submit" disabled={saving || uploadingField !== null} className="bg-pink-600 hover:bg-pink-500 text-white px-6 py-2.5 rounded-xl">
          <Save className="h-4 w-4 mr-2" />
          {saving ? 'Menyimpan...' : 'Simpan Pengaturan Toko'}
        </Button>
      </form>
    </div>
  );
}
