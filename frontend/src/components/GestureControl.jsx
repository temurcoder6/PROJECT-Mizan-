import { useEffect, useRef, useState } from 'react';
import { Camera, Hand, X } from 'lucide-react';
import { useStore } from '../store';

export default function GestureControl({ route, tabs, go }) {
  const { settings, actions } = useStore();
  const handOn = Boolean(settings.handGestures);
  const swipeOn = settings.swipeNav !== false;

  const videoRef = useRef(null);
  const [status, setStatus] = useState('');
  const [badge, setBadge] = useState('');
  const [error, setError] = useState('');

  const routeRef = useRef(route);
  const tabsRef = useRef(tabs);
  const goRef = useRef(go);
  useEffect(() => {
    routeRef.current = route;
    tabsRef.current = tabs;
    goRef.current = go;
  }, [route, tabs, go]);

  const stepTab = (dir) => {
    const list = tabsRef.current || [];
    if (!list.length) return;
    const cur = list.findIndex((t) => t.id === routeRef.current);
    const idx = cur >= 0 ? cur : 0;
    const nextIdx = (idx + dir + list.length) % list.length;
    const target = list[nextIdx];
    if (target) {
      goRef.current(target.id);
      setBadge(dir > 0 ? `→ ${target.label}` : `← ${target.label}`);
      setTimeout(() => setBadge(''), 1100);
    }
  };

  // 1. Ekranda barmoq bilan chapga/o'ngga surib bo'limlarni almashtirish (Touch Swipe)
  useEffect(() => {
    if (!swipeOn) return undefined;
    let startX = 0;
    let startY = 0;
    let ignore = false;

    const onStart = (e) => {
      if (e.touches.length !== 1) {
        ignore = true;
        return;
      }
      const el = e.target;
      if (el?.closest?.('input, textarea, select, [data-no-swipe]')) {
        ignore = true;
        return;
      }
      ignore = false;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    };

    const onEnd = (e) => {
      if (ignore || !e.changedTouches?.length) return;
      const dx = e.changedTouches[0].clientX - startX;
      const dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 72 && Math.abs(dx) > Math.abs(dy) * 1.6) {
        stepTab(dx < 0 ? 1 : -1);
      }
    };

    window.addEventListener('touchstart', onStart, { passive: true });
    window.addEventListener('touchend', onEnd, { passive: true });
    return () => {
      window.removeEventListener('touchstart', onStart);
      window.removeEventListener('touchend', onEnd);
    };
  }, [swipeOn]);

  // 2. Kamera orqali qo'l silkitish imo-ishoralarini tanish (Hand Gesture Motion)
  useEffect(() => {
    if (!handOn) {
      setStatus('');
      setError('');
      return undefined;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Bu brauzerda kamera qo'llab-quvvatlanmaydi.");
      return undefined;
    }

    let cancelled = false;
    let stream = null;
    let timer = 0;
    let prevFrame = null;
    const history = [];
    let lastTrigger = 0;

    const W = 80;
    const H = 60;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: 'user', width: { ideal: 160 }, height: { ideal: 120 } }, audio: false })
      .then((s) => {
        if (cancelled) {
          s.getTracks().forEach((t) => t.stop());
          return;
        }
        stream = s;
        setError('');
        setStatus("Qo'lni chapga yoki o'ngga silkiting");
        if (videoRef.current) {
          videoRef.current.srcObject = s;
          videoRef.current.play().catch(() => {});
        }

        timer = window.setInterval(() => {
          const vid = videoRef.current;
          if (!vid || vid.readyState < 2 || !ctx) return;
          ctx.drawImage(vid, 0, 0, W, H);
          const data = ctx.getImageData(0, 0, W, H).data;

          const cur = new Uint8Array(W * H);
          for (let i = 0, j = 0; i < data.length; i += 4, j++) {
            cur[j] = (data[i] * 3 + data[i + 1] * 6 + data[i + 2]) / 10;
          }

          if (prevFrame) {
            let sumX = 0;
            let count = 0;
            for (let y = 0; y < H; y++) {
              for (let x = 0; x < W; x++) {
                const idx = y * W + x;
                if (Math.abs(cur[idx] - prevFrame[idx]) > 28) {
                  sumX += x;
                  count++;
                }
              }
            }

            const now = performance.now();
            if (count > 55 && count < W * H * 0.55) {
              const cx = sumX / count;
              history.push({ x: cx, t: now });
              while (history.length && now - history[0].t > 450) history.shift();

              if (history.length >= 4 && now - lastTrigger > 950) {
                const dx = history[history.length - 1].x - history[0].x;
                if (Math.abs(dx) > 18) {
                  lastTrigger = now;
                  history.length = 0;
                  // Kamera oynasida tasvir teskari: o'ngga harakat -> oldingi, chapga -> keyingi
                  stepTab(dx > 0 ? -1 : 1);
                }
              }
            } else if (now - (history[history.length - 1]?.t || 0) > 300) {
              history.length = 0;
            }
          }
          prevFrame = cur;
        }, 70);
      })
      .catch(() => {
        if (!cancelled) setError("Kameraga ruxsat berilmadi. Brauzer sozlamasidan ruxsat bering.");
      });

    return () => {
      cancelled = true;
      clearInterval(timer);
      if (stream) stream.getTracks().forEach((t) => t.stop());
    };
  }, [handOn]);

  if (!handOn) return null;

  return (
    <div className="fixed right-4 bottom-22 z-40 flex items-center gap-2.5 rounded-2xl border border-turq/45 bg-[#071633]/95 p-2.5 text-plaster shadow-2xl md:right-6 md:bottom-6">
      <div className="relative h-14 w-18 overflow-hidden rounded-xl border border-plaster/15 bg-black">
        <video
          ref={videoRef}
          muted
          playsInline
          className="h-full w-full -scale-x-100 object-cover"
        />
        {!status && !error && (
          <span className="absolute inset-0 flex items-center justify-center text-turq-soft">
            <Camera className="size-4 animate-pulse" />
          </span>
        )}
      </div>

      <div className="min-w-0 max-w-[165px] space-y-0.5 text-xs">
        <div className="flex items-center gap-1 font-bold text-turq-soft">
          <Hand className="size-3.5 shrink-0" />
          <span>Qo'l boshqaruvi</span>
        </div>
        {badge ? (
          <p className="font-bold text-ochre">{badge}</p>
        ) : error ? (
          <p className="text-[11px] leading-tight text-rose-300">{error}</p>
        ) : (
          <p className="text-[11px] leading-tight text-plaster/70">{status || 'Kamera ulanmoqda...'}</p>
        )}
      </div>

      <button
        type="button"
        aria-label="Qo'l boshqaruvini o'chirish"
        onClick={() => actions.setSetting('handGestures', false)}
        className="self-start rounded-full p-1 text-plaster/55 transition hover:bg-plaster/10 hover:text-plaster"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}
