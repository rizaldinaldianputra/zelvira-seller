'use client';

import { useEffect, useState, useRef, useMemo } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { apiClient as api, getApiBaseUrl } from '@/services/api.client';
import { MerchantPortalService, Merchant } from '@/services/merchant.service';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { MessageCircle, Send, RefreshCw, Search, Paperclip, X, AlertCircle, Loader2 } from 'lucide-react';

interface ChatRoomItem {
  id: number;
  roomId: string;
  customerName: string;
  customerEmail?: string;
  customerAvatar?: string;
  lastMessage: string;
  updatedAt?: string;
}

interface ChatMsg {
  id?: number;
  senderId?: string;
  senderRole?: string;
  content: string;
  attachmentUrl?: string;
  createdAt?: string;
}

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_VIDEO_SECONDS = 60; // 1 minute

function isVideoUrl(url: string) {
  return /\.(mp4|webm|mov|m4v|ogg)(\?.*)?$/i.test(url);
}

function isImageUrl(url: string) {
  return /\.(jpeg|jpg|gif|png|webp)(\?.*)?$/i.test(url);
}

function parseProductCard(content?: string) {
  if (!content || !content.startsWith('📦 Tanya Produk:')) return null;
  const lines = content.split('\n').map((l) => l.trim()).filter(Boolean);
  const name = lines[1] || '';
  const priceLine = lines.find((l) => l.startsWith('Harga:'))?.replace(/^Harga:\s*/, '') || '';
  const linkLine = lines.find((l) => l.startsWith('Link:'))?.replace(/^Link:\s*/, '') || '';
  return { name, price: priceLine, link: linkLine };
}

function validateMedia(file: File): Promise<string | null> {
  if (file.type.startsWith('image/')) {
    if (file.size > MAX_IMAGE_BYTES) return Promise.resolve('Ukuran foto maksimal 10 MB.');
    return Promise.resolve(null);
  }
  if (file.type.startsWith('video/')) {
    return new Promise((resolve) => {
      const video = document.createElement('video');
      const objUrl = URL.createObjectURL(file);
      video.preload = 'metadata';
      video.onloadedmetadata = () => {
        URL.revokeObjectURL(objUrl);
        resolve(video.duration > MAX_VIDEO_SECONDS ? 'Durasi video maksimal 1 menit (60 detik).' : null);
      };
      video.onerror = () => {
        URL.revokeObjectURL(objUrl);
        resolve('File video tidak dapat dibaca.');
      };
      video.src = objUrl;
    });
  }
  return Promise.resolve('Hanya foto (max 10 MB) atau video (max 1 menit) yang didukung.');
}

