# MIZAN — Hakamlar oldida taqdimot nutqi va qiyin savollarga javoblar

**Muallif:** Temur Xolliyev  
**Jonli sayt:** https://mizan-app-14ef.onrender.com  
**Slayd:** https://mizan-app-14ef.onrender.com/slayd.html  
**GitHub:** https://github.com/temurcoder6/PROJECT-Mizan-  

---

## 1. Slayd bo'yicha 3 daqiqalik nutq matni

### 1-slayd — Kirish
> «Assalomu alaykum, hurmatli hakamlar! Men Temur Xolliyevman, **Mizan** shaxsiy moliya va kunlik pul rejasi platformasini taqdim etaman. Ko'pchiligimizda oy oxirida *"pulim qayerga ketdi?"* degan savol bo'ladi. Mizan oy oxirini kutmasdan, **bugun qancha sarflash mumkinligini** aniq hisoblab beradi.»

### 2-slayd — Muammo
> «Bozorda 3 ta katta muammo bor:  
> 1) Bank ilovalari (Click, Payme) faqat o'z kartangizni ko'radi, **qo'ldagi naqd pul** esa hisobdan tushib qoladi.  
> 2) Odam oylikning o'rtasida hisobda pul ko'rib, ijara va qarzni unutib sarflab qo'yadi.  
> 3) Oddiy daftar yoki murakkab Excel ilovalarni odamlar 3 kunda tashlab ketadi.»

### 3-slayd — Yechim (Asosiy formula)
> «Mizan taxmin qilmaydi — ochiq formula bilan hisoblaydi:  
> **Bugungi limit = (Qo'ldagi pul − Majburiy to'lovlar − Yaqin qarzlar − Maqsad ajratmasi) ÷ Daromadgacha qolgan kunlar.**  
> Foydalanuvchi «Hisob qanday chiqdi» tugmasini bossa, har bir so'm qayerdan ayirilganini ko'radi.»

### 4-slayd — Asosiy imkoniyatlar
> «Ilovada bank kartalari (Uzcard, Humo, Visa) va **Naqd pul hamyoni** alohida ko'rinishda turadi. Maqsadlar bo'limida telefon yoki ta'lim uchun muddat qo'ysangiz, kunlik va haftalik rejani tuzadi. Qarzlar muddati kelganda ogohlantiradi va Moliyaviy salomatlik indeksini chiqaradi.»

### 5-slayd — Mizan AI va Firibgarlikdan himoya
> «**Mizan AI** — o'zbek tilidagi (ham lotin, ham **Ўзбекча Кирилл**, rus va ingliz tillarida) maslahatchi. Foydalanuvchi ovozda yoki matnda *"Maqsadimga yetishimga qancha qoldi?"* desa, tizim qolgan kunni, kunlik, haftalik va oylik yig'ish kerak bo'lgan summani darhol hisoblab aytadi. Bundan tashqari, **Xavfsizlik** bo'limida shubhali SMS yoki skrinshotni yuklab, firibgarlik belgilarini AI orqali tekshirish mumkin.»

### 6-slayd — Ishonch va Xavfsizlik
> «Biz foydalanuvchidan **hech qachon** 16 xonali karta raqami, PIN-kod yoki CVV so'ramaymiz — server ularni qabul qilmaydi. Parollar `scrypt` bilan shifrlanadi, Google va GitHub orqali kirish bor, istalgan payt barcha ma'lumotni JSON/CSV qilib yuklab olish yoki hisobni o'chirish mumkin.»

### 7-slayd — Texnik arxitektura
> «Loyiha to'liq JavaScript'da yozilgan: Frontend — React + Vite + Tailwind (mobil telefonlar uchun moslangan), Backend — Node.js + SQLite (70 ta frontend va 140+ backend avtomatik testlari bor), bulutda Render'da ishlaydi va 4 bo'limli maxfiy Admin paneliga ega.»

### 8-slayd — Biznes model (Daromad)
> «Asosiy funksiyalar hamma uchun bepul. Daromad esa ikki yo'ldan keladi: **Mizan Pro** obunasi va **B2B hamkorlik (CPA)** tavsiyalari. Foydalanuvchi ma'lumotlari hech qachon sotilmaydi.»

### 9-slayd — Jonli sayt va QR-kod
> «Sayt hozir internetda jonli ishlab turibdi. Telefoningiz kamerasi bilan QR-kodni skanerlab, hoziroq sinab ko'rishingiz mumkin. E'tiboringiz uchun katta rahmat!»

---

## 2. Hakamlarning eng qiyin 2 ta savoliga tayyor javoblar

### Savol 1: «Daromad qanday bo'ladi? Bu loyiha qanday pul topadi?»
**Javob:**
1. **Freemium — Mizan Pro obunasi (B2C):**  
   Kunlik reja, xarajat, qarz va maqsadlar hamma uchun **bepul** (foydalanuvchi yig'ish uchun). Pullik **Mizan Pro** tarifida (taxminan oyiga 10–20 ming so'm) oilaviy umumiy byudjet, chekni AI skanerlash, chuqur oylik tahlil va kengaytirilgan AI maslahatlar bo'ladi.
