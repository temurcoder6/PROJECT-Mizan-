import { useRef, useState } from 'react';
import { Bell, Check, Clock, Crown, Database, Download, Info, Sparkles, Trash2, Upload } from 'lucide-react';
import { AccountCard, TelegramCard } from '../components/Account';
import ProModal from '../components/ProModal';
import ReferralBlock from '../components/ReferralBlock';
import { Button, Card, CardTitle, Field, Toggle, inputCls } from '../components/ui';
import { setLiteOverride } from '../lib/perf';
import { playWelcome } from '../lib/sound';
import { RateCard, RatingSummaryCard } from '../components/Rating';
import { DEPENDS_ON_DEVICE, NEXT_STAGE, WORKS_NOW } from '../lib/status';
import { VOICE_LANGS, voiceInputSupported, voiceOutputSupported } from '../lib/voice';
import { exportCSV, exportJSON, useStore } from '../store';

function List({ items, icon: Icon, tone }) {
  return (
    <ul className="space-y-1.5 text-sm text-plaster/80">
      {items.map((t) => (
        <li key={t} className="flex gap-2">
          <Icon className={`mt-0.5 size-4 shrink-0 ${tone}`} aria-hidden />
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}

export default function Settings({ go }) {
  const store = useStore();
  const { settings, actions, transactions, debts, goals, profile, auth } = store;
  const isAdmin = auth.status === 'in' && Boolean(auth.user?.isAdmin);
  const fileRef = useRef(null);
  const [msg, setMsg] = useState('');
  const [showPro, setShowPro] = useState(false);
  const hasSample = [...transactions, ...debts, ...goals].some((x) => x.sample);

  const onImport = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (data.app !== 'pulim') throw new Error('format');
      if (!window.confirm("Hozirgi ma'lumotlar import qilinayotgan fayl bilan almashtiriladi. Davom etasizmi?")) return;
      actions.importAll(data);
      setMsg('Tiklandi.');
    } catch {
      setMsg("Fayl o'qilmadi. Mizan'dan yuklab olingan JSON fayl kerak.");
    }
  };

  const wipe = () => {
    if (window.confirm("Barcha yozuv, qarz va maqsadlar shu qurilmadan butunlay o'chiriladi. Bu amalni qaytarib bo'lmaydi. Davom etasizmi?")) {
      actions.clearAll();
      setMsg("Hamma ma'lumot o'chirildi.");
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-4 xl:grid xl:max-w-none xl:grid-cols-2 xl:items-start xl:gap-4 xl:space-y-0 2xl:grid-cols-3">
      <h1 className="font-display text-2xl font-semibold tracking-[-0.02em] text-plaster xl:col-span-full">Sozlamalar</h1>

      <Card>
        <CardTitle icon={Sparkles}>Ko'rinish va eslatma</CardTitle>
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-semibold text-plaster">Animatsiyalar</p>
              <p className="text-xs text-plaster/55">O'chirsangiz, kirish sahifasi va harakatlar sokin bo'ladi (kuchsiz telefonlar uchun).</p>
            </div>
            <Toggle label="Animatsiyalar" checked={settings.animations} onChange={(v) => actions.setSetting('animations', v)} />
          </div>
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-semibold text-plaster">Kam quvvatli rejim</p>
              <p className="text-xs text-plaster/55">Sekin telefon yoki noutbukda 3D va harakatlarni o'chiradi, sahifa silliq ishlaydi. Yoqilganda sahifa qayta yuklanadi.</p>
            </div>
            <Toggle label="Kam quvvatli rejim" checked={document.documentElement.classList.contains('lite')} onChange={(v) => setLiteOverride(v)} />
          </div>
          <Field label="Qarz eslatmasi: muddatdan necha kun oldin">
            <select className={inputCls} value={settings.remindDays} onChange={(e) => actions.setSetting('remindDays', Number(e.target.value))}>
              {[1, 3, 5, 7, 14].map((d) => (
                <option key={d} value={d}>
                  {d} kun
                </option>
              ))}
            </select>
          </Field>
          <Field label="Sayt, ovoz va AI tili (4 til)" hint={voiceInputSupported ? undefined : "Bu brauzerda ovozli kiritish yo'q. Chrome yoki Edge kerak."}>
            <select
              data-no-translate="1"
              className={inputCls}
              value={
                settings.voiceLang === 'ru-RU' || settings.uiScript === 'ru'
                  ? 'ru-RU'
                  : settings.voiceLang === 'en-US' || settings.uiScript === 'en'
                    ? 'en-US'
                    : settings.voiceLang === 'uz-Cyrl-UZ' || settings.uiScript === 'cyrl'
                      ? 'uz-Cyrl-UZ'
                      : 'uz-UZ'
              }
              onChange={(e) => actions.setLanguage(e.target.value)}
            >
              {VOICE_LANGS.map((l) => (
                <option key={l.value} value={l.value}>
                  {l.label}
                </option>
              ))}
            </select>
          </Field>
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-semibold text-plaster">Ovozli bildirishnoma</p>
              <p className="text-xs text-plaster/55">
                Muhim ogohlantirishlarni (limit, qarz, oy oxiri) ovozda aytadi. Faqat sayt ochiq turganda ishlaydi. Summa va ismlar aytilmaydi.
              </p>
            </div>
            <Toggle
              label="Ovozli bildirishnoma"
              checked={settings.voiceAlerts === true}
              onChange={(v) => {
                actions.setSetting('voiceAlerts', v);
                if (v) playWelcome();
              }}
            />
          </div>
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-semibold text-plaster">Mikrofon roziligi</p>
              <p className="text-xs text-plaster/55">Yoqilgan bo'lsa, mikrofon tugmasi darhol eshitishni boshlaydi. Ovoz saqlanmaydi.</p>
            </div>
            <Toggle label="Mikrofon roziligi" checked={settings.voiceConsent} onChange={(v) => actions.setSetting('voiceConsent', v)} />
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-semibold text-plaster">Qo'l bilan boshqarish (Havoda ishora)</p>
                <p className="text-xs text-plaster/55">Faqat qo'l va barmoqlarni taniydi — yuz yoki bosh harakati ta'sir qilmaydi, hech qanday video ko'rinmaydi.</p>
              </div>
              <Toggle label="Qo'l bilan boshqarish" checked={Boolean(settings.cameraGestures)} onChange={(v) => actions.setSetting('cameraGestures', v)} />
            </div>

            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-semibold text-plaster">Ekranda surish (Swipe & Zoom)</p>
                <p className="text-xs text-plaster/55">Ekranda surish, 2-barmoq bosish va chimdish orqali boshqarish.</p>
              </div>
              <Toggle label="Ekranda surish" checked={settings.swipeNav !== false} onChange={(v) => actions.setSetting('swipeNav', v)} />
            </div>

            {(settings.swipeNav !== false || settings.cameraGestures) && (
              <div className="rounded-xl border border-turq/25 bg-[#071633]/90 p-3 text-xs text-plaster/80 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-turq-soft">Imo-ishora qo'llanmasi</span>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => window.dispatchEvent(new CustomEvent('mizan:zoom', { detail: { scale: 0.9 } }))}
                      className="rounded-md border border-plaster/15 px-2 py-0.5 text-[11px] font-semibold hover:border-ochre/45"
                    >
                      90%
                    </button>
                    <button
                      type="button"
                      onClick={() => window.dispatchEvent(new CustomEvent('mizan:zoom', { detail: { scale: 1 } }))}
                      className="rounded-md border border-turq/35 bg-turq/10 px-2 py-0.5 text-[11px] font-semibold text-turq-soft"
                    >
                      100%
                    </button>
                    <button
                      type="button"
                      onClick={() => window.dispatchEvent(new CustomEvent('mizan:zoom', { detail: { scale: 1.15 } }))}
                      className="rounded-md border border-plaster/15 px-2 py-0.5 text-[11px] font-semibold hover:border-ochre/45"
                    >
                      115%
                    </button>
                  </div>
                </div>
                <ul className="grid gap-1.5 sm:grid-cols-2 text-[11px] text-plaster/70">
                  <li>• <strong className="text-plaster">✋ Ochiq kaft / ✊ Musht:</strong> Yaqinlashtirish / Uzoqlashtirish</li>
                  <li>• <strong className="text-plaster">← / → Qo'l silkitish (yoki surish):</strong> Bo'limlar orasida o'tish</li>
                  <li>• <strong className="text-plaster">☝️ 1 barmoq (yoki ↑ surish):</strong> Mizan AI'ni ochish</li>
                  <li>• <strong className="text-plaster">✌️ 2 barmoq (yoki 2x bosish):</strong> Tez yozish / Yozuvlar</li>
                </ul>
              </div>
            )}
          </div>
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-semibold text-plaster">Mizan AI saytni boshqarsin</p>
              <p className="text-xs text-plaster/55">
                O'chiq bo'lsa, AI sizni boshqa bo'limga o'zi o'tkazmaydi, «Bo'limni ochish» tugmasi chiqadi. Yozuv saqlash va maqsad yaratish doim tasdiq so'raydi.
              </p>
            </div>
            <Toggle label="Mizan AI saytni boshqarsin" checked={settings.aiControl === true} onChange={(v) => actions.setSetting('aiControl', v)} />
          </div>
        </div>
      </Card>

      <RateCard />
      <RatingSummaryCard />

      <AccountCard />
      <TelegramCard />

      <Card>
        <CardTitle
          icon={Crown}
          action={
            <Button size="sm" variant="outline" onClick={() => setShowPro(true)}>
              Mizan Pro
            </Button>
          }
        >
          Mizan Pro va taklif
        </CardTitle>
        <p className="mb-3 text-sm text-plaster/75">
          {store.pro.isPro
            ? store.pro.sample
              ? "Namuna oynasi: Pro faqat ko'rsatish uchun yoqilgan."
              : `Pro faol${store.pro.proUntil ? `: ${new Date(store.pro.proUntil).toLocaleDateString('uz-UZ')} gacha` : ''}.`
            : "Pro yoqilmagan. Tarif va to'lov usullari «Mizan Pro» oynasida."}
        </p>
        <ReferralBlock />
      </Card>
      <ProModal open={showPro} onClose={() => setShowPro(false)} />

      <Card>
        <CardTitle icon={Bell}>Eslatma</CardTitle>
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-semibold text-plaster">Kunlik eslatma</p>
              <p className="text-xs text-plaster/55">Kuniga bir marta, yumshoq: «Bugun xarajat bo'ldimi?». Yozgan yoki «xarajat bo'lmadi» deb belgilagan kuni chiqmaydi.</p>
            </div>
            <Toggle label="Kunlik eslatma" checked={profile.reminder.enabled} onChange={(v) => actions.updateProfile({ reminder: { ...profile.reminder, enabled: v } })} />
          </div>
          {profile.reminder.enabled && (
            <>
              <Field label="Vaqti">
                <input type="time" className={inputCls} value={profile.reminder.time} onChange={(e) => actions.updateProfile({ reminder: { ...profile.reminder, time: e.target.value || '21:00' } })} />
              </Field>
              {typeof Notification !== 'undefined' && Notification.permission !== 'granted' && (
                <Button size="sm" variant="outline" onClick={() => Notification.requestPermission().then(() => setMsg(''))}>
                  Bildirishnomaga ruxsat berish
                </Button>
              )}
              <p className="rounded-lg border border-ochre/30 bg-ochre/12 px-3 py-2 text-xs text-[#F2C46B]">
                Eslatma ilova yoki brauzer ochiq bo'lganda ishlaydi: belgilangan vaqtda eslatma chiqadi.
              </p>
            </>
          )}
        </div>
      </Card>

      <Card>
        <CardTitle icon={Database}>Ma'lumotlaringiz</CardTitle>
        <p className="mb-3 text-sm text-plaster/70">
          Hisob ochmasangiz, ma'lumot faqat shu qurilmadagi brauzerda saqlanadi. Hisobga kirsangiz, server bazasi bilan avtomatik sinxronlanadi. Har ehtimolga qarshi vaqti-vaqti bilan JSON yoki CSV nusxa olib turing.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => exportJSON(store)}>
            <Download className="size-4" /> To'liq nusxa (JSON)
          </Button>
          <Button variant="outline" disabled={!transactions.length} onClick={() => exportCSV(transactions)}>
            <Download className="size-4" /> Yozuvlar (CSV)
          </Button>
          <Button variant="outline" onClick={() => fileRef.current?.click()}>
            <Upload className="size-4" /> Nusxadan tiklash
          </Button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={onImport} />
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {hasSample ? (
            <Button variant="ghost" size="sm" onClick={actions.removeSample}>
              Namuna ma'lumotni olib tashlash
            </Button>
          ) : (
            isAdmin && (
              <Button variant="ghost" size="sm" onClick={actions.loadSample}>
                Namuna ma'lumot yuklash
              </Button>
            )
          )}
          <Button variant="danger" size="sm" onClick={wipe}>
            <Trash2 className="size-3.5" /> Hammasini o'chirish
          </Button>
        </div>
        {msg && <p className="mt-3 rounded-lg border border-turq/30 bg-turq/15 px-3 py-2 text-sm text-turq-soft">{msg}</p>}
      </Card>

      {isAdmin && (
        <Card>
          <CardTitle
            icon={Info}
            action={
              <Button size="sm" variant="outline" onClick={() => go?.('admin')}>
                Admin boshqaruvi
              </Button>
            }
          >
            Hozir nima ishlaydi (faqat admin uchun)
          </CardTitle>
          <List items={WORKS_NOW} icon={Check} tone="text-turq-soft" />
          <h3 className="mt-5 mb-2 text-sm font-bold text-plaster">Qurilma va brauzerga bog'liq</h3>
          <List items={DEPENDS_ON_DEVICE} icon={Info} tone="text-[#F2C46B]" />
          <p className="mt-2 text-xs text-plaster/55">
            Sizning brauzeringizda: ovozli kiritish {voiceInputSupported ? 'bor' : "yo'q"}, ovoz chiqarib o'qish {voiceOutputSupported ? 'bor' : "yo'q"}.
          </p>
          <h3 className="mt-5 mb-2 text-sm font-bold text-plaster">Keyingi bosqich (hali ishlamaydi)</h3>
          <List items={NEXT_STAGE} icon={Clock} tone="text-plaster/45" />
        </Card>
      )}
    </div>
  );
}
