import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, CheckCheck, Loader2, Mic, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useBazaT } from '@/baza/i18n';
import { Avatar, formatChatTime } from '@/baza/components/bits';
import type { BazaMessage } from '@/baza/types';

export function MessageBubble({
  message,
  mine,
  mediaUrl,
  senderName,
  senderAvatar,
  showSender,
}: {
  message: BazaMessage;
  mine: boolean;
  mediaUrl: string | undefined;
  senderName: string;
  senderAvatar: string | null;
  showSender: boolean;
}) {
  const { t } = useBazaT();
  const [zoom, setZoom] = useState(false);

  return (
    <div className={cn('flex items-end gap-2', mine ? 'justify-end' : 'justify-start')}>
      {!mine ? (
        <div className="w-8 shrink-0">{showSender ? <Avatar name={senderName} src={senderAvatar} size={32} /> : null}</div>
      ) : null}
      <div
        className={cn(
          'relative max-w-[78%] rounded-2xl px-3 py-2 shadow-sm sm:max-w-[65%]',
          mine ? 'rounded-br-md bg-primary-100 text-dark-900' : 'rounded-bl-md bg-white text-dark-900'
        )}
      >
        {showSender ? (
          <p className={cn('mb-0.5 text-xs font-semibold', mine ? 'text-primary-800' : 'text-primary-600')}>
            {senderName}
          </p>
        ) : null}

        {message.kind === 'text' ? (
          <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{message.body}</p>
        ) : null}

        {message.kind === 'image' ? (
          mediaUrl ? (
            <button type="button" onClick={() => setZoom(true)} className="block overflow-hidden rounded-xl">
              <img
                src={mediaUrl}
                alt={`${t('photo')} — ${senderName}`}
                loading="lazy"
                className="max-h-72 w-full min-w-[160px] object-cover transition-transform hover:scale-[1.02]"
              />
            </button>
          ) : (
            <div className="flex h-40 w-56 items-center justify-center rounded-xl bg-gray-100">
              <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
            </div>
          )
        ) : null}

        {message.kind === 'voice' ? (
          <div className="flex min-w-[220px] items-center gap-2 py-1">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-400 text-white">
              <Mic className="h-4 w-4" />
            </span>
            {mediaUrl ? (
              <audio controls preload="metadata" src={mediaUrl} className="h-9 w-full max-w-[240px]" aria-label={t('voiceNote')} />
            ) : (
              <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
            )}
          </div>
        ) : null}

        <p className="mt-1 flex items-center justify-end gap-1 text-[11px] text-gray-500">
          {formatChatTime(message.created_at)}
          {mine ? (
            message.read_at ? (
              <CheckCheck className="h-3.5 w-3.5 text-sky-500" aria-label={t('read')} />
            ) : (
              <Check className="h-3.5 w-3.5" aria-label={t('sent')} />
            )
          ) : null}
        </p>
      </div>

      {zoom && mediaUrl
        ? createPortal(
            <div
              className="fixed inset-0 z-[100] flex items-center justify-center bg-dark-950/90 p-4"
              onClick={() => setZoom(false)}
              role="dialog"
              aria-modal="true"
            >
              <button
                onClick={() => setZoom(false)}
                className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
                aria-label="Close"
              >
                <X className="h-6 w-6" />
              </button>
              <img src={mediaUrl} alt={t('photo')} className="max-h-[90vh] max-w-full rounded-xl object-contain" />
            </div>,
            document.body
          )
        : null}
    </div>
  );
}
