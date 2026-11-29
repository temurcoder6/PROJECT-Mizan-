import { useMemo, useState } from 'react';
import { Award, Flame, Share2 } from 'lucide-react';
import { categoryOf } from '../lib/categories';
import { money, parseISODate, percent, todayISO } from '../lib/format';
import { badgeList, monthReport, nearestGoal, nextStreakStep, reportText, streakInfo } from '../lib/habit';
import { useStore } from '../store';
import { Button, Card, CardTitle, Progress } from './ui';

const WEEKDAY = ['Y', 'D', 'S', 'Ch', 'P', 'J', 'Sh'];

// Zanjir, nishonlar va maqsadga necha kun qoldi. Yengil: animatsiya va blur yo'q.
export function HabitCard() {
  const { transactions, goals, profile } = useStore();
  const today = todayISO();
  const noSpend = profile?.noSpend;
  const s = useMemo(() => streakInfo(transactions, noSpend, today), [transactions, noSpend, today]);
  const badges = useMemo(() => badgeList({ transactions, goals, best: s.best }), [transactions, goals, s.best]);
  const goal = useMemo(() => nearestGoal(goals, today), [goals, today]);
  const next = nextStreakStep(s.best);

  const hint = s.current === 0
    ? 'Bugun birinchi yozuvni kiriting: zanjir shundan boshlanadi.'
    : s.todayDone
      ? 'Bugun yozdingiz. Ertaga ham davom eting.'
      : 'Bugun yozing, zanjir uzilmasin.';

  return (
    <Card>
      <CardTitle icon={Flame}>Kunlik zanjir</CardTitle>

      <div className="flex items-end gap-3">
        <p className="font-display text-4xl leading-none font-semibold text-plaster tabular-nums">{s.current}</p>
        <p className="pb-0.5 text-sm text-plaster/70">kun ketma-ket{s.best > s.current ? ` · eng uzuni ${s.best}` : ''}</p>
      </div>
      <p className="mt-1.5 text-sm text-plaster/75">{hint}</p>

      <ul className="mt-3 flex gap-1.5" aria-label="Oxirgi 7 kun">
        {s.week.map((d) => (
          <li
            key={d.date}
            title={d.date}
            className={`flex size-8 items-center justify-center rounded-lg text-[11px] font-semibold ring-1 ${d.done ? 'bg-turq text-cobalt-night ring-turq' : 'bg-[#061228] text-plaster/50 ring-plaster/12'}`}
          >
            {WEEKDAY[parseISODate(d.date).getDay()]}
          </li>
        ))}
      </ul>

      {next && (
        <p className="mt-3 text-xs text-plaster/65">
          Keyingi nishon: <b className="text-plaster/90">{next} kun zanjir</b> (yana {Math.max(next - s.current, 0)} kun).
        </p>
      )}

      <ul className="mt-2.5 flex flex-wrap gap-1.5">
        {badges.map((b) => (
          <li
            key={b.id}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${b.earned ? 'bg-ochre/20 text-[#F2C46B] ring-ochre/40' : 'bg-plaster/5 text-plaster/40 ring-plaster/10'}`}
          >
            <Award className="size-3" aria-hidden /> {b.label}
          </li>
        ))}
      </ul>

      {goal && (
        <div className="mt-4 rounded-xl border border-turq/25 bg-turq/10 p-3">
          <p className="text-sm text-plaster/85">
            «{goal.goal.name}» maqsadiga yana <b className="text-turq-soft">{goal.plan.daysLeft} kun</b>
            <span className="text-plaster/60"> · {percent(goal.plan.progress)} yig'ildi</span>
          </p>
          <Progress value={goal.plan.progress} className="mt-2" />
        </div>
      )}
    </Card>
  );
}

// Oy hisoboti: «tejadingiz» yoki «ortiqcha sarfladingiz». Ulashish matnida shaxsiy ma'lumot yo'q.
export function MonthReportCard() {
  const { transactions } = useStore();
  const today = todayISO();
  const r = useMemo(() => monthReport(transactions, today), [transactions, today]);
  const [note, setNote] = useState('');
  if (!r.hasData) return null;

  const share = async () => {
    const text = reportText(r, money);
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Mizan', text });
        return;
      }
      await navigator.clipboard.writeText(text);
      setNote('Nusxalandi');
    } catch {
      setNote("Ulashib bo'lmadi");
    }
    setTimeout(() => setNote(''), 2500);
  };

  const headline = r.status === 'saved'
    ? { text: `${money(r.saved)} tejab qoldingiz`, cls: 'text-turq-soft' }
    : r.status === 'over'
      ? { text: `${money(-r.saved)} yo'qotdingiz`, cls: 'text-rose-300' }
      : { text: 'Daromad kiritilmagan', cls: 'text-plaster/80' };

  return (
    <Card>
      <CardTitle icon={Award} action={<Button variant="subtle" size="sm" onClick={share}><Share2 className="size-3.5" /> {note || 'Ulashish'}</Button>}>
        {r.label} {r.finished ? 'hisoboti' : 'holati'}
      </CardTitle>
      <p className={`font-display text-xl font-semibold ${headline.cls}`}>{r.status === 'noincome' ? headline.text : `${r.finished ? 'O\'tgan oy' : 'Bu oy'} ${headline.text}`}</p>
      <ul className="mt-2 space-y-1 text-sm text-plaster/75">
        <li>Daromad: <b className="text-plaster">{money(r.income)}</b></li>
        <li>Xarajat: <b className="text-plaster">{money(r.expense)}</b>
          {r.expenseChange !== null && Math.abs(r.expenseChange) >= 0.05 && (
            <span className="text-plaster/60"> · oldingi oydan {Math.round(Math.abs(r.expenseChange) * 100)}% {r.expenseChange > 0 ? "ko'p" : 'kam'}</span>
          )}
        </li>
        {r.top && <li>Eng ko'p: <b className="text-plaster">{categoryOf(r.top.id).uz}</b> · {money(r.top.sum)}</li>}
      </ul>
      {r.status === 'noincome' && <p className="mt-2 text-xs text-plaster/55">Tejalgan summani hisoblash uchun oylik daromadni kiriting.</p>}
    </Card>
  );
}
