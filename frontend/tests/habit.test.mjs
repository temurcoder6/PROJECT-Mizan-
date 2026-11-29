import assert from 'node:assert/strict';
import { test } from 'node:test';
import { badgeList, monthReport, nearestGoal, nextStreakStep, reportText, streakInfo } from '../src/lib/habit.js';
import { parseAmount, parseBankSms } from '../src/lib/sms.js';
import { computeAlerts } from '../src/lib/watch.js';
import { addDays } from '../src/lib/format.js';
import { voiceKeyFor } from '../src/lib/sound.js';
import { existsSync } from 'node:fs';

const TODAY = '2026-11-26';
const tx = (date, o = {}) => ({ id: `t${date}${o.amount || ''}${o.type || ''}`, type: 'expense', title: 'x', amount: 1000, category: 'oziq', date, method: 'naqd', ...o });

test('zanjir: ketma-ket kunlar sanaladi, bugun yozilmagan bo\'lsa kechadan', () => {
  const txs = [tx(TODAY), tx(addDays(TODAY, -1)), tx(addDays(TODAY, -2)), tx(addDays(TODAY, -5))];
  const s = streakInfo(txs, [], TODAY);
  assert.equal(s.current, 3);
  assert.equal(s.todayDone, true);
  const noToday = streakInfo(txs.slice(1), [], TODAY);
  assert.equal(noToday.current, 2);
  assert.equal(noToday.todayDone, false);
});

test('zanjir: kun uzilsa nolga tushadi, eng uzun zanjir saqlanadi', () => {
  const txs = [tx(addDays(TODAY, -4)), tx(addDays(TODAY, -5)), tx(addDays(TODAY, -6)), tx(addDays(TODAY, -7))];
  const s = streakInfo(txs, [], TODAY);
  assert.equal(s.current, 0);
  assert.equal(s.best, 4);
});

test('zanjir: «xarajat bo\'lmadi» belgisi kunni sanaydi; bo\'sh ma\'lumotda xato yo\'q', () => {
  assert.equal(streakInfo([], [TODAY, addDays(TODAY, -1)], TODAY).current, 2);
  const empty = streakInfo([], [], TODAY);
  assert.equal(empty.current, 0);
  assert.equal(empty.best, 0);
  assert.equal(empty.week.length, 7);
});

test('nishonlar va keyingi qadam', () => {
  const list = badgeList({ transactions: [tx(TODAY)], goals: [{ target: 100, saved: 60 }], best: 7 });
  const earned = Object.fromEntries(list.map((b) => [b.id, b.earned]));
  assert.equal(earned.first, true);
  assert.equal(earned['streak-7'], true);
  assert.equal(earned['streak-14'], false);
  assert.equal(earned['goal-half'], true);
  assert.equal(earned['goal-done'], false);
  assert.equal(nextStreakStep(7), 14);
  assert.equal(nextStreakStep(30), null);
});

test('maqsadga necha kun qoldi: eng yaqin muddatli maqsad tanlanadi', () => {
  const goals = [
    { id: 'a', name: 'A', target: 100, saved: 10, deadline: addDays(TODAY, 40) },
    { id: 'b', name: 'B', target: 100, saved: 10, deadline: addDays(TODAY, 12) },
    { id: 'c', name: 'C', target: 100, saved: 100, deadline: addDays(TODAY, 3) },
    { id: 'd', name: 'D', target: 100, saved: 10 },
  ];
  assert.equal(nearestGoal(goals, TODAY).goal.id, 'b');
  assert.equal(nearestGoal([], TODAY), null);
});

test('oy hisoboti: tejadingiz / ortiqcha sarfladingiz', () => {
  const saved = monthReport([tx('2026-11-03', { type: 'income', amount: 5000000 }), tx('2026-11-04', { amount: 2000000 })], TODAY);
  assert.equal(saved.status, 'saved');
  assert.equal(saved.saved, 3000000);
  assert.equal(saved.finished, false);
  const over = monthReport([tx('2026-11-03', { type: 'income', amount: 1000000 }), tx('2026-11-04', { amount: 1500000 })], TODAY);
  assert.equal(over.status, 'over');
  assert.equal(over.saved, -500000);
  assert.equal(monthReport([tx('2026-11-04', { amount: 1500000 })], TODAY).status, 'noincome');
  assert.equal(monthReport([], TODAY).hasData, false);
  assert.match(reportText(over, (n) => `${n}`), /Ortiqcha sarflandi: 500000/);
});

