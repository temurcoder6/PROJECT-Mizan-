import { useState } from 'react';
import { Flame, SlidersHorizontal, Sun } from 'lucide-react';
import { Card, CardTitle } from './ui';
import { goalPlan } from '../lib/finance';
import { money } from '../lib/format';
import { streakInfo } from '../lib/habit';
import { dailyPlan } from '../lib/plan';
import { useStore } from '../store';

const SIM_PRESETS = [50000, 100000, 300000, 500000];

export default function DayEndAndWhatIf({ today }) {
  const { profile, transactions, debts, goals } = useStore();
  const [simAmount, setSimAmount] = useState(100000);

  const plan = dailyPlan({ profile, transactions, debts, goals, today });
  const todaySpent = transactions
    .filter((t) => t.type === 'expense' && t.date === today)
    .reduce((s, t) => s + (Number(t.amount) || 0), 0);
  const st = streakInfo(transactions, profile.noSpend, today);

  const activeGoal = goals
    .map((g) => ({ g, p: goalPlan(g, today) }))
    .find(({ p }) => !p.done && p.remaining > 0);
  const goalDelayDays =
    activeGoal && activeGoal.p.daysLeft > 0
      ? Math.max(1, Math.ceil(simAmount / Math.max(1, activeGoal.p.remaining / activeGoal.p.daysLeft)))
      : null;

  const savedToday = plan.status === 'ok' ? Math.round(plan.leftToday) : null;

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardTitle icon={Sun}>Kun yakuni xulosasi</CardTitle>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            {savedToday !== null ? (
              savedToday >= 0 ? (
                <p className="text-sm text-plaster/90">
                  Bugun limitdan <strong className="text-turq-soft">{money(savedToday)}</strong> tejadingiz!
                </p>
              ) : (
                <p className="text-sm text-plaster/90">
                  Bugun limitdan <strong className="text-rose-300">{money(-savedToday)}</strong> oshdi.
                </p>
              )
            ) : (
              <p className="text-sm text-plaster/80">
                Bugungi xarajat: <strong className="text-plaster">{money(todaySpent)}</strong>
              </p>
            )}
            <p className="mt-1 text-xs text-plaster/55">
              Bugun jami {money(todaySpent)} sarflandi
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-ochre/35 bg-ochre/12 px-3 py-1.5 text-xs font-bold text-[#F2C46B]">
            <Flame className="size-4 text-ochre" />
            <span>{st.current} kun zanjir</span>
          </div>
        </div>
      </Card>

      <Card>
        <CardTitle icon={SlidersHorizontal}>«Agar hozir olsam-chi?» simulyatori</CardTitle>
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-plaster/65">Xarajat summasi:</span>
            <strong className="text-sm text-ochre tabular-nums">{money(simAmount)}</strong>
          </div>
          <input
            type="range"
            min={10000}
            max={1000000}
            step={10000}
            value={simAmount}
            onChange={(e) => setSimAmount(Number(e.target.value))}
            className="w-full accent-[#1FA6A0]"
            aria-label="Simulyator summasi"
          />
          <div className="flex flex-wrap gap-1.5">
            {SIM_PRESETS.map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setSimAmount(v)}
                className={`rounded-lg border px-2 py-0.5 text-[11px] font-semibold transition ${
                  simAmount === v
                    ? 'border-turq bg-turq/20 text-turq-soft'
                    : 'border-plaster/15 text-plaster/70 hover:border-ochre/45'
                }`}
              >
                {money(v)}
              </button>
            ))}
          </div>
          <div className="rounded-xl border border-plaster/12 bg-[#071633]/80 px-3 py-2 text-xs text-plaster/85 space-y-1">
            {plan.status === 'ok' && (
              <div>
                • Bugungi limit qoldig‘i:{' '}
                <strong className={plan.leftToday - simAmount >= 0 ? 'text-turq-soft' : 'text-rose-300'}>
                  {money(plan.leftToday - simAmount)}
                </strong>
              </div>
            )}
            {goalDelayDays !== null ? (
              <div>
                • «{activeGoal.g.name}» maqsadi taxminan <strong className="text-[#F2C46B]">{goalDelayDays} kun</strong>ga kechikadi.
              </div>
            ) : (
              <div className="text-plaster/60">• Maqsad qo‘shsangiz, unga ta’siri ham shu yerda ko‘rinadi.</div>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
