import { latToCyr } from './text.js';

export const LANG_OPTIONS = [
  { code: 'uz-UZ', ui: 'uz', script: 'lat', short: 'UZ', label: "O'zbek (Lotin)" },
  { code: 'uz-Cyrl-UZ', ui: 'uz-cyrl', script: 'cyrl', short: 'ЎЗ', label: 'Ўзбекча (Кирилл)' },
  { code: 'ru-RU', ui: 'ru', script: 'ru', short: 'RU', label: 'Русский' },
  { code: 'en-US', ui: 'en', script: 'en', short: 'EN', label: 'English' },
];

export function getUiLang(settings) {
  const s = settings || {};
  const v = s.voiceLang;
  const u = s.uiScript;
  if (v === 'ru-RU' || u === 'ru') return 'ru';
  if (v === 'en-US' || u === 'en') return 'en';
  if (v === 'uz-Cyrl-UZ' || u === 'cyrl') return 'uz-cyrl';
  return 'uz';
}

export function langOptionFor(codeOrUi) {
  return (
    LANG_OPTIONS.find((x) => x.code === codeOrUi || x.ui === codeOrUi || x.script === codeOrUi) ||
    LANG_OPTIONS[0]
  );
}

const normKey = (s) =>
  String(s)
    .replace(/[\u2018\u2019\u02BB\u02BC`]/g, "'")
    .replace(/\s+/g, ' ')
    .trim();

// [uzLatinKey, russian, english]
const ENTRIES = [
  // Navigation & shell
  ['Bosh sahifa', 'Главная', 'Home'],
  ['Yozuvlar', 'Записи', 'Entries'],
  ['Kartalar', 'Карты', 'Cards'],
  ['Qarzlar', 'Долги', 'Debts'],
  ['Maqsadlar', 'Цели', 'Goals'],
  ['Mizan AI', 'Mizan AI', 'Mizan AI'],
  ['Hisobot', 'Отчёт', 'Reports'],
  ['Xavfsizlik', 'Безопасность', 'Security'],
  ['Yordam', 'Помощь', 'Help'],
  ['Sozlamalar', 'Настройки', 'Settings'],
  ['Admin', 'Админ', 'Admin'],
  ['Shaxsiy moliya', 'Личные финансы', 'Personal finance'],
  ['Sayt', 'Сайт', 'Site'],
  ['Menyu', 'Меню', 'Menu'],
  ['Barcha bo\'limlar', 'Все разделы', 'All sections'],
  ['Bo\'limlar', 'Разделы', 'Sections'],
  ['Sahifalar', 'Страницы', 'Pages'],
  ['Yon panelni ochish', 'Открыть боковую панель', 'Open side drawer'],
  ['O\'ng menyuni ochish', 'Открыть правое меню', 'Open right menu'],
  ['Panelni yopish', 'Закрыть панель', 'Close panel'],
  ['Yuklanmoqda', 'Загрузка', 'Loading'],
  ['Yuklanmoqda…', 'Загрузка…', 'Loading…'],
  ['Asosiy dock paneli', 'Основная панель', 'Main dock'],
  ['Namuna ma\'lumot bilan. Bosib ko\'ring', 'С демо-данными. Нажмите и попробуйте', 'Demo mode with sample data. Tap to try'],
  ['Ilovani ochish', 'Открыть приложение', 'Open app'],
  ['Ilovada ochish', 'Открыть в приложении', 'Open in app'],
  ['Kirish', 'Войти', 'Sign in'],
  ['Ro\'yxatdan o\'tish', 'Регистрация', 'Sign up'],

  // Categories & payment methods
  ['Oziq-ovqat', 'Продукты', 'Food'],
  ['Bozor', 'Базар', 'Bazaar'],
  ['Transport', 'Транспорт', 'Transport'],
  ['Kommunal', 'Коммунальные', 'Utilities'],
  ['Telefon va internet', 'Связь', 'Phone & internet'],
  ['Uy-ro\'zg\'or', 'Дом', 'Household'],
  ['To\'y va mehmon', 'Свадьба и гости', 'Events & gifts'],
  ['Kiyim', 'Одежда', 'Clothes'],
  ['Dori-darmon', 'Здоровье', 'Health'],
  ['O\'qish', 'Учёба', 'Education'],
  ['Ko\'ngilochar', 'Развлечения', 'Fun'],
  ['Texnika va gadjet', 'Техника', 'Tech & gadgets'],
  ['Kredit va nasiya', 'Кредит и рассрочка', 'Loans & installment'],
  ['Sport va fitnes', 'Спорт', 'Sports & fitness'],
  ['Bolalar', 'Дети', 'Kids'],
  ['Obunalar va xizmatlar', 'Подписки', 'Subscriptions'],
  ['Xayriya va ehson', 'Благотворительность', 'Charity'],
  ['Kun jami (tafsilotsiz)', 'Итого за день', 'Day total'],
  ['Boshqa', 'Другое', 'Other'],
  ['Ish haqi', 'Зарплата', 'Salary'],
  ['Savdo / xizmat', 'Торговля / услуги', 'Sales / services'],
  ['Dehqonchilik / chorva', 'Сельское хозяйство', 'Farming'],
  ['Oila yordami', 'Помощь семьи', 'Family support'],
  ['Boshqa daromad', 'Другой доход', 'Other income'],
  ['Naqd', 'Наличные', 'Cash'],
  ['Karta', 'Карта', 'Card'],
  ['O\'tkazma', 'Перевод', 'Transfer'],
  ['Boshqa karta', 'Другая карта', 'Other card'],
  ['Naqd hamyon', 'Наличный кошелёк', 'Cash wallet'],
  ['Naqd pul hamyonlari', 'Кошельки наличных', 'Cash wallets'],

  // Quick Entry & Transactions
  ['Tez kiritish', 'Быстрый ввод', 'Quick entry'],
  ['Tez yozing, reja moslashadi', 'Запишите быстро — план обновится', 'Log fast, your plan adapts'],
  ['1 bosishda tezkor shablonlar', 'Шаблоны в 1 клик', '1-tap quick presets'],
  ['Non', 'Хлеб', 'Bread'],
  ['Yo\'lkira', 'Проезд', 'Transit'],
  ['Taksi', 'Такси', 'Taxi'],
  ['Tushlik', 'Обед', 'Lunch'],
  ['Kofe', 'Кофе', 'Coffee'],
  ['Chekni rasmdan o‘qish (AI)', 'Сканировать чек (AI)', 'Scan receipt (AI)'],
  ['Chekni AI skanerlash', 'AI-сканер чека', 'AI receipt scan'],
  ['Chek o\'qilmoqda...', 'Чтение чека...', 'Reading receipt...'],
  ['Summa', 'Сумма', 'Amount'],
  ['Summa (so\'m)', 'Сумма (сум)', 'Amount (UZS)'],
  ['Summa, masalan 12 000', 'Сумма, например 12 000', 'Amount, e.g. 12,000'],
  ['Summa va toifa', 'Сумма и категория', 'Amount & category'],
  ['Xarajat', 'Расход', 'Expense'],
  ['Daromad', 'Доход', 'Income'],
  ['Xarajat qo\'shish', 'Добавить расход', 'Add expense'],
  ['Xarajat summasi', 'Сумма расхода', 'Expense amount'],
  ['Xarajat toifasi', 'Категория расхода', 'Expense category'],
  ['Xarajat turi', 'Тип расхода', 'Expense type'],
  ['Xarajatlar', 'Расходы', 'Expenses'],
  ['Toifa', 'Категория', 'Category'],
  ['Toifalar bo\'yicha', 'По категориям', 'By category'],
  ['To\'lov usuli', 'Способ оплаты', 'Payment method'],
  ['Nomi', 'Название', 'Title'],
  ['Nomi (ixtiyoriy, masalan: kofe)', 'Название (необязательно, напр. кофе)', 'Title (optional, e.g. coffee)'],
  ['Nomi (ijara, internet...)', 'Название (аренда, интернет...)', 'Name (rent, internet...)'],
  ['Izoh (ixtiyoriy)', 'Заметка (необязательно)', 'Note (optional)'],
  ['Sana', 'Дата', 'Date'],
  ['Saqlash', 'Сохранить', 'Save'],
  ['Tahrirlash', 'Изменить', 'Edit'],
  ['O\'chirish', 'Удалить', 'Delete'],
  ['Bekor qilish', 'Отмена', 'Cancel'],
  ['Yopish', 'Закрыть', 'Close'],
  ['Barchasi', 'Все', 'All'],
  ['Hammasi', 'Все', 'All'],
  ['Qidirish', 'Поиск', 'Search'],
  ['Yozuvlardan qidirish', 'Поиск по записям', 'Search entries'],
  ['Rejalangan', 'Запланировано', 'Planned'],
  ['Kutilmagan', 'Незапланировано', 'Unplanned'],
  ['Rejalangan va kutilmagan', 'Плановые и внеплановые', 'Planned & unplanned'],
  ['Tezkor takrorlash', 'Быстрый повтор', 'Quick repeat'],
  ['Hali yozuv yo\'q', 'Пока нет записей', 'No entries yet'],
  ['Barcha kirim-chiqimlaringiz ro\'yxati, filtrlash va tahrirlash shu bo\'limda.', 'Здесь весь список ваших доходов и расходов, фильтрация и редактирование.', 'All your income and expense entries, filters, and editing are here.'],
  ['Summa va toifani tanlang.', 'Выберите сумму и категорию.', 'Enter an amount and pick a category.'],
  ['xarajat bo\'lmagan', 'без трат', 'no spend'],
  ['yozilgan', 'записано', 'logged'],
  ['yozilmagan', 'не записано', 'not logged'],

  // Dashboard & DailyPlan
  ['Bugungi reja', 'План на сегодня', "Today's plan"],
  ['Bugun uchun qoldi', 'Осталось на сегодня', 'Left for today'],
  ['Erkin pul', 'Свободные деньги', 'Free cash'],
  ['Hozirgi pul', 'Текущие деньги', 'Current cash'],
  ['Umumiy qoldiq', 'Общий остаток', 'Total balance'],
  ['Daromadgacha', 'До дохода', 'Until next income'],
  ['Daromadgacha necha kun', 'Дней до дохода', 'Days until income'],
  ['Zarur to\'lovlar', 'Обязательные платежи', 'Essential bills'],
  ['Jamg\'arma ajratmasi', 'Отложено на цели', 'Savings allocation'],
  ['Qolgan erkin pul', 'Оставшиеся свободные средства', 'Remaining free cash'],
  ['Yetishmaydi', 'Не хватает', 'Shortfall'],
  ['Reja tuzish', 'Настроить план', 'Set up plan'],
  ['Kunlik reja', 'Дневной план', 'Daily plan'],
  ['Kunlik reja uchun ma\'lumot', 'Данные для дневного плана', 'Data for daily plan'],
  ['Kunlik rejani ko\'ring', 'Смотреть дневной план', 'View daily plan'],
  ['Bugun qancha sarflasam bo\'ladi?', 'Сколько можно потратить сегодня?', 'How much can I spend today?'],
  ['Bugunni rejalang.', 'Планируйте день.', 'Plan your day.'],
  ['Bugun xarajat bo\'ldimi? Yuqoridagi «Tez kiritish» bilan yozing yoki bugun xarajat bo\'lmagan bo\'lsa, shuni belgilang.', 'Были траты сегодня? Запишите выше или отметьте «Без трат сегодня».', 'Spent anything today? Log it above or mark today as a no-spend day.'],
  ['Bugun xarajat bo\'lmadi', 'Сегодня без трат', 'No spend today'],
  ['Unutilgan kunni to\'ldirish', 'Заполнить забытый день', 'Fill a forgotten day'],
  ['Shu kun jami (so\'m)', 'Итого за день (сум)', 'Day total (UZS)'],
  ['Kalendar', 'Календарь', 'Calendar'],
  ['Kunlar kalendari', 'Календарь дней', 'Daily calendar'],
  ['Moliyaviy Salomatlik Indeksi', 'Индекс финансового здоровья', 'Financial Health Index'],
  ['Moliyaviy salomatlik bahosi', 'Оценка финансового здоровья', 'Financial health score'],
  ['Daromad, xarajat va qarzlar asosida umumiy baho va maslahatlar.', 'Общая оценка и советы на основе доходов, расходов и долгов.', 'Overall score and tips based on income, expenses, and debts.'],
  ['Haftalik jamlanma', 'Итоги недели', 'Weekly summary'],
  ['Mayda odatlar nazorati', 'Контроль мелких привычек', 'Habit tracker'],
  ['Kunlik zanjir', 'Серия дней', 'Daily streak'],
  ['Batafsil', 'Подробнее', 'Details'],
  ['Keyingi', 'Далее', 'Next'],
  ['Oldingi', 'Назад', 'Previous'],
  ['Hisobi ochiq', 'Расчёт прозрачен', 'Transparent math'],
  ['Pulingiz holati', 'Состояние ваших денег', 'Your money status'],
  ['Hozir qo\'lingizda (so\'m)', 'Сейчас на руках (сум)', 'Cash on hand now (UZS)'],
  ['Hozir qo\'lingizda qancha pul bor (so\'m)', 'Сколько денег сейчас на руках (сум)', 'How much cash do you have now (UZS)'],
  ['Keyingi daromad qachon tushadi', 'Когда следующий доход', 'When is your next income'],
  ['Maosh, avans yoki boshqa asosiy kirim sanasi.', 'Дата зарплаты, аванса или другого основного дохода.', 'Date of salary, advance, or main income.'],
  ['Daromad sanasigacha to\'lanishi shart bo\'lgan narsalar (ijara, internet, kredit). Reja shu summani ajratib qo\'yadi.', 'Обязательные траты до зарплаты (аренда, интернет, кредит). План зарезервирует их.', 'Mandatory payments before income day (rent, internet, loan). Reserved automatically.'],
  ['Jamg\'arma maqsadlari uchun ham pul ajratilsin', 'Откладывать также на финансовые цели', 'Also set aside money for savings goals'],
  ['Hali to\'lov kiritilmagan.', 'Платежи пока не добавлены.', 'No bills added yet.'],
  ['Daromad kiritilmagan', 'Доход не указан', 'No income entered'],
  ['Ogohlantirishlar', 'Уведомления', 'Alerts'],
  ['Takliflarni yopish', 'Скрыть предложения', 'Dismiss suggestions'],
  ['Hozircha e\'tibor talab qiladigan narsa yo\'q.', 'Пока нет важных предупреждений.', 'Nothing requiring attention right now.'],
  ['Shu hafta xarajat', 'Расходы за неделю', 'This week spending'],
  ['Daromad (oy)', 'Доход (мес)', 'Income (mo)'],
  ['Xarajat (oy)', 'Расход (мес)', 'Expense (mo)'],
  ['Qoldiq (oy)', 'Остаток (мес)', 'Balance (mo)'],
  ['Jami', 'Итого', 'Total'],
  ['Oyiga', 'В месяц', 'Per month'],
  ['Haftasiga', 'В неделю', 'Per week'],
  ['Kuniga', 'В день', 'Per day'],
  ['Yiliga', 'В год', 'Per year'],
  ['Hafta', 'Неделя', 'Week'],
  ['Oy', 'Месяц', 'Month'],
  ['Oylik', 'Ежемесячно', 'Monthly'],
  ['Har oy', 'Каждый месяц', 'Every month'],
  ['Har hafta', 'Каждую неделю', 'Every week'],
  ['Bir marta', 'Один раз', 'Once'],
  ['Yillik', 'Годовой', 'Yearly'],
  ['Keyingi oy', 'Следующий месяц', 'Next month'],
  ['Oldingi oy', 'Предыдущий месяц', 'Previous month'],
  ['Bu oy hali xarajat yo\'q', 'В этом месяце трат пока нет', 'No expenses this month yet'],
  ['Bu davrda xarajat yo\'q', 'За этот период трат нет', 'No expenses in this period'],
  ['Bu oyda yozuv yo\'q', 'В этом месяце записей нет', 'No entries this month'],

  // Cards
  ['Kartalar va hamyonlar', 'Карты и кошельки', 'Cards & wallets'],
  ['Bank kartalaringiz va naqd pullaringizni alohida kuzatib boring', 'Отслеживайте банковские карты и наличные отдельно', 'Track your bank cards and cash wallets separately'],
  ['Hali karta yoki naqd hamyon yo\'q', 'Пока нет карт или наличных кошельков', 'No cards or cash wallets yet'],
  ['Karta to\'lov tizimi', 'Платёжная система карты', 'Card network'],
  ['Oxirgi 4 raqam (ixtiyoriy)', 'Последние 4 цифры (необязательно)', 'Last 4 digits (optional)'],
  ['CVV saqlanmaydi', 'CVV не сохраняется', 'CVV is never stored'],
  ['Kartada qoldi', 'На карте', 'On card'],
  ['Naqd qoldiq', 'Остаток наличных', 'Cash balance'],
  ['Qo\'lda va kartada jami', 'Всего наличными и на картах', 'Total cash & cards'],
  ['Kartalardagi pul', 'Деньги на картах', 'Money on cards'],
  ['Bankdan tashqari qo\'ldagi naqd pul yoki seyf mablag\'i', 'Наличные на руках или в сейфе', 'Cash on hand or in safe'],

  // Debts
  ['Qarz daftari', 'Книга долгов', 'Debt book'],
  ['Kim kimga qancha, qancha qaytdi, qachon muddat.', 'Кто кому сколько должен, сколько вернули и срок возврата.', 'Who owes what, how much was repaid, and due dates.'],
  ['Men berdim', 'Я дал в долг', 'I lent'],
  ['Men oldim', 'Я взял в долг', 'I borrowed'],
  ['Menga qaytarilishi kerak', 'Мне должны вернуть', 'Owed to me'],
  ['Men qaytarishim kerak', 'Я должен вернуть', 'I owe'],
  ['Qaytarildi', 'Возвращено', 'Repaid'],
  ['Qaytarilgan summa', 'Возвращённая сумма', 'Repaid amount'],
  ['Qaytarish muddati', 'Срок возврата', 'Due date'],
  ['Qoldiq', 'Остаток', 'Remaining'],
  ['Muddat:', 'Срок:', 'Due:'],
  ['Muddatsiz', 'Без срока', 'No deadline'],
  ['Yopilgan', 'Закрыт', 'Closed'],
  ['Ochiq', 'Открыто', 'Open'],
  ['Qarz muddatlari', 'Сроки долгов', 'Debt deadlines'],
  ['Qarzni oldindan rejalash', 'Заблаговременный план долга', 'Plan debt ahead'],
  ['To\'lovni o\'chirish', 'Удалить платёж', 'Delete payment'],

  // Goals
  ['Telefon, noutbuk yoki uy uchun jamg\'arma maqsadi qo\'ying — Mizan kunlik va haftalik rejani hisoblaydi.', 'Поставьте цель на телефон, ноутбук или жильё — Mizan рассчитает ежедневный и еженедельный план.', 'Set a savings goal for a phone, laptop, or home — Mizan calculates daily and weekly plans.'],
  ['Hali maqsad yo\'q', 'Целей пока нет', 'No goals yet'],
  ['Nima uchun yig\'yapsiz', 'На что копите', 'What are you saving for'],
  ['Telefon, o\'qish, uy...', 'Телефон, учёба, жильё...', 'Phone, study, home...'],
  ['Kerakli summa', 'Нужная сумма', 'Target amount'],
  ['Hozir yig\'ilgan', 'Уже накоплено', 'Saved so far'],
  ['Qachongacha', 'До какой даты', 'Deadline'],
  ['Haftasiga qancha yig\'a olasiz', 'Сколько можете откладывать в неделю', 'How much you can save per week'],
  ['Maqsadga yetdingiz!', 'Цель достигнута!', 'Goal reached!'],
  ['Maqsadga yetdingiz', 'Цель достигнута', 'Goal reached'],
  ['Maqsad orqada qolyapti', 'Цель отстаёт от плана', 'Goal behind schedule'],
  ['Maqsad muddati o\'tib ketgan', 'Срок цели истёк', 'Goal deadline passed'],
  ['Maqsadga pul qo\'shilmagan', 'На цель давно не откладывали', 'No recent deposits to goal'],
  ['Maqsad yarmida', 'Половина цели', 'Halfway there'],
  ['Maqsad yo\'q', 'Нет цели', 'No goal'],
  ['Birinchi maqsad', 'Первая цель', 'First goal'],
  ['Rejada', 'По плану', 'On track'],
  ['Mavjud', 'Доступно', 'Available'],
  ['Kerak', 'Нужно', 'Needed'],
  ['Sarflamoqchi bo\'lgan summa', 'Сумма возможной траты', 'Amount you plan to spend'],

  // Assistant / Mizan AI
  ['Yordamchi', 'Помощник', 'Assistant'],
  ['Mizan AI maslahatchi', 'Советник Mizan AI', 'Mizan AI advisor'],
  ['Mizan AI tezkor yordamchi', 'Быстрый помощник Mizan AI', 'Mizan AI quick assistant'],
  ['Mizan AI · Tezkor yordamchi', 'Mizan AI · Быстрый помощник', 'Mizan AI · Quick assistant'],
  ['Mizan AI ma\'lumotlaringizni tahlil qilmoqda...', 'Mizan AI анализирует ваши данные...', 'Mizan AI is analyzing your data...'],
  ['Mizan AI\'ni ochish', 'Открыть Mizan AI', 'Open Mizan AI'],
  ['Yozing yoki gapiring. Siz tasdiqlamaguncha saqlamaydi.', 'Пишите или говорите. Ничего не сохранится без вашего подтверждения.', 'Type or speak. Nothing is saved until you confirm.'],
  ['Yozing yoki gapiring. Yordamchi tayyorlaydi, siz tasdiqlaysiz.', 'Пишите или говорите. Помощник подготовит, вы подтвердите.', 'Type or speak. The assistant drafts it, you confirm.'],
  ['Xarajat yozing yoki savol bering', 'Запишите трату или задайте вопрос', 'Log an expense or ask a question'],
  ['Buyruq bering yoki savol so‘rang', 'Дайте команду или задайте вопрос', 'Give a command or ask a question'],
  ['Buyruq bering (masalan: Qarzlar)', 'Дайте команду (напр.: Долги)', 'Give a command (e.g., Debts)'],
  ['Tasdiq kutilmoqda', 'Ожидает подтверждения', 'Awaiting confirmation'],
  ['Xarajat · tasdiq kutilmoqda', 'Расход · ожидает подтверждения', 'Expense · awaiting confirmation'],
  ['Bekor qilindi, hech narsa saqlanmadi.', 'Отменено, ничего не сохранено.', 'Cancelled, nothing was saved.'],
  ['Ovozli buyruq', 'Голосовая команда', 'Voice command'],
  ['AI suhbati qoidalarni buzganlik sababli vaqtincha cheklandi.', 'AI-чат временно ограничен из-за нарушения правил.', 'AI chat temporarily restricted due to policy violation.'],
  ['«Pulim qayerga ketdi?»', '«Куда ушли мои деньги?»', '"Where did my money go?"'],
  ['Jonli MB kurslari, O\'zbekiston banklari, omonat/kredit foizlari va har qanday savol bo\'yicha aqlli maslahatchi.', 'Умный советник по курсам ЦБ, банкам Узбекистана, вкладам/кредитам и любым финансовым вопросам.', 'Smart advisor for live CBU rates, Uzbekistan banks, deposit/loan rates, and any financial question.'],
  ['Pro Rejim', 'Pro Режим', 'Pro Mode'],
  ['Tozalash', 'Очистить', 'Clear'],
  ['Salom! Men Mizan AI — shaxsiy moliyaviy maslahatchiman.', 'Привет! Я Mizan AI — ваш личный финансовый советник.', "Hi! I'm Mizan AI — your personal financial advisor."],
  ['Ovoz bilan gapiring yoki matn yozing. Men jonli internet ma\'lumotlariga ulanib, O\'zbekistondagi barcha banklar (Uzum Bank, TBC, Anorbank, Kapitalbank, Ipak Yo\'li, AVO va boshqalar), karta ochish shartlari, omonat/kredit foizlari, muddatli to\'lovlar hamda do\'kon narxlarini solishtirib eng foydali yo\'lni ko\'rsataman.', 'Говорите голосом или пишите текстом. Я подключаюсь к актуальным данным, сравниваю банки Узбекистана (Uzum Bank, TBC, Anorbank, Kapitalbank, Ipak Yo\'li, AVO и др.), условия карт, ставки вкладов и кредитов, рассрочку и цены в магазинах.', 'Speak or type. I connect to live data to compare Uzbekistan banks (Uzum Bank, TBC, Anorbank, Kapitalbank, Ipak Yo\'li, AVO, etc.), card terms, deposit/loan rates, installments, and store prices.'],
  ['Xavfsizlik: Xarajatlar siz tasdiqlamaguningizcha bazaga yozilmaydi. Bank parollari yoki SMS kodlar hech qachon so\'ralmaydi.', 'Безопасность: расходы не сохраняются без вашего подтверждения. Пароли банков и SMS-коды никогда не запрашиваются.', 'Security: Expenses are never saved without your confirmation. Bank passwords and SMS codes are never requested.'],
  ['Shikoyat oynasini ochish', 'Открыть окно жалоб', 'Open complaint form'],
  ['Agar bu xatolik deb hisoblasangiz, shikoyat oynasi orqali murojaat yuboring.', 'Если считаете это ошибкой, отправьте обращение через форму жалоб.', 'If you think this is an error, send a request via the complaint form.'],

  // Reports
  ['Moliyaviy indeks, maslahatlar, haftalik jamlanma, pul qayerga ketyapti, odatlar', 'Финансовый индекс, советы, итоги недели, категории и привычки', 'Financial index, tips, weekly summary, spending breakdown, and habits'],
  ['Ma\'lumotni CSV va JSON ga yuklab olish', 'Скачать данные в CSV и JSON', 'Export data to CSV and JSON'],
  ['Rejali xarajat intizomi', 'Дисциплина плановых трат', 'Planned spending discipline'],
  ['Xarajatlaringizning 80% qismi oldindan rejalashtirilgan. Intizomni shunday saqlang!', '80% ваших расходов запланированы заранее. Отличная дисциплина!', '80% of your spending is planned ahead. Keep up the discipline!'],

  // Safety
  ['Shubhali SMS yoki skrinshotni yuklab, AI orqali firibgarlikka tekshiring.', 'Загрузите подозрительное SMS или скриншот для проверки на мошенничество с помощью AI.', 'Upload a suspicious SMS or screenshot to check for fraud with AI.'],
  ['Shubhali xabar matnini shu yerga yozing yoki nusxasini qo\'ying...', 'Введите или вставьте сюда текст подозрительного сообщения...', 'Paste or type the suspicious message text here...'],
  ['AI tekshirmoqda...', 'AI проверяет...', 'AI checking...'],
  ['Aniq xavf topilmadi, lekin har doim ehtiyotkor bo\'ling.', 'Явных угроз не найдено, но всегда сохраняйте осторожность.', 'No clear threat detected, yet always stay cautious.'],
  ['Kichik shubhali belgilar bor. Ehtiyot bo\'ling.', 'Есть слабые признаки подозрения. Будьте осторожны.', 'Minor suspicious signs detected. Be careful.'],
  ['Shubhali belgilar bor. Havolani bosmang va ma\'lumot bermang.', 'Есть признаки мошенничества. Не переходите по ссылкам и не передавайте данные.', 'Suspicious signs found. Do not click links or share info.'],
  ['Jiddiy xavf! Firibgarlik belgilari aniqlandi.', 'Серьёзная угроза! Обнаружены признаки мошенничества.', 'Serious danger! Fraud indicators detected.'],
  ['Mizan nima qilmaydi', 'Чего Mizan не делает', 'What Mizan never does'],
  ['Mizan nimani so\'ramaydi', 'Чего Mizan не спрашивает', 'What Mizan never asks'],
  ['Mizan pulni saqlamaydi', 'Mizan не хранит деньги', 'Mizan never holds your money'],
  ['Ma\'lumotingiz', 'Ваши данные', 'Your data'],
  ['Ma\'lumotlaringiz', 'Ваши данные', 'Your data'],
  ['Ma\'lumotingiz qayerda turadi.', 'Где хранятся ваши данные.', 'Where your data lives.'],
  ['Ma\'lumotingiz qayerda saqlanishi va himoya qoidalari.', 'Где хранятся данные и правила безопасности.', 'Where your data is stored and how it is protected.'],
  ['Ma\'lumotingiz sizniki: yuklab olish va o\'chirish istalgan vaqtda mumkin.', 'Ваши данные принадлежат вам: скачивайте или удаляйте в любой момент.', 'Your data is yours: export or delete it anytime.'],
  ['• Bank PIN-kodi, karta paroli, CVV yoki SMS tasdiqlash kodini hech qachon so\'ramaydi va saqlamaydi.', '• Никогда не запрашивает и не хранит PIN-код, пароль карты, CVV или SMS-коды.', '• Never asks for or stores bank PIN, card password, CVV, or SMS OTP codes.'],
  ['• Bank, Click yoki Payme hisobingizga kirish uchun parol so\'ramaydi.', '• Не запрашивает пароль от банка, Click или Payme.', '• Never asks for your bank, Click, or Payme login credentials.'],
  ['• Click, Payme yoki bankka ulanmagan. Barcha yozuvlarni siz o\'zingiz kiritasiz.', '• Не подключён к Click, Payme или банкам. Все записи вводите вы сами.', '• Not connected to Click, Payme, or banks. You log all entries yourself.'],
  ['• Telefondagi SMS\'larni yashirincha o\'qimaydi. Hech qanday SMS ruxsati so\'ralmaydi.', '• Не читает SMS на телефоне скрытно. Доступ к SMS не запрашивается.', '• Never reads SMS silently. No SMS permission is ever requested.'],

  // Help & Complaints
  ['Yordam va shikoyat', 'Помощь и жалобы', 'Help & feedback'],
  ['Murojaat yuborish', 'Отправить обращение', 'Submit request'],
  ['Murojaat turi', 'Тип обращения', 'Request type'],
  ['Murojaatlarim', 'Мои обращения', 'My requests'],
  ['Murojaatlar topilmadi', 'Обращения не найдены', 'No requests found'],
  ['Texnik muammo', 'Техническая проблема', 'Technical issue'],
  ['Shikoyat / Apellyatsiya', 'Жалоба / Апелляция', 'Complaint / Appeal'],
  ['Shikoyat va murojaat oynasi', 'Окно жалоб и обращений', 'Complaints & appeals'],
  ['Shikoyat yoki murojaat yuborish', 'Отправить жалобу или обращение', 'Send complaint or appeal'],
  ['Aloqa (ixtiyoriy)', 'Контакт (необязательно)', 'Contact (optional)'],
  ['Aloqa (telefon yoki @username, ixtiyoriy)', 'Контакт (телефон или @username, необязательно)', 'Contact (phone or @username, optional)'],
  ['Xabaringiz', 'Ваше сообщение', 'Your message'],
  ['Yuborish', 'Отправить', 'Send'],
  ['Batafsil yozing', 'Опишите подробнее', 'Write in detail'],
  ['Murojaatga parol yoki karta raqamini yozmang.', 'Не указывайте в обращении пароль или номер карты.', 'Do not include passwords or card numbers in your message.'],
  ['Telegram @nom yoki telefon. Faqat javob berish uchun ishlatiladi.', 'Telegram @username или телефон. Используется только для ответа.', 'Telegram @username or phone. Used only to reply.'],
  ['Murojaatlar faqat muammoni hal qilish uchun ko\'rib chiqiladi. Hisobni o\'chirsangiz, murojaatlaringiz ham o\'chadi.', 'Обращения рассматриваются только для решения проблемы. При удалении аккаунта они также удаляются.', 'Requests are reviewed solely to resolve issues and are deleted if you delete your account.'],
  ['Ko\'p uchraydigan savollar', 'Часто задаваемые вопросы', 'Frequently asked questions'],
  ['Ko\'p so\'raladigan savollar', 'Частые вопросы', 'FAQ'],
  ['Nimalar bor va nimalar hali yo\'qligini ochiq aytamiz', 'Честно рассказываем, что уже работает, а что в планах', 'What works today and what is coming next'],
  ['Hozir ishlaydi', 'Работает сейчас', 'Works now'],
  ['Hozir mavjud', 'Доступно сейчас', 'Available now'],
  ['Keyingi bosqich', 'Следующий этап', 'Next stage'],
  ['Keyingi bosqich (hali ishlamaydi)', 'Следующий этап (пока недоступно)', 'Next stage (coming soon)'],
  ['Qurilma va brauzerga bog\'liq', 'Зависит от устройства и браузера', 'Depends on device & browser'],

  // Settings
  ['Ko\'rinish va eslatma', 'Внешний вид и напоминания', 'Appearance & reminders'],
  ['Animatsiyalar', 'Анимации', 'Animations'],
  ['Kam quvvatli rejim', 'Энергосберегающий режим', 'Low power mode'],
  ['Sekin telefon yoki noutbukda 3D va harakatlarni o\'chiradi, sahifa silliq ishlaydi. Yoqilganda sahifa qayta yuklanadi.', 'Отключает 3D и эффекты на слабых устройствах для плавной работы. При включении страница перезагрузится.', 'Disables 3D and motion on slower devices for smooth performance. Reloads on toggle.'],
  ['O\'chirsangiz, kirish sahifasi va harakatlar sokin bo\'ladi (kuchsiz telefonlar uchun).', 'Отключение делает интерфейс спокойнее (для слабых телефонов).', 'Disabling makes transitions calm (good for slower phones).'],
  ['Qarz eslatmasi: muddatdan necha kun oldin', 'Напоминание о долге: за сколько дней', 'Debt reminder: days before due date'],
  ['Ilova yozuvi (O\'zbek alifbosi)', 'Язык интерфейса и письменность', 'App language & script'],
  ['Sayt, ovoz va AI tili (4 til)', 'Язык сайта, голоса и AI (4 языка)', 'Site, voice & AI language (4 languages)'],
  ['Ovozli kiritish va AI tili (4 til)', 'Язык сайта, голоса и AI (4 языка)', 'Site, voice & AI language (4 languages)'],
  ['Bu brauzerda ovozli kiritish yo\'q. Chrome yoki Edge kerak.', 'В этом браузере нет голосового ввода. Нужен Chrome или Edge.', 'Voice input is not supported in this browser. Use Chrome or Edge.'],
  ['Bu brauzer ovozli kiritishni qo\'llamaydi. Chrome yoki Edge\'dan foydalaning.', 'Этот браузер не поддерживает голосовой ввод. Используйте Chrome или Edge.', 'This browser does not support voice input. Use Chrome or Edge.'],
  ['Ovozli bildirishnoma', 'Голосовые уведомления', 'Voice alerts'],
  ['Muhim ogohlantirishlarni (limit, qarz, oy oxiri) ovozda aytadi. Faqat sayt ochiq turganda ishlaydi. Summa va ismlar aytilmaydi.', 'Озвучивает важные предупреждения (лимит, долг, конец месяца), пока сайт открыт. Суммы и имена не произносятся.', 'Speaks key alerts (limit, debt, month end) while the app is open. Amounts and names are never spoken.'],
  ['Mikrofon roziligi', 'Доступ к микрофону', 'Microphone permission'],
  ['Yoqilgan bo\'lsa, mikrofon tugmasi darhol eshitishni boshlaydi. Ovoz saqlanmaydi.', 'Если включено, кнопка микрофона сразу начнёт прослушивание. Аудио не сохраняется.', 'When enabled, the mic button listens immediately. Voice audio is never stored.'],
  ['Ekranda qo\'l imo-ishorasi (Swipe & Zoom)', 'Жесты на экране (Swipe & Zoom)', 'On-screen gestures (Swipe & Zoom)'],
  ['Ekranda surish (Swipe & Zoom)', 'Жесты на экране (Swipe & Zoom)', 'On-screen gestures (Swipe & Zoom)'],
  ['Ekranda surish, 2-barmoq bosish va chimdish orqali boshqarish.', 'Управление свайпами, двойным тапом и щипком по экрану.', 'Navigate using swipes, two-finger tap, and pinch zoom.'],
  ['Ko\'rinmas kamera qo\'l boshqaruvi', 'Невидимое управление жестами руки', 'Invisible camera hand gestures'],
  ['Kamera oynasi ekranda ko\'rinmaydi! Qo\'l silkitish va ochish/musht qilish orqali ishlaydi.', 'Окно камеры не отображается на экране! Работает по взмаху руки и сжатию/разжатию ладони.', 'Camera preview stays hidden! Works via hand wave and open palm / fist pinch.'],
  ['Qo\'l bilan boshqarish', 'Управление жестами', 'Gesture control'],
  ['Qo\'l bilan boshqarish (Havoda ishora)', 'Управление жестами (в воздухе)', 'Air hand gesture control'],
  ['Imo-ishora qo\'llanmasi', 'Руководство по жестам', 'Gesture guide'],
  ['Faqat qo\'l va barmoqlarni taniydi — yuz yoki bosh harakati ta\'sir qilmaydi, hech qanday video ko\'rinmaydi.', 'Распознаёт только руку и пальцы — движения лица и головы игнорируются, видео скрыто.', 'Tracks only hand and fingers — head/face motion is ignored, no video is shown.'],
  ['Mizan AI saytni boshqarsin', 'Позволить Mizan AI управлять сайтом', 'Let Mizan AI control the site'],
  ['← / → Qo\'l silkitish (yoki surish):', '← / → Взмах рукой (или свайп):', '← / → Hand wave (or swipe):'],
  ['☝️ 1 barmoq (yoki ↑ surish):', '☝️ 1 палец (или свайп ↑):', '☝️ 1 finger (or swipe ↑):'],
  ['✋ Ochiq kaft / ✊ Musht:', '✋ Открытая ладонь / ✊ Кулак:', '✋ Open palm / ✊ Fist:'],
  ['✌️ 2 barmoq (yoki 2x bosish):', '✌️ 2 пальца (или 2x нажатие):', '✌️ 2 fingers (or 2x tap):'],
  ['Bo\'limlar orasida o\'tish', 'Переключение разделов', 'Switch between sections'],
  ['Yaqinlashtirish / Uzoqlashtirish', 'Увеличение / Уменьшение', 'Zoom in / Zoom out'],
  ['Tez yozish / Yozuvlar', 'Быстрый ввод / Записи', 'Quick entry / Entries'],
  ['Mizan AI\'ni ochish', 'Открыть Mizan AI', 'Open Mizan AI'],
  ['Kunlik eslatma', 'Ежедневное напоминание', 'Daily reminder'],
  ['Vaqti', 'Время', 'Time'],
  ['Telegram bot', 'Telegram-бот', 'Telegram bot'],
  ['Telegram ulangan', 'Telegram подключён', 'Telegram connected'],
  ['Telegramni uzish', 'Отключить Telegram', 'Disconnect Telegram'],
  ['Ulash kodini olish', 'Получить код подключения', 'Get link code'],
  ['Yozuvlar / Kartalar', 'Записи / Карты', 'Entries / Cards'],
  ['Zaxira nusxani yuklab olish', 'Скачать резервную копию', 'Download backup'],
  ['Hisob va server', 'Аккаунт и сервер', 'Account & server'],
  ['Hisob amallari', 'Действия с аккаунтом', 'Account actions'],
  ['Hisobni o\'chirish', 'Удалить аккаунт', 'Delete account'],
  ['Yozuvlar va to\'liq nusxa fayl sifatida yuklanadi, keyin qayta tiklash mumkin.', 'Записи и полная копия скачиваются в виде файла для восстановления.', 'Entries and full backup download as a file for later restore.'],

  // Pro, Rating, Auth, Referral
  ['Mizan Pro', 'Mizan Pro', 'Mizan Pro'],
  ['Mizan Pro imkoniyatlari', 'Возможности Mizan Pro', 'Mizan Pro features'],
  ['Tarif', 'Тариф', 'Plan'],
  ['Bepul', 'Бесплатно', 'Free'],
  ['Sinov rejimi', 'Пробный режим', 'Trial mode'],
  ['1. Tarifni tanlang', '1. Выберите тариф', '1. Choose a plan'],
  ['2. To\'lov usuli', '2. Способ оплаты', '2. Payment method'],
  ['Mizanni baholang', 'Оцените Mizan', 'Rate Mizan'],
  ['Baho', 'Оценка', 'Rating'],
  ['Fikringiz (ixtiyoriy)', 'Ваш отзыв (необязательно)', 'Your feedback (optional)'],
  ['Foydalanuvchilar bahosi', 'Оценка пользователей', 'User rating'],
  ['Rahmat! Bahoyingiz qabul qilindi.', 'Спасибо! Ваша оценка принята.', 'Thank you! Your rating has been saved.'],
  ['Taklif', 'Приглашение', 'Referral'],
  ['Taklif havolasi', 'Реферальная ссылка', 'Referral link'],
  ['Taklif havolasini olish uchun avval hisob oching (Sozlamalar bo\'limida).', 'Чтобы получить реферальную ссылку, сначала создайте аккаунт (в Настройках).', 'Create an account first (in Settings) to get your referral link.'],
  ['Parol', 'Пароль', 'Password'],
  ['Parolni unutdim', 'Забыл пароль', 'Forgot password'],
  ['Joriy parol', 'Текущий пароль', 'Current password'],
  ['Yangi parol (kamida 8 belgi)', 'Новый пароль (минимум 8 символов)', 'New password (min 8 chars)'],
  ['Kamida 8 ta belgi', 'Минимум 8 символов', 'At least 8 characters'],
  ['Foydalanuvchi nomi', 'Имя пользователя', 'Username'],
  ['Tiklash kodi', 'Код восстановления', 'Recovery code'],
  ['Tiklash kodingiz', 'Ваш код восстановления', 'Your recovery code'],
  ['Yangi tiklash kodi', 'Новый код восстановления', 'New recovery code'],
  ['Ulanishlar', 'Подключения', 'Connections'],
  ['Uzish', 'Отключить', 'Disconnect'],
  ['Kod olish', 'Получить код', 'Get code'],
  ['Xush kelibsiz!', 'Добро пожаловать!', 'Welcome!'],
  ['Davom etish', 'Продолжить', 'Continue'],
  ['Qaysi ma\'lumot qolsin?', 'Какие данные оставить?', 'Which data should we keep?'],
  ['Serverda', 'На сервере', 'On server'],
  ['Shu qurilmada', 'На этом устройстве', 'On this device'],
  ['Qayta yuklash', 'Перезагрузить', 'Reload'],
  ['Nimadir xato ketdi', 'Что-то пошло не так', 'Something went wrong'],
  ['Ma\'lumotlaringiz o\'chmagan. Sahifani qayta yuklab ko\'ring. Takrorlansa, avval zaxira nusxani yuklab oling.', 'Ваши данные не удалены. Попробуйте обновить страницу. Если повторится, скачайте резервную копию.', 'Your data is safe. Try reloading the page. If it persists, download a backup first.'],

  // Landing page (Site.jsx)
  ['Sinab ko\'ring', 'Попробовать', 'Try it'],
  ['Boshidan', 'Сначала', 'Restart'],
  ['To\'liq ekran', 'Полный экран', 'Full screen'],
  ['Daftar yuritish charchatadi, naqd pul esa hech qayerda ko\'rinmaydi.', 'Вести тетрадь утомительно, а наличные нигде не видны.', 'Keeping notebooks is tiring, and cash is invisible everywhere else.'],
  ['Daftar yuritish charchatadi. Naqd pul esa hech qayerda ko\'rinmaydi.', 'Вести тетрадь утомительно. А наличные нигде не видны.', 'Keeping notebooks is tiring. And cash is invisible everywhere else.'],
  ['Oy oxirida «pulim qayerga ketdi?» demang.', 'Не спрашивайте в конце месяца «куда ушли деньги?».', 'Stop asking "where did my money go?" at the end of the month.'],
  ['Pulingiz qayerga ketayotganini oy oxirini kutmay ko\'ring.', 'Узнайте, куда уходят деньги, не дожидаясь конца месяца.', 'See where your money goes without waiting for month-end.'],
  ['Kim kimga qancha qarz va qachon qaytadi.', 'Кто кому сколько должен и когда вернёт.', 'Who owes whom, how much, and when it is due.'],
  ['Telefon uchun yig\'yapsizmi? Haftasiga qancha kerakligini biling.', 'Копите на телефон? Узнайте, сколько откладывать в неделю.', 'Saving for a phone? Know how much to save each week.'],
  ['Pul kam emas, ko\'rinmaydi. Uchta sabab.', 'Денег не мало — они просто не видны. Три причины.', 'Money is not gone — it is untracked. Three reasons why.'],
  ['Pul ko\'rinmaydi?', 'Деньги исчезают?', 'Where did it go?'],
  ['Beshta bo\'lim, bitta ilova.', 'Пять разделов, одно приложение.', 'Five sections, one app.'],
  ['Ikki bosish, tayyor.', 'Два нажатия — и готово.', 'Two taps and done.'],
  ['Telefonda yozing, kompyuterda hisobotni ko\'ring.', 'Записывайте с телефона, смотрите отчёт на компьютере.', 'Log on your phone, review reports on desktop.'],
  ['Ro\'yxatdan o\'tish shart emas.', 'Регистрация не обязательна.', 'No sign-up required.'],
  ['Sizdan kerak bo\'lmagan hech narsani so\'ramaymiz.', 'Мы не спрашиваем ничего лишнего.', 'We never ask for anything unnecessary.'],
  ['Nimalar bor', 'Что внутри', 'What is included'],
  ['Kunlik reja shunday hisoblanadi.', 'Вот как считается дневной план.', 'How your daily plan is calculated.'],
  ['Mizan ko\'rsatadi.', 'Mizan покажет.', 'Mizan shows you.'],
  ['Pulingizni bildiring', 'Укажите ваш баланс', 'Enter your numbers'],
  ['Bugungi reja (bugun yozilgan xarajat qo\'shib hisoblanadi)', 'План на сегодня (с учётом сегодняшних трат)', "Today's plan (including today's logged expenses)"],
  ['Daromadgacha zarur to\'lovlar (so\'m)', 'Обязательные платежи до дохода (сум)', 'Mandatory bills before income (UZS)'],
  ['Daromadgacha to\'lanadigan ijara, internet, qarz muddati va jamg\'arma chetga olinadi.', 'Аренда, интернет, ближайшие долги и накопления откладываются заранее.', 'Rent, internet, due debts, and savings are set aside automatically.'],
  ['Yozing yoki gapiring. Yordamchi tayyorlaydi, siz tasdiqlaysiz.', 'Напишите или скажите. Помощник подготовит, вы подтвердите.', 'Type or speak. The assistant drafts it, you confirm.'],
  ['Mizan hamkorlar bilan hozircha shartnoma tuzmagan: bu tavsiya, kafolat emas.', 'У Mizan пока нет договоров с партнёрами: это рекомендация, не гарантия.', 'Mizan has no partner contracts yet: these are estimates, not guarantees.'],
  ['Hamkor takliflari', 'Предложения партнёров', 'Partner offers'],
  ['Google va GitHub orqali xavfsiz kirish', 'Безопасный вход через Google и GitHub', 'Secure sign-in with Google and GitHub'],
  ['Oddiy foydalanuvchi nomi va parol (shifrlangan holda saqlanadi)', 'Обычный логин и пароль (хранятся в зашифрованном виде)', 'Classic username and password (securely hashed)'],
  ['Bir martalik tiklash kodi va kirilgan qurilmalar ro\'yxati', 'Одноразовый код восстановления и список активных устройств', 'One-time recovery code and active device list'],
  ['Sozlamalarda Google/GitHub hisoblarini bir hisobga ulash yoki uzish', 'Привязка и отключение Google/GitHub в Настройках', 'Link or unlink Google/GitHub accounts in Settings'],
  ['Telefon, noutbuk yoki uy uchun jamg\'arma maqsadi qo\'ying — Mizan kunlik va haftalik rejani hisoblaydi.', 'Поставьте цель на телефон, ноутбук или жильё — Mizan рассчитает дневной и еженедельный план.', 'Set a goal for a phone, laptop, or home — Mizan calculates daily and weekly savings.'],
  ['O\'zbekcha (Lotin)', "O'zbekcha (Lotin)", "O'zbekcha (Lotin)"],
  ['Ўзбекча (Кирилл)', 'Ўзбекча (Кирилл)', 'Ўзбекча (Кирилл)'],
  ['Русский', 'Русский', 'Русский'],
  ['English', 'English', 'English'],

  // Admin panel
  ['Mizan Boshqaruv Markazi', 'Центр управления Mizan', 'Mizan Control Center'],
  ['Ushbu bo‘lim faqat tizim administratori uchun maxfiydir', 'Этот раздел доступен только администратору системы', 'This section is restricted to system administrators'],
  ['Maxfiy Admin Paroli', 'Секретный пароль админа', 'Secret Admin Password'],
  ['Admin parolini kiriting', 'Введите пароль админа', 'Enter admin password'],
  ['Admin login (username)', 'Логин администратора', 'Admin username'],
  ['👥 Foydalanuvchilar', '👥 Пользователи', '👥 Users'],
  ['📊 Rivojlanish va Daromad', '📊 Рост и Доход', '📊 Growth & Revenue'],
  ['📢 Reklama va Hamkorlar', '📢 Реклама и Партнёры', '📢 Ads & Partners'],
  ['📩 Shikoyat va Murojaatlar', '📩 Жалобы и Обращения', '📩 Complaints & Tickets'],
  ['Jami Foydalanuvchilar', 'Всего пользователей', 'Total Users'],
  ['Kiritilgan Yozuvlar', 'Всего записей', 'Total Entries'],
  ['Ulangan Kartalar/Hamyonlar', 'Подключённые карты и кошельки', 'Connected Cards/Wallets'],
  ['Platforma Moliyaviy Aylanmasi', 'Финансовый оборот платформы', 'Platform Financial Volume'],
  ['B2B Hamkorlar Katalogi va CPA Statistika', 'Каталог B2B-партнёров и статистика CPA', 'B2B Partners Catalog & CPA Stats'],
  ['Platforma E\'lonlari va Banner Boshqaruvi', 'Управление объявлениями и баннерами', 'Platform Announcements & Banners'],
  ['Tizim Ma\'lumotlar Bazasi Zaxiralari', 'Резервные копии базы данных', 'System Database Backups'],
  ['Hozirgi holat (faqat admin uchun)', 'Текущий статус (только для админа)', 'Current status (admin only)'],
  ['Administrator', 'Администратор', 'Administrator'],
  ['Foydalanuvchi', 'Пользователь', 'User'],
  ['Ro\'yxatdan o\'tgan', 'Зарегистрирован', 'Registered'],
  ['Login orqali qidirish...', 'Поиск по логину...', 'Search by username...'],
  ['Admin rasmiy javobi:', 'Официальный ответ админа:', 'Official admin reply:'],
  ['E\'lonni saqlash va chiqarish', 'Сохранить и опубликовать', 'Save & publish banner'],
  ['Sayt bo‘ylab ko‘rsat', 'Показать по всему сайту', 'Show site-wide'],
  ['Ma\'lumot yo\'q', 'Нет данных', 'No data'],
  ['Daromad qo\'shish', 'Добавить доход', 'Add income'],
  ['Mizan Pro olish', 'Получить Mizan Pro', 'Get Mizan Pro'],
  ['Bugun qancha sarflash rejam bor?', 'Какой у меня план на сегодня?', "What's my spending plan today?"],
  ['Ma\'lumot kiritish (1 daqiqa)', 'Ввести данные (1 минута)', 'Enter details (1 minute)'],
  ['+ Nom yozish (ixtiyoriy)', '+ Название (необязательно)', '+ Add title (optional)'],
  ['Bank SMS joylash', 'Вставить SMS банка', 'Paste bank SMS'],
  ['Oxirgi yozuvlar', 'Последние записи', 'Recent entries'],
  ['Maqsad', 'Цель', 'Goal'],
  ['Oddiy xarajat daftaridan — shaxsiy moliyaviy imperiyaga.', 'От простой тетради трат — к личной финансовой системе.', 'From a simple expense notebook — to a personal finance system.'],
  ['Uch qadamda kunlik reja.', 'Дневной план за три шага.', 'Daily plan in three steps.'],
  ['Hisob va kirish', 'Аккаунт и вход', 'Account & sign-in'],
  ['Bugun qancha sarflasam bo\'ladi? Pul rejasi oddiy tilda.', 'Сколько можно потратить сегодня? План простым языком.', 'How much can I spend today? Money planning in plain words.'],
];

const MAPS = { ru: new Map(), en: new Map() };
for (const [uz, ru, en] of ENTRIES) {
  const k = normKey(uz);
  MAPS.ru.set(k, ru);
  MAPS.en.set(k, en);
}

function replaceUnitsAndNumbers(text, lang) {
  let out = text;
  if (lang === 'ru') {
    out = out
      .replace(/\b(\d+)\s+kun\s+qoldi\b/gi, 'осталось $1 дн.')
      .replace(/\b(\d+)\s+kun\s+o['’]tdi\b/gi, 'прошло $1 дн.')
      .replace(/\b(\d+)\s+kun\s+oldin\b/gi, '$1 дн. назад')
      .replace(/\b(\d+)\s+kun\s+zanjir\b/gi, 'серия $1 дн.')
      .replace(/\b(\d+)\s+kun\b/gi, '$1 дн.')
      .replace(/\b(\d+)\s+hafta\b/gi, '$1 нед.')
      .replace(/\b(\d+)\s+oy\b/gi, '$1 мес.')
      .replace(/\b(\d+)\s+ta\s+yozuv\b/gi, '$1 записей')
      .replace(/\b(\d+)\s+ta\s+hisob\b/gi, '$1 счетов')
      .replace(/\b(\d+)\s+yulduz\b/gi, '$1 зв.')
      .replace(/\bso['’]m\/oy\b/gi, 'сум/мес')
      .replace(/\bso['’]m\b/gi, 'сум')
      .replace(/\bmarta\b/gi, 'раз');
  } else if (lang === 'en') {
    out = out
      .replace(/\b(\d+)\s+kun\s+qoldi\b/gi, '$1 days left')
      .replace(/\b(\d+)\s+kun\s+o['’]tdi\b/gi, '$1 days ago')
      .replace(/\b(\d+)\s+kun\s+oldin\b/gi, '$1 days ago')
      .replace(/\b(\d+)\s+kun\s+zanjir\b/gi, '$1-day streak')
      .replace(/\b(\d+)\s+kun\b/gi, '$1 days')
      .replace(/\b(\d+)\s+hafta\b/gi, '$1 wks')
      .replace(/\b(\d+)\s+oy\b/gi, '$1 mos')
      .replace(/\b(\d+)\s+ta\s+yozuv\b/gi, '$1 entries')
      .replace(/\b(\d+)\s+ta\s+hisob\b/gi, '$1 accounts')
      .replace(/\b(\d+)\s+yulduz\b/gi, '$1 stars')
      .replace(/\bso['’]m\/oy\b/gi, 'UZS/mo')
      .replace(/\bso['’]m\b/gi, 'UZS')
      .replace(/\bmarta\b/gi, 'times');
  }
  return out;
}

function translateDynamic(trimmed, lang) {
  const n = normKey(trimmed);

  const patterns = [
    [
      /^Ogohlantirishlar:\s*(\d+)\s*ta$/i,
      (m) => (lang === 'ru' ? `Уведомления: ${m[1]}` : `Alerts: ${m[1]}`),
    ],
    [
      /^Hammasi\s*\((\d+)\)$/i,
      (m) => (lang === 'ru' ? `Все (${m[1]})` : `All (${m[1]})`),
    ],
    [
      /^Ochiq\s*\((\d+)\)$/i,
      (m) => (lang === 'ru' ? `Открыто (${m[1]})` : `Open (${m[1]})`),
    ],
    [
      /^Javob berilgan\s*\((\d+)\)$/i,
      (m) => (lang === 'ru' ? `Отвечено (${m[1]})` : `Answered (${m[1]})`),
    ],
    [
      /^Yopilgan\s*\((\d+)\)$/i,
      (m) => (lang === 'ru' ? `Закрыто (${m[1]})` : `Closed (${m[1]})`),
    ],
    [
      /^Hisob\s*\(([^)]+)\)$/i,
      (m) => (lang === 'ru' ? `Аккаунт (${m[1]})` : `Account (${m[1]})`),
    ],
    [
      /^(.+?)\s+so'm\s+qo'shildi!?$/i,
      (m) => (lang === 'ru' ? `Добавлено ${m[1]} сум!` : `Added ${m[1]} UZS!`),
    ],
    [
      /^Pro faol:\s*(.+?)\s+gacha\.?$/i,
      (m) => (lang === 'ru' ? `Pro активен до ${m[1]}.` : `Pro active until ${m[1]}.`),
    ],
    [
      /^Sinov rejimi yoqildi:\s*(\d+)\s*kunlik Pro.*$/i,
      (m) =>
        lang === 'ru'
          ? `Пробный режим активирован: ${m[1]} дн. Pro (оплата не списана).`
          : `Trial activated: ${m[1]}-day Pro (no real charge).`,
    ],
    [
      /^«([^»]+)»\s*maqsadi o'chirilsinmi\?$/i,
      (m) => (lang === 'ru' ? `Удалить цель «${m[1]}»?` : `Delete goal "${m[1]}"?`),
    ],
    [
      /^«([^»]+)»\s*\(([^)]+)\)\s*o'chirilsinmi\?$/i,
      (m) => (lang === 'ru' ? `Удалить «${m[1]}» (${m[2]})?` : `Delete "${m[1]}" (${m[2]})?`),
    ],
    [
      /^bugun uchun qoldi\s*\(reja:\s*(.+?)\)$/i,
      (m) =>
        lang === 'ru'
          ? `осталось на сегодня (план: ${replaceUnitsAndNumbers(m[1], 'ru')})`
          : `left for today (plan: ${replaceUnitsAndNumbers(m[1], 'en')})`,
    ],
    [
      /^Bugungi reja\s+(.+?)\s+ga oshdi\..*$/i,
      (m) =>
        lang === 'ru'
          ? `План на сегодня превышен на ${replaceUnitsAndNumbers(m[1], 'ru')}. Завтрашний план скорректируется.`
          : `Today's plan exceeded by ${replaceUnitsAndNumbers(m[1], 'en')}. Tomorrow's plan will adjust.`,
    ],
    [
      /^(\d+)\s+ta hisob\s*\(karta \+ naqd\)$/i,
      (m) => (lang === 'ru' ? `${m[1]} счетов (карты + наличные)` : `${m[1]} accounts (cards + cash)`),
    ],
    [
      /^Kunlik rejada:\s*(.+)$/i,
      (m) =>
        lang === 'ru'
          ? `В дневном плане: ${replaceUnitsAndNumbers(m[1], 'ru')}`
          : `In daily plan: ${replaceUnitsAndNumbers(m[1], 'en')}`,
    ],
    [
      /^(.+?)\s+tejab qoldingiz$/i,
      (m) =>
        lang === 'ru'
          ? `Сэкономлено ${replaceUnitsAndNumbers(m[1], 'ru')}`
          : `Saved ${replaceUnitsAndNumbers(m[1], 'en')}`,
    ],
    [
      /^(.+?)\s+yo'qotdingiz$/i,
      (m) =>
        lang === 'ru'
          ? `Перерасход ${replaceUnitsAndNumbers(m[1], 'ru')}`
          : `Overspent ${replaceUnitsAndNumbers(m[1], 'en')}`,
    ],
    [
      /^Keyingi:\s*(.+)$/i,
      (m) => (lang === 'ru' ? `След.: ${m[1]}` : `Next: ${m[1]}`),
    ],
    [
      /^Mizan AI · (.+)$/i,
      (m) => `Mizan AI · ${translateText(m[1], lang)}`,
    ],
  ];

  for (const [rx, fn] of patterns) {
    const match = n.match(rx);
    if (match) return fn(match);
  }
  return null;
}

export function translateText(raw, lang) {
  if (!raw || typeof raw !== 'string') return raw;
  if (!lang || lang === 'uz') return raw;
  if (lang === 'uz-cyrl') return latToCyr(raw);

  const map = MAPS[lang];
  if (!map) return raw;

  const leadMatch = raw.match(/^\s*/);
  const trailMatch = raw.match(/\s*$/);
  const lead = leadMatch ? leadMatch[0] : '';
  const trail = trailMatch ? trailMatch[0] : '';
  const core = raw.trim();
  if (!core) return raw;

  const k = normKey(core);
  if (map.has(k)) return lead + map.get(k) + trail;

  // Handle simple trailing punctuation difference (., :, !)
  const stripped = k.replace(/[.!:]+$/, '');
  if (stripped !== k && map.has(stripped)) {
    const punct = k.slice(stripped.length);
    return lead + map.get(stripped) + punct + trail;
  }

  const dyn = translateDynamic(core, lang);
  if (dyn !== null) return lead + dyn + trail;

  // Replace currency/time units inside mixed numeric strings (e.g. "12 000 so'm", "÷ 9 kun")
  const unitReplaced = replaceUnitsAndNumbers(core, lang);
  if (unitReplaced !== core) return lead + unitReplaced + trail;

  return raw;
}
