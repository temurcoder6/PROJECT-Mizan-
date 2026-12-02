import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChartColumn, ChevronLeft, CreditCard, HandCoins, House, KeyRound, LifeBuoy, ListChecks, Menu, Settings as Cog, ShieldCheck, Sparkles, Target, X } from 'lucide-react';
import { ConflictModal, SyncChip } from './components/Account';
import { GirihField, StarMark } from './components/Girih';
import { AlertBell } from './components/Alerts';
import { ReminderWatcher } from './components/Insights';
import MizanOrb from './components/MizanOrb';
import GestureControl from './components/GestureControl';
import ScriptSync from './components/ScriptSync';
import { getUiLang, LANG_OPTIONS } from './lib/i18n';
import { LITE } from './lib/perf';
import { DEMO, StoreProvider, useStore } from './store';

const lazyPage = (load) => {
  const C = lazy(load);
  C.preload = load;
  return C;
};
const Site = lazy(() => import('./pages/Site'));
const Admin = lazy(() => import('./pages/Admin'));
const Assistant = lazyPage(() => import('./pages/Assistant'));
const Cards = lazyPage(() => import('./pages/Cards'));
const Dashboard = lazyPage(() => import('./pages/Dashboard'));
const Debts = lazyPage(() => import('./pages/Debts'));
const Goals = lazyPage(() => import('./pages/Goals'));
const Help = lazy(() => import('./pages/Help'));
const AdPage = lazy(() => import('./pages/AdPage'));
const Film = lazy(() => import('./pages/Film'));
const Reports = lazyPage(() => import('./pages/Reports'));
const Safety = lazy(() => import('./pages/Safety'));
const Settings = lazyPage(() => import('./pages/Settings'));
const Transactions = lazyPage(() => import('./pages/Transactions'));

const SITE_PAGES = ['/', '/xarajatlar', '/qarzlar', '/maqsadlar', '/yordamchi', '/xavfsizlik', '/kirish', '/film', '/reklama'];

const TABS = [
  { id: 'bosh', label: 'Bosh sahifa', icon: House, page: Dashboard },
  { id: 'yozuvlar', label: 'Yozuvlar', icon: ListChecks, page: Transactions },
  { id: 'kartalar', label: 'Kartalar', icon: CreditCard, page: Cards },
  { id: 'qarzlar', label: 'Qarzlar', icon: HandCoins, page: Debts },
  { id: 'maqsadlar', label: 'Maqsadlar', icon: Target, page: Goals },
  { id: 'yordamchi', label: 'Mizan AI', icon: Sparkles, page: Assistant },
  { id: 'hisobot', label: 'Hisobot', icon: ChartColumn, page: Reports },
  { id: 'xavfsizlik', label: 'Xavfsizlik', icon: ShieldCheck, page: Safety },
  { id: 'yordam', label: 'Yordam', icon: LifeBuoy, page: Help },
  { id: 'sozlamalar', label: 'Sozlamalar', icon: Cog, page: Settings },
  { id: 'admin', label: 'Admin', icon: KeyRound, page: Admin, adminOnly: true },
];

const MOBILE_TABS = ['bosh', 'yozuvlar', 'kartalar', 'yordamchi', 'maqsadlar'];