export default function SellerChatPage() {
  const [merchant, setMerchant] = useState<Merchant | null>(null);
  const [rooms, setRooms] = useState<ChatRoomItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeRoom, setActiveRoom] = useState<ChatRoomItem | null>(null);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [draft, setDraft] = useState('');
  const [attachment, setAttachment] = useState<File | null>(null);
  const [attachmentError, setAttachmentError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [customerOnline, setCustomerOnline] = useState(false);
  const stompRef = useRef<Client | null>(null);
  const messagesContainerRef = useRef<HTMLDivElement | null>(null);
  const lastEchoRef = useRef<number>(0);

  useEffect(() => {
    MerchantPortalService.getMyMerchants().then((list) => {
      if (list.length > 0) setMerchant(list[0]);
    });
  }, []);

  const loadRooms = async (merchantId: number) => {
    setLoadingRooms(true);
    try {
      const res: any = await api.get('/v1/chat/rooms', { params: { merchantId } });
      const list = Array.isArray(res) ? res : res?.data?.data ?? res?.data ?? [];
      const arr = Array.isArray(list) ? list : [];
      setRooms(arr);
      setActiveRoom((prev) => prev || (arr.length > 0 ? arr[0] : null));
    } catch {
      setRooms([]);
    } finally {
      setLoadingRooms(false);
    }
  };

  useEffect(() => {
    if (!merchant?.id) return;
    loadRooms(merchant.id);
    const interval = setInterval(() => loadRooms(merchant.id), 10000);
    return () => clearInterval(interval);
  }, [merchant?.id]);

  useEffect(() => {
    if (!activeRoom) return;
    setCustomerOnline(false);

    api
      .get(`/v1/chat/${activeRoom.roomId}/history`)
      .then((res: any) => {
        const list = Array.isArray(res) ? res : res?.data?.data ?? res?.data ?? [];
        setMessages(Array.isArray(list) ? list : []);
      })
      .catch(() => setMessages([]));

    const publishPresence = (client: Client, type: 'JOIN' | 'LEAVE') => {
      if (!client.connected) return;
      client.publish({
        destination: `/app/chat/${activeRoom.roomId}/sendMessage`,
        body: JSON.stringify({
          roomId: activeRoom.roomId,
          senderId: merchant?.name || 'Seller',
          senderRole: 'CS',
          type,
        }),
      });
    };

    const wsBase = getApiBaseUrl().replace(/\/api\/?$/, '');
    const client = new Client({
      webSocketFactory: () => new SockJS(`${wsBase}/ws-chat`),
      reconnectDelay: 5000,
      onConnect: () => {
        client.subscribe(`/topic/room/${activeRoom.roomId}`, (frame) => {
          try {
            const payload = JSON.parse(frame.body);
            const role = String(payload?.senderRole || '').toUpperCase();
            const isPeer = role === 'USER' || role === 'CUSTOMER';

            if (payload?.type === 'JOIN') {
              if (isPeer) {
                setCustomerOnline(true);
                const now = Date.now();
                if (now - lastEchoRef.current > 2000) {
                  lastEchoRef.current = now;
                  publishPresence(client, 'JOIN');
                }
              }
              return;
            }
            if (payload?.type === 'LEAVE') {
              if (isPeer) setCustomerOnline(false);
              return;
            }
            if (payload?.type === 'TYPING' || payload?.type === 'MODE_CHANGE') {
              return;
            }
            if (isPeer) setCustomerOnline(true);
            setMessages((prev) => [...prev, payload]);
          } catch {}
        });
        publishPresence(client, 'JOIN');
      },
    });
    client.activate();
    stompRef.current = client;

    const handleBeforeUnload = () => publishPresence(client, 'LEAVE');
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      publishPresence(client, 'LEAVE');
      client.deactivate();
      stompRef.current = null;
    };
  }, [activeRoom?.roomId, merchant?.name]);

  useEffect(() => {
    const el = messagesContainerRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages.length]);

  const filteredRooms = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return rooms;
    return rooms.filter(
      (r) =>
        (r.customerName || '').toLowerCase().includes(q) ||
        (r.customerEmail || '').toLowerCase().includes(q) ||
        (r.roomId || '').toLowerCase().includes(q)
    );
  }, [rooms, searchTerm]);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setAttachmentError('');
    const err = await validateMedia(file);
    if (err) {
      setAttachmentError(err);
      return;
    }
    setAttachment(file);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!draft.trim() && !attachment) || !activeRoom || uploading) return;

    let attachmentUrl: string | undefined;
    if (attachment) {
      setUploading(true);
      setAttachmentError('');
      try {
        const fd = new FormData();
        fd.append('file', attachment);
        const res: any = await api.post('/v1/upload', fd);
        attachmentUrl = res?.url ?? res?.data?.url ?? res?.data ?? res?.path;
      } catch (err: any) {
        setAttachmentError(err?.message || 'Gagal mengunggah lampiran.');
        setUploading(false);
        return;
      } finally {
        setUploading(false);
      }
    }

    const payload = {
      roomId: activeRoom.roomId,
      senderId: merchant?.name || 'Seller',
      senderRole: 'CS',
      content: draft.trim(),
      attachmentUrl,
      type: 'CHAT',
    };

    if (stompRef.current?.connected) {
      stompRef.current.publish({
        destination: `/app/chat/${activeRoom.roomId}/sendMessage`,
        body: JSON.stringify(payload),
      });
    } else {
      setMessages((prev) => [...prev, payload]);
    }
    setDraft('');
    setAttachment(null);
  };

  return (
    <div className="flex flex-col h-[calc(100dvh-132px)] max-h-[calc(100dvh-132px)] w-full overflow-hidden gap-3">
      <div className="shrink-0 flex items-center justify-between px-1">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-2xl bg-pink-500/10 flex items-center justify-center text-pink-600">
            <MessageCircle className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-tight">
              Chat Pelanggan
            </h1>
            <p className="text-xs text-slate-500">
              Pesan toko {merchant?.name || 'Anda'} • Foto max 10 MB • Video max 1 menit
            </p>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={() => merchant?.id && loadRooms(merchant.id)} className="rounded-xl">
          <RefreshCw className="h-3.5 w-3.5 mr-1.5" /> Refresh
        </Button>
      </div>

      <div className="flex-1 min-h-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden flex">
        {/* Room List */}
        <div className="w-72 sm:w-80 lg:w-96 shrink-0 border-r border-slate-200 dark:border-slate-800 flex flex-col bg-slate-50/50 dark:bg-slate-950/30 min-h-0">
          <div className="p-3 border-b border-slate-200 dark:border-slate-800 shrink-0">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Cari pelanggan..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 h-9 text-xs rounded-xl bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700"
              />
            </div>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto p-2 space-y-1">
            {loadingRooms ? (
              <p className="text-xs text-slate-400 text-center py-8">Memuat percakapan...</p>
            ) : filteredRooms.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-8">
                Belum ada pesan pelanggan untuk toko ini.
              </p>
            ) : (
              filteredRooms.map((r) => {
                const active = activeRoom?.roomId === r.roomId;
                return (
                  <button
                    key={r.roomId}
                    type="button"
                    onClick={() => setActiveRoom(r)}
                    className={`w-full text-left p-3 rounded-xl transition border ${
                      active
                        ? 'bg-pink-50 border-pink-200 dark:bg-pink-950/30 dark:border-pink-900'
                        : 'border-transparent hover:bg-white dark:hover:bg-slate-800/70'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {r.customerAvatar ? (
                        <img src={r.customerAvatar} alt={r.customerName} className="h-10 w-10 rounded-full object-cover shrink-0 border border-slate-200" />
                      ) : (
                        <div className={`h-10 w-10 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${active ? 'bg-pink-600 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'}`}>
                          {(r.customerName || 'C').substring(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between">
                          <p className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white truncate">
                            {r.customerName}
                          </p>
                          <span className="text-[10px] text-slate-400 shrink-0 ml-1">
                            {r.updatedAt ? new Date(r.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 truncate mt-0.5">{r.lastMessage}</p>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 min-w-0 min-h-0 flex flex-col">
          {!activeRoom ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400">
              <MessageCircle className="h-10 w-10 mb-2 opacity-30" />
              <p className="text-sm font-medium">Pilih percakapan di sebelah kiri untuk membalas pelanggan.</p>
            </div>
          ) : (
            <>
              <div className="shrink-0 border-b border-slate-200 dark:border-slate-800 px-5 py-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-bold text-sm text-slate-900 dark:text-white truncate">{activeRoom.customerName}</p>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        customerOnline
                          ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400'
                          : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                      }`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${customerOnline ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
                      {customerOnline ? 'Online' : 'Offline'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 truncate">{activeRoom.customerEmail || activeRoom.roomId}</p>
                </div>
                <span className="hidden sm:inline-flex text-[10px] font-medium text-slate-400 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full">
                  Foto max 10MB · Video max 1 mnt
                </span>
              </div>

              <div ref={messagesContainerRef} className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-3 bg-slate-50/70 dark:bg-slate-950/50">
                {messages.map((m, idx) => {
                  const isSeller = m.senderRole === 'CS' || m.senderRole === 'ADMIN' || m.senderRole === 'SELLER';
                  const productCard = parseProductCard(m.content);
                  if (productCard) {
                    return (
                      <div key={m.id ?? idx} className={`flex ${isSeller ? 'justify-end' : 'justify-start'}`}>
                        <div className="w-64 rounded-2xl overflow-hidden bg-white dark:bg-slate-800 border border-pink-200/80 dark:border-pink-900/40 shadow-sm">
                          {m.attachmentUrl && (
                            <img
                              src={m.attachmentUrl}
                              alt={productCard.name}
                              className="h-36 w-full object-cover bg-slate-100"
                            />
                          )}
                          <div className="p-3 space-y-1">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-pink-600">
                              Produk Ditanyakan
                            </p>
                            <p className="text-xs font-bold text-slate-900 dark:text-white line-clamp-2">
                              {productCard.name}
                            </p>
                            {productCard.price && (
                              <p className="text-sm font-extrabold text-pink-600">{productCard.price}</p>
                            )}
                            {productCard.link && (
                              <a
                                href={productCard.link}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-block mt-1 text-[11px] font-semibold text-pink-600 hover:underline"
                              >
                                Lihat Produk →
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  }
                  return (
                    <div key={m.id ?? idx} className={`flex ${isSeller ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm shadow-xs ${
                          isSeller
                            ? 'bg-linear-to-br from-pink-600 to-rose-500 text-white rounded-br-sm'
                            : 'bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-slate-900 dark:text-white rounded-bl-sm'
                        }`}
                      >
                        {m.content && <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>}
                        {m.attachmentUrl && (
                          <div className="mt-2">
                            {isImageUrl(m.attachmentUrl) ? (
                              <a href={m.attachmentUrl} target="_blank" rel="noreferrer">
                                <img src={m.attachmentUrl} alt="attachment" className="max-w-xs max-h-72 rounded-xl object-cover" />
                              </a>
                            ) : isVideoUrl(m.attachmentUrl) ? (
                              <video src={m.attachmentUrl} controls className="max-w-xs max-h-72 rounded-xl bg-black" />
                            ) : (
                              <a href={m.attachmentUrl} target="_blank" rel="noreferrer" className="text-xs underline">
                                📎 Lihat Lampiran
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <form onSubmit={handleSend} className="shrink-0 border-t border-slate-200 dark:border-slate-800 p-3.5 bg-white dark:bg-slate-900 space-y-2">
                {attachmentError && (
                  <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 px-3 py-1.5 rounded-xl">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{attachmentError}</span>
                  </div>
                )}
                {attachment && (
                  <div className="flex items-center justify-between gap-2 text-xs text-emerald-700 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 px-3 py-1.5 rounded-xl">
                    <span className="truncate font-medium">
                      📎 {attachment.name} ({(attachment.size / 1024 / 1024).toFixed(2)} MB)
                    </span>
                    <button type="button" onClick={() => setAttachment(null)} className="hover:text-red-500">
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <input
                    type="file"
                    id="seller-chat-file"
                    accept="image/*,video/*"
                    className="hidden"
                    onChange={handleFileSelect}
                  />
                  <label
                    htmlFor="seller-chat-file"
                    title="Lampirkan foto (max 10 MB) atau video (max 1 menit)"
                    className="cursor-pointer h-10 w-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-pink-50 hover:text-pink-600 hover:border-pink-200 flex items-center justify-center text-slate-500 transition shrink-0"
                  >
                    <Paperclip className="h-4 w-4" />
                  </label>
                  <Input
                    placeholder="Tulis balasan untuk pelanggan..."
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    className="h-10 rounded-xl"
                  />
                  <Button type="submit" disabled={uploading} className="h-10 rounded-xl bg-pink-600 hover:bg-pink-500 text-white shrink-0 px-4">
                    {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4 mr-1.5" />}
                    {uploading ? '' : 'Kirim'}
                  </Button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
