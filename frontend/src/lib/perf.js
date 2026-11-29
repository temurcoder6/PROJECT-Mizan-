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
  // iPhone/iPad Safari: blur va doimiy 3D skrollda qotadi, shuning uchun yengil rejim avtomatik yoqiladi
  const ua = navigator.userAgent || '';
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  if (ios) return true;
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

export const LITE = detectLite();
if (typeof document !== 'undefined' && LITE) document.documentElement.classList.add('lite');