2. **B2B Hamkorlik — CPA / Affiliate (Banklar va do'konlar):**  
   Mizan AI ichida foydalanuvchi o'zi bank kartasi, omonat yoki texnika narxini so'raganda (masalan, TBC Salom Card, Uzum Bank, Anorbank, Olcha.uz), tizim shaffof taqqoslab rasmiy havolani beradi. Hamkor bank yoki do'kon mijoz o'tgani uchun Mizan'ga tavsiya komissiyasi to'laydi — **foydalanuvchi uchun narx oshmaydi** va **shaxsiy ma'lumotlar hech qachon sotilmaydi**. Admin panelimizda CPA o'tishlar statistikasi hozirdan sanalib boriladi.
*(Halol eslatma: agar hakam "hozir daromad bormi?" deb so'rasa, "hozir sinov bosqichidamiz, daromad modeli va Admin/CPA hisoblagichi tayyor, keyingi bosqichda haqiqiy to'lov va hamkorlik shartnomalari ulanadi" deb ochiq ayting.)*

---

### Savol 2: «Foydalanuvchilar erinib, 1–2 hafta yoki 1–2 oy ichida tashlab ketadi-ku? Qanday ushlab qolasiz?»
**Javob:**
«Bu moliyaviy ilovalardagi **eng katta muammo** — biz buni tushunib, 5 ta aniq mexanizm qo'shganmiz:»
1. **2 bosishda kiritish va ovozli yozish:**  
   Uzun formalar to'ldirilmaydi — faqat summa + toifa yoki Mizan AI'ga gapirib (*«non 5000»*) yozish kifoya.
2. **«Unutilgan kun» va «Bugun xarajat bo'lmadi»:**  
   Odam 2–3 kun yozmay qolsa, boshqa ilovalarda *"hisob buzildi"* deb tashlab ketadi. Mizan'da esa o'tgan kunni bitta umumiy summa bilan to'ldirib qo'yish yoki «Xarajat bo'lmadi» bosish mumkin — va **yozilmagan kun maqsad rejasini jazolamaydi**.
3. **Telegram bot orqali yozish va yumshoq eslatma:**  
   Saytga kirishga erinsa, Telegram botda (`non 5000`) yozadi — bitta bazaga tushadi. Kechqurun sozlangan vaqtda yumshoq eslatma keladi.
4. **Ketma-ket kunlar zanjiri (Streak) va Nishonlar:**  
   Har kunlik uzluksiz zanjir va Moliyaviy salomatlik indeksi foydalanuvchiga o'sishini ko'rsatib, qiziqishni saqlaydi.
5. **Shaxsiy foyda hissi («Odat tuzoqlari»):**  
   Ilova 10 kundan keyin foydalanuvchiga mayda xarajatlar (masalan, kunlik kofe/taksi oyiga 360 ming so'mga chiqayotgani) va maqsadga necha kun qolganini ko'rsatadi — odam **natija ko'rgani uchun** qaytib kiradi.
6. **1 bosishlik tezkor shablon tugmalar:**  
   Bosh sahifada *Non, Yo'lkira, Taksi, Tushlik, Kofe* kabi kundalik xarajatlar bitta bosishda yoziladi — raqam terishga ham hojat qolmaydi.

---

## 3. Sayt Xavfsizligi — Hakamlar uchun nutq matni

> «Hurmatli hakamlar, moliyaviy ilovada eng muhim narsa — **ishonch va xavfsizlik**. Biz Mizan'da foydalanuvchi mablag'iga nol xavf tamoyilini qo'llaganmiz:
> 1. **Bank paroli, PIN va CVV hech qachon so'ralmaydi:** Foydalanuvchi faqat karta nomi va oxirgi 4 raqamini kiritadi. Server esa 16 xonali karta raqami, PIN yoki CVV kabi maydonlarni avtomatik `400` xato bilan rad etadi.
> 2. **Kuchli shifrlash va sessiya himoyasi:** Barcha parollar `scrypt` tuzlangan xesh bilan saqlanadi, sessiya tokenlari faqat xesh ko'rinishida bazada turadi (`HttpOnly` cookie), Google va GitHub OAuth esa bir martalik `state` orqali CSRF hujumidan himoyalangan.
> 3. **Hujumlarga qarshi qalqon:** Kirish va Admin panelida **Brute-force (parol terish) cheklovi** (`timingSafeEqual` + 6 xato urinishdan keyin 10 daqiqa bloklash), API tezlik chegarasi (rate-limit), `Content-Security-Policy` (CSP), `X-Frame-Options`, `Cross-Origin-Resource-Policy` va yo'l hujumlaridan himoya yoqilgan (12+ maxsus xavfsizlik testi bilan tekshirilgan).
> 4. **AI Firibgarlik tekshiruvi va ma'lumot egasi:** Foydalanuvchi shubhali SMS yoki skrinshotni Mizan AI orqali tekshirtira oladi, hamda istalgan payt barcha ma'lumotlarini JSON/CSV formatda yuklab olib, hisobini butunlay o'chira oladi.»
