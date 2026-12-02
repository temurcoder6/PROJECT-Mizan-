import { useEffect, useRef, useState } from 'react';
import { Hand } from 'lucide-react';
import { useStore } from '../store';

// Kamerasiz ekran imo-ishoralari (Touch Swipe + Kursor surish):
// Foydalanuvchi ekranda chapga/o'ngga sursa, bo'limlar silliq almashadi va yorqin iz ko'rinadi.
export default function GestureControl({ route, tabs, go }) {
  const { settings } = useStore();
  const swipeOn = settings.swipeNav !== false;

  const [badge, setBadge] = useState('');
  const [trail, setTrail] = useState([]);

  const routeRef = useRef(route);
  const tabsRef = useRef(tabs);
  const goRef = useRef(go);
  useEffect(() => {
    routeRef.current = route;
    tabsRef.current = tabs;
    goRef.current = go;
  }, [route, tabs, go]);

  useEffect(() => {
    if (!swipeOn) {
      setTrail([]);
      setBadge('');
      return undefined;
    }

    let active = false;
    let startX = 0;
    let startY = 0;
    let startTime = 0;
    let timer = 0;

    const isInteractive = (el) =>
      Boolean(el?.closest?.('input, textarea, select, button, a, label, [role="button"], [data-no-swipe]'));

    const stepTab = (dir) => {
      const list = tabsRef.current || [];
      if (!list.length) return;
      const cur = list.findIndex((t) => t.id === routeRef.current);
      const idx = cur >= 0 ? cur : 0;
      const nextIdx = (idx + dir + list.length) % list.length;
      const target = list[nextIdx];
      if (target) {
        goRef.current(target.id);
        setBadge(dir > 0 ? `${target.label} →` : `← ${target.label}`);
        clearTimeout(timer);
        timer = window.setTimeout(() => setBadge(''), 1200);
      }
    };

    const begin = (x, y, target) => {
      if (isInteractive(target)) {
        active = false;
        return;
      }
      active = true;
      startX = x;
      startY = y;
      startTime = performance.now();
      setTrail([{ x, y }]);
    };

    const move = (x, y) => {
      if (!active) return;
      const dx = x - startX;
      const dy = y - startY;
      if (Math.abs(dx) > 16 && Math.abs(dx) > Math.abs(dy)) {
        setTrail((prev) => [...prev.slice(-10), { x, y }]);
      }
    };

    const finish = (x, y) => {
      if (!active) return;
      active = false;
      setTrail([]);
      const dx = x - startX;
      const dy = y - startY;
      const dt = performance.now() - startTime;
      if (dt < 750 && Math.abs(dx) > 68 && Math.abs(dx) > Math.abs(dy) * 1.55) {
        stepTab(dx < 0 ? 1 : -1);
      }
    };

    const onTouchStart = (e) => {
      if (e.touches.length !== 1) {
        active = false;
        return;
      }
      begin(e.touches[0].clientX, e.touches[0].clientY, e.target);
    };
    const onTouchMove = (e) => {
      if (e.touches.length === 1) move(e.touches[0].clientX, e.touches[0].clientY);
    };
    const onTouchEnd = (e) => {
      if (e.changedTouches?.length) finish(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
    };

    const onMouseDown = (e) => {
      if (e.button === 0) begin(e.clientX, e.clientY, e.target);
    };
    const onMouseMove = (e) => {
      if (active) move(e.clientX, e.clientY);
    };
    const onMouseUp = (e) => {
      if (active) finish(e.clientX, e.clientY);
    };

    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('mousedown', onMouseDown, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mouseup', onMouseUp, { passive: true });

    return () => {
      clearTimeout(timer);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, [swipeOn]);

  return (
    <>
      {trail.length > 1 && (
        <svg className="pointer-events-none fixed inset-0 z-50 h-full w-full" aria-hidden="true">
          <polyline
            fill="none"
            stroke="url(#mizan-gesture-grad)"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={trail.map((p) => `${p.x},${p.y}`).join(' ')}
          />
          <defs>
            <linearGradient id="mizan-gesture-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#1FA6A0" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#F2C46B" stopOpacity="0.95" />
            </linearGradient>
          </defs>
        </svg>
      )}
      {badge && (
        <div className="pointer-events-none fixed top-16 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border border-ochre/50 bg-[#071633]/95 px-4 py-1.5 text-xs font-bold text-plaster shadow-2xl">
          <Hand className="size-3.5 text-ochre" />
          <span>{badge}</span>
        </div>
      )}
    </>
  );
}
