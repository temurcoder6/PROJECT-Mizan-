import { useEffect, useMemo, useRef, useState } from 'react';
import { Camera, Check, Loader2, MessageSquareText, Plus, Undo2 } from 'lucide-react';
import { api } from '../lib/api';
import { EXPENSE_CATEGORIES, categoryLabel, matchCategory } from '../lib/categories';
import { formatDigitsInput, money, parseDigits, todayISO } from '../lib/format';
import { parseBankSms } from '../lib/sms';
import { normalize } from '../lib/text';
import { useStore } from '../store';
import { Button, Card, CardTitle, MoneyInput, inputCls } from './ui';

const SELECTABLE_CATEGORIES = EXPENSE_CATEGORIES.filter((c) => c.id !== 'kunjami');

const QUICK_PRESETS = [
  { title: 'Non', amount: 5000, category: 'oziq' },
  { title: "Yo'lkira", amount: 2000, category: 'transport' },
  { title: 'Taksi', amount: 15000, category: 'transport' },
  { title: 'Tushlik', amount: 35000, category: 'oziq' },
  { title: 'Kofe', amount: 18000, category: 'oziq' },
];

export default function QuickEntry() {
  const { transactions, actions } = useStore();
  const [amount, setAmount] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('oziq');
  const [showTitle, setShowTitle] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [hint, setHint] = useState('');
  const [toast, setToast] = useState(null);
  const [smsOpen, setSmsOpen] = useState(false);
  const [sms, setSms] = useState('');
  const timer = useRef(null);
  const inputRef = useRef(null);
  const receiptRef = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const { repeats, method } = useMemo(() => {
    const exp = transactions.filter((t) => t.type === 'expense' && t.category !== 'kunjami').sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    const names = new Set();
    const repeats = [];
    for (const t of exp) {
      const k = normalize(t.title);
      if (k && !names.has(k) && repeats.length < 3) {
        names.add(k);
        repeats.push({ title: t.title, amount: t.amount, category: t.category });
      }
    }
    return { repeats, method: exp[0]?.method || 'naqd' };
  }, [transactions]);

  const value = parseDigits(amount);
  const parsedSms = useMemo(() => (sms.trim() ? parseBankSms(sms) : null), [sms]);

  const saveSms = () => {
    if (!parsedSms) return;
    const t = {
      type: parsedSms.type,
      title: parsedSms.title || categoryLabel(parsedSms.category),
      amount: parsedSms.amount,
      category: parsedSms.category,
      date: todayISO(),
      method: 'karta',
      planned: true,
      note: '',
    };
    const id = actions.addTx(t);
    setToast({ id, text: `${t.title} · ${money(t.amount)}` });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 7000);
    setSms('');
    setSmsOpen(false);
  };

  const save = ({ category: catId, name, sum }) => {
    const t = {
      type: 'expense',
      title: (name || '').trim() || categoryLabel(catId),
      amount: sum,
      category: catId,
      date: todayISO(),
      method,
      planned: true,
      note: '',
    };
    const id = actions.addTx(t);
    setToast({ id, text: `${t.title} · ${money(sum)}` });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 7000);
    setAmount('');
    setTitle('');
    setHint('');
    inputRef.current?.focus();
  };

  const submitQuick = (e) => {
    e?.preventDefault();
    if (value <= 0) return setHint('Avval summani kiriting.');
    const typed = title.trim();
    const fromName = typed ? matchCategory(typed, 'expense') : null;
    save({ category: typed && fromName ? fromName : category, name: typed, sum: value });
  };

  const onScanReceipt = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !file.type.startsWith('image/')) return;
    if (file.size > 6 * 1024 * 1024) {
      setHint("Chek rasmi 6 MB dan kichik bo'lishi kerak.");
      return;
    }
    setScanning(true);
    setHint('');
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await api.scanReceipt({ imageBase64: String(reader.result || ''), mimeType: file.type || 'image/jpeg' });
        if (res?.ok && res.amount > 0) {
          setAmount(formatDigitsInput(res.amount));
          setTitle(res.title || '');
          setShowTitle(true);
          if (SELECTABLE_CATEGORIES.some((c) => c.id === res.category)) setCategory(res.category);
          setHint(`Chek o'qildi: ${res.title} (${money(res.amount)}). «Saqlash» ni bosing.`);
        } else {
          setHint("Chekdan summani aniqlab bo'lmadi, qo'lda kiriting.");
        }
      } catch {
        setHint("Chek skanerlashda server bilan bog'lanib bo'lmadi.");
      }
      setScanning(false);
    };
    reader.readAsDataURL(file);
  };

  return (
    <Card>
      <CardTitle icon={Plus}>Tez kiritish</CardTitle>

      <form onSubmit={submitQuick} className="space-y-2.5">
        <MoneyInput
          ref={inputRef}
          className={`${inputCls} text-lg font-semibold`}
          placeholder="Summa, masalan 12 000"
          aria-label="Xarajat summasi"
          value={amount}
          onChange={(v) => {
            setAmount(v);
            setHint('');
          }}
        />

        {showTitle ? (
          <input className={inputCls} placeholder="Nomi (ixtiyoriy, masalan: kofe)" value={title} onChange={(e) => setTitle(e.target.value)} />
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => setShowTitle(true)} className="text-xs font-semibold text-plaster/55 hover:text-plaster">
              + Nom yozish (ixtiyoriy)
            </button>
            <input ref={receiptRef} type="file" accept="image/*" className="hidden" onChange={onScanReceipt} />
            <button
              type="button"
              disabled={scanning}
              onClick={() => receiptRef.current?.click()}
              className="inline-flex items-center gap-1 text-xs font-semibold text-turq-soft hover:underline disabled:opacity-50"
            >
              {scanning ? <><Loader2 className="size-3.5 animate-spin" /> Chek o'qilmoqda...</> : <><Camera className="size-3.5" /> Chekni AI skanerlash</>}
            </button>
            <button
              type="button"
              aria-expanded={smsOpen}
              onClick={() => setSmsOpen((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-turq-soft hover:underline"
            >
              <MessageSquareText className="size-3.5" /> Bank SMS joylash
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          <select
            aria-label="Xarajat toifasi"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={`${inputCls} flex-1 min-w-[160px]`}
          >
            {SELECTABLE_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.uz}
              </option>
            ))}
          </select>
          <Button type="submit" className="shrink-0">
            <Plus className="size-4" /> Saqlash
          </Button>
        </div>
      </form>

      {smsOpen && (
        <div className="mt-3 space-y-2">
          <textarea
            className={`${inputCls} min-h-20 resize-none text-sm`}
            placeholder="Bank SMS yoki bildirishnomani shu yerga joylang"
            aria-label="Bank SMS matni"
            maxLength={800}
            rows={3}
            value={sms}
            onChange={(e) => setSms(e.target.value)}
          />
          {sms.trim() && !parsedSms && <p className="text-xs text-[#F2C46B]">Summani aniqlab bo'lmadi, yuqoridan qo'lda kiriting.</p>}
          {parsedSms && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-turq/30 bg-turq/10 px-3 py-2 text-sm text-plaster/90">
              <span>
                {parsedSms.type === 'income' ? 'Kirim' : 'Xarajat'} · {parsedSms.title || categoryLabel(parsedSms.category)} · <b>{money(parsedSms.amount)}</b>
              </span>
              <Button size="sm" onClick={saveSms}>
                <Plus className="size-3.5" /> Saqlash
              </Button>
            </div>
          )}
        </div>
      )}

      {repeats.length > 0 && (
        <div className="mt-3">
          <p className="mb-1.5 text-[11px] font-semibold tracking-wide text-plaster/45 uppercase">Tezkor takrorlash</p>
          <div className="flex flex-wrap gap-1.5">
            {repeats.map((r) => (
              <button
                key={r.title}
                type="button"
                onClick={() => save({ category: r.category, name: r.title, sum: value > 0 ? value : r.amount })}
                className="rounded-xl border border-plaster/12 bg-[#071633] px-2.5 py-1 text-xs text-plaster/80 transition hover:border-ochre/40 hover:text-plaster"
              >
                {r.title} · {money(value > 0 ? value : r.amount)}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="mt-3">
        <p className="mb-1.5 text-[11px] font-semibold tracking-wide text-plaster/45 uppercase">1 bosishda tezkor shablonlar</p>
        <div className="flex flex-wrap gap-1.5">
          {QUICK_PRESETS.map((p) => (
            <button
              key={p.title}
              type="button"
              onClick={() => {
                const now = Date.now();
                if (now - (window.__mizanPresetAt || 0) < 700) return;
                window.__mizanPresetAt = now;
                save({ category: p.category, name: p.title, sum: p.amount });
              }}
              className="rounded-xl border border-turq/25 bg-turq/10 px-2.5 py-1 text-xs font-medium text-plaster/90 transition hover:border-turq/60 hover:bg-turq/20"
            >
              + {p.title} · {money(p.amount)}
            </button>
          ))}
        </div>
      </div>

      {hint && <p className="mt-2 text-sm text-[#F2C46B]">{hint}</p>}
      {toast && (
        <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-turq/30 bg-turq/15 px-3 py-2 text-sm text-turq-soft" role="status">
          <span className="flex items-center gap-2">
            <Check className="size-4" /> Saqlandi: {toast.text}
          </span>
          <button
            type="button"
            className="flex items-center gap-1 font-semibold text-plaster underline"
            onClick={() => {
              actions.deleteTx(toast.id);
              setToast(null);
            }}
          >
            <Undo2 className="size-3.5" /> Bekor qilish
          </button>
        </div>
      )}
    </Card>
  );
}
