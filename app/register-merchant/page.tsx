"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { apiClient as api } from "@/services/api.client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  CheckCircle2,
  ArrowRight,
  Upload,
  FileCheck2,
  ShieldCheck,
  FileText,
  X,
  Loader2,
} from "lucide-react";

const extractList = (res: any): any[] =>
  Array.isArray(res)
    ? res
    : Array.isArray(res?.data)
      ? res.data
      : Array.isArray(res?.data?.data)
        ? res.data.data
        : [];

function SearchableSelect({
  placeholder,
  options,
  value,
  disabled,
  loading,
  onSelect,
}: {
  placeholder: string;
  options: any[];
  value: string;
  disabled?: boolean;
  loading?: boolean;
  onSelect: (item: any) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const selected = options.find((o) => String(o.id) === String(value));
  const filtered = options.filter((o) =>
    (o.name || "").toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div className="relative">
      <button
        type="button"
        disabled={disabled || loading}
        onClick={() => setOpen((v) => !v)}
        className="w-full h-10 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 text-sm text-left flex items-center justify-between disabled:opacity-50"
      >
        <span
          className={
            selected
              ? "text-slate-900 dark:text-white truncate"
              : "text-slate-400 truncate"
          }
        >
          {loading ? "Memuat..." : selected ? selected.name : placeholder}
        </span>
        <span className="text-xs text-slate-400 ml-2">▼</span>
      </button>
      {open && !disabled && !loading && (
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
              <p className="text-xs text-slate-400 text-center py-3">
                Tidak ditemukan
              </p>
            ) : (
              filtered.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    onSelect(opt);
                    setOpen(false);
                    setQuery("");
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

type DocKey = "ktp" | "npwp" | "nib";

export default function RegisterMerchantPage() {
  const [form, setForm] = useState({
    email: "",
    password: "",
    confirmPassword: "",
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
  });

  const [selectedFiles, setSelectedFiles] = useState<Partial<Record<DocKey, File>>>({});
  const [previews, setPreviews] = useState<Partial<Record<DocKey, string>>>({});

  const [provinces, setProvinces] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [districts, setDistricts] = useState<any[]>([]);
  const [loadingProv, setLoadingProv] = useState(false);
  const [loadingCity, setLoadingCity] = useState(false);
  const [loadingDistrict, setLoadingDistrict] = useState(false);

  const [agreedPrivacy, setAgreedPrivacy] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    setLoadingProv(true);
    api
      .get("/v1/locations/provinces")
      .then((res: any) => setProvinces(extractList(res)))
      .catch(() => setProvinces([]))
      .finally(() => setLoadingProv(false));
  }, []);

  useEffect(() => {
    return () => {
      Object.values(previews).forEach((url) => {
        if (url) URL.revokeObjectURL(url);
      });
    };
  }, [previews]);

  const handleProvinceSelect = async (found: any) => {
    const id = String(found.id);
    setForm((prev) => ({
      ...prev,
      provinceId: id,
      provinceName: found?.name || "",
      cityId: "",
      cityName: "",
      districtId: "",
      districtName: "",
    }));
    setCities([]);
    setDistricts([]);
    if (id) {
      setLoadingCity(true);
      try {
        const res: any = await api.get(`/v1/locations/cities/${id}`);
        setCities(extractList(res));
      } catch {
        setCities([]);
      } finally {
        setLoadingCity(false);
      }
    }
  };

  const handleCitySelect = async (found: any) => {
    const id = String(found.id);
    setForm((prev) => ({
      ...prev,
      cityId: id,
      cityName: found?.name || "",
      districtId: "",
      districtName: "",
    }));
    setDistricts([]);
    if (id) {
      setLoadingDistrict(true);
      try {
        const res: any = await api.get(`/v1/locations/districts/${id}`);
        setDistricts(extractList(res));
      } catch {
        setDistricts([]);
      } finally {
        setLoadingDistrict(false);
      }
    }
  };

  const handleDistrictSelect = (found: any) => {
    setForm((prev) => ({
      ...prev,
      districtId: String(found.id),
      districtName: found?.name || "",
    }));
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleFileSelect = (field: DocKey, file?: File) => {
    if (!file) return;
    if (previews[field]) {
      URL.revokeObjectURL(previews[field]!);
    }
    setSelectedFiles((prev) => ({ ...prev, [field]: file }));
    if (file.type.startsWith("image/")) {
      setPreviews((prev) => ({ ...prev, [field]: URL.createObjectURL(file) }));
    } else {
      setPreviews((prev) => ({ ...prev, [field]: undefined }));
    }
    setError("");
  };

  const handleRemoveFile = (field: DocKey) => {
    if (previews[field]) {
      URL.revokeObjectURL(previews[field]!);
    }
    setSelectedFiles((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
    setPreviews((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.email.trim()) {
      setError("Email wajib diisi untuk akun login Seller.");
      return;
    }
    const pwd = form.password || "";
    const hasUpper = /[A-Z]/.test(pwd);
    const hasLower = /[a-z]/.test(pwd);
    const onlyDigits = /^\d+$/.test(pwd);
    if (pwd.length < 8 || !hasUpper || !hasLower || onlyDigits) {
      setError("Password minimal 8 karakter dan wajib mengandung huruf besar serta huruf kecil (tidak boleh angka saja).");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Konfirmasi password tidak cocok.");
      return;
    }
    if (!form.provinceId || !form.cityId) {
      setError("Silakan pilih Provinsi dan Kota / Kabupaten terlebih dahulu.");
      return;
    }
    if (!selectedFiles.ktp) {
      setError("Dokumen Foto KTP Pemilik wajib dipilih.");
      return;
    }
    if (!agreedPrivacy) {
      setError(
        "Anda wajib menyetujui Kebijakan Privasi & Syarat Ketentuan Mitra Zelvira."
      );
      return;
    }

    setError("");
    setLoading(true);
    try {
      const merchantPayload = {
        name: form.name,
        description: form.description,
        picName: form.picName,
        picPhone: form.picPhone,
        addressLine: form.addressLine,
        provinceId: Number(form.provinceId),
        provinceName: form.provinceName,
        cityId: Number(form.cityId),
        cityName: form.cityName,
        districtId: form.districtId ? Number(form.districtId) : undefined,
        districtName: form.districtName || undefined,
        postalCode: form.postalCode,
        bankName: form.bankName,
        accountNumber: form.accountNumber,
        accountHolderName: form.accountHolderName,
      };

      const fd = new FormData();
      fd.append("merchant", JSON.stringify(merchantPayload));
      fd.append("email", form.email.trim().toLowerCase());
      fd.append("password", form.password);
      if (selectedFiles.ktp) fd.append("ktp", selectedFiles.ktp);
      if (selectedFiles.npwp) fd.append("npwp", selectedFiles.npwp);
      if (selectedFiles.nib) fd.append("nib", selectedFiles.nib);

      await api.post("/merchants/register", fd);
      setSuccess(true);
    } catch (err: any) {
      setError(
        err?.message ||
          err?.response?.data?.message ||
          "Gagal mendaftar merchant. Periksa kembali data & dokumen Anda."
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
            Pengajuan merchant mitra Zelvira Anda beserta dokumen verifikasi
            telah diterima dan sedang ditinjau oleh tim kami.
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
          <Link
            href="/admin/login"
            className="text-xs font-semibold text-pink-600 hover:underline"
          >
            Sudah punya toko? Masuk
          </Link>
        </div>

        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Daftar Mitra Merchant Zelvira
          </h1>
          <p className="text-sm text-slate-500">
            Lengkapi data toko, alamat pengiriman, rekening, dan dokumen
            verifikasi. Dokumen akan diunggah bersamaan saat Anda menekan tombol
            daftar.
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
              Akun Login Seller
            </h2>
            <Input
              name="email"
              type="email"
              placeholder="Email Login Toko *"
              required
              value={form.email}
              onChange={handleChange}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                name="password"
                type="password"
                placeholder="Password (min. 6 karakter) *"
                required
                minLength={6}
                value={form.password}
                onChange={handleChange}
              />
              <Input
                name="confirmPassword"
                type="password"
                placeholder="Konfirmasi Password *"
                required
                minLength={6}
                value={form.confirmPassword}
                onChange={handleChange}
              />
            </div>
          </div>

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
                loading={loadingProv}
                onSelect={handleProvinceSelect}
              />
              <SearchableSelect
                placeholder="Pilih Kota / Kabupaten *"
                options={cities}
                value={form.cityId}
                disabled={!form.provinceId}
                loading={loadingCity}
                onSelect={handleCitySelect}
              />
              <SearchableSelect
                placeholder="Pilih Kecamatan"
                options={districts}
                value={form.districtId}
                disabled={!form.cityId}
                loading={loadingDistrict}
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
              4. Dokumen Verifikasi (Preview Lokal, Diunggah Saat Submit)
            </h2>
            {[
              { field: "ktp" as DocKey, label: "Foto KTP Pemilik *" },
              { field: "npwp" as DocKey, label: "NPWP (Opsional)" },
              { field: "nib" as DocKey, label: "SIUP / NIB (Opsional)" },
            ].map((doc) => {
              const file = selectedFiles[doc.field];
              const previewUrl = previews[doc.field];
              return (
                <div
                  key={doc.field}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-sm min-w-0">
                      {file ? (
                        <FileCheck2 className="h-4 w-4 text-emerald-500 shrink-0" />
                      ) : (
                        <Upload className="h-4 w-4 text-slate-400 shrink-0" />
                      )}
                      <span className="font-medium shrink-0">{doc.label}</span>
                      {file && (
                        <span className="text-xs text-emerald-600 truncate">
                          {file.name}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {file && (
                        <button
                          type="button"
                          onClick={() => handleRemoveFile(doc.field)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition"
                          title="Hapus file"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                      <label className="cursor-pointer text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-pink-50 dark:hover:bg-pink-900/20 text-pink-600 transition">
                        {file ? "Ganti File" : "Pilih File"}
                        <input
                          type="file"
                          accept="image/*,.pdf"
                          className="hidden"
                          disabled={loading}
                          onChange={(e) =>
                            handleFileSelect(doc.field, e.target.files?.[0])
                          }
                        />
                      </label>
                    </div>
                  </div>

                  {file && previewUrl && (
                    <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                      <img
                        src={previewUrl}
                        alt={`Preview ${doc.label}`}
                        className="max-h-48 w-full object-contain"
                      />
                    </div>
                  )}

                  {file && !previewUrl && (
                    <div className="flex items-center gap-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs text-slate-600 dark:text-slate-300">
                      <FileText className="h-4 w-4 text-pink-600 shrink-0" />
                      <span className="truncate">{file.name}</span>
                      <span className="ml-auto text-slate-400 shrink-0">
                        {(file.size / 1024).toFixed(0)} KB
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <label className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-400 cursor-pointer bg-slate-50 dark:bg-slate-800/50 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
            <input
              type="checkbox"
              checked={agreedPrivacy}
              onChange={(e) => setAgreedPrivacy(e.target.checked)}
              className="mt-0.5"
            />
            <span className="leading-relaxed">
              Saya menyatakan data yang diisi benar dan menyetujui{" "}
              <Link
                href="/privacy-policy"
                target="_blank"
                className="text-pink-600 font-semibold hover:underline"
              >
                Kebijakan Privasi
              </Link>{" "}
              serta Syarat &amp; Ketentuan Mitra Seller PT Zelvira Global
              Indonesia.
            </span>
          </label>

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-pink-600 hover:bg-pink-500 text-white py-6 text-sm font-semibold rounded-xl"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Mengirim Pendaftaran &amp; Dokumen...
              </>
            ) : (
              <>
                <ShieldCheck className="h-4 w-4 mr-2" />
                Daftar Jadi Mitra Merchant
              </>
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
