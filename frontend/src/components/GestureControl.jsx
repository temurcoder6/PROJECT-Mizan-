import { useEffect, useRef, useState } from 'react';
import { Hand, ZoomIn, ZoomOut } from 'lucide-react';
import { useStore } from '../store';

// Ekrandagi surish (Swipe & Pinch) + Haqiqiy Qo'l AI (MediaPipe HandLandmarker):
// Yuz/bosh harakati UMUMAN ta'sir qilmaydi — faqat qo'l va barmoqlar taniladi, kamera esa ko'rinmaydi!
export default function GestureControl({ route, tabs, go }) {
  const { settings } = useStore();
  const swipeOn = settings.swipeNav !== false;
  const camOn = Boolean(settings.cameraGestures);

  const videoRef = useRef(null);
  const [badge, setBadge] = useState('');
  const [badgeKind, setBadgeKind] = useState('hand');
  const [handActive, setHandActive] = useState(false);
  const [camReady, setCamReady] = useState(false);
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
    badgeTimerRef.current = window.setTimeout(() => setBadge(''), 1500);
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

  // 1. Ekrandagi barmoq/kursor imo-ishoralari (Swipe & Pinch Zoom)
  useEffect(() => {
    if (!swipeOn) {
      if (!camOn) document.documentElement.style.fontSize = '';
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
        if (Math.abs(d - pinchStartDist) > 10) {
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
  }, [swipeOn, camOn]);

  // 2. Haqiqiy Qo'l Imo-ishora AI (MediaPipe HandLandmarker — faqat qo'lni taniydi, yuz/boshni E'TIBORSIZ qoldiradi)
  useEffect(() => {
    if (!camOn) {
      setCamReady(false);
      setHandActive(false);
      return undefined;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      showBadge("Kamera qo'llab-quvvatlanmaydi", 'hand');
      return undefined;
    }

    let cancelled = false;
    let stream = null;
    let landmarker = null;
    let timer = 0;

    const wristHistory = [];
    let lastActionAt = 0;
    let lastVideoTime = -1;
    let poseStreak = { name: '', since: 0 };

    // MCP (5,9,13,17) ga nisbatan uchi (8,12,16,20) qanchalik ochilganini aniq tekshirish
    const countExtended = (lm) => {
      const wrist = lm[0];
      const d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
      const palm = Math.max(0.04, d(lm[9], wrist));
      const idx = d(lm[8], wrist) > Math.max(d(lm[6], wrist), palm * 1.15);
      const mid = d(lm[12], wrist) > Math.max(d(lm[10], wrist), palm * 1.15);
      const ring = d(lm[16], wrist) > Math.max(d(lm[14], wrist), palm * 1.1);
      const pinky = d(lm[20], wrist) > Math.max(d(lm[18], wrist), palm * 1.05);
      const folded = [
        d(lm[8], wrist) < palm * 1.08,
        d(lm[12], wrist) < palm * 1.08,
        d(lm[16], wrist) < palm * 1.05,
        d(lm[20], wrist) < palm * 1.05,
      ].filter(Boolean).length;
      return { idx, mid, ring, pinky, total: [idx, mid, ring, pinky].filter(Boolean).length, folded };
    };

    const start = async () => {
      showBadge("Qo'l tanish tizimi yuklanmoqda...", 'hand');
      try {
        const [{ FilesetResolver, HandLandmarker }, s] = await Promise.all([
          import('@mediapipe/tasks-vision'),
          navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 320 }, height: { ideal: 240 } }, audio: false }),
        ]);

        if (cancelled) {
          s.getTracks().forEach((t) => t.stop());
          return;
        }
        stream = s;
        if (videoRef.current) {
          videoRef.current.srcObject = s;
          await videoRef.current.play().catch(() => {});
        }

        const vision = await FilesetResolver.forVisionTasks('/mediapipe/wasm');
        const opts = {
          baseOptions: { modelAssetPath: '/mediapipe/hand_landmarker.task', delegate: 'GPU' },
          runningMode: 'VIDEO',
          numHands: 1,
          minHandDetectionConfidence: 0.5,
          minHandPresenceConfidence: 0.5,
          minTrackingConfidence: 0.5,
        };
        try {
          landmarker = await HandLandmarker.createFromOptions(vision, opts);
        } catch {
          opts.baseOptions.delegate = 'CPU';
          landmarker = await HandLandmarker.createFromOptions(vision, opts);
        }

        if (cancelled) {
          landmarker.close();
          return;
        }
        setCamReady(true);
        showBadge("Qo'l imo-ishorasi tayyor ✋", 'hand');

        timer = window.setInterval(() => {
          const vid = videoRef.current;
          if (!vid || vid.readyState < 2 || !landmarker || vid.currentTime === lastVideoTime) return;
          lastVideoTime = vid.currentTime;

          const now = performance.now();
          let res;
          try {
            res = landmarker.detectForVideo(vid, now);
          } catch {
            return;
          }

          const hand = res?.landmarks?.[0];
          if (!hand) {
            setHandActive(false);
            wristHistory.length = 0;
            poseStreak = { name: '', since: 0 };
            return;
          }
          setHandActive(true);

          // 1) Chapga / O'ngga qo'l silkitish (faqat qo'l kafti koordinatasi)
          const wx = hand[9].x;
          wristHistory.push({ x: wx, t: now });
          while (wristHistory.length && now - wristHistory[0].t > 550) wristHistory.shift();

          if (wristHistory.length >= 3 && now - lastActionAt > 900) {
            const dx = wristHistory[wristHistory.length - 1].x - wristHistory[0].x;
            if (Math.abs(dx) > 0.13) {
              lastActionAt = now;
              wristHistory.length = 0;
              poseStreak = { name: '', since: 0 };
              stepTab(dx > 0 ? -1 : 1);
              return;
            }
          }

          // 2) Aniq qo'l ishoralari (Musht / Ochiq kaft / 1-barmoq / 2-barmoq)
          const f = countExtended(hand);
          let pose = '';
          if (f.folded >= 3) pose = 'fist'; // Musht (qisilgan) -> Uzoqlashtirish
          else if (f.total === 4) pose = 'open'; // Ochiq kaft -> Yaqinlashtirish
          else if (f.idx && !f.mid && !f.ring && !f.pinky) pose = 'one'; // 1 barmoq -> Mizan AI
          else if (f.idx && f.mid && !f.ring && !f.pinky) pose = 'two'; // 2 barmoq -> Tez yozish

          if (!pose) {
            poseStreak = { name: '', since: 0 };
            return;
          }

          if (poseStreak.name !== pose) {
            poseStreak = { name: pose, since: now };
            return;
          }

          if (now - poseStreak.since >= 280 && now - lastActionAt > 950) {
            lastActionAt = now;
            poseStreak = { name: '', since: 0 };
            if (pose === 'open') applyZoom(scaleRef.current + 0.1);
            else if (pose === 'fist') applyZoom(scaleRef.current - 0.1);
            else if (pose === 'one') {
              goRef.current('yordamchi');
              showBadge('Mizan AI ochildi ☝️', 'hand');
            } else if (pose === 'two') {
              goRef.current('yozuvlar');
              showBadge('Tez yozish ochildi ✌️', 'hand');
            }
          }
        }, 70);
      } catch {
        if (!cancelled) showBadge("Kameraga ruxsat bering", 'hand');
      }
    };

    start();

    return () => {
      cancelled = true;
      clearInterval(timer);
      if (landmarker) try { landmarker.close(); } catch {}
      if (stream) stream.getTracks().forEach((t) => t.stop());
    };
  }, [camOn]);

  const Icon = badgeKind === 'zoomIn' ? ZoomIn : badgeKind === 'zoomOut' ? ZoomOut : Hand;

  return (
    <>
      {camOn && (
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          aria-hidden="true"
          className="pointer-events-none fixed right-0 bottom-0 -z-50 h-48 w-64 opacity-[0.001]"
        />
      )}
      {camOn && camReady && !badge && (
        <div className="pointer-events-none fixed top-16 right-3 z-40 flex items-center gap-1.5 rounded-full border border-turq/30 bg-[#071633]/85 px-2.5 py-1 text-[10px] font-semibold text-plaster/80 shadow">
          <span className={`size-2 rounded-full ${handActive ? 'bg-emerald-400 animate-pulse' : 'bg-plaster/35'}`} />
          <span>{handActive ? "Qo'l aniqlandi ✋" : "Qo'lni ko'rsating"}</span>
        </div>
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
