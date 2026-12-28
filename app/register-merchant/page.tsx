"use client";

import { useState, useEffect } from 'react';
import Link from "next/link";
import { apiClient as api } from "@/services/api.client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CheckCircle2, ArrowRight, Upload, FileCheck2, ShieldCheck } from "lucide-react";

const extractList = (res: any): any[] =>
  Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : Array.isArray(res?.data?.data) ? res.data.data : [];

function SearchableSelect({
  placeholder,
  options,
  value,
  disabled,
  onSelect,
}: {
  placeholder: string;
  options: any[];
  value: string;
  disabled?: boolean;
  onSelect: (item: any) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const selected = options.find((o) => String(o.id) === String(value));
  const filtered = options.filter((o) =>
    (o.name || '').toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div className="relative">
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((v) => !v)}
        className="w-full h-10 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 text-sm text-left flex items-center justify-between disabled:opacity-50"
      >
        <span className={selected ? 'text-slate-900 dark:text-white truncate' : 'text-slate-400 truncate'}>
          {selected ? selected.name : placeholder}
        </span>
        <span className="text-xs text-slate-400 ml-2">▼</span>
      </button>
      {open && !disabled && (
        <div className="absolute z-40 mt-1 w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-lg p-2 space-y-1.5">
          <Input
            autoFocus
            placeholder="Cari..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-8 text-xs"
          />
          <div className="max-h-48 overflow-y-auto space-y-0.5">
            {filtered.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-3">Tidak ditemukan</p>
            ) : (
              filtered.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    onSelect(opt);
                    setOpen(false);
                    setQuery('');
                  }}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs hover:bg-pink-50 dark:hover:bg-pink-900/20 text-slate-700 dark:text-slate-200"
                >
                  {opt.name}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function RegisterMerchantPage() {
  const [form, setForm] = useState({
    name: "",
    description: "",
    picName: "",
    picPhone: "",
    addressLine: "",
    provinceId: "",
    provinceName: "",
    cityId: "",
    cityName: "",
    districtId: "",
    districtName: "",
    postalCode: "",
    bankName: "",
    accountNumber: "",
    accountHolderName: "",
    ktpUrl: "",
    npwpUrl: "",
    nibUrl: "",
  });
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [provinces, setProvinces] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [districts, setDistricts] = useState<any[]>([]);

  useEffect(() => {
    api.get('/v1/locations/provinces').then((res: any) => {
      setProvinces(extractList(res));
    }).catch(() => {});
  }, []);

  const handleProvinceSelect = async (found: any) => {
    const id = String(found.id);
    setForm((prev) => ({
      ...prev,
      provinceId: id,
      provinceName: found?.name || '',
      cityId: '',
      cityName: '',
      districtId: '',
      districtName: '',
    }));
    setCities([]);
    setDistricts([]);
    if (id) {
      const res: any = await api.get(`/v1/locations/cities/${id}`).catch(() => null);
      setCities(extractList(res));
    }
  };

  const handleCitySelect = async (found: any) => {
    const id = String(found.id);
    setForm((prev) => ({
      ...prev,
      cityId: id,
      cityName: found?.name || '',
      districtId: '',
      districtName: '',
    }));
    setDistricts([]);
    if (id) {
      const res: any = await api.get(`/v1/locations/districts/${id}`).catch(() => null);
      setDistricts(extractList(res));
    }
  };

  const handleDistrictSelect = (found: any) => {
    setForm((prev) => ({
      ...prev,
      districtId: String(found.id),
      districtName: found?.name || '',
    }));
  };
  const [agreedPrivacy, setAgreedPrivacy] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleFileUpload = async (field: "ktpUrl" | "npwpUrl" | "nibUrl", file?: File) => {
    if (!file) return;
    setUploadingField(field);
    setError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await api.post("/v1/upload", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const url = res.data?.url ?? res.data?.data?.url ?? res.data?.data;
      if (!url) throw new Error("URL upload tidak ditemukan");
      setForm((prev) => ({ ...prev, [field]: url }));
    } catch (err: any) {
      setError(
        err?.response?.data?.message || "Gagal mengunggah dokumen. Pastikan format JPG/PNG/PDF.",
      );
    } finally {
      setUploadingField(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreedPrivacy) {
      setError("Anda wajib menyetujui Kebijakan Privasi & Syarat Ketentuan Mitra Zelvira.");
      return;
    }
    if (!form.ktpUrl) {
      setError("Dokumen KTP Pemilik wajib diunggah.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const documents = [
        form.ktpUrl ? { docType: "KTP_OWNER", fileUrl: form.ktpUrl } : null,
        form.npwpUrl ? { docType: "NPWP", fileUrl: form.npwpUrl } : null,
        form.nibUrl ? { docType: "SIUP_NIB", fileUrl: form.nibUrl } : null,
      ].filter(Boolean);

      await api.post("/merchants/register", {
        merchant: {
          name: form.name,
          description: form.description,
          picName: form.picName,
          picPhone: form.picPhone,
          addressLine: form.addressLine,
          provinceId: form.provinceId ? Number(form.provinceId) : undefined,
          provinceName: form.provinceName,
          cityId: form.cityId ? Number(form.cityId) : undefined,
          cityName: form.cityName,
          districtId: form.districtId ? Number(form.districtId) : undefined,
          districtName: form.districtName,
          postalCode: form.postalCode,
          bankName: form.bankName,
          accountNumber: form.accountNumber,
          accountHolderName: form.accountHolderName,
        },
        documents,
      });
      setSuccess(true);
    } catch (err: any) {
      setError(
        err?.response?.data?.message || "Gagal mendaftar merchant. Pastikan Anda sudah login.",
      );
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 rounded-2xl p-8 text-center shadow-sm border border-slate-200 dark:border-slate-800 space-y-4">
          <CheckCircle2 className="h-12 w-12 text-emerald-500 mx-auto" />
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">
            Pendaftaran Terkirim!
          </h1>
          <p className="text-sm text-slate-500">
            Pengajuan merchant mitra Zelvira Anda sedang ditinjau oleh tim kami. Setelah disetujui,
            Anda dapat login melalui portal Seller Center.
          </p>
          <Link href="/admin/login">
            <Button className="w-full mt-2 bg-pink-600 hover:bg-pink-500 text-white">
              Ke Halaman Login Seller <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-10 px-4">
      <div className="max-w-2xl mx-auto bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between">
          <Link href="/">
            <img
              src="/logo.png"
              alt="Zelvira Seller Center"
              className="h-9 w-auto object-contain"
            />
          </Link>
          <Link href="/admin/login" className="text-xs font-semibold text-pink-600 hover:underline">
            Sudah punya toko? Masuk
          </Link>
        </div>

        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Daftar Mitra Merchant Zelvira
          </h1>
          <p className="text-sm text-slate-500">
            Lengkapi data toko, alamat pengiriman, rekening, dan dokumen verifikasi
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              1. Informasi Toko
            </h2>
            <Input
              name="name"
              placeholder="Nama Toko / Merchant *"
              required
              value={form.name}
              onChange={handleChange}
            />
            <Input
              name="description"
              placeholder="Deskripsi singkat toko"
              value={form.description}
              onChange={handleChange}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                name="picName"
                placeholder="Nama PIC / Pemilik *"
                required
                value={form.picName}
                onChange={handleChange}
              />
              <Input
                name="picPhone"
                placeholder="No. HP / WhatsApp PIC *"
                required
                value={form.picPhone}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              2. Alamat Pengiriman (Origin)
            </h2>
            <Input
              name="addressLine"
              placeholder="Alamat lengkap gudang / toko *"
              required
              value={form.addressLine}
              onChange={handleChange}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <SearchableSelect
                placeholder="Pilih Provinsi *"
                options={provinces}
                value={form.provinceId}
                onSelect={handleProvinceSelect}
              />
              <SearchableSelect
                placeholder="Pilih Kota / Kabupaten *"
                options={cities}
                value={form.cityId}
                disabled={!form.provinceId}
                onSelect={handleCitySelect}
              />
              <SearchableSelect
                placeholder="Pilih Kecamatan"
                options={districts}
                value={form.districtId}
                disabled={!form.cityId}
                onSelect={handleDistrictSelect}
              />
              <Input
                name="postalCode"
                placeholder="Kode Pos *"
                required
                value={form.postalCode}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              3. Rekening Pencairan (Withdraw)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Input
                name="bankName"
                placeholder="Nama Bank *"
                required
                value={form.bankName}
                onChange={handleChange}
              />
              <Input
                name="accountNumber"
                placeholder="No. Rekening *"
                required
                value={form.accountNumber}
                onChange={handleChange}
              />
              <Input
                name="accountHolderName"
                placeholder="Atas Nama *"
                required
                value={form.accountHolderName}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              4. Upload Dokumen Verifikasi
            </h2>
            {[
              { field: "ktpUrl" as const, label: "Foto KTP Pemilik *" },
              { field: "npwpUrl" as const, label: "NPWP (Opsional)" },
              { field: "nibUrl" as const, label: "SIUP / NIB (Opsional)" },
            ].map((doc) => (
              <div
                key={doc.field}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-3"
              >
                <div className="flex items-center gap-2 text-sm">
                  {form[doc.field] ? (
                    <FileCheck2 className="h-4 w-4 text-emerald-500 shrink-0" />
                  ) : (
                    <Upload className="h-4 w-4 text-slate-400 shrink-0" />
                  )}
                  <span className="font-medium">{doc.label}</span>
                  {form[doc.field] && <span className="text-xs text-emerald-600">Terunggah</span>}
                </div>
                <label className="cursor-pointer text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-pink-50 dark:hover:bg-pink-900/20 text-pink-600 transition">
                  {uploadingField === doc.field
                    ? "Mengunggah..."
                    : form[doc.field]
                      ? "Ganti File"
                      : "Pilih File"}
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    className="hidden"
                    disabled={uploadingField !== null}
                    onChange={(e) => handleFileUpload(doc.field, e.target.files?.[0])}
                  />
                </label>
              </div>
            ))}
          </div>

          {/* Privacy Policy */}
          <label className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-400 cursor-pointer bg-slate-50 dark:bg-slate-800/50 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
            <input
              type="checkbox"
              checked={agreedPrivacy}
              onChange={(e) => setAgreedPrivacy(e.target.checked)}
              className="mt-0.5"
            />
            <span className="leading-relaxed">
              Saya menyatakan data yang diisi benar dan menyetujui{" "}
              <a
                href="https://zelvira.co.id/privacy-policy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-pink-600 font-semibold hover:underline"
              >
                Kebijakan Privasi
              </a>{" "}
              serta Syarat &amp; Ketentuan Mitra Seller PT Zelvira Global Indonesia.
            </span>
          </label>

          <Button
            type="submit"
            disabled={loading || uploadingField !== null}
            className="w-full bg-pink-600 hover:bg-pink-500 text-white py-6 text-sm font-semibold rounded-xl"
          >
            <ShieldCheck className="h-4 w-4 mr-2" />
            {loading ? "Mengirim Pengajuan..." : "Daftar Jadi Mitra Merchant"}
          </Button>
        </form>
      </div>
    </div>
  );
}
