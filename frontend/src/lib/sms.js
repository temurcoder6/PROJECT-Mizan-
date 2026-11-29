// Bank SMS yoki bildirishnomasidan xarajat/daromadni ajratib oladi. Faqat brauzerda, serverga yuborilmaydi.
// Aniqlab bo'lmasa null qaytaradi: foydalanuvchi qo'lda kiritadi.
import { guessCategory } from './categories.js';

const CURRENCY = String.raw`(?:uzs|so['’‘ʻ\`]?m|sum|сум)`;
const AMOUNT_SRC = String.raw`(\d[\d\s.,]*)\s*${CURRENCY}\b`;
const AMOUNT_RX = new RegExp(AMOUNT_SRC, 'gi');
const HAS_AMOUNT_RX = new RegExp(AMOUNT_SRC, 'i');
const BALANCE_RX = /(balans|balance|qoldiq|ostatok|остаток|баланс|dostup)/i;
const INCOME_RX = /(popolnen|postuplen|zachisl|пополнен|поступлен|зачисл|kirim|tushdi|kelib tushdi|oylik|maosh|salary|perevod na kartu|p2p\s*\+|income|credit(ed)?\b)/i;
const EXPENSE_RX = /(pokupka|oplata|spisan|snyatie|vydacha|покупка|оплата|списан|снятие|to['’‘ʻ`]?lov|chiqim|xarid|purchase|payment|debit|withdraw|perevod s karty)/i;
const SKIP_PART_RX = /(karta|card|humo|uzcard|visa|master|balans|balance|qoldiq|ostatok|\*{2,}|\d{2}[:.]\d{2}|^\d+$)/i;
const LABEL_RX = /^(pokupka|oplata|spisanie|snyatie|popolnenie|postuplenie|to['’‘ʻ`]?lov|chiqim|kirim|xarid|purchase|payment|debit|credit|покупка|оплата|списание|пополнение)\s*:?\s*/i;

export function parseAmount(raw) {
  let s = String(raw || '').replace(/\s+/g, '');
  if (!s) return 0;
  // oxirgi ".00" yoki ",50" kasr qismini tashlaymiz, qolgan ajratgichlar ming ajratgichi
  s = s.replace(/[.,]\d{1,2}$/, '').replace(/[.,]/g, '');
  const n = Number(s);
  return Number.isFinite(n) && n > 0 && n < 1e12 ? Math.round(n) : 0;
}

export function parseBankSms(text) {
  const src = String(text || '').slice(0, 800).trim();
  if (src.length < 8) return null;

  let amount = 0;
  let amountEnd = 0;
  for (const m of src.matchAll(AMOUNT_RX)) {
    const before = src.slice(Math.max(0, m.index - 14), m.index);
    if (BALANCE_RX.test(before)) continue;
    const value = parseAmount(m[1]);
    if (value > 0) {
      amount = value;
      amountEnd = m.index + m[0].length;
      break;
    }
  }
  if (!amount) return null;

  const income = INCOME_RX.test(src);
  const expense = EXPENSE_RX.test(src);
  if (!income && !expense) return null;
  const type = income && !expense ? 'income' : 'expense';

  const parts = src
    .slice(amountEnd)
    .split(/[,;\n|]/)
    .map((p) => p.trim())
    .filter(Boolean);
  const labelBefore = src.slice(0, amountEnd).split(/[,;\n|]/);
  const candidates = [...parts, ...labelBefore.map((p) => p.replace(LABEL_RX, '').trim())];
  const merchant = candidates.find((p) => p.length >= 3 && /[a-zа-яё]{3}/i.test(p) && !SKIP_PART_RX.test(p) && !HAS_AMOUNT_RX.test(p) && !/^\d/.test(p));

  const title = (merchant || '').replace(LABEL_RX, '').slice(0, 40).trim();
  return { type, amount, title, category: guessCategory(`${title} ${src}`, type) };
}
