// Общее для всех тулзов: язык, звук, имя, наборы слов, таблица лидеров.
(function () {
  const LS = {
    get(k, d) { try { const v = localStorage.getItem("nh-" + k); return v === null ? d : JSON.parse(v) } catch (e) { return d } },
    set(k, v) { try { localStorage.setItem("nh-" + k, JSON.stringify(v)) } catch (e) {} }
  };

  const T = {
    en: {kanji: "Kanji", kanjiD: "Read kanji. You see a kanji or a word written with it and pick its reading. After 3 dots you type the reading yourself. For a single kanji any of its readings counts.", kReading: "reading", finish: "Finish", autoNextH: "After a right answer the next question opens by itself.", thinkFirstH: "Options stay hidden until you tap, so you try to recall the answer first.", slowAudioH: "Words are read at half speed.", repVoiceH: "Reads the word again after a right answer. A word you haven't heard yet, or one you got wrong, is always read.", romajiOptH: "Shows romaji under Japanese words.", roundLenH: "How many words in one Quiz or Typing round. ∞ keeps going until you press Finish.", voiceH: "Which voice reads Japanese. Depends on your browser.", colorH: "Accent color of the site.", themeH: "Auto follows your system setting.", repVoice: "Repeat the word", color: "Color", cloudOff: "No connection to the server. Progress is kept on this device and will sync later.", difficulty: "Difficulty", easy: "Easy", normal: "Normal", hard: "Hard", nPairs: "Pairs", duration: "Time", change: "Change settings", voice: "Voice", iWasRight: "Count as correct", restart: "Restart round", thinkFirst: "Hide options until I think", showOpts: "Show options", theme: "Theme", thAuto: "Auto", thLight: "Light", thDark: "Dark", settings: "Settings", autoNext: "Next automatically", slowAudio: "Slow audio", romajiOpt: "Romaji hints", roundLen: "Round length", login: "Log in", logout: "Log out", needName: "Log in to track your progress", signHint: "New name: pick a password and your account is created. Existing name: enter its password.", go2: "Go", memHint: "Every word has up to 5 dots. A right answer adds one (a slow one, over 7 s, doesn't), a mistake takes two away. Choosing from options gets a word to 3 dots at most; for 4 and 5 you have to type it. Dots fade if you don't review. Known = 3 dots or more.", type: "Typing", typeD: "You see the meaning, you type the Japanese word. Romaji turns into kana by itself: kyou → きょう.", dict: "Dictation", dictD: "You hear the word, you type it. Tap the speaker to hear it again.", where: "Where?", whereD: "Where is the cat? Pick the location word that matches the picture.", check: "Check", typeHere: "type here", answer: "Answer", catQ: "ねこは どこに いますか？", pass: "Password", setPass: "Set a password for this name", chPass: "New password", enterPass: "Enter the password for this name", wrongPass: "Wrong password", passSet: "Password saved", passShort: "At least 3 characters", ok: "OK", lockedMsg: "Name is protected: enter the password on the home page", synced: "Progress synced", progress: "Progress", known: "known", week: "this week", round: "Round", lvl: "Level", custom: "Some words are switched off, scores aren't ranked", words: "Words", edit: "Edit words", minNote: "At least 4 words must stay on", all: "All", close: "Close", oneSet: "At least one set must stay on", sub: "Japanese study tools", name: "Your name", namePh: "for the leaderboard", set: "Word set", modes: "Modes",
      quiz: "Quiz", quizD: "Short rounds with the words you need to practise most. Pick the right answer out of 4.", match: "Pairs", matchD: "Match each Japanese word with its meaning. Your time counts; a wrong pair adds 5 seconds. After 5 minutes the round is lost.",
      blitz: "Blitz", blitzD: "60 seconds, as many right answers as you can. Every 3 in a row raise the multiplier (up to ×4); a mistake resets it.", survival: "Survival", survivalD: "3 lives. The timer for each question gets shorter with every right answer (from 8 to 3 seconds). A wrong or late answer costs a life.", setD: "Which words all modes use. You can pick several sets and switch off single words.",
      leaders: "Leaderboard", empty: "No scores yet, be the first", offline: "Leaderboard unavailable right now",
      time: "Time", score: "Score", lives: "Lives", streak: "Streak", again: "Play again", home: "Home",
      noname: "Enter your name on the home page to get on the leaderboard", saved: "Saved to the leaderboard", best: "Your best",
      retry: "Retry mistakes", next: "Next", slow: "Slow", auto: "Auto-next if correct", done: "Done", err: "Mistakes", of: "of",
      ear: "Listening", tapStart: "Tap a tile, the timer starts", timeUp: "Time's up", penalty: "+5 s", over: "Game over", go: "Start",
      nov: "No Japanese voice found: add Japanese in your device's speech settings.", nos: "This browser can't speak, open it in Chrome or Safari.",
      son: "Sound on", soff: "Sound off", sec: "s"},
    ru: {kanji: "Кандзи", kanjiD: "Чтение кандзи. Видишь кандзи или слово с ним и выбираешь чтение. После 3 точек вводишь чтение сам. Для одного кандзи засчитывается любое из его чтений.", kReading: "чтение", finish: "Завершить", autoNextH: "После правильного ответа следующий вопрос открывается сам.", thinkFirstH: "Варианты скрыты, пока не нажмёшь, чтобы сначала вспомнить ответ самому.", slowAudioH: "Слова читаются вдвое медленнее.", repVoiceH: "Читает слово ещё раз после правильного ответа. Слово, которое ты ещё не слышал, или с ошибкой, читается всегда.", romajiOptH: "Показывает ромадзи под японскими словами.", roundLenH: "Сколько слов в одном раунде Quiz или Набора. ∞ идёт, пока не нажмёшь «Завершить».", voiceH: "Каким голосом читать японский. Зависит от браузера.", colorH: "Акцентный цвет сайта.", themeH: "Авто берёт тему из системы.", repVoice: "Повторять слово", color: "Цвет", cloudOff: "Нет связи с сервером. Прогресс сохраняется на этом устройстве и синхронизируется позже.", difficulty: "Сложность", easy: "Легко", normal: "Нормально", hard: "Сложно", nPairs: "Пары", duration: "Время", change: "Изменить настройки", voice: "Голос", iWasRight: "Я был прав", restart: "Перезапустить раунд", thinkFirst: "Сначала подумай", showOpts: "Показать варианты", theme: "Тема", thAuto: "Авто", thLight: "Светлая", thDark: "Тёмная", settings: "Настройки", autoNext: "Дальше автоматически", slowAudio: "Медленная озвучка", romajiOpt: "Подсказки ромадзи", roundLen: "Длина раунда", login: "Войти", logout: "Выйти", needName: "Войди, чтобы отслеживать прогресс", signHint: "Новое имя? Создадим его с этим паролем.", go2: "Дальше", memHint: "Знаю = 3 точки и больше. Без повторов точки гаснут", type: "Набор", typeD: "Видишь значение, пишешь слово (можно ромадзи)", dict: "Диктант", dictD: "Слышишь слово, пишешь его", where: "Где кошка?", whereD: "Слова места с картинками", check: "Проверить", typeHere: "пиши тут", answer: "Ответ", catQ: "ねこは どこに いますか？", pass: "Пароль", setPass: "Поставь пароль на это имя", chPass: "Новый пароль", enterPass: "Имя защищено. Пароль:", wrongPass: "Неверный пароль", passSet: "Пароль сохранён", passShort: "Минимум 3 символа", ok: "ОК", lockedMsg: "Имя защищено: введи пароль на главной", synced: "Прогресс синхронизирован", progress: "Прогресс", known: "знаю", week: "за неделю", round: "Раунд", lvl: "Уровень", custom: "Часть слов выключена, результат не идёт в таблицу", words: "Слова", edit: "Редактировать слова", minNote: "Должно остаться минимум 4 слова", all: "Все", close: "Закрыть", oneSet: "Хотя бы один набор должен остаться", sub: "Тулзы для японского", name: "Твоё имя", namePh: "для таблицы лидеров", set: "Набор слов", modes: "Режимы",
      quiz: "Квиз", quizD: "Учить: 4 варианта, со звуком", match: "Пары", matchD: "Собери 6 пар на скорость",
      blitz: "Блиц", blitzD: "Максимум очков за 60 секунд, серии умножают", survival: "Выживание", survivalD: "3 жизни, всё быстрее и быстрее", setD: "Какие слова гонять во всех режимах",
      leaders: "Таблица лидеров", empty: "Пока пусто, будь первым", offline: "Таблица сейчас недоступна",
      time: "Время", score: "Очки", lives: "Жизни", streak: "Серия", again: "Ещё раз", home: "На главную",
      noname: "Впиши имя на главной, чтобы попасть в таблицу", saved: "Записано в таблицу", best: "Твой рекорд",
      retry: "Прогнать ошибки", next: "Дальше", slow: "Медленно", auto: "Сразу дальше, если верно", done: "Готово", err: "Ошибок", of: "из",
      ear: "На слух", tapStart: "Нажми плитку, пошёл таймер", penalty: "+1 с", over: "Игра окончена", go: "Старт",
      nov: "Японский голос не найден: добавь японский в настройках озвучки.", nos: "Браузер не умеет озвучивать, открой в Chrome или Safari.",
      son: "Звук включён", soff: "Звук выключен", sec: "с"},
    uk: {kanji: "Кандзі", kanjiD: "Читання кандзі. Бачиш кандзі або слово з ним і обираєш читання. Після 3 крапок вводиш читання сам. Для одного кандзі зараховується будь-яке з його читань.", kReading: "читання", finish: "Завершити", autoNextH: "Після правильної відповіді наступне питання відкривається саме.", thinkFirstH: "Варіанти сховані, поки не натиснеш, щоб спершу згадати відповідь самому.", slowAudioH: "Слова читаються вдвічі повільніше.", repVoiceH: "Читає слово ще раз після правильної відповіді. Слово, яке ти ще не чув, або з помилкою, читається завжди.", romajiOptH: "Показує ромадзі під японськими словами.", roundLenH: "Скільки слів в одному раунді Quiz або Набору. ∞ триває, поки не натиснеш «Завершити».", voiceH: "Яким голосом читати японську. Залежить від браузера.", colorH: "Акцентний колір сайту.", themeH: "Авто бере тему з системи.", repVoice: "Повторювати слово", color: "Колір", cloudOff: "Немає звʼязку з сервером. Прогрес зберігається на цьому пристрої і синхронізується пізніше.", difficulty: "Складність", easy: "Легко", normal: "Нормально", hard: "Складно", nPairs: "Пари", duration: "Час", change: "Змінити налаштування", voice: "Голос", iWasRight: "Зарахувати як правильно", restart: "Перезапустити раунд", thinkFirst: "Ховати варіанти, поки думаю", showOpts: "Показати варіанти", theme: "Тема", thAuto: "Авто", thLight: "Світла", thDark: "Темна", settings: "Налаштування", autoNext: "Далі автоматично", slowAudio: "Повільна озвучка", romajiOpt: "Підказки ромадзі", roundLen: "Довжина раунду", login: "Увійти", logout: "Вийти", needName: "Увійди, щоб відстежувати прогрес", signHint: "Нове імʼя: придумай пароль, і акаунт створиться. Існуюче імʼя: введи його пароль.", go2: "Далі", memHint: "У кожного слова до 5 крапок. Правильна відповідь додає одну (повільна, понад 7 с, не додає), помилка забирає дві. Вибором із варіантів слово доходить максимум до 3 крапок, для 4 і 5 його треба написати. Без повторів крапки гаснуть. Знаю = 3 крапки й більше.", type: "Набір", typeD: "Бачиш значення, пишеш японське слово. Ромадзі сам перетворюється на кану: kyou → きょう.", dict: "Диктант", dictD: "Чуєш слово, пишеш його. Натисни на динамік, щоб послухати ще раз.", where: "Де?", whereD: "Де кіт? Обери слово місця, яке відповідає малюнку.", check: "Перевірити", typeHere: "пиши тут", answer: "Відповідь", catQ: "ねこは どこに いますか？", pass: "Пароль", setPass: "Постав пароль на це імʼя", chPass: "Новий пароль", enterPass: "Введи пароль для цього імені", wrongPass: "Невірний пароль", passSet: "Пароль збережено", passShort: "Щонайменше 3 символи", ok: "ОК", lockedMsg: "Імʼя захищене: введи пароль на головній", synced: "Прогрес синхронізовано", progress: "Прогрес", known: "знаю", week: "за тиждень", round: "Раунд", lvl: "Рівень", custom: "Частину слів вимкнено, результат не йде в таблицю", words: "Слова", edit: "Редагувати слова", minNote: "Має лишитися щонайменше 4 слова", all: "Усі", close: "Закрити", oneSet: "Хоча б один набір має лишитися", sub: "Інструменти для японської", name: "Твоє імʼя", namePh: "для таблиці лідерів", set: "Набір слів", modes: "Режими",
      quiz: "Квіз", quizD: "Короткі раунди зі словами, які тобі найважливіше повторити. Обери правильну відповідь із 4.", match: "Пари", matchD: "Поєднай кожне японське слово з перекладом. Рахується час, хибна пара додає 5 секунд. Після 5 хвилин раунд програно.",
      blitz: "Бліц", blitzD: "60 секунд, якомога більше правильних відповідей. Кожні 3 поспіль піднімають множник (до ×4), помилка його скидає.", survival: "Виживання", survivalD: "3 життя. Таймер на кожне питання коротшає з кожною правильною відповіддю (з 8 до 3 секунд). Помилка або запізнення коштує життя.", setD: "Які слова використовують усі режими. Можна обрати кілька наборів і вимкнути окремі слова.",
      leaders: "Таблиця лідерів", empty: "Поки порожньо, будь першим", offline: "Таблиця зараз недоступна",
      time: "Час", score: "Очки", lives: "Життя", streak: "Серія", again: "Ще раз", home: "На головну",
      noname: "Впиши імʼя на головній, щоб потрапити в таблицю", saved: "Записано в таблицю", best: "Твій рекорд",
      retry: "Повторити помилки", next: "Далі", slow: "Повільно", auto: "Одразу далі, якщо правильно", done: "Готово", err: "Помилок", of: "з",
      ear: "На слух", tapStart: "Натисни плитку, пішов таймер", timeUp: "Час вийшов", penalty: "+5 с", over: "Гру завершено", go: "Старт",
      nov: "Японський голос не знайдено: додай японську в налаштуваннях озвучення.", nos: "Браузер не вміє озвучувати, відкрий у Chrome або Safari.",
      son: "Звук увімкнено", soff: "Звук вимкнено", sec: "с"}
  };

  const st = {lang: LS.get("lang", "en"), sound: LS.get("sound", false), slow: LS.get("slow", false), name: LS.get("name", ""),
    auto: LS.get("auto", true), romaji: LS.get("romaji", false), rep: LS.get("rep", true), round: LS.get("round", 10), think: LS.get("think", false), theme: LS.get("theme", "auto"), accent: LS.get("accent", "shu")};
  // Тема: по умолчанию как в браузере, можно выбрать светлую или тёмную
  // Цвет акцента — традиционные японские цвета
  const ACCENTS = [["shu", "朱", "#c8372d"], ["ai", "藍", "#2b4b8c"], ["matcha", "抹茶", "#5b7f2a"], ["sakura", "桜", "#c2456f"], ["yamabuki", "山吹", "#b7791f"], ["murasaki", "紫", "#6b3fa0"]];
  const applyTheme = () => {
    const r = document.documentElement;
    if (st.theme === "auto") r.removeAttribute("data-theme"); else r.setAttribute("data-theme", st.theme);
    if (st.accent === "shu") r.removeAttribute("data-accent"); else r.setAttribute("data-accent", st.accent);
  };
  applyTheme();
  const LANGS = ["en", "uk"];
  if (!LANGS.includes(st.lang)) st.lang = "en";
  const t = k => T[st.lang][k];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a };

  const SPK = '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
  const MUTE = '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';

  // Кана → ромадзи (Хэпберн, долгие гласные с чертой: ō, ū)
  const RO = {"あ":"a","い":"i","う":"u","え":"e","お":"o","か":"ka","き":"ki","く":"ku","け":"ke","こ":"ko","が":"ga","ぎ":"gi","ぐ":"gu","げ":"ge","ご":"go",
    "さ":"sa","し":"shi","す":"su","せ":"se","そ":"so","ざ":"za","じ":"ji","ず":"zu","ぜ":"ze","ぞ":"zo","た":"ta","ち":"chi","つ":"tsu","て":"te","と":"to",
    "だ":"da","ぢ":"ji","づ":"zu","で":"de","ど":"do","な":"na","に":"ni","ぬ":"nu","ね":"ne","の":"no","は":"ha","ひ":"hi","ふ":"fu","へ":"he","ほ":"ho",
    "ば":"ba","び":"bi","ぶ":"bu","べ":"be","ぼ":"bo","ぱ":"pa","ぴ":"pi","ぷ":"pu","ぺ":"pe","ぽ":"po","ま":"ma","み":"mi","む":"mu","め":"me","も":"mo",
    "や":"ya","ゆ":"yu","よ":"yo","ら":"ra","り":"ri","る":"ru","れ":"re","ろ":"ro","わ":"wa","を":"o","ん":"n"};
  const SMALL = {"ゃ":"a","ゅ":"u","ょ":"o"}, MAC = {a: "ā", i: "ī", u: "ū", e: "ē", o: "ō"};
  function toRomaji(text) {
    if (/^(こんにちは|こんばんは)$/.test(text)) return toRomaji(text.slice(0, -1)) + "wa";
    const h = String(text).replace(/[\u30a1-\u30f6]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
    let out = "";
    for (let i = 0; i < h.length; i++) {
      const c = h[i], n = h[i + 1];
      if (c === "っ") { const nx = RO[n] || ""; out += nx.startsWith("ch") ? "t" : nx[0] || ""; continue }
      if (c === "ー") { const v = out.slice(-1); if (MAC[v]) out = out.slice(0, -1) + MAC[v]; continue }
      if (SMALL[n] && RO[c]) { const b = RO[c]; out += (/^(shi|chi|ji)$/.test(b) ? b.slice(0, -1) : b.slice(0, -1) + "y") + SMALL[n]; i++; continue }
      if (c === "ん" && n && /^[aiueoy]/.test(RO[n] || "")) { out += "n'"; continue }
      if ((c === "う" && /[ou]$/.test(out)) || (c === "お" && /o$/.test(out))) { out = out.slice(0, -1) + MAC[out.slice(-1)]; continue }
      out += RO[c] != null ? RO[c] : c;
    }
    return out;
  }
  // Подсказка ромадзи под японским текстом (только если включена в настройках и текст — кана)
  const ro = (text, cls = "ro") => st.romaji && /^[\u3040-\u30ff ー]+$/.test(text) ? `<span class="${cls}">${esc(toRomaji(text))}</span>` : "";

  // Голос
  let voice = null;
  // Голос: лучшие японские голоса устройства по очкам (как в старой колоде), можно выбрать вручную в настройках
  let voices = [];
  const vScore = v => { const n = v.name; let s = 0; if (/natural|neural|online/i.test(n)) s += 50; if (/premium|enhanced|улучш|высок/i.test(n)) s += 40; if (/google/i.test(n)) s += 30; if (/nanami|keita|aoi|daichi|mayu|naoki|shiori/i.test(n)) s += 20; if (/kyoko|otoya|o-ren|hattori/i.test(n)) s += 10; if (/haruka|ayumi|ichiro|sayaka|desktop|compact/i.test(n)) s -= 20; if (v.localService === false) s += 5; return s };
  const pickVoice = () => { if (!("speechSynthesis" in window)) return; voices = speechSynthesis.getVoices().filter(x => /^ja/i.test(x.lang)).sort((a, b) => vScore(b) - vScore(a)); const want = LS.get("voice", ""); voice = voices.find(v => v.voiceURI === want) || voices[0] || null };
  // Браузер отдаёт список голосов не сразу: пока его нет, первая фраза ждёт (до 1.5 с), а не читается системным голосом
  let pending = null, waited = false;
  const flush = () => { if (pending) { const p = pending; pending = null; utter(p) } };
  if ("speechSynthesis" in window) { pickVoice(); speechSynthesis.onvoiceschanged = () => { pickVoice(); flush() } }
  function speak(s, force) {
    if (!st.sound && !force) return;
    if (!("speechSynthesis" in window)) return;
    if (!voice) pickVoice();
    if (!voice && !waited) { pending = s; setTimeout(() => { waited = true; flush() }, 1500); return }
    utter(s);
  }
  function utter(s) {
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(s); u.lang = "ja-JP"; if (voice) u.voice = voice; u.rate = st.slow ? .5 : .9; speechSynthesis.speak(u) } catch (e) {}
  }

  const say = (w, force) => speak(w[3] || w[0], force);

  // Наборы слов: можно выбрать несколько, отдельные слова можно выключить
  const SETS = window.SETS || [];
  const MIN = 4;
  st.sets = LS.get("sets", [SETS[0] && SETS[0].id]).filter(id => SETS.some(s => s.id === id));
  if (!st.sets.length && SETS[0]) st.sets = [SETS[0].id];
  st.off = new Set(LS.get("off", []));
  const key = (setId, w) => setId + ":" + w[0];
  const mean = w => w[1][st.lang];
  function words(ignoreOff) {
    const seen = new Set(), out = [];
    for (const s of SETS) { if (!st.sets.includes(s.id)) continue;
      for (const w of s.words) { if (seen.has(w[0]) || (!ignoreOff && st.off.has(key(s.id, w)))) continue; seen.add(w[0]); out.push(w) } }
    return out.length >= MIN || ignoreOff ? out : words(true);
  }
  function toggleSet(id) {
    const on = st.sets.includes(id);
    if (on && st.sets.length === 1) return false;
    st.sets = on ? st.sets.filter(x => x !== id) : SETS.filter(s => s.id === id || st.sets.includes(s.id)).map(s => s.id);
    LS.set("sets", st.sets); return true;
  }
  function setWord(setId, w, on) {
    const k = key(setId, w);
    if (on) st.off.delete(k);
    else { if (countOn() <= MIN) return false; st.off.add(k) }
    LS.set("off", [...st.off]); return true;
  }
  // Ключ таблицы лидеров: набор(ы) целиком; если слова выключены, не в зачёт
  function boardKey() {
    for (const set of SETS) if (st.sets.includes(set.id) && set.words.some(w => st.off.has(key(set.id, w)))) return null;
    return [...st.sets].sort().join("+");
  }
  function countOn() { let n = 0; const seen = new Set(); for (const s of SETS) if (st.sets.includes(s.id)) for (const w of s.words) if (!seen.has(w[0]) && !st.off.has(key(s.id, w))) { seen.add(w[0]); n++ } return n }


  // Адаптивность: уровень слова 0–5 (система Лейтнера) + интервалы повторения.
  // Прогресс хранится отдельно для каждого имени, чтобы на общем ноутбуке не смешивался.
  const SK = () => "stats:" + st.name.toLowerCase(), HK = () => "hist2:" + st.name.toLowerCase();
  if (LS.get("stats", null)) { if (!LS.get(SK(), null)) { LS.set(SK(), LS.get("stats", {})) } LS.set("stats", null) }
  let stats = LS.get(SK(), {});
  const getHist = () => LS.get(HK(), {}), setHist = h => LS.set(HK(), h);
  const DAY = 864e5;

  // ===== Модель памяти. Сейчас Лейтнер: на ~100 словах он не хуже и понятнее.
  // FSRS (как в новом Anki) оставлен ниже: когда слов станет много, поменять "leitner" на "fsrs".
  const MODEL = "leitner";

  const SLOW = {mc: 7000, type: 20000}, FAST = {mc: 2500, type: 6000};

  // --- Лейтнер: уровень 0–5, у каждого уровня свой интервал повторения
  const INT = [0, 10 * 6e4, DAY, 3 * DAY, 7 * DAY, 21 * DAY];
  const W8 = [8, 6, 4, 2, 1, .5];
  const MC_CAP = 3; // выбором из вариантов — максимум уровень 3, выше только если написал сам
  const leitner = {
    migrate(r) { if (r && r.b == null && r.S != null) { const S = r.S; r.b = S < .5 ? 0 : S < 1.5 ? 1 : S < 4 ? 2 : S < 10 ? 3 : S < 25 ? 4 : 5 } return r },
    // Давно не повторял (больше двух интервалов) — уровень гаснет на 1; после ошибки — не выше 1, пока не ответишь верно
    lvl(r) { if (!r || r.b == null) return -1; let b = r.b; if (b >= 2 && Date.now() - (r.t || 0) > 2 * INT[b]) b--; if (r.ok === false) b = Math.min(b, 1); return b },
    weight(r) {
      if (!r || r.b == null) return 5;
      let x = W8[r.b];
      if (r.ok === false) x *= 1.5;
      if (Date.now() - (r.t || 0) >= INT[r.b]) x *= 3; // пора повторить
      return x;
    },
    update(r, ok, info) {
      const mode = info.mode || "mc", fresh = r.b == null;
      if (!ok) r.b = fresh ? 0 : Math.max(0, r.b - 2);
      else if (fresh) r.b = 1;
      else if (!(info.ms > SLOW[mode]) && r.b < (mode === "type" ? 5 : MC_CAP)) r.b++; // медленный ответ уровень не поднимает
    }
  };

  // --- FSRS: стабильность S (дни), сложность D, вероятность вспомнить R падает со временем
  const fsrs = {
    migrate(r) { if (r && r.S == null && r.b != null) { r.S = [.2, .5, 1, 3, 7, 21][r.b]; r.D = 5 } return r },
    R(r, ahead = 0) { if (!r || !r.S) return null; const d = (Date.now() - (r.t || 0)) / DAY + ahead; const R = Math.pow(1 + d / (9 * r.S), -1); return r.ok === false ? Math.min(R, .4) : R },
    lvl(r) { if (!r || !r.S) return -1; const S = r.S * Math.min(1, (fsrs.R(r) || 0) / .9); return S < .5 ? 0 : S < 1.5 ? 1 : S < 4 ? 2 : S < 10 ? 3 : S < 25 ? 4 : 5 },
    weight(r) { const R = fsrs.R(r); return R === null ? 4 : .3 + 12 * (1 - R) },
    update(r, ok, info) {
      const mode = info.mode || "mc", now = Date.now(), R = fsrs.R(r), days = r.t ? (now - r.t) / DAY : 0;
      const g = !ok ? 1 : info.ms > SLOW[mode] ? 2 : mode === "type" && info.ms && info.ms < FAST.type ? 4 : 3;
      if (!r.S) { r.S = [0, .1, .3, mode === "type" ? 1 : .5, 1.5][g]; r.D = [0, 7, 6, 5, 4][g]; return }
      if (g === 1) {
        const S2 = 2.18 * Math.pow(r.D, -.05) * (Math.pow(r.S + 1, .34) - 1) * Math.exp(1.26 * (1 - (R ?? 1)));
        r.S = Math.max(.05, Math.min(r.S, S2, days < .5 ? r.S * .5 : Infinity)); r.D = Math.min(10, r.D + 1.5); return;
      }
      const prev = r.S;
      let inc = Math.exp(1.49) * (11 - r.D) * Math.pow(r.S, -.14) * (Math.exp(.94 * (1 - (R ?? 1))) - 1);
      if (days < .5) inc = Math.max(inc, g === 2 ? 0 : g === 4 ? .5 : .2);
      if (g === 2) inc *= .3; if (g === 4) inc *= 1.6; if (mode === "mc") inc *= .6;
      r.S = prev * (1 + inc); if (mode === "mc") r.S = Math.min(r.S, Math.max(prev, 7));
      r.D = Math.max(1, Math.min(10, r.D + (g === 2 ? .3 : g === 4 ? -.5 : -.1)));
    }
  };

  const M = MODEL === "fsrs" ? fsrs : leitner;
  const migrate = r => M.migrate(r);
  if (Object.values(stats).some(r => (MODEL === "fsrs" ? r.S == null : r.b == null) && (r.S != null || r.b != null))) { for (const k in stats) migrate(stats[k]); LS.set(SK(), stats) }
  // Уровень 0–5 (точки в прогрессе, сложность вариантов ответа); -1 — слово ещё не встречалось
  const lvl = w => M.lvl(stats[w[0]]);
  const weight = w => M.weight(stats[w[0]]);
  const recall = w => MODEL === "fsrs" ? fsrs.R(stats[w[0]]) : null;

  function pick(pool, n, avoid) {
    const out = [], left = pool.filter(w => !avoid || !avoid.includes(w));
    while (out.length < n && left.length) {
      let sum = 0; for (const w of left) sum += weight(w);
      let r = Math.random() * sum, i = 0;
      for (; i < left.length - 1; i++) { r -= weight(left[i]); if (r <= 0) break }
      out.push(left.splice(i, 1)[0]);
    }
    return out;
  }
  const today = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0") };
  // «Знаю» = уровень 3 и выше
  const known = set => set.words.filter(w => lvl(w) >= 3).length;
  function snapshot() {
    const h = getHist(), d = today(); h[d] = {};
    for (const s of SETS) h[d][s.id] = known(s);
    const keys = Object.keys(h).sort(); while (keys.length > 90) delete h[keys.shift()];
    setHist(h);
  }
  // Запись ответа. info: {mode: "mc" | "type", ms: время ответа, picked: какое слово выбрал вместо верного, shown: показанные варианты}
  // Ошибки запоминаются как личные путаницы пары слов, верные ответы их постепенно гасят.
  function record(w, ok, info = {}) {
    const keys = [w[0], info.picked && info.picked[0]].filter(Boolean), prev = {};
    for (const k of keys) prev[k] = stats[k] ? JSON.stringify(stats[k]) : null;
    const undo = () => { for (const k of keys) { if (prev[k] === null) delete stats[k]; else stats[k] = JSON.parse(prev[k]) } LS.set(SK(), stats) };
    const r = migrate(stats[w[0]] || {c: 0, x: 0});
    M.update(r, ok, info);
    ok ? r.c++ : r.x++; r.ok = ok; r.t = Date.now();
    if (!ok && info.picked && info.picked[0] !== w[0]) {
      const p = info.picked[0], pr = stats[p] || (stats[p] = {c: 0, x: 0});
      r.conf = r.conf || {}; r.conf[p] = (r.conf[p] || 0) + 1;
      pr.conf = pr.conf || {}; pr.conf[w[0]] = (pr.conf[w[0]] || 0) + 1;
    }
    if (ok && r.conf && info.shown) for (const x of info.shown) if (r.conf[x[0]]) { r.conf[x[0]] -= 1; if (r.conf[x[0]] <= 0) delete r.conf[x[0]] }
    stats[w[0]] = r; LS.set(SK(), stats); snapshot(); if (typeof push === "function") push();
    return undo;
  }
  function trend(set) {
    const h = getHist(), keys = Object.keys(h).sort(), now = known(set);
    const weekAgo = new Date(Date.now() - 7 * 864e5), wk = weekAgo.getFullYear() + "-" + String(weekAgo.getMonth() + 1).padStart(2, "0") + "-" + String(weekAgo.getDate()).padStart(2, "0");
    const base = keys.filter(k => k <= wk).pop() || keys.find(k => k !== today()) || null;
    const then = base && h[base][set.id] != null ? h[base][set.id] : 0;
    return now - then;
  }

  // Неправильные варианты подбираются похожими: тот же набор и тот же тип слова
  // (глагол к глаголу, число к числу), похожие звуки и длина. Иначе ответ угадывается без знания слова.
  const SET_OF = {};
  for (const set of SETS) for (const w of set.words) if (!SET_OF[w[0]]) SET_OF[w[0]] = set.id;
  const kind = w => /^to /.test(w[1].en) ? "verb" : SET_OF[w[0]] === "numbers" ? "num" : SET_OF[w[0]] === "kanji" ? "kanji" : SET_OF[w[0]] === "phrases" ? "phrase" : SET_OF[w[0]] === "days" ? "day" : "noun";
  // Созвучие: совпадающие слоги на тех же местах (с начала и с конца) + общие слоги
  function soundSim(a, b) {
    const A = [...a], B = [...b]; let s = 0;
    for (let i = 0; i < Math.min(A.length, B.length); i++) { if (A[i] === B[i]) s += 2; if (A[A.length - 1 - i] === B[B.length - 1 - i]) s += 1.5 }
    const set = new Set(A); for (const ch of new Set(B)) if (set.has(ch)) s += .5;
    if (A.length === B.length) s += 1; else if (Math.abs(A.length - B.length) > 1) s -= 2;
    return s;
  }
  // Сложность вариантов ответа в играх: easy — без созвучных и путаниц, hard — их максимум, normal — по уровню слова
  let diff = "normal";
  function distractors(w, pool, n = 3) {
    const k = kind(w), all = [], lv = lvl(w), r0 = stats[w[0]];
    for (const set of SETS) for (const x of set.words) if (!all.some(y => y[0] === x[0])) all.push(x);
    const cand = all.filter(x => x[0] !== w[0] && mean(x) !== mean(w));
    const out = [], add = x => { if (x && out.length < n && !out.includes(x) && !out.some(y => mean(y) === mean(x))) out.push(x) };
    // 1. Личные путаницы: с какими словами ты реально путал это слово
    const conf = r0 && r0.conf ? Object.entries(r0.conf).sort((a, b) => b[1] - a[1]) : [];
    const maxConf = diff === "easy" ? 0 : diff === "hard" ? 2 : lv >= 4 ? 2 : lv >= 2 ? 1 : (conf[0] && conf[0][1] >= 2 ? 1 : 0);
    for (const [kana] of conf.slice(0, maxConf)) add(cand.find(x => x[0] === kana));
    // 2. Созвучные: сложность растёт с уровнем слова (новое — без подлянок, выученное — злые варианты)
    const r = Math.random();
    const wantSound = out.length + (diff === "easy" ? 0 : diff === "hard" ? 2 : lv <= 1 ? 0 : lv >= 4 ? (r < .5 ? 1 : 2) : (r < .25 ? 0 : r < .75 ? 1 : 2));
    const sounds = cand.map(x => [soundSim(w[0], x[0]) + (pool.includes(x) ? 1 : 0) + (kind(x) === k ? 2 : -3) + Math.random(), x]).filter(([v]) => v >= 3).sort((a, b) => b[0] - a[0]).map(p => p[1]);
    for (const x of sounds) { if (out.length >= Math.min(n, wantSound)) break; add(x) }
    // 3. Остальное из темы: тот же тип слова, выбранные наборы, тот же набор
    const topic = x => (kind(x) === k ? 6 : 0) + (pool.includes(x) ? 5 : 0) + (SET_OF[x[0]] === SET_OF[w[0]] ? 3 : 0) + Math.random() * 2.5;
    for (const [, x] of cand.map(x => [topic(x), x]).sort((a, b) => b[0] - a[0])) add(x);
    return out;
  }

  // Вопрос с 4 вариантами
  let last = null;
  function question(pool, dir) {
    const w = pick(pool, 1, last ? [last] : null)[0] || pool[0]; last = w;
    return {w, dir, opts: shuffle([w, ...distractors(w, pool)])};
  }

  // Шапка
  function header(el, titleKey, back) {
    el.className = "top";
    el.innerHTML = `<div class="l">${back ? `<a class="back" href="../?v=${VERSION}" aria-label="Home">←</a>` : ""}<h1 id="ttl"></h1></div>
      <div class="hr">${back ? `<button id="rst"><svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></svg></button>` : ""}${true ? `<button id="cfg" aria-haspopup="true"><svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg></button>` : ""}<button id="snd"></button><select id="lang" aria-label="Language"><option value="en">EN</option><option value="uk">UK</option></select></div>`;
    {
      const pop = document.createElement("div"); pop.className = "cfgp"; pop.id = "cfgp"; pop.hidden = true; document.body.appendChild(pop);
      let help = false;
      const hd = key => help ? `<div class="hd">${esc(t(key + "H"))}</div>` : "";
      const tg = (k, label) => `<button class="tg" data-k="${k}" role="switch" aria-checked="${!!st[k]}" title="${esc(t(label + "H"))}"><span>${esc(t(label))}</span><i></i></button>${hd(label)}`;
      const rl = (key, ctrl, plain) => plain ? `<div class="rl"><span>${esc(t(key))}</span>${ctrl}</div>` : `<div class="rl" title="${esc(t(key + "H"))}"><span>${esc(t(key))}</span>${ctrl}</div>${hd(key)}`;
      const draw = () => {
        pop.innerHTML = `<div class="ttl">${esc(t("settings"))}<button class="chu" id="cfgh" aria-pressed="${help}">注</button></div>${tg("auto", "autoNext")}${tg("think", "thinkFirst")}${tg("slow", "slowAudio")}${tg("rep", "repVoice")}${tg("romaji", "romajiOpt")}
          ${rl("roundLen", `<div class="seg2">${[10, 20, 0].map(n => `<button data-r="${n}" aria-pressed="${st.round === n}">${n || "∞"}</button>`).join("")}</div>`)}
          ${voices.length > 1 ? rl("voice", `<select id="vsel">${voices.map(v => `<option value="${esc(v.voiceURI)}" ${voice && v.voiceURI === voice.voiceURI ? "selected" : ""}>${esc(v.name.replace(/\s*\(.*\)\s*$/, ""))}</option>`).join("")}</select>`, 1) : ""}
          ${rl("color", `<div class="sw">${ACCENTS.map(([id, kj, c]) => `<button data-ac="${id}" title="${kj}" aria-label="${kj}" aria-pressed="${st.accent === id}" style="--c:${c}"></button>`).join("")}</div>`, 1)}
          ${rl("theme", `<div class="seg2 th">${[["auto", "thAuto"], ["light", "thLight"], ["dark", "thDark"]].map(([v, k]) => `<button data-th="${v}" aria-pressed="${st.theme === v}">${esc(t(k))}</button>`).join("")}</div>`, 1)}`;
      };
      const btn = el.querySelector("#cfg");
      btn.setAttribute("aria-label", t("settings"));
      btn.onclick = e => { e.stopPropagation(); if (pop.hidden) { draw(); const r = btn.getBoundingClientRect(); pop.style.top = (r.bottom + scrollY + 6) + "px"; pop.style.right = Math.max(8, innerWidth - r.right) + "px"; pop.hidden = false } else pop.hidden = true };
      pop.addEventListener("click", e => {
        e.stopPropagation();
        if (e.target.closest("#cfgh")) { help = !help; draw(); return }
        const b = e.target.closest(".tg"), r = e.target.closest("[data-r]"), th = e.target.closest("[data-th]"), ac = e.target.closest("[data-ac]");
        if (ac) { st.accent = ac.dataset.ac; LS.set("accent", st.accent); applyTheme(); draw() }
        if (b) { const k = b.dataset.k; st[k] = !st[k]; LS.set(k, st[k]); draw() }
        if (r) { st.round = +r.dataset.r; LS.set("round", st.round); draw() }
        if (th) { st.theme = th.dataset.th; LS.set("theme", st.theme); applyTheme(); draw() }
        if ((b || r) && window.onSettings) window.onSettings();
      });
      pop.addEventListener("change", e => { if (e.target.id === "vsel") { voice = voices.find(v => v.voiceURI === e.target.value) || voice; LS.set("voice", e.target.value); speak("こんにちは、ラーメンを ください", true) } });
      document.addEventListener("click", () => { pop.hidden = true });
    }
    const paint = () => {
      document.documentElement.lang = st.lang;
      el.querySelector("#ttl").textContent = titleKey ? t(titleKey) : "";
      if (titleKey && T.en[titleKey + "D"]) info(el.querySelector("#ttl"), titleKey + "D");
      el.querySelector("#lang").value = st.lang;
      const b = el.querySelector("#snd"); b.innerHTML = st.sound ? SPK : MUTE; b.classList.toggle("off", !st.sound); b.title = st.sound ? t("son") : t("soff"); b.setAttribute("aria-label", b.title);
    };
    const rst = el.querySelector("#rst");
    if (rst) { rst.title = t("restart"); rst.setAttribute("aria-label", t("restart")); rst.onclick = () => { if (window.onRestart) window.onRestart() } }
    el.querySelector("#snd").onclick = () => { st.sound = !st.sound; LS.set("sound", st.sound); if (!st.sound && "speechSynthesis" in window) speechSynthesis.cancel(); paint() };
    el.querySelector("#lang").onchange = e => { st.lang = e.target.value; LS.set("lang", st.lang); paint(); if (window.onLang) window.onLang() };
    paint();
  }

  // Обратный отсчёт 5 секунд перед игрой. Возвращает функцию отмены (для «перезапустить раунд»).
  // Экран перед игрой: несколько коротких настроек (запоминаются) и «Старт».
  // rows: [{key, label, opts: [[value, label], ...], def}]
  function pre(el, mode, rows, onStart) {
    const val = r => { const v = LS.get("opt-" + mode + "-" + r.key, r.def); return r.opts.some(o => o[0] === v) ? v : r.def };
    const draw = () => {
      el.innerHTML = `<div class="pre">${rows.map(r => `<div class="prr"><span>${esc(t(r.label))}</span><div class="seg2 big">${r.opts.map(([v, l]) => `<button data-k="${r.key}" data-v="${v}" aria-pressed="${val(r) === v}">${esc(typeof l === "string" && T.en[l] ? t(l) : l)}</button>`).join("")}</div></div>`).join("")}
        <button class="btn red" id="startbtn">${esc(t("go"))}</button></div>`;
      el.querySelector("#startbtn").onclick = () => { const cfg = {}; for (const r of rows) cfg[r.key] = val(r); onStart(cfg) };
    };
    el.onclick = e => { const b = e.target.closest("[data-v]"); if (!b || !el.contains(b) || !el.querySelector(".pre")) return; const r = rows.find(x => x.key === b.dataset.k); const v = r.opts.find(o => String(o[0]) === b.dataset.v)[0]; LS.set("opt-" + mode + "-" + r.key, v); draw() };
    draw();
  }
  const DIFF = {key: "diff", label: "difficulty", opts: [["easy", "easy"], ["normal", "normal"], ["hard", "hard"]], def: "normal"};

  // Обратный отсчёт 5 секунд перед игрой, без затемнения: onTick(n) показывает число там, где удобно странице.
  // Возвращает функцию отмены (для «перезапустить раунд»).
  function countdown(done, onTick) {
    let n = 5, stopped = false;
    const step = () => { if (stopped) return; if (n === 0) { done(); return } onTick && onTick(n); n--; setTimeout(step, 1000) };
    step();
    return () => { stopped = true };
  }

  // 注 — маленькая кнопка «примечание» вместо текстовых пояснений (так помечают сноски в японских текстах)
  let chuTip = null;
  function info(host, key, before) {
    if (!chuTip) { chuTip = document.createElement("div"); chuTip.className = "chutip"; chuTip.hidden = true; chuTip.setAttribute("role", "tooltip"); document.body.appendChild(chuTip); document.addEventListener("click", () => { chuTip.hidden = true }) }
    const b = document.createElement("button");
    b.type = "button"; b.className = "chu"; b.textContent = "注"; b.setAttribute("aria-label", t(key));
    b.onclick = e => {
      e.preventDefault(); e.stopPropagation();
      if (!chuTip.hidden && chuTip.dataset.k === key) { chuTip.hidden = true; return }
      chuTip.textContent = t(key); chuTip.dataset.k = key; const r = b.getBoundingClientRect();
      chuTip.style.top = (r.bottom + scrollY + 6) + "px"; chuTip.style.left = Math.max(8, Math.min(r.left + scrollX - 10, innerWidth - 248)) + "px"; chuTip.hidden = false;
    };
    before ? host.prepend(b) : host.appendChild(b);
    return b;
  }

  // Таблица лидеров (Supabase REST)
  const CFG = window.NIHONGO_CONFIG || {};
  const okCfg = CFG.supabaseUrl && CFG.supabaseKey && !/ВСТАВЬ/.test(CFG.supabaseKey);
  const hdr = () => { const h = {apikey: CFG.supabaseKey}; if (/^eyJ/.test(CFG.supabaseKey)) h.Authorization = "Bearer " + CFG.supabaseKey; return h };
  const LOWER = {match: true};
  const BOARDS = false; // таблицы лидеров пока выключены
  const rpc = async (fn, body) => {
    const r = await fetch(`${CFG.supabaseUrl}/rest/v1/rpc/${fn}`, {method: "POST", headers: {...hdr(), "Content-Type": "application/json"}, body: JSON.stringify(body)});
    if (!r.ok) throw new Error(r.status); return r.json();
  };

  // Аккаунт: имя + необязательный пароль, прогресс хранится в базе
  st.pass = LS.get("pass", ""); st.acct = "unknown";
  function merge(d) {
    if (!d) return;
    const cs = d.stats || {};
    for (const k in cs) if (!stats[k] || (cs[k].t || 0) > (stats[k].t || 0)) stats[k] = cs[k];
    for (const k in stats) migrate(stats[k]);
    LS.set(SK(), stats);
    const h = getHist(), ch = d.hist2 || {};
    for (const day in ch) { h[day] = h[day] || {}; for (const id in ch[day]) h[day][id] = Math.max(h[day][id] || 0, ch[day][id]) }
    setHist(h);
  }
  async function login() {
    if (!okCfg || !st.name) { st.acct = "unknown"; return st.acct }
    try {
      const r = await rpc("load_progress", {p_name: st.name, p_pass: st.pass});
      st.acct = r.status;
      if (r.status !== "locked") { merge(r.data); push(true) }
    } catch (e) { st.acct = "offline" }
    document.dispatchEvent(new Event("nh-sync"));
    return st.acct;
  }
  let pushT = null;
  function push(now) {
    if (!okCfg || !st.name || st.acct === "locked" || st.acct === "unknown" || st.acct === "offline") return;
    clearTimeout(pushT);
    pushT = setTimeout(async () => {
      try {
        const r = await rpc("load_progress", {p_name: st.name, p_pass: st.pass});
        if (r.status === "locked") { st.acct = "locked"; return }
        merge(r.data);
        await rpc("save_progress", {p_name: st.name, p_pass: st.pass, p_data: {stats, hist2: getHist()}});
      } catch (e) {}
    }, now ? 0 : 1500);
  }
  async function setPassword(np) {
    const r = await rpc("set_password", {p_name: st.name, p_old: st.pass, p_new: np});
    if (r === "ok") { st.pass = np; LS.set("pass", np); st.acct = "ok" }
    return r;
  }
  async function tryPass(p) { st.pass = p; LS.set("pass", p); return login() }
  async function top(mode, n = 10) {
    if (!okCfg) throw new Error("no config");
    const k = boardKey(); if (k === null) return null;
    const r = await fetch(`${CFG.supabaseUrl}/rest/v1/scores?select=name,score,created_at&mode=eq.${mode}&sets=eq.${encodeURIComponent(k)}&order=score.${LOWER[mode] ? "asc" : "desc"}&limit=200`, {headers: hdr()});
    if (!r.ok) throw new Error(r.status);
    const rows = await r.json(), seen = new Set(), out = [];
    for (const x of rows) { const k = x.name.trim().toLowerCase(); if (seen.has(k)) continue; seen.add(k); out.push(x); if (out.length >= n) break }
    return out;
  }
  async function addScore(mode, score) {
    const k = boardKey();
    if (!okCfg || !st.name || k === null || st.acct === "locked") return false;
    return (await rpc("add_score", {p_name: st.name.slice(0, 20), p_pass: st.pass, p_mode: mode, p_sets: k, p_score: Math.round(score)})) === "ok";
  }
  const fmt = (mode, v) => mode === "match" ? (v / 1000).toFixed(1) + " " + t("sec") : String(v);
  async function drawBoard(el, mode, n) {
    el.innerHTML = `<p class="mute">…</p>`;
    try {
      const rows = await top(mode, n);
      if (rows === null) { el.innerHTML = `<p class="mute">${esc(t("custom"))}</p>`; return }
      if (!rows.length) { el.innerHTML = `<p class="mute">${esc(t("empty"))}</p>`; return }
      const me = st.name.trim().toLowerCase();
      el.innerHTML = `<table class="lb"><tbody>${rows.map((x, i) => `<tr class="${x.name.trim().toLowerCase() === me ? "me" : ""}"><td class="r">${i + 1}</td><td>${esc(x.name)}</td><td class="n">${esc(fmt(mode, x.score))}</td></tr>`).join("")}</tbody></table>`;
    } catch (e) { el.innerHTML = `<p class="mute">${esc(t("offline"))}</p>` }
  }

  // Экран конца игры: сохраняет счёт и показывает таблицу
  async function finish(card, mode, score, label, again, change, variant) {
    const bk = "best-" + mode + (variant ? "-" + variant : "") + ":" + (boardKey() || "custom"), best = LS.get(bk, null);
    const better = best === null || (LOWER[mode] ? score < best : score > best);
    if (better) LS.set(bk, score);
    card.innerHTML = `<div class="mute">${esc(t("over"))}</div><div class="big">${esc(label)}</div>
      <div class="mute" style="margin-top:4px">${esc(t("best"))}: ${esc(fmt(mode, better ? score : best))}</div>
      <div class="mute" id="savemsg" style="margin-top:8px"></div>
      <div id="board"></div>
      <button class="btn red" id="again">${esc(t("again"))}</button>
      ${change ? `<button class="btn alt" id="change">${esc(t("change"))}</button>` : ""}
      <a class="btn alt" href="../?v=${VERSION}">${esc(t("home"))}</a>`;
    card.querySelector("#again").onclick = again;
    if (change) card.querySelector("#change").onclick = change;
    const msg = card.querySelector("#savemsg");
    if (!BOARDS) msg.textContent = "";
    else if (boardKey() === null) msg.textContent = t("custom");
    else if (st.acct === "locked") msg.textContent = t("lockedMsg");
    else if (!st.name) msg.textContent = t("noname");
    else if (BOARDS) { try { if (await addScore(mode, score)) msg.textContent = t("saved") } catch (e) {} }
    if (BOARDS) drawBoard(card.querySelector("#board"), mode, 5);
  }

  // Версия сайта мелко внизу каждой страницы — видно, долетело ли обновление
  const VERSION = "0.0-52";
  const ver = () => { if (document.getElementById("ver")) return; const v = document.createElement("div"); v.id = "ver"; v.textContent = "v" + VERSION; document.body.appendChild(v) };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", ver) : ver();

  setTimeout(login, 0);

  window.NH = {VERSION, LS, T, st, t, esc, toRomaji, ro, countdown, info, pre, DIFF, setDiff: d => { diff = d || "normal" }, shuffle, speak, say, SPK, SETS, MIN, words, toggleSet, setWord, countOn, isOff: (id, w) => st.off.has(key(id, w)), boardKey, pick, record, distractors, recall, lvl, known, trend, mean, question, header, top, drawBoard, finish, fmt,
    // Вход: имя + пароль сразу. Новое имя создаётся с этим паролем, занятое — только с верным паролем.
    async signIn(name, pass) {
      name = name.trim().slice(0, 20);
      if (!name) return "name";
      if (pass.length < 3) return "short";
      if (!okCfg) return "offline";
      try {
        const r = await rpc("load_progress", {p_name: name, p_pass: pass});
        if (r.status === "locked") return "wrong";
        if (r.status === "free" || r.status === "open") { if ((await rpc("set_password", {p_name: name, p_old: "", p_new: pass})) !== "ok") return "wrong" }
        const fromAnon = !st.name, anon = stats, anonH = getHist();
        st.name = name; LS.set("name", name); st.pass = pass; LS.set("pass", pass);
        stats = LS.get(SK(), {});
        if (fromAnon && !Object.keys(stats).length && Object.keys(anon).length) { stats = anon; LS.set(SK(), stats); setHist(anonH) }
        st.acct = "ok"; merge(r.data); push(true);
        document.dispatchEvent(new Event("nh-sync"));
        return "ok";
      } catch (e) { return "offline" }
    },
    signOut() {
      st.name = ""; LS.set("name", ""); st.pass = ""; LS.set("pass", ""); st.acct = "unknown";
      stats = LS.get(SK(), {});
      document.dispatchEvent(new Event("nh-sync"));
    },
    setName(v) {
      const n = v.trim().slice(0, 20); if (n === st.name) return;
      const fromAnon = !st.name, anon = stats, anonH = getHist();
      st.name = n; LS.set("name", n); st.pass = ""; LS.set("pass", "");
      stats = LS.get(SK(), {});
      if (fromAnon && n && !Object.keys(stats).length) { stats = anon; LS.set(SK(), stats); setHist(anonH) }
      login();
    },
    login, setPassword, tryPass,
    setSlow(v) { st.slow = !!v; LS.set("slow", st.slow) }};
})();