test('oy hisoboti: oyning boshida tugagan oy ko\'rsatiladi', () => {
  const r = monthReport([tx('2026-10-10', { type: 'income', amount: 4000000 }), tx('2026-10-12', { amount: 1000000 })], '2026-11-02');
  assert.equal(r.finished, true);
  assert.match(r.label, /Oktabr/);
  assert.equal(r.saved, 3000000);
});

test('oy oxiri ogohlantirishi: oxirgi 3 kunda chiqadi, oyning o\'rtasida chiqmaydi', () => {
  const store = { profile: {}, transactions: [tx('2026-11-03', { type: 'income', amount: 1000000 }), tx('2026-11-04', { amount: 1500000 })], debts: [], goals: [] };
  const end = computeAlerts({ store, today: '2026-11-29' }).filter((a) => a.kind === 'month-end');
  assert.equal(end.length, 1);
  assert.equal(end[0].severity, 'warn');
  assert.equal(computeAlerts({ store, today: '2026-11-15' }).filter((a) => a.kind === 'month-end').length, 0);
});

test('SMS: summa formatlari', () => {
  assert.equal(parseAmount('125000.00'), 125000);
  assert.equal(parseAmount('1 250 000.00'), 1250000);
  assert.equal(parseAmount('125,000.00'), 125000);
  assert.equal(parseAmount(''), 0);
});

test('SMS: xarid (balans emas, birinchi summa olinadi)', () => {
  const r = parseBankSms('Pokupka: 125000.00 UZS, KORZINKA, HUMO 8600*1234, 12:30, Balans: 1 234 000.00 UZS');
  assert.equal(r.type, 'expense');
  assert.equal(r.amount, 125000);
  assert.equal(r.title, 'KORZINKA');
});

test('SMS: kirim va lotin yozuvdagi shakl', () => {
  const income = parseBankSms("Karta to'ldirildi. Popolnenie: 3 000 000 so'm. Balans: 3 100 000 so'm");
  assert.equal(income.type, 'income');
  assert.equal(income.amount, 3000000);
  const pay = parseBankSms("To'lov: 45 000 so'm, Yandex Go, Uzcard *4455");
  assert.equal(pay.type, 'expense');
  assert.equal(pay.amount, 45000);
});

test('SMS: bank xabari bo\'lmasa yoki summa yo\'q bo\'lsa null', () => {
  assert.equal(parseBankSms('Salom, qalaysiz? Ertaga uchrashamiz'), null);
  assert.equal(parseBankSms('Pokupka: KORZINKA, HUMO'), null);
  assert.equal(parseBankSms(''), null);
  assert.equal(parseBankSms(null), null);
});

test('ovoz: ogohlantirish turi to\'g\'ri audio faylga mos, info ovozsiz, fayllar mavjud', () => {
  assert.equal(voiceKeyFor({ kind: 'daily-limit', severity: 'danger' }), 'limit-over');
  assert.equal(voiceKeyFor({ kind: 'month-end', severity: 'info' }), 'month-saved');
  assert.equal(voiceKeyFor({ kind: 'debt', severity: 'info' }), null);
  assert.equal(voiceKeyFor({ kind: 'goal', severity: 'info' }), null);
  assert.equal(voiceKeyFor(null), null);
  for (const key of ['limit-over', 'limit-near', 'deficit', 'debt', 'goal', 'category', 'month-over', 'month-saved', 'evening', 'welcome']) {
    assert.ok(existsSync(new URL(`../public/voice/${key}.wav`, import.meta.url)), `${key}.wav yo'q`);
  }
});
