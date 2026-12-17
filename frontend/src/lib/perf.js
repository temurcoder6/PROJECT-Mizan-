// Kuchsiz qurilmani aniqlaydi: kam yadro yoki xotira, "kamroq harakat" sozlamasi, yoki ?lite=1.
// html elementiga .lite qo'yiladi: blur va doimiy 3D aylanish o'chadi, sayt silliq qoladi.
export function detectLite() {
  if (typeof window === 'undefined') return false;
  const q = new URLSearchParams(location.search);
  if (q.get('lite') === '0') return false;
  if (q.get('lite') === '1') return true;
  try {
    const saved = localStorage.getItem('mizan_lite');
    if (saved === '1') return true;
    if (saved === '0') return false;
  } catch {
    /* saqlanmagan bo'lsa avtomatik aniqlash */
  }
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const cores = navigator.hardwareConcurrency || 4;
  const mem = navigator.deviceMemory || 4;
  return Boolean(reduce || cores <= 2 || mem <= 2);
}

// Sozlamadan o'zgartirish: tanlovni saqlaydi va sahifani qayta yuklaydi.
export function setLiteOverride(on) {
  try {
    localStorage.setItem('mizan_lite', on ? '1' : '0');
  } catch {
    /* ignore */
  }
  location.reload();
}

// iPhone/iPad Safari: qotishning asosiy sababi blur (backdrop-filter). Shuning uchun faqat blur o'chadi (html.noblur),
// 3D aylanish va animatsiyalar (faqat transform, yengil) saqlanadi.
function isIOS() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
}

export const LITE = detectLite();
function isMobileTouch() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia?.('(pointer: coarse)').matches || window.innerWidth < 768;
}
if (typeof document !== 'undefined') {
  if (LITE) document.documentElement.classList.add('lite');
  if (isIOS() || isMobileTouch()) document.documentElement.classList.add('noblur');
}
