import { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { api } from '../lib/api';
import { Button, Card, CardTitle } from './ui';

const KEY = 'mizan.deviceId';

function deviceId() {
  try {
    let id = localStorage.getItem(KEY);
    if (!id || id.length < 16) {
      id = (crypto.randomUUID ? crypto.randomUUID() : `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`).replace(/-/g, '');
      localStorage.setItem(KEY, id);
    }
    return id;
  } catch {
    return '';
  }
}

// Foydalanuvchi bahosi: 1–5 yulduz va ixtiyoriy izoh. Bir qurilma bir baho beradi, keyin o'zgartirishi mumkin.
export function RateCard() {
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState('');
  const [state, setState] = useState('idle');

  const send = async () => {
    if (!stars) return;
    setState('sending');
    try {
      await api.rate({ stars, comment, deviceId: deviceId() });
      setState('done');
    } catch {
      setState('error');
    }
  };

  return (
    <Card>
      <CardTitle icon={Star}>Mizanni baholang</CardTitle>
      {state === 'done' ? (
        <p className="text-sm text-turq-soft">Rahmat! Bahoyingiz qabul qilindi.</p>
      ) : (
        <>
          <div className="flex gap-1.5" role="radiogroup" aria-label="Baho">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={stars === n}
                aria-label={`${n} yulduz`}
                onClick={() => setStars(n)}
                className="p-1"
              >
                <Star className={`size-7 ${n <= stars ? 'fill-ochre text-ochre' : 'text-plaster/35'}`} aria-hidden />
              </button>
            ))}
          </div>
          <textarea
            className="mt-3 w-full rounded-xl border border-plaster/14 bg-[#061228] p-2.5 text-sm text-plaster placeholder:text-plaster/40"
            rows={2}
            maxLength={200}
            placeholder="Fikringiz (ixtiyoriy)"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
          <div className="mt-3 flex items-center gap-3">
            <Button size="sm" onClick={send} disabled={!stars || state === 'sending'}>
              Yuborish
            </Button>
            {state === 'error' && <span className="text-xs text-rose-300">Yuborib bo'lmadi, keyinroq urinib ko'ring.</span>}
          </div>
        </>
      )}
    </Card>
  );
}

// Hakamlar uchun: umumiy natija (faqat haqiqiy baholar).
export function RatingSummaryCard() {
  const [data, setData] = useState(null);
  useEffect(() => {
    let alive = true;
    api.ratings().then((r) => alive && setData(r)).catch(() => alive && setData(null));
    return () => {
      alive = false;
    };
  }, []);
  if (!data || data.count === 0) return null;
  const max = Math.max(1, ...Object.values(data.byStars));
  return (
    <Card>
      <CardTitle icon={Star}>Foydalanuvchilar bahosi</CardTitle>
      <div className="flex items-end gap-3">
        <p className="font-display text-4xl leading-none font-semibold text-plaster tabular-nums">{data.average}</p>
        <p className="pb-0.5 text-sm text-plaster/70">/ 5 · {data.count} ta baho</p>
      </div>
      <ul className="mt-3 space-y-1.5">
        {[5, 4, 3, 2, 1].map((n) => (
          <li key={n} className="flex items-center gap-2 text-xs text-plaster/70">
            <span className="w-4 tabular-nums">{n}</span>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#061228]">
              <div className="h-full rounded-full bg-ochre" style={{ width: `${(data.byStars[n] / max) * 100}%` }} />
            </div>
            <span className="w-6 text-right tabular-nums">{data.byStars[n]}</span>
          </li>
        ))}
      </ul>
      {data.comments.length > 0 && (
        <ul className="mt-4 space-y-2 text-sm text-plaster/80">
          {data.comments.slice(0, 5).map((c) => (
            <li key={c.at} className="rounded-xl border border-plaster/12 bg-plaster/5 px-3 py-2">
              <span className="text-ochre">{'★'.repeat(c.stars)}</span> {c.comment}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
