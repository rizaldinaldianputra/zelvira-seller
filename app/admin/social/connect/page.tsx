'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { socialService } from '@/services/social.service';
import { SocialAccount } from '@/types/social';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Key,
  Link2,
  Loader2,
  RefreshCw,
  Trash2,
  X,
  AlertCircle,
} from 'lucide-react';

interface PlatformMeta {
  key: string;
  name: string;
  desc: string;
  accent: string;
  badgeBg: string;
}

const PLATFORMS: PlatformMeta[] = [
  {
    key: 'INSTAGRAM',
    name: 'Instagram',
    desc: 'Publikasi Reels, foto produk, dan balas komentar pelanggan toko Anda.',
    accent: 'from-fuchsia-600 to-rose-500',
    badgeBg: 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200',
  },
  {
    key: 'FACEBOOK',
    name: 'Facebook Page',
    desc: 'Sinkronkan postingan promo dan katalog produk ke Halaman Facebook toko.',
    accent: 'from-blue-600 to-indigo-600',
    badgeBg: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  {
    key: 'TIKTOK',
    name: 'TikTok',
    desc: 'Unggah video konten promosi produk melalui alur draft & jadwal TikTok.',
    accent: 'from-slate-900 to-slate-700',
    badgeBg: 'bg-slate-100 text-slate-800 border-slate-200',
  },
  {
    key: 'THREADS',
    name: 'Threads',
    desc: 'Bagikan pembaruan produk dan promo singkat ke audiens Threads.',
    accent: 'from-zinc-800 to-zinc-600',
    badgeBg: 'bg-zinc-100 text-zinc-700 border-zinc-200',
  },
  {
    key: 'YOUTUBE',
    name: 'YouTube',
    desc: 'Upload video review produk & YouTube Shorts dari toko Anda.',
    accent: 'from-red-600 to-rose-600',
    badgeBg: 'bg-red-50 text-red-700 border-red-200',
  },
  {
    key: 'LINKEDIN',
    name: 'LinkedIn',
    desc: 'Publikasi pembaruan brand & koleksi resmi di profil bisnis LinkedIn.',
    accent: 'from-sky-700 to-blue-600',
    badgeBg: 'bg-sky-50 text-sky-700 border-sky-200',
  },
];

export default function SellerSocialConnectPage() {
  const [accounts, setAccounts] = useState<SocialAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Manual token modal
  const [manualPlatform, setManualPlatform] = useState<string | null>(null);
  const [manualAccountId, setManualAccountId] = useState('');
  const [manualAccountName, setManualAccountName] = useState('');
  const [manualToken, setManualToken] = useState('');
  const [savingManual, setSavingManual] = useState(false);

  const loadAccounts = async () => {
    setLoading(true);
    setError('');
    try {
      const list = await socialService.getAccounts();
      setAccounts(Array.isArray(list) ? list : []);
    } catch (err: any) {
      setError(err?.message || 'Gagal memuat akun media sosial toko.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAccounts();
  }, []);

  const handleOAuthConnect = async (platform: string) => {
    setConnecting(platform);
    setError('');
    setSuccess('');
    try {
      const url = await socialService.getAuthUrl(platform);
      if (!url) {
        throw new Error(`URL otorisasi ${platform} belum dikonfigurasi di server.`);
      }
      window.location.href = url;
    } catch (err: any) {
      setError(err?.message || `Gagal memulai koneksi ${platform}.`);
      setConnecting(null);
    }
  };

  const handleDisconnect = async (account: SocialAccount) => {
    setError('');
    setSuccess('');
    try {
      await socialService.disconnectAccount(account.id);
      setSuccess(`Akun ${account.platform} berhasil diputuskan.`);
      await loadAccounts();
    } catch (err: any) {
      setError(err?.message || 'Gagal memutuskan akun media sosial.');
    }
  };

  const handleSaveManual = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualPlatform || !manualToken.trim()) return;
    setSavingManual(true);
    setError('');
    setSuccess('');
    try {
      await socialService.saveManualToken({
        platform: manualPlatform,
        accountId: manualAccountId.trim() || undefined,
        accountName: manualAccountName.trim() || undefined,
        accessToken: manualToken.trim(),
      });
      setSuccess(`Token manual ${manualPlatform} berhasil disimpan.`);
      setManualPlatform(null);
      setManualAccountId('');
      setManualAccountName('');
      setManualToken('');
      await loadAccounts();
    } catch (err: any) {
      setError(err?.message || 'Gagal menyimpan token manual.');
    } finally {
      setSavingManual(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-2xl bg-pink-500/10 text-pink-600 flex items-center justify-center shrink-0">
            <Link2 className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Connect Social Media
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Hubungkan akun media sosial khusus toko Anda untuk publikasi & kalender konten.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/admin/social">
            <Button variant="outline" size="sm" className="rounded-xl">
              <ArrowLeft className="h-4 w-4 mr-1.5" /> Social Media Hub
            </Button>
          </Link>
          <Button variant="outline" size="sm" onClick={loadAccounts} disabled={loading} className="rounded-xl">
            <RefreshCw className={`h-4 w-4 mr-1.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </Button>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-700">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Platform Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {PLATFORMS.map((p) => (
            <div key={p.key} className="h-52 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {PLATFORMS.map((platform) => {
            const connected = accounts.find(
              (a) => a.platform?.toUpperCase() === platform.key && a.isActive !== false
            );
            return (
              <div
                key={platform.key}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs flex flex-col"
              >
                <div className={`h-1.5 bg-linear-to-r ${platform.accent}`} />
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-base font-bold text-slate-900 dark:text-white">
                          {platform.name}
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                          {platform.desc}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                          connected
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-slate-100 text-slate-500 border-slate-200'
                        }`}
                      >
                        {connected ? 'Terhubung' : 'Belum'}
                      </span>
                    </div>

                    {connected && (
                      <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700 p-3 flex items-center gap-2.5">
                        {connected.avatarUrl ? (
                          <img
                            src={connected.avatarUrl}
                            alt={connected.accountName || platform.name}
                            className="h-9 w-9 rounded-full object-cover shrink-0 border border-slate-200"
                          />
                        ) : (
                          <div className={`h-9 w-9 rounded-full bg-linear-to-br ${platform.accent} text-white flex items-center justify-center text-xs font-bold shrink-0`}>
                            {platform.name.substring(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            {connected.accountName || connected.accountId}
                          </p>
                          <p className="text-[10px] text-slate-400 font-mono truncate">
                            ID: {connected.accountId}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <Button
                      type="button"
                      size="sm"
                      disabled={connecting === platform.key}
                      onClick={() => handleOAuthConnect(platform.key)}
                      className="flex-1 rounded-xl bg-slate-900 hover:bg-pink-600 text-white text-xs font-semibold transition"
                    >
                      {connecting === platform.key ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                      ) : (
                        <ExternalLink className="h-3.5 w-3.5 mr-1.5" />
                      )}
                      {connected ? 'Hubungkan Ulang' : 'Hubungkan'}
                    </Button>

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setManualPlatform(platform.key);
                        setManualAccountName(connected?.accountName || '');
                        setManualAccountId(connected?.accountId || '');
                      }}
                      title="Input Token Manual"
                      className="rounded-xl px-2.5"
                    >
                      <Key className="h-3.5 w-3.5 text-slate-500" />
                    </Button>

                    {connected && (
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDisconnect(connected)}
                        title="Putuskan Koneksi"
                        className="rounded-xl px-2.5"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Manual Token Modal */}
      {manualPlatform && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <form
            onSubmit={handleSaveManual}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Token Manual {manualPlatform}
              </h3>
              <button
                type="button"
                onClick={() => setManualPlatform(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Nama Akun (Opsional)
                </label>
                <Input
                  value={manualAccountName}
                  onChange={(e) => setManualAccountName(e.target.value)}
                  placeholder="@tokoanda"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Account / Page ID (Opsional)
                </label>
                <Input
                  value={manualAccountId}
                  onChange={(e) => setManualAccountId(e.target.value)}
                  placeholder="ID Akun / Page"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Access Token *
                </label>
                <textarea
                  required
                  rows={3}
                  value={manualToken}
                  onChange={(e) => setManualToken(e.target.value)}
                  placeholder="Tempelkan access token dari developer portal..."
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-mono outline-none focus:border-pink-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setManualPlatform(null)} className="rounded-xl">
                Batal
              </Button>
              <Button type="submit" disabled={savingManual} className="rounded-xl bg-pink-600 hover:bg-pink-500 text-white">
                {savingManual ? <Loader2 className="h-4 w-4 animate-spin mr-1.5" /> : null}
                Simpan Token
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
