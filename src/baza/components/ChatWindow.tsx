import { Fragment, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, ImagePlus, Loader2, Mic, Send, Square, Trash2, Lock } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { cn } from '@/lib/utils';
import { useBazaT } from '@/baza/i18n';
import { Avatar, formatChatDay } from '@/baza/components/bits';
import { MessageBubble } from '@/baza/components/MessageBubble';
import {
  fetchMessages,
  markConversationRead,
  sendMediaMessage,
  sendTextMessage,
  signMediaPaths,
} from '@/baza/api';
import type { BazaMessage } from '@/baza/types';

interface Person {
  name: string;
  avatar: string | null;
}

export function ChatWindow({
  conversationId,
  me,
  other,
  otherSubtitle,
  onBack,
  headerAction,
}: {
  conversationId: string;
  me: Person & { id: string };
  other: Person;
  otherSubtitle?: string | null;
  onBack?: () => void;
  headerAction?: ReactNode;
}) {
  const { t } = useBazaT();
  const [messages, setMessages] = useState<BazaMessage[]>([]);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const upsert = useCallback((m: BazaMessage) => {
    setMessages((prev) => {
      const i = prev.findIndex((x) => x.id === m.id);
      if (i === -1) return [...prev, m].sort((a, b) => a.created_at.localeCompare(b.created_at));
      const copy = prev.slice();
      copy[i] = m;
      return copy;
    });
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setMessages([]);
    fetchMessages(conversationId)
      .then((rows) => {
        if (!cancelled) setMessages(rows);
        // Opening the chat clears the unread badge on both dashboards.
        markConversationRead(conversationId);
      })
      .catch(() => {
        if (!cancelled) setError(t('genericError'));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    const channel = supabase
      .channel(`baza-conv-${conversationId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'baza_messages', filter: `conversation_id=eq.${conversationId}` },
        (payload) => {
          const m = payload.new as BazaMessage;
          upsert(m);
          if (m.sender_id !== me.id) markConversationRead(conversationId);
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'baza_messages', filter: `conversation_id=eq.${conversationId}` },
        (payload) => upsert(payload.new as BazaMessage)
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'baza_conversations', filter: `id=eq.${conversationId}` },
        () => {
          // The other side read our messages: refresh local rows so the ticks update live.
          fetchMessages(conversationId).then((rows) => {
            if (!cancelled) setMessages(rows);
          }).catch(() => undefined);
        }
      )
      .subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, [conversationId, me.id, upsert, t]);

  useEffect(() => {
    const missing = messages
      .map((m) => m.media_path)
      .filter((p): p is string => Boolean(p) && !urls[p as string]);
    if (missing.length === 0) return;
    signMediaPaths(missing)
      .then((signed) => setUrls((u) => ({ ...u, ...signed })))
      .catch(() => undefined);
  }, [messages, urls]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length]);

  const run = async (fn: () => Promise<BazaMessage>) => {
    setBusy(true);
    setError(null);
    try {
      upsert(await fn());
    } catch (err) {
      setError(err instanceof Error && err.message === 'FILE_TOO_LARGE' ? t('fileTooLarge') : t('sendFailed'));
    } finally {
      setBusy(false);
    }
  };

  const sendText = async () => {
    const body = text.trim();
    if (!body || busy) return;
    setText('');
    await run(() => sendTextMessage(conversationId, body.slice(0, 4000)));
  };

  const onPhoto = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    await run(() => sendMediaMessage(conversationId, file, 'image', undefined, file.name));
  };

  return (
    <div className="flex h-full min-h-0 flex-col bg-[#EEF3EF]">
      <header className="flex items-center gap-3 border-b border-gray-200 bg-white px-3 py-2.5 sm:px-4">
        {onBack ? (
          <button
            onClick={onBack}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 lg:hidden"
            aria-label={t('back')}
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
        ) : null}
        <Avatar name={other.name} src={other.avatar} size={40} />
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-sm font-semibold text-dark-900">{other.name}</p>
          {otherSubtitle ? <p className="truncate text-xs text-gray-500">{otherSubtitle}</p> : null}
        </div>
        {headerAction}
      </header>

      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto px-3 py-4 sm:px-6">
        <p className="mx-auto mb-3 flex w-fit items-center gap-1.5 rounded-lg bg-amber-50 px-3 py-1.5 text-center text-[11px] text-amber-800">
          <Lock className="h-3 w-3" /> {t('privacyNote')}
        </p>
        {loading ? (
          <div className="flex justify-center py-10">
            <Loader2 className="h-6 w-6 animate-spin text-primary-400" />
          </div>
        ) : null}
        {messages.map((m, i) => {
          const prev = messages[i - 1];
          const newDay = !prev || prev.created_at.slice(0, 10) !== m.created_at.slice(0, 10);
          const mine = m.sender_id === me.id;
          const firstOfGroup = newDay || !prev || prev.sender_id !== m.sender_id;
          return (
            <Fragment key={m.id}>
              {newDay ? (
                <div className="flex justify-center py-2">
                  <span className="rounded-full bg-white/80 px-3 py-1 text-[11px] font-medium text-gray-500 shadow-sm">
                    {formatChatDay(m.created_at, t)}
                  </span>
                </div>
              ) : null}
              <MessageBubble
                message={m}
                mine={mine}
                mediaUrl={m.media_path ? urls[m.media_path] : undefined}
                senderName={mine ? me.name : other.name}
                senderAvatar={mine ? me.avatar : other.avatar}
                showSender={firstOfGroup && !mine}
              />
            </Fragment>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {error ? <p className="bg-red-50 px-4 py-2 text-xs font-medium text-red-700">{error}</p> : null}

      <Composer
        text={text}
        setText={setText}
        busy={busy}
        onSend={sendText}
        onPickPhoto={() => fileRef.current?.click()}
        onVoice={(blob, secs) => run(() => sendMediaMessage(conversationId, blob, 'voice', secs))}
        onMicError={() => setError(t('micDenied'))}
      />
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        onChange={(e) => {
          onPhoto(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
    </div>
  );
}

function pickMime(): string {
  const options = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
  for (const o of options) if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(o)) return o;
  return '';
}

function Composer({
  text,
  setText,
  busy,
  onSend,
  onPickPhoto,
  onVoice,
  onMicError,
}: {
  text: string;
  setText: (v: string) => void;
  busy: boolean;
  onSend: () => void;
  onPickPhoto: () => void;
  onVoice: (blob: Blob, seconds: number) => void;
  onMicError: () => void;
}) {
  const { t } = useBazaT();
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const cancelledRef = useRef(false);
  const startedRef = useRef(0);

  useEffect(() => {
    if (!recording) return;
    const id = window.setInterval(() => {
      const s = Math.floor((Date.now() - startedRef.current) / 1000);
      setSeconds(s);
      if (s >= 300) recorderRef.current?.stop();
    }, 250);
    return () => window.clearInterval(id);
  }, [recording]);

  useEffect(() => () => recorderRef.current?.stream.getTracks().forEach((tr) => tr.stop()), []);

  const start = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = pickMime();
      const rec = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      chunksRef.current = [];
      cancelledRef.current = false;
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      rec.onstop = () => {
        stream.getTracks().forEach((tr) => tr.stop());
        setRecording(false);
        const secs = (Date.now() - startedRef.current) / 1000;
        if (cancelledRef.current || chunksRef.current.length === 0) return;
        const type = (rec.mimeType || mime || 'audio/webm').split(';')[0];
        onVoice(new Blob(chunksRef.current, { type }), secs);
      };
      recorderRef.current = rec;
      startedRef.current = Date.now();
      setSeconds(0);
      rec.start();
      setRecording(true);
    } catch {
      onMicError();
    }
  };

  const stop = (cancel: boolean) => {
    cancelledRef.current = cancel;
    recorderRef.current?.stop();
  };

  const mm = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

  if (recording) {
    return (
      <div className="flex items-center gap-3 border-t border-gray-200 bg-white px-3 py-3">
        <button
          onClick={() => stop(true)}
          className="flex h-11 w-11 items-center justify-center rounded-full text-red-500 hover:bg-red-50"
          aria-label={t('cancel')}
        >
          <Trash2 className="h-5 w-5" />
        </button>
        <div className="flex flex-1 items-center gap-2 text-sm font-medium text-dark-900">
          <span className="relative flex h-3 w-3">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-red-500" />
          </span>
          {t('recording')} {mm}
        </div>
        <button
          onClick={() => stop(false)}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-primary-400 text-white shadow hover:bg-primary-500"
          aria-label={t('sendVoice')}
        >
          <Square className="h-4 w-4 fill-current" />
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-end gap-2 border-t border-gray-200 bg-white px-3 py-3">
      <button
        onClick={onPickPhoto}
        disabled={busy}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-gray-500 transition-colors hover:bg-primary-50 hover:text-primary-600"
        aria-label={t('attachPhoto')}
        title={t('attachPhoto')}
      >
        <ImagePlus className="h-5 w-5" />
      </button>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            onSend();
          }
        }}
        rows={1}
        maxLength={4000}
        placeholder={t('typeMessage')}
        className="max-h-32 min-h-[44px] flex-1 resize-none rounded-2xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-dark-900 placeholder-gray-400 focus:border-primary-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-400/30"
      />
      {text.trim() ? (
        <button
          onClick={onSend}
          disabled={busy}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary-400 text-white shadow transition hover:bg-primary-500"
          aria-label={t('send')}
        >
          {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
        </button>
      ) : (
        <button
          onClick={start}
          disabled={busy}
          className={cn(
            'flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary-400 text-white shadow transition hover:bg-primary-500'
          )}
          aria-label={t('recordVoice')}
          title={t('recordVoice')}
        >
          {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Mic className="h-5 w-5" />}
        </button>
      )}
    </div>
  );
}
