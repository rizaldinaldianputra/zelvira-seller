'use client';

import { useState, useEffect } from 'react';
import { apiClient as api } from '@/services/api.client';
import { Merchant } from '@/services/merchant.service';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { AlertTriangle, Upload, X, Send, Loader2 } from 'lucide-react';

type DocKey = 'ktp' | 'npwp' | 'nib';

export function MerchantResubmitForm({
  merchant,
  onSuccess,
}: {
  merchant: Merchant;
  onSuccess: (updated: Merchant) => void;
}) {
  const [form, setForm] = useState({
    name: merchant.name || '',
    description: merchant.description || '',
    picName: (merchant as any).picName || '',
    picPhone: (merchant as any).picPhone || '',
    addressLine: merchant.addressLine || '',
    provinceName: merchant.provinceName || '',
    cityName: merchant.cityName || '',
    districtName: merchant.districtName || '',
    postalCode: (merchant as any).postalCode || '',
    bankName: (merchant as any).bankName || '',
    accountNumber: (merchant as any).accountNumber || '',
    accountHolderName: (merchant as any).accountHolderName || '',
  });
  const [files, setFiles] = useState<Partial<Record<DocKey, File>>>({});
  const [previews, setPreviews] = useState<Partial<Record<DocKey, string>>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    return () => {
      Object.values(previews).forEach((url) => {
        if (url) URL.revokeObjectURL(url);
      });
    };
  }, [previews]);

  const handleFile = (key: DocKey, file?: File) => {
    if (!file) return;
    if (previews[key]) URL.revokeObjectURL(previews[key]!);
    setFiles((p) => ({ ...p, [key]: file }));
    if (file.type.startsWith('image/')) {
      setPreviews((p) => ({ ...p, [key]: URL.createObjectURL(file) }));
    } else {
      setPreviews((p) => ({ ...p, [key]: undefined }));
    }
  };

  const removeFile = (key: DocKey) => {
    if (previews[key]) URL.revokeObjectURL(previews[key]!);
    setFiles((p) => {
      const next = { ...p };
      delete next[key];
      return next;
    });
    setPreviews((p) => {
      const next = { ...p };
      delete next[key];
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('merchant', JSON.stringify(form));
      if (files.ktp) fd.append('ktp', files.ktp);
      if (files.npwp) fd.append('npwp', files.npwp);
      if (files.nib) fd.append('nib', files.nib);

      const res: any = await api.post(`/merchants/${merchant.id}/resubmit`, fd);
      const updated = res?.data?.data ?? res?.data ?? res;
      onSuccess(updated?.id ? updated : { ...merchant, ...form, status: 'PENDING_REVIEW', rejectionReason: undefined });
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Gagal mengajukan ulang merchant.');
    } finally {
      setLoading(false);
    }
  };

  const docCards: { key: DocKey; label: string }[] = [
    { key: 'ktp', label: 'KTP Pemilik (Upload ulang jika perlu)' },
    { key: 'npwp', label: 'NPWP (Opsional)' },
    { key: 'nib', label: 'SIUP / NIB (Opsional)' },
  ];

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-2xl rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
      <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-left">
        <AlertTriangle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-bold text-red-700">Pengajuan Toko Ditolak</p>
          <p className="text-xs text-red-600 mt-1">
            Alasan: {merchant.rejectionReason || 'Data atau dokumen belum memenuhi syarat verifikasi.'}
          </p>
        </div>
      </div>

      <div>
        <h2 className="text-lg font-bold text-slate-900">Perbaiki Data & Ajukan Ulang</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Perbarui informasi yang perlu diperbaiki, unggah ulang dokumen bila diperlukan, lalu kirim kembali untuk ditinjau admin.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-600">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Toko *</label>
          <Input
            required
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Nama PIC / Pemilik *</label>
          <Input
            required
            value={form.picName}
            onChange={(e) => setForm((p) => ({ ...p, picName: e.target.value }))}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Nomor WhatsApp *</label>
          <Input
            required
            value={form.picPhone}
            onChange={(e) => setForm((p) => ({ ...p, picPhone: e.target.value }))}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Kode Pos</label>
          <Input
            value={form.postalCode}
            onChange={(e) => setForm((p) => ({ ...p, postalCode: e.target.value }))}
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1">Deskripsi Toko</label>
          <textarea
            rows={2}
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-pink-500"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1">Alamat Lengkap *</label>
          <Input
            required
            value={form.addressLine}
            onChange={(e) => setForm((p) => ({ ...p, addressLine: e.target.value }))}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Provinsi</label>
          <Input
            value={form.provinceName}
            onChange={(e) => setForm((p) => ({ ...p, provinceName: e.target.value }))}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Kota / Kabupaten</label>
          <Input
            value={form.cityName}
            onChange={(e) => setForm((p) => ({ ...p, cityName: e.target.value }))}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Bank</label>
          <Input
            value={form.bankName}
            onChange={(e) => setForm((p) => ({ ...p, bankName: e.target.value }))}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Nomor Rekening</label>
          <Input
            value={form.accountNumber}
            onChange={(e) => setForm((p) => ({ ...p, accountNumber: e.target.value }))}
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Pemilik Rekening</label>
          <Input
            value={form.accountHolderName}
            onChange={(e) => setForm((p) => ({ ...p, accountHolderName: e.target.value }))}
          />
        </div>
      </div>

      {/* Document re-upload */}
      <div className="space-y-3 text-left">
        <p className="text-xs font-bold text-slate-700">Dokumen Verifikasi</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {docCards.map(({ key, label }) => (
            <div key={key} className="rounded-xl border border-dashed border-slate-300 p-3 space-y-2">
              <p className="text-[11px] font-semibold text-slate-600">{label}</p>
              {files[key] ? (
                <div className="space-y-2">
                  {previews[key] && (
                    <img src={previews[key]} alt={label} className="h-20 w-full rounded-lg object-cover border border-slate-200" />
                  )}
                  <div className="flex items-center justify-between gap-1 text-[11px] text-slate-600">
                    <span className="truncate">{files[key]?.name}</span>
                    <button type="button" onClick={() => removeFile(key)} className="text-red-500 hover:bg-red-50 rounded p-0.5">
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <label className="cursor-pointer inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-pink-50 px-2.5 py-2 text-xs font-semibold text-pink-600 hover:bg-pink-100 transition">
                  <Upload className="h-3.5 w-3.5" /> Pilih File
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    className="hidden"
                    onChange={(e) => handleFile(key, e.target.files?.[0])}
                  />
                </label>
              )}
            </div>
          ))}
        </div>
      </div>

      <Button
        type="submit"
        disabled={loading}
        className="w-full h-12 rounded-xl bg-pink-600 hover:bg-pink-500 text-white font-semibold"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin mr-2" /> Mengajukan Ulang...
          </>
        ) : (
          <>
            <Send className="h-4 w-4 mr-2" /> Ajukan Ulang Persetujuan
          </>
        )}
      </Button>
    </form>
  );
}