function readHash() {
  const norm = window.location.hash.replace(/^#\/?/, '');
  if (norm === 'admin') return 'admin';
  const h = window.location.hash.replace('#', '');
  if (h.startsWith('/')) return DEMO ? 'bosh' : SITE_PAGES.includes(h) ? h : '';
  if (TABS.some((t) => t.id === h || t.id === norm)) return norm || h;
  return DEMO ? 'bosh' : '';
}

function Shell() {
  const [route, setRoute] = useState(readHash);
  const { auth, conflict, settings, actions } = useStore();
  const uiLang = getUiLang(settings);
  const [conflictHidden, setConflictHidden] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [hoveredDock, setHoveredDock] = useState(null);
  const closeTimerRef = useRef(null);
  const isAdmin = auth.status === 'in' && Boolean(auth.user?.isAdmin);
  const visibleTabs = TABS.filter((t) => !t.adminOnly || isAdmin);

  useEffect(() => {
    const onHash = () => setRoute(readHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Klaviatura ochiq (iOS va Android) paytda pastki dock va yon panel xalaqit bermasin
  useEffect(() => {
    const isField = (el) => el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName);
    const root = document.documentElement;
    const show = () => { root.setAttribute('data-typing', ''); setDrawerOpen(false); };
    const hide = () => root.removeAttribute('data-typing');

    // Focus hodisalari (iOS + Android umumiy usul)
    const onIn = (e) => { if (isField(e.target)) show(); };
    const onOut = () => setTimeout(() => { if (!isField(document.activeElement)) hide(); }, 50);
    document.addEventListener('focusin', onIn);
    document.addEventListener('focusout', onOut);

    // Android Chrome: klaviatura ochilganda viewport kichrayadi
    const vv = window.visualViewport;
    const baseH = { v: vv?.height ?? window.innerHeight };
    const onVV = () => {
      if (!vv) return;
      if (vv.height < baseH.v * 0.75) show();
      else if (!isField(document.activeElement)) hide();
    };
    vv?.addEventListener('resize', onVV);

    return () => {
      document.removeEventListener('focusin', onIn);
      document.removeEventListener('focusout', onOut);
      vv?.removeEventListener('resize', onVV);
      hide();
    };
  }, []);

  // Boshqa bo'limlarni fonda oldindan yuklaymiz: o'tganda bo'sh ekran ko'rinmasin
  useEffect(() => {
    if (DEMO) return undefined;
    const t = setTimeout(() => {
      [Dashboard, Transactions, Cards, Debts, Goals, Assistant, Reports, Settings].forEach((p) => p.preload?.());
    }, 1500);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  const openDrawer = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setDrawerOpen(true);
  };

  const scheduleClose = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => {
      setDrawerOpen(false);
      closeTimerRef.current = null;
    }, 180);
  };

  const go = (id) => {
    window.location.hash = id;
    window.scrollTo({ top: 0 });
  };

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [route]);

  // Landing ichidagi (?demo=1) iframe bosilmaguncha sahifa skrollini ushlab qolmasligi uchun
  useEffect(() => {
    if (!DEMO || typeof window === 'undefined' || window.self === window.top) return undefined;
    let active = false;
    let resetTimer = 0;
    const onDown = () => {
      active = true;
      clearTimeout(resetTimer);
    };
    const onLeave = () => {
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        active = false;
      }, 1200);
    };
    const onWheel = (e) => {
      if (active) return;
      e.preventDefault();
      try {
        window.parent.scrollBy(0, e.deltaY);
      } catch {
        /* ignore */
      }
    };
    window.addEventListener('pointerdown', onDown, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    window.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      clearTimeout(resetTimer);
      window.removeEventListener('pointerdown', onDown);
      document.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('wheel', onWheel);
    };
  }, []);

  const pageFallback = <div className="min-h-dvh bg-[#060E1F]" />;
  if (route === '/film') {
    return (
      <Suspense fallback={pageFallback}>
        {isAdmin ? <Film onExit={() => go('/')} /> : <Site page="/" onOpen={() => go('bosh')} />}
      </Suspense>
    );
  }
  if (route === '/reklama') {
    return (
      <Suspense fallback={pageFallback}>
        {isAdmin ? <AdPage onExit={() => go('/')} /> : <Site page="/" onOpen={() => go('bosh')} />}
      </Suspense>
    );
  }
  if (!route || route.startsWith('/')) {
    const openApp = () => go(auth.status === 'in' || route === '/kirish' ? 'bosh' : '/kirish');
    return (
      <Suspense fallback={pageFallback}>
        <Site page={route || '/'} onOpen={openApp} />
        {!DEMO && <MizanOrb go={go} currentRoute={route || '/'} />}
      </Suspense>
    );
  }
  const chip = <SyncChip onClick={() => go('sozlamalar')} onConflict={() => setConflictHidden(false)} />;

  const tab = (route === 'admin' ? TABS.find((t) => t.id === 'admin') : null) || visibleTabs.find((t) => t.id === route) || visibleTabs[0];
  const Page = tab.page;
  const allowMotion = !LITE && settings.animations;

  const dockTransform = (i) => {
    if (!allowMotion || hoveredDock === null) return 'scale-100 translate-y-0';
    const d = Math.abs(hoveredDock - i);
    if (d === 0) return 'scale-[1.28] -translate-y-2 z-10';
    if (d === 1) return 'scale-[1.12] -translate-y-0.5 z-[5]';
    return 'scale-100 translate-y-0';
  };

  return (
    <div className="relative min-h-dvh overflow-x-clip bg-[#060E1F] text-plaster selection:bg-turq/30 selection:text-plaster">
      {!LITE && !DEMO && <GirihField id="app-girih" opacity={0.045} size={112} />}

      {DEMO && (
        <div className="relative z-20 border-b border-ochre/30 bg-[#1A140A] py-1 text-center text-[11px] font-semibold text-[#F2C46B]">
          Namuna ma'lumot bilan. Bosib ko'ring
        </div>
      )}

      <header className="app-glass sticky top-0 z-30 border-b border-plaster/10">
        <div className="app-container flex items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <button type="button" onClick={() => go('bosh')} className="group flex items-center gap-2.5 text-left">
            <StarMark className="size-8 transition-transform duration-300 group-hover:rotate-45" live />
            <div className="leading-none">
              <span className="font-display block text-lg font-semibold tracking-[-0.02em] text-plaster">Mizan</span>
              <span className="mt-0.5 hidden text-[11px] text-plaster/55 sm:block">Shaxsiy moliya</span>
            </div>
          </button>

          <div className="flex items-center gap-2">
            {!DEMO && (
              <select
                data-no-translate="1"
                aria-label="Language"
                value={LANG_OPTIONS.find((x) => x.ui === uiLang)?.code || 'uz-UZ'}
                onChange={(e) => actions.setLanguage(e.target.value)}
                className="rounded-xl border border-plaster/14 bg-plaster/5 px-2 py-1.5 text-xs font-semibold text-plaster/85 outline-none transition hover:border-ochre/45"
              >
                {LANG_OPTIONS.map((o) => (
                  <option key={o.code} value={o.code} className="bg-[#0B1733] text-plaster">
                    {o.short}
                  </option>
                ))}
              </select>
            )}
            {!DEMO && <AlertBell go={go} />}
            {chip}
            <button
              type="button"
              onClick={() => go('')}
              className="hidden items-center gap-1 rounded-full border border-plaster/14 bg-plaster/5 px-3 py-1.5 text-xs font-semibold text-plaster/80 transition hover:border-ochre/45 hover:text-plaster sm:inline-flex"
            >
              Sayt <ArrowUpRight className="size-3.5 text-ochre" aria-hidden />
            </button>
            <button
              type="button"
              aria-label="Yon panelni ochish"
              aria-expanded={drawerOpen}
              onClick={() => (drawerOpen ? setDrawerOpen(false) : openDrawer())}
              className="inline-flex size-9 items-center justify-center rounded-xl border border-plaster/14 bg-plaster/5 text-plaster/80 transition hover:border-ochre/45 hover:text-plaster"
            >
              <Menu className="size-4.5" aria-hidden />
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 px-4 pt-5 pb-32 sm:px-6 lg:px-8 lg:pt-6 lg:pb-28">
        <div className="app-container">
          <div key={route} className={settings.animations ? 'animate-page' : ''}>
            <Suspense
              fallback={
                <div className="grid place-items-center py-28" role="status" aria-label="Yuklanmoqda">
                  <StarMark className="size-12 animate-pulse" live />
                </div>
              }
            >
              <Page go={go} />
            </Suspense>
          </div>
        </div>
      </main>

      <ReminderWatcher />
      {conflict && !conflictHidden && <ConflictModal onClose={() => setConflictHidden(true)} />}

      {/* Right-edge hover trigger */}
      <div
        data-testid="right-edge-trigger"
        onMouseEnter={openDrawer}
        onMouseLeave={scheduleClose}
        onClick={openDrawer}
        aria-label="O'ng menyuni ochish"
        className="fixed inset-y-0 right-0 z-40 hidden w-5 cursor-pointer items-center justify-end app-float [@media(hover:hover)_and_(pointer:fine)]:flex"
      >
        <div
          className={`flex h-24 w-3.5 items-center justify-center rounded-l-full border border-r-0 border-ochre/45 bg-[#0A1F45]/90 text-ochre shadow-lg transition-opacity ${
            drawerOpen ? 'opacity-0' : 'opacity-85 hover:opacity-100'
          }`}
        >
          <ChevronLeft className="size-3" aria-hidden />
        </div>
      </div>

      {drawerOpen && <div className="fixed inset-0 z-[55] bg-[#020713]/55" onClick={() => setDrawerOpen(false)} aria-hidden />}

      {drawerOpen && (
      <aside
        data-testid="right-drawer"
        aria-label="Barcha bo'limlar"
        onMouseEnter={openDrawer}
        onMouseLeave={scheduleClose}
        className="app-dock fixed inset-y-3 right-3 z-[60] flex w-72 max-w-[calc(100vw-1.5rem)] flex-col rounded-3xl p-4 shadow-2xl"
      >
        <div className="mb-4 flex items-center justify-between border-b border-plaster/12 pb-3">
          <button
            type="button"
            onClick={() => {
              go('bosh');
              setDrawerOpen(false);
            }}
            className="flex items-center gap-2.5 text-left"
          >
            <StarMark className="size-7" live />
            <div>
              <span className="font-display block text-base font-semibold text-plaster">Mizan</span>
              <span className="block text-[10px] font-medium text-turq-soft">Barcha bo'limlar</span>
            </div>
          </button>
          <button
            type="button"
            aria-label="Panelni yopish"
            onClick={() => setDrawerOpen(false)}
            className="inline-flex size-8 items-center justify-center rounded-lg text-plaster/65 hover:bg-plaster/10 hover:text-plaster"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto pr-1">
          {visibleTabs.map((t) => {
            const active = t.id === tab.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  go(t.id);
                  setDrawerOpen(false);
                }}
                aria-current={active ? 'page' : undefined}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-semibold transition ${
                  active
                    ? 'bg-cobalt/90 text-plaster ring-1 ring-ochre/45'
                    : 'text-plaster/70 hover:bg-plaster/10 hover:text-plaster'
                }`}
              >
                <span className="flex items-center gap-3">
                  <t.icon className={`size-4.5 ${active ? 'text-ochre' : ''}`} aria-hidden />
                  {t.label}
                </span>
                {active && <span className="size-1.5 rounded-full bg-turq shadow-[0_0_8px_#1FA6A0]" />}
              </button>
            );
          })}
        </nav>

        <div className="mt-3 space-y-2.5 border-t border-plaster/12 pt-3">
          {chip}
          <button
            type="button"
            onClick={() => {
              go('');
              setDrawerOpen(false);
            }}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-plaster/14 bg-plaster/5 px-3 py-2 text-xs font-semibold text-plaster/80 transition hover:border-ochre/45 hover:text-plaster"
          >
            Landing saytga qaytish <ArrowUpRight className="size-3.5 text-ochre" aria-hidden />
          </button>
          <p className="text-[11px] leading-relaxed text-plaster/45">
            Hisob-kitoblar siz kiritgan ma'lumotga tayanadi, moliyaviy maslahat emas.
          </p>
        </div>
      </aside>
      )}

      {/* Apple-style Floating Bottom Dock */}
      <nav
        aria-label="Asosiy dock paneli"
        data-testid="apple-dock"
        className={`fixed bottom-3 left-1/2 z-40 max-w-[calc(100vw-1rem)] -translate-x-1/2 pb-[env(safe-area-inset-bottom)] sm:bottom-4 app-float`}
      >
        <div
          onMouseLeave={() => setHoveredDock(null)}
          className="app-dock hidden items-end gap-1.5 rounded-[26px] px-3 py-2 shadow-2xl md:flex"
        >
          {visibleTabs.map((t, i) => {
            const active = tab.id === t.id;
            return (
              <div key={t.id} className="relative flex flex-col items-center">
                {hoveredDock === i && (
                  <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg border border-plaster/15 bg-[#050C1B]/95 px-2.5 py-1 text-[11px] font-semibold text-plaster shadow-lg">
                    {t.label}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => go(t.id)}
                  onMouseEnter={() => setHoveredDock(i)}
                  aria-label={t.label}
                  aria-current={active ? 'page' : undefined}
                  className={`flex size-10 origin-bottom items-center justify-center rounded-xl transition-all duration-200 ease-out ${dockTransform(i)} ${
                    active
                      ? 'bg-cobalt text-plaster ring-1 ring-ochre/60 shadow-lg shadow-cobalt/40'
                      : 'bg-plaster/[0.06] text-plaster/75 hover:bg-plaster/[0.16] hover:text-plaster'
                  }`}
                >
                  <t.icon className={`size-5 ${active ? 'text-ochre' : ''}`} aria-hidden />
                </button>
                <span className={`mt-1 size-1 rounded-full transition-colors ${active ? 'bg-turq shadow-[0_0_8px_#1FA6A0]' : 'bg-transparent'}`} />
              </div>
            );
          })}
        </div>

        {/* Mobile compact floating dock */}
        <div className="app-dock flex w-[calc(100vw-1rem)] max-w-[420px] items-center justify-between gap-0.5 rounded-2xl px-1 sm:px-1.5 py-1.5 shadow-2xl md:hidden">
          {MOBILE_TABS.map((id) => {
            const t = TABS.find((x) => x.id === id);
            const active = tab.id === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => go(id)}
                aria-current={active ? 'page' : undefined}
                className={`flex flex-1 min-w-0 flex-col items-center gap-0.5 rounded-xl px-0.5 sm:px-1 py-1 text-[9.5px] sm:text-[10px] font-semibold tracking-tight transition ${
                  active ? 'bg-cobalt text-plaster ring-1 ring-ochre/50' : 'text-plaster/65 hover:text-plaster'
                }`}
              >
                <t.icon className={`size-4.5 shrink-0 ${active ? 'text-ochre' : ''}`} aria-hidden />
                <span className="whitespace-nowrap text-[9.5px] sm:text-[10px] leading-tight">
                  {id === 'bosh' ? 'Bosh' : id === 'yozuvlar' ? 'Yozuv' : id === 'kartalar' ? 'Karta' : id === 'yordamchi' ? 'AI' : id === 'maqsadlar' ? 'Maqsad' : t.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
      {!DEMO && <GestureControl route={tab.id} tabs={visibleTabs} go={go} />}
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <ScriptSync />
      <Shell />
    </StoreProvider>
  );
}
