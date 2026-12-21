import { useState } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, Loader2, X } from 'lucide-react';
import { useBazaT } from '@/baza/i18n';
import { Avatar, StarInput } from '@/baza/components/bits';
import { submitReview } from '@/baza/api';

export interface RateTarget {
  id: string;
  full_name: string;
  avatar_url: string | null;
}

/**
 * Rating dialog. When `reminder` is set it shows Skip / Rate later (logout flow);
 * otherwise only a close button.
 */
export function RateModal({
  target,
  reminder = false,
  onDone,
  onSkip,
  onLater,
}: {
  target: RateTarget;
  reminder?: boolean;
  onDone: () => void;
  onSkip?: () => void;
  onLater?: () => void;
}) {
  const { t } = useBazaT();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const submit = async () => {
    if (!rating) return;
    setBusy(true);
    setError(null);
    try {
      await submitReview(target.id, rating, comment.slice(0, 1000));
      setDone(true);
      window.setTimeout(onDone, 1200);
    } catch {
      setError(t('genericError'));
    } finally {
      setBusy(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-dark-950/60 p-4 backdrop-blur-sm animate-fade-in">
      <div role="dialog" aria-modal="true" className="relative w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl sm:p-8 animate-fade-up">
        {!reminder ? (
          <button
            onClick={onDone}
            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100"
            aria-label={t('cancel')}
          >
            <X className="h-5 w-5" />
          </button>
        ) : null}

        {done ? (
          <div className="flex flex-col items-center py-6 text-center">
            <CheckCircle2 className="h-14 w-14 text-primary-400" />
            <p className="mt-4 font-display text-lg font-semibold text-dark-900">{t('thanksRating')}</p>
          </div>
        ) : (
          <div className="flex flex-col items-center text-center">
            <Avatar name={target.full_name} src={target.avatar_url} size={72} className="ring-4 ring-primary-50" />
            <h2 className="mt-4 font-display text-xl font-bold text-dark-900">{t('rateTitle')}</h2>
            <p className="mt-2 text-sm leading-relaxed text-gray-500">{t('rateIntro', { name: target.full_name })}</p>
            <div className="mt-5">
              <StarInput value={rating} onChange={setRating} />
            </div>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
              maxLength={1000}
              placeholder={t('writeReview')}
              className="input mt-5 resize-none text-left"
            />
            {error ? <p className="error-text mt-2">{error}</p> : null}
            <button onClick={submit} disabled={!rating || busy} className="btn btn-primary mt-5 w-full disabled:opacity-50">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {t('submit')}
            </button>
            {reminder ? (
              <div className="mt-3 grid w-full grid-cols-2 gap-3">
                <button onClick={onLater} className="btn btn-outline">{t('rateLater')}</button>
                <button onClick={onSkip} className="btn btn-secondary">{t('skip')}</button>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
