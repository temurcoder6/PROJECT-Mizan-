import { useEffect, useRef, useState } from 'react';
import { Hand, ZoomIn, ZoomOut } from 'lucide-react';
import { useStore } from '../store';

// Kamerasiz ekran imo-ishoralari + Ko'rinmas kamera (foydalanuvchiga ko'rinmaydi!)
export default function GestureControl({ route, tabs, go }) {
  const { settings } = useStore();
  const swipeOn = settings.swipeNav !== false;
  const camOn = Boolean(settings.cameraGestures);

  const videoRef = useRef(null);
  const [badge, setBadge] = useState('');
  const [badgeKind, setBadgeKind] = useState('hand');
  const [trail, setTrail] = useState([]);

  const routeRef = useRef(route);
  const tabsRef = useRef(tabs);
  const goRef = useRef(go);
  const scaleRef = useRef(1);
  const badgeTimerRef = useRef(0);

  useEffect(() => {
    routeRef.current = route;
    tabsRef.current = tabs;
    goRef.current = go;
  }, [route, tabs, go]);

  const showBadge = (text, kind = 'hand') => {
    setBadge(text);
    setBadgeKind(kind);
    clearTimeout(badgeTimerRef.current);
    badgeTimerRef.current = window.setTimeout(() => setBadge(''), 1400);
  };

  const applyZoom = (nextScale) => {
    const clamped = Math.max(0.85, Math.min(1.25, Math.round(nextScale * 20) / 20));
    if (clamped === scaleRef.current) return;
    const dir = clamped > scaleRef.current ? 'zoomIn' : 'zoomOut';
    scaleRef.current = clamped;
    document.documentElement.style.fontSize = clamped === 1 ? '' : `${(clamped * 16).toFixed(2)}px`;
    showBadge(`${dir === 'zoomIn' ? 'Yaqinlashtirish' : 'Uzoqlashtirish'}: ${Math.round(clamped * 100)}%`, dir);
  };

  const stepTab = (dir) => {
    const list = tabsRef.current || [];
    if (!list.length) return;
    const cur = list.findIndex((t) => t.id === routeRef.current);
    const idx = cur >= 0 ? cur : 0;
    const nextIdx = (idx + dir + list.length) % list.length;
    const target = list[nextIdx];
    if (target) {
      goRef.current(target.id);
      showBadge(dir > 0 ? `${target.label} →` : `← ${target.label}`, 'hand');
    }
  };

  // 1. Ekranda surish, 2-barmoq yozish va chimdib kattalashtirish (Swipe & Pinch Zoom)
  useEffect(() => {
    if (!swipeOn) {
      document.documentElement.style.fontSize = '';
      setTrail([]);
      return undefined;
    }

    let active = false;
    let startX = 0;
    let startY = 0;
    let startTime = 0;
    let pinchStartDist = 0;
    let pinchStartScale = 1;
    let isPinching = false;
    let twoFingerTap = false;

    const isInput = (el) => Boolean(el?.closest?.('input, textarea, select, [data-no-swipe]'));
    const dist = (t1, t2) => Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);

    const begin = (x, y, target) => {
      if (isInput(target)) {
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
      if ((Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy)) || (startY > window.innerHeight * 0.72 && dy < -18)) {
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

      if (dt < 800 && startY > window.innerHeight * 0.72 && dy < -68 && Math.abs(dy) > Math.abs(dx) * 1.35) {
        goRef.current('yordamchi');
        showBadge('Mizan AI ochildi ↑', 'hand');
        return;
      }

      if (dt < 800 && Math.abs(dx) > 58 && Math.abs(dx) > Math.abs(dy) * 1.45) {
        stepTab(dx < 0 ? 1 : -1);
      }
    };

    const onTouchStart = (e) => {
      if (e.touches.length === 2) {
        active = false;
        isPinching = true;
        twoFingerTap = true;
        pinchStartDist = dist(e.touches[0], e.touches[1]);
        pinchStartScale = scaleRef.current;
        return;
      }
      if (e.touches.length === 1) {
        isPinching = false;
        twoFingerTap = false;
        begin(e.touches[0].clientX, e.touches[0].clientY, e.target);
      } else {
        active = false;
      }
    };

    const onTouchMove = (e) => {
      if (e.touches.length === 2 && isPinching) {
        const d = dist(e.touches[0], e.touches[1]);
        if (Math.abs(d - pinchStartDist) > 16) {
          twoFingerTap = false;
          applyZoom(pinchStartScale * (d / Math.max(1, pinchStartDist)));
        }
        return;
      }
      if (e.touches.length === 1) move(e.touches[0].clientX, e.touches[0].clientY);
    };

    const onTouchEnd = (e) => {
      if (isPinching) {
        if (twoFingerTap && e.touches.length === 0) {
          twoFingerTap = false;
          goRef.current('yozuvlar');
          showBadge('Tez yozish ochildi ✎', 'hand');
        }
        if (e.touches.length === 0) isPinching = false;
        return;
      }
      if (e.changedTouches?.length) finish(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
    };

    const onMouseDown = (e) => {
      if (e.button === 0 && !e.target?.closest?.('button, a')) begin(e.clientX, e.clientY, e.target);
    };
    const onMouseMove = (e) => {
      if (active) move(e.clientX, e.clientY);
    };
    const onMouseUp = (e) => {
      if (active) finish(e.clientX, e.clientY);
    };

    const onCustomZoom = (ev) => {
      if (typeof ev.detail?.scale === 'number') applyZoom(ev.detail.scale);
    };

    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('mousedown', onMouseDown, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mouseup', onMouseUp, { passive: true });
    window.addEventListener('mizan:zoom', onCustomZoom);

    return () => {
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('mizan:zoom', onCustomZoom);
    };
  }, [swipeOn]);

  // 2. Ko'rinmas kamera orqali qo'l harakatini aniqlash (Foydalanuvchiga kamera oynasi KO'RINMAYDI!)
  useEffect(() => {
    if (!camOn || !navigator.mediaDevices?.getUserMedia) return undefined;

    let cancelled = false;
    let stream = null;
    let timer = 0;
    let prevFrame = null;
    const history = [];
    let lastTrigger = 0;

    const W = 64;
    const H = 48;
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
        if (videoRef.current) {
          videoRef.current.srcObject = s;
          videoRef.current.play().catch(() => {});
        }
        showBadge("Ko'rinmas qo'l boshqaruvi yoqildi", 'hand');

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
            let sumY = 0;
            let count = 0;
            for (let y = 0; y < H; y++) {
              for (let x = 0; x < W; x++) {
                const idx = y * W + x;
                if (Math.abs(cur[idx] - prevFrame[idx]) > 26) {
                  sumX += x;
                  sumY += y;
                  count++;
                }
              }
            }

            const now = performance.now();
            if (count > 40 && count < W * H * 0.6) {
              history.push({ x: sumX / count, y: sumY / count, count, t: now });
              while (history.length && now - history[0].t > 500) history.shift();

              if (history.length >= 4 && now - lastTrigger > 950) {
                const first = history[0];
                const last = history[history.length - 1];
                const dx = last.x - first.x;
                const dy = last.y - first.y;

                if (Math.abs(dx) > 15 && Math.abs(dx) > Math.abs(dy) * 1.3) {
                  lastTrigger = now;
                  history.length = 0;
                  stepTab(dx > 0 ? -1 : 1);
                } else if (dy < -12 && Math.abs(dy) > Math.abs(dx) * 1.3) {
                  lastTrigger = now;
                  history.length = 0;
                  goRef.current('yordamchi');
                  showBadge('Mizan AI ochildi ↑', 'hand');
                } else if (first.count > 45 && last.count > first.count * 1.55) {
                  lastTrigger = now;
                  history.length = 0;
                  applyZoom(scaleRef.current + 0.1);
                } else if (first.count > 90 && last.count < first.count * 0.62) {
                  lastTrigger = now;
                  history.length = 0;
                  applyZoom(scaleRef.current - 0.1);
                }
              }
            } else if (now - (history[history.length - 1]?.t || 0) > 320) {
              history.length = 0;
            }
          }
          prevFrame = cur;
        }, 70);
      })
      .catch(() => {
        if (!cancelled) showBadge("Kameraga ruxsat berilmadi", 'hand');
      });

    return () => {
      cancelled = true;
      clearInterval(timer);
      if (stream) stream.getTracks().forEach((t) => t.stop());
    };
  }, [camOn]);

  const Icon = badgeKind === 'zoomIn' ? ZoomIn : badgeKind === 'zoomOut' ? ZoomOut : Hand;

  return (
    <>
      {camOn && (
        <video
          ref={videoRef}
          muted
          playsInline
          aria-hidden="true"
          className="pointer-events-none fixed -left-[9999px] top-0 h-px w-px opacity-0"
        />
      )}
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
          <Icon className="size-3.5 text-ochre" />
          <span>{badge}</span>
        </div>
      )}
    </>
  );
}
