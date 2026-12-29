'use client';

import { useEffect, useState, useRef } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { apiClient as api, getApiBaseUrl } from '@/services/api.client';
import { MerchantPortalService, Merchant } from '@/services/merchant.service';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { MessageCircle, Send, RefreshCw } from 'lucide-react';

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
  createdAt?: string;
}

export default function SellerChatPage() {
  const [merchant, setMerchant] = useState<Merchant | null>(null);
  const [rooms, setRooms] = useState<ChatRoomItem[]>([]);
  const [activeRoom, setActiveRoom] = useState<ChatRoomItem | null>(null);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [draft, setDraft] = useState('');
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [customerOnline, setCustomerOnline] = useState(false);
  const stompRef = useRef<Client | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const lastEchoRef = useRef<number>(0);

  useEffect(() => {
    MerchantPortalService.getMyMerchants().then((list) => {
      if (list.length > 0) setMerchant(list[0]);
    });
  }, []);

  const loadRooms = async (merchantId: number) => {
    setLoadingRooms(true);
    try {
      const res: any = await api.get('/v1/chat/rooms', {
        params: { merchantId },
      });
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
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || !activeRoom) return;
    const content = draft.trim();
    const payload = {
      roomId: activeRoom.roomId,
      senderId: merchant?.name || 'Seller',
      senderRole: 'CS',
      content,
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
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <MessageCircle className="h-6 w-6 text-pink-600" /> Chat Pelanggan
          </h1>
          <p className="text-sm text-slate-500">
            Pesan masuk khusus untuk toko {merchant?.name || 'Anda'}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => merchant?.id && loadRooms(merchant.id)}>
          <RefreshCw className="h-4 w-4 mr-1.5" /> Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[320px_minmax(0,1fr)] gap-4 min-h-[65vh]">
        {/* Room List */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-2 overflow-y-auto max-h-[70vh]">
          {loadingRooms ? (
            <p className="text-xs text-slate-400 text-center py-8">Memuat percakapan...</p>
          ) : rooms.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-8">
              Belum ada pesan pelanggan untuk toko ini.
            </p>
          ) : (
            rooms.map((r) => (
              <button
                key={r.roomId}
                type="button"
                onClick={() => setActiveRoom(r)}
                className={`w-full text-left p-3 rounded-xl transition border ${
                  activeRoom?.roomId === r.roomId
                    ? 'bg-pink-50 border-pink-200 dark:bg-pink-950/30 dark:border-pink-900'
                    : 'border-transparent hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <p className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                  {r.customerName}
                </p>
                <p className="text-xs text-slate-500 truncate mt-0.5">{r.lastMessage}</p>
              </button>
            ))
          )}
        </div>

        {/* Chat Area */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col overflow-hidden max-h-[70vh]">
          {!activeRoom ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400">
              <MessageCircle className="h-10 w-10 mb-2 opacity-40" />
              <p className="text-sm">Pilih percakapan di sebelah kiri untuk membalas pelanggan.</p>
            </div>
          ) : (
            <>
              <div className="border-b border-slate-200 dark:border-slate-800 px-5 py-3.5">
                <div className="flex items-center gap-2">
                  <p className="font-bold text-sm text-slate-900 dark:text-white">{activeRoom.customerName}</p>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      customerOnline
                        ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400'
                        : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        customerOnline ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
                      }`}
                    />
                    {customerOnline ? 'Online' : 'Offline'}
                  </span>
                </div>
                <p className="text-xs text-slate-500">{activeRoom.customerEmail || activeRoom.roomId}</p>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/50 dark:bg-slate-950/50">
                {messages.map((m, idx) => {
                  const isSeller = m.senderRole === 'CS' || m.senderRole === 'ADMIN' || m.senderRole === 'SELLER';
                  return (
                    <div key={m.id ?? idx} className={`flex ${isSeller ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm ${
                          isSeller
                            ? 'bg-pink-600 text-white rounded-br-sm'
                            : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-bl-sm'
                        }`}
                      >
                        {m.content}
                      </div>
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </div>
              <form onSubmit={handleSend} className="border-t border-slate-200 dark:border-slate-800 p-3 flex gap-2">
                <Input
                  placeholder="Tulis balasan untuk pelanggan..."
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                />
                <Button type="submit" className="bg-pink-600 hover:bg-pink-500 text-white shrink-0">
                  <Send className="h-4 w-4 mr-1.5" /> Kirim
                </Button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
