// Ovozli bildirishnoma: tayyor audio fayllar (public/voice/*.wav). Sayt ochiq va foydalanuvchi yoqqan bo'lsa ishlaydi.
// Jumlalarda summa, ism yoki karta yo'q: ovoz boshqalar eshitsa ham shaxsiy ma'lumot oshkor bo'lmaydi.

// Ogohlantirish turi + darajasi -> audio fayl. Ma'lumot darajasidagi (info) ogohlantirishlar ovozsiz,
// faqat oy oxiridagi «tejab qoldingiz» tabrigi bundan mustasno.
const VOICE_FOR = {
  'daily-limit:danger': 'limit-over',
  'daily-limit:warn': 'limit-near',
  'deficit:danger': 'deficit',
  'debt:warn': 'debt',
  'debt:danger': 'debt',
  'goal:warn': 'goal',
  'category:warn': 'category',
  'month-end:warn': 'month-over',
  'month-end:info': 'month-saved',
};

export function voiceKeyFor(alert) {
  return VOICE_FOR[`${alert?.kind}:${alert?.severity}`] || null;
}

let audio = null;
let chain = Promise.resolve();

function player() {
  if (!audio && typeof Audio !== 'undefined') {
    audio = new Audio();
    audio.preload = 'auto';
  }
  return audio;
}

function playOnce(key) {
  const a = player();
  if (!a) return Promise.resolve(false);
  return new Promise((resolve) => {
    const done = (ok) => {
      a.removeEventListener('ended', onEnd);
      a.removeEventListener('error', onErr);
      // iOS qulf ekranda "Now Playing" pleyerini shu vaqtgacha ushlab turadi: elementni bo'shatamiz
      a.pause();
      a.removeAttribute('src');
      a.load();
      resolve(ok);
    };
    const onEnd = () => done(true);
    const onErr = () => done(false);
    a.addEventListener('ended', onEnd);
    a.addEventListener('error', onErr);
    a.src = `/voice/${key}.wav`;
    a.play().catch(() => done(false));
  });
}

// Ovozlar navbat bilan, bir-biriga qo'shilmasdan eshitiladi. Brauzer ruxsat bermasa false qaytadi.
export function speak(key) {
  chain = chain.then(() => playOnce(key)).catch(() => false);
  return chain;
}

// iPhone ovozni faqat bosish (tugma) paytida boshlashga ruxsat beradi: yoqish tugmasidan chaqiriladi.
export function playWelcome() {
  return speak('welcome');
}
