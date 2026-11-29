// Odat va qaytish: zanjir (streak), nishonlar, maqsadga necha kun qoldi va oy hisoboti.
// Hammasi faqat foydalanuvchi kiritgan ma'lumotdan hisoblanadi: o'ylab topilgan raqam yo'q.
import { addDays, daysBetween, monthLabel, shiftMonth } from './format.js';
import { goalPlan, inRange, periodRange, summarize } from './finance.js';

export const STREAK_STEPS = [3, 7, 14, 30];

// Yozuv bor kun yoki «bugun xarajat bo'lmadi» deb belgilangan kun zanjirni davom ettiradi.
export function activeDays(transactions = [], noSpend = []) {
  const set = new Set();
  for (const t of transactions) if (typeof t?.date === 'string' && t.date) set.add(t.date.slice(0, 10));
  for (const d of noSpend || []) if (typeof d === 'string' && d) set.add(d.slice(0, 10));
  return set;
}

// Bugun hali yozilmagan bo'lsa, zanjir kechagi kundan sanaladi (kun tugamaguncha uzilmaydi).
export function streakInfo(transactions, noSpend, today) {
  const days = activeDays(transactions, noSpend);
  const todayDone = days.has(today);

  let current = 0;
  for (let d = todayDone ? today : addDays(today, -1); days.has(d); d = addDays(d, -1)) current++;

  let best = 0;
  let run = 0;
  let prev = '';
  for (const d of [...days].sort()) {
    run = prev && daysBetween(prev, d) === 1 ? run + 1 : 1;
    if (run > best) best = run;
    prev = d;
  }

  const week = [];
  for (let i = 6; i >= 0; i--) {
    const date = addDays(today, -i);
    week.push({ date, done: days.has(date) });
  }
  return { current, best: Math.max(best, current), todayDone, week };
}

export function badgeList({ transactions = [], goals = [], best = 0 }) {
  const list = STREAK_STEPS.map((n) => ({ id: `streak-${n}`, label: `${n} kun zanjir`, earned: best >= n }));
  const hasTx = transactions.length > 0;
  const progress = goals.map((g) => (g.target > 0 ? g.saved / g.target : 0));
  list.unshift({ id: 'first', label: 'Birinchi yozuv', earned: hasTx });
  list.push(
    { id: 'goal-half', label: 'Maqsad yarmida', earned: progress.some((p) => p >= 0.5) },
    { id: 'goal-done', label: 'Maqsadga yetdingiz', earned: progress.some((p) => p >= 1) },
  );
  return list;
}

export function nextStreakStep(best) {
  return STREAK_STEPS.find((n) => n > best) || null;
}

// Muddati bor, hali tugallanmagan va o'tib ketmagan maqsadlardan eng yaqini.
export function nearestGoal(goals = [], today) {
  let pick = null;
  for (const g of goals) {
    const p = goalPlan(g, today);
    if (p.done || p.overdue || p.noDeadline || !(p.daysLeft > 0)) continue;
    if (!pick || p.daysLeft < pick.plan.daysLeft) pick = { goal: g, plan: p };
  }
  return pick;
}

// Oy hisoboti: oyning dastlabki 5 kunida (oldingi oyda yozuv bo'lsa) tugagan oy, aks holda joriy oy.
export function monthReport(transactions = [], today) {
  const prevRef = shiftMonth(today, -1);
  const prevRange = periodRange('month', prevRef);
  const prevTxs = inRange(transactions, prevRange.from, prevRange.to);
  const finished = Number(today.slice(8, 10)) <= 5 && prevTxs.length > 0;
  const ref = finished ? prevRef : today;
  const range = periodRange('month', ref);
  const s = summarize(inRange(transactions, range.from, range.to));
  const compareRange = periodRange('month', shiftMonth(ref, -1));
  const prev = summarize(inRange(transactions, compareRange.from, compareRange.to));
  const saved = s.income - s.expense;
  const status = s.income <= 0 ? 'noincome' : saved >= 0 ? 'saved' : 'over';
  return {
    finished,
    label: monthLabel(ref),
    income: s.income,
    expense: s.expense,
    saved,
    status,
    top: s.categories[0] || null,
    expenseChange: prev.expense > 0 ? s.expense / prev.expense - 1 : null,
    hasData: s.income > 0 || s.expense > 0,
  };
}

// Ulashish uchun qisqa matn (ism, karta yoki shaxsiy ma'lumot yo'q).
export function reportText(r, fmt) {
  const lines = [`Mizan: ${r.label} ${r.finished ? 'hisoboti' : 'holati'}`];
  if (r.income > 0) lines.push(`Daromad: ${fmt(r.income)}`);
  lines.push(`Xarajat: ${fmt(r.expense)}`);
  if (r.status === 'saved') lines.push(`Tejaldi: ${fmt(r.saved)}`);
  if (r.status === 'over') lines.push(`Ortiqcha sarflandi: ${fmt(-r.saved)}`);
  return lines.join('\n');
}
