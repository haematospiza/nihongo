// Общее для всех тулзов: язык, звук, имя, наборы слов, таблица лидеров.
(function () {
  const LS = {
    get(k, d) { try { const v = localStorage.getItem("nh-" + k); return v === null ? d : JSON.parse(v) } catch (e) { return d } },
    set(k, v) { try { localStorage.setItem("nh-" + k, JSON.stringify(v)) } catch (e) {} }
  };

  const T = {
    en: {type: "Typing", typeD: "See the meaning, type the word (romaji works)", dict: "Dictation", dictD: "Hear the word, type it", where: "Where?", whereD: "Location words with pictures", check: "Check", typeHere: "type here…", answer: "Answer", catQ: "ねこは どこに いますか？", pass: "Password", setPass: "Set a password for this name", chPass: "New password", enterPass: "This name is protected. Password:", wrongPass: "Wrong password", passSet: "Password saved", passShort: "At least 3 characters", ok: "OK", lockedMsg: "Name is protected: enter the password on the home page", synced: "Progress synced", progress: "Progress", known: "known", week: "this week", round: "Round", lvl: "Level", custom: "Some words are switched off, scores aren't ranked", words: "Words", edit: "Edit words", minNote: "At least 4 words must stay on", all: "All", close: "Close", oneSet: "At least one set must stay on", sub: "Japanese study tools", name: "Your name", namePh: "for the leaderboard", set: "Word set", modes: "Modes",
      quiz: "Quiz", quizD: "Learn: 4 options, with audio", match: "Pairs", matchD: "Match 6 pairs as fast as you can",
      blitz: "Blitz 60", blitzD: "Max points in 60 s, streaks multiply", survival: "Survival", survivalD: "3 lives, it keeps getting faster", setD: "Pick which words to practise in every mode",
      leaders: "Leaderboard", empty: "No scores yet, be the first", offline: "Leaderboard unavailable right now",
      time: "Time", score: "Score", lives: "Lives", streak: "Streak", again: "Play again", home: "Home",
      noname: "Enter your name on the home page to get on the leaderboard", saved: "Saved to the leaderboard", best: "Your best",
      retry: "Retry mistakes", next: "Next", slow: "Slow", auto: "Auto-next if correct", done: "Done", err: "Mistakes", of: "of",
      ear: "Listening", tapStart: "Tap a tile, the timer starts", penalty: "Wrong pair: +1 s", over: "Game over", go: "Start",
      nov: "No Japanese voice found: add Japanese in your device's speech settings.", nos: "This browser can't speak, open it in Chrome or Safari.",
      son: "Sound on", soff: "Sound off", sec: "s"},
    ru: {type: "Набор", typeD: "Видишь значение, пишешь слово (можно ромадзи)", dict: "Диктант", dictD: "Слышишь слово, пишешь его", where: "Где кошка?", whereD: "Слова места с картинками", check: "Проверить", typeHere: "пиши тут…", answer: "Ответ", catQ: "ねこは どこに いますか？", pass: "Пароль", setPass: "Поставь пароль на это имя", chPass: "Новый пароль", enterPass: "Имя защищено. Пароль:", wrongPass: "Неверный пароль", passSet: "Пароль сохранён", passShort: "Минимум 3 символа", ok: "ОК", lockedMsg: "Имя защищено: введи пароль на главной", synced: "Прогресс синхронизирован", progress: "Прогресс", known: "знаю", week: "за неделю", round: "Раунд", lvl: "Уровень", custom: "Часть слов выключена, результат не идёт в таблицу", words: "Слова", edit: "Редактировать слова", minNote: "Должно остаться минимум 4 слова", all: "Все", close: "Закрыть", oneSet: "Хотя бы один набор должен остаться", sub: "Тулзы для японского", name: "Твоё имя", namePh: "для таблицы лидеров", set: "Набор слов", modes: "Режимы",
      quiz: "Квиз", quizD: "Учить: 4 варианта, со звуком", match: "Пары", matchD: "Собери 6 пар на скорость",
      blitz: "Блиц 60", blitzD: "Максимум очков за 60 секунд, серии умножают", survival: "Выживание", survivalD: "3 жизни, всё быстрее и быстрее", setD: "Какие слова гонять во всех режимах",
      leaders: "Таблица лидеров", empty: "Пока пусто, будь первым", offline: "Таблица сейчас недоступна",
      time: "Время", score: "Очки", lives: "Жизни", streak: "Серия", again: "Ещё раз", home: "На главную",
      noname: "Впиши имя на главной, чтобы попасть в таблицу", saved: "Записано в таблицу", best: "Твой рекорд",
      retry: "Прогнать ошибки", next: "Дальше", slow: "Медленно", auto: "Сразу дальше, если верно", done: "Готово", err: "Ошибок", of: "из",
      ear: "На слух", tapStart: "Нажми плитку, пошёл таймер", penalty: "Не та пара: +1 с", over: "Игра окончена", go: "Старт",
      nov: "Японский голос не найден: добавь японский в настройках озвучки.", nos: "Браузер не умеет озвучивать, открой в Chrome или Safari.",
      son: "Звук включён", soff: "Звук выключен", sec: "с"},
    uk: {type: "Набір", typeD: "Бачиш значення, пишеш слово (можна ромадзі)", dict: "Диктант", dictD: "Чуєш слово, пишеш його", where: "Де?", whereD: "Слова місця з картинками", check: "Перевірити", typeHere: "пиши тут…", answer: "Відповідь", catQ: "ねこは どこに いますか？", pass: "Пароль", setPass: "Постав пароль на це імʼя", chPass: "Новий пароль", enterPass: "Імʼя захищене. Пароль:", wrongPass: "Невірний пароль", passSet: "Пароль збережено", passShort: "Щонайменше 3 символи", ok: "ОК", lockedMsg: "Імʼя захищене: введи пароль на головній", synced: "Прогрес синхронізовано", progress: "Прогрес", known: "знаю", week: "за тиждень", round: "Раунд", lvl: "Рівень", custom: "Частину слів вимкнено, результат не йде в таблицю", words: "Слова", edit: "Редагувати слова", minNote: "Має лишитися щонайменше 4 слова", all: "Усі", close: "Закрити", oneSet: "Хоча б один набір має лишитися", sub: "Інструменти для японської", name: "Твоє імʼя", namePh: "для таблиці лідерів", set: "Набір слів", modes: "Режими",
      quiz: "Квіз", quizD: "Вчити: 4 варіанти, зі звуком", match: "Пари", matchD: "Збери 6 пар на швидкість",
      blitz: "Бліц 60", blitzD: "Максимум очок за 60 секунд, серії множать", survival: "Виживання", survivalD: "3 життя, дедалі швидше", setD: "Які слова ганяти в усіх режимах",
      leaders: "Таблиця лідерів", empty: "Поки порожньо, будь першим", offline: "Таблиця зараз недоступна",
      time: "Час", score: "Очки", lives: "Життя", streak: "Серія", again: "Ще раз", home: "На головну",
      noname: "Впиши імʼя на головній, щоб потрапити в таблицю", saved: "Записано в таблицю", best: "Твій рекорд",
      retry: "Повторити помилки", next: "Далі", slow: "Повільно", auto: "Одразу далі, якщо правильно", done: "Готово", err: "Помилок", of: "з",
      ear: "На слух", tapStart: "Натисни плитку, пішов таймер", penalty: "Не та пара: +1 с", over: "Гру завершено", go: "Старт",
      nov: "Японський голос не знайдено: додай японську в налаштуваннях озвучення.", nos: "Браузер не вміє озвучувати, відкрий у Chrome або Safari.",
      son: "Звук увімкнено", soff: "Звук вимкнено", sec: "с"}
  };

  const st = {lang: LS.get("lang", "en"), sound: LS.get("sound", false), slow: LS.get("slow", false), name: LS.get("name", "")};
  const LANGS = ["en", "uk"];
  if (!LANGS.includes(st.lang)) st.lang = "en";
  const t = k => T[st.lang][k];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a };

  const SPK = '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
  const MUTE = '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';

  // Голос
  let voice = null;
  const pickVoice = () => { if (!("speechSynthesis" in window)) return; const v = speechSynthesis.getVoices().filter(x => /^ja/i.test(x.lang)); voice = v.find(x => /google|natural|neural|premium|enhanced|kyoko|otoya|nanami/i.test(x.name)) || v[0] || null };
  if ("speechSynthesis" in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice }
  function speak(s, force) {
    if (!st.sound && !force) return;
    if (!("speechSynthesis" in window)) return;
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(s); u.lang = "ja-JP"; if (voice) u.voice = voice; u.rate = st.slow ? .3 : 1; speechSynthesis.speak(u) } catch (e) {}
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
  const SK = () => "stats:" + st.name.toLowerCase(), HK = () => "hist:" + st.name.toLowerCase();
  if (LS.get("stats", null)) { if (!LS.get(SK(), null)) { LS.set(SK(), LS.get("stats", {})); LS.set(HK(), LS.get("hist", {})) } LS.set("stats", null) }
  let stats = LS.get(SK(), {});
  const getHist = () => LS.get(HK(), {}), setHist = h => LS.set(HK(), h);
  // Модель памяти в духе FSRS (как в новом Anki):
  //   S — стабильность: за сколько дней вероятность вспомнить падает до 90%
  //   D — сложность слова лично для тебя (1–10)
  //   R — извлекаемость: вероятность вспомнить прямо сейчас, падает со временем
  const DAY = 864e5;
  const migrate = r => { if (r && r.S == null && r.b != null) { r.S = [.2, .5, 1, 3, 7, 21][r.b]; r.D = 5 } return r };
  if (Object.values(stats).some(r => r.S == null && r.b != null)) { for (const k in stats) migrate(stats[k]); LS.set(SK(), stats) }
  // После ошибки слово считается «не вспомненным» (не выше 40%), пока не ответишь на него верно:
  // так оно и вернётся в ближайших вопросах, и в прогрессе не покажется выученным
  const recall = w => { const r = stats[w[0]]; if (!r || !r.S) return null; const days = (Date.now() - (r.t || 0)) / DAY; const R = Math.pow(1 + days / (9 * r.S), -1); return r.ok === false ? Math.min(R, .4) : R };
  // «Уровень» 0–5 из стабильности — нужен для сложности вариантов ответа
  const lvl = w => { const r = stats[w[0]]; if (!r || !r.S) return -1; const S = r.S; return S < .5 ? 0 : S < 1.5 ? 1 : S < 4 ? 2 : S < 10 ? 3 : S < 25 ? 4 : 5 };
  // Чаще спрашиваем то, что вот-вот забудется: вес растёт по мере падения R
  const weight = w => { const R = recall(w); return R === null ? 4 : .3 + 12 * (1 - R) };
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
  // Прогресс набора: средняя вероятность вспомнить слова прямо сейчас (новые = 0)
  function pct(set) { const k = set.words.reduce((a, w) => a + (recall(w) || 0), 0); return Math.round(k / set.words.length * 100) }
  function snapshot() {
    const h = getHist(), d = today(); h[d] = {};
    for (const s of SETS) h[d][s.id] = pct(s);
    const keys = Object.keys(h).sort(); while (keys.length > 90) delete h[keys.shift()];
    setHist(h);
  }
  // Запись ответа. info: {mode: "mc" | "type", ms: время ответа, picked: какое слово выбрал вместо верного, shown: показанные варианты}
  // Оценка ответа: 1 — ошибка, 2 — верно, но медленно, 3 — верно, 4 — быстро написал сам.
  // Выбор из вариантов (mc) растит стабильность слабее и не выше 7 дней: «узнать» ≠ «вспомнить».
  // Ошибки запоминаются как личные путаницы пары слов, верные ответы их постепенно гасят.
  const SLOW = {mc: 7000, type: 20000}, FAST = {mc: 2500, type: 6000}, MC_MAX_S = 7;
  function record(w, ok, info = {}) {
    const mode = info.mode || "mc", now = Date.now();
    const r = migrate(stats[w[0]] || {c: 0, x: 0});
    const R = recall(w), days = r.t ? (now - r.t) / DAY : 0;
    const g = !ok ? 1 : info.ms > SLOW[mode] ? 2 : mode === "type" && info.ms && info.ms < FAST.type ? 4 : 3;
    if (!r.S) {
      // первая встреча
      r.S = [0, .1, .3, mode === "type" ? 1 : .5, 1.5][g]; r.D = [0, 7, 6, 5, 4][g];
    } else if (g === 1) {
      // забыл: стабильность падает (формула забывания FSRS)
      const S2 = 2.18 * Math.pow(r.D, -.05) * (Math.pow(r.S + 1, .34) - 1) * Math.exp(1.26 * (1 - (R ?? 1)));
      r.S = Math.max(.05, Math.min(r.S, S2, days < .5 ? r.S * .5 : Infinity));
      r.D = Math.min(10, r.D + 1.5);
    } else {
      // вспомнил: рост тем больше, чем сильнее успел подзабыть (формула FSRS)
      const prev = r.S;
      let inc = Math.exp(1.49) * (11 - r.D) * Math.pow(r.S, -.14) * (Math.exp(.94 * (1 - (R ?? 1))) - 1);
      if (days < .5) inc = Math.max(inc, g === 2 ? 0 : g === 4 ? .5 : .2); // в тот же день растёт понемногу
      if (g === 2) inc *= .3;
      if (g === 4) inc *= 1.6;
      if (mode === "mc") inc *= .6;
      r.S = prev * (1 + inc);
      if (mode === "mc") r.S = Math.min(r.S, Math.max(prev, MC_MAX_S));
      r.D = Math.max(1, Math.min(10, r.D + (g === 2 ? .3 : g === 4 ? -.5 : -.1)));
    }
    ok ? r.c++ : r.x++; r.ok = ok; r.t = now; delete r.b;
    if (!ok && info.picked && info.picked[0] !== w[0]) {
      const p = info.picked[0], pr = stats[p] || (stats[p] = {c: 0, x: 0});
      r.conf = r.conf || {}; r.conf[p] = (r.conf[p] || 0) + 1;
      pr.conf = pr.conf || {}; pr.conf[w[0]] = (pr.conf[w[0]] || 0) + 1;
    }
    if (ok && r.conf && info.shown) for (const x of info.shown) if (r.conf[x[0]]) { r.conf[x[0]] -= 1; if (r.conf[x[0]] <= 0) delete r.conf[x[0]] }
    stats[w[0]] = r; LS.set(SK(), stats); snapshot(); if (typeof push === "function") push();
  }
  function trend(set) {
    const h = getHist(), keys = Object.keys(h).sort(), now = pct(set);
    const weekAgo = new Date(Date.now() - 7 * 864e5), wk = weekAgo.getFullYear() + "-" + String(weekAgo.getMonth() + 1).padStart(2, "0") + "-" + String(weekAgo.getDate()).padStart(2, "0");
    const base = keys.filter(k => k <= wk).pop() || keys.find(k => k !== today()) || null;
    const then = base && h[base][set.id] != null ? h[base][set.id] : 0;
    return now - then;
  }

  // Неправильные варианты подбираются похожими: тот же набор и тот же тип слова
  // (глагол к глаголу, число к числу), похожие звуки и длина. Иначе ответ угадывается без знания слова.
  const SET_OF = {};
  for (const set of SETS) for (const w of set.words) if (!SET_OF[w[0]]) SET_OF[w[0]] = set.id;
  const kind = w => /^to /.test(w[1].en) ? "verb" : /^[\d ]+$/.test(w[1].en) ? "num" : SET_OF[w[0]] === "kanji" ? "kanji" : SET_OF[w[0]] === "phrases" ? "phrase" : SET_OF[w[0]] === "days" ? "day" : "noun";
  // Созвучие: совпадающие слоги на тех же местах (с начала и с конца) + общие слоги
  function soundSim(a, b) {
    const A = [...a], B = [...b]; let s = 0;
    for (let i = 0; i < Math.min(A.length, B.length); i++) { if (A[i] === B[i]) s += 2; if (A[A.length - 1 - i] === B[B.length - 1 - i]) s += 1.5 }
    const set = new Set(A); for (const ch of new Set(B)) if (set.has(ch)) s += .5;
    if (A.length === B.length) s += 1; else if (Math.abs(A.length - B.length) > 1) s -= 2;
    return s;
  }
  function distractors(w, pool, n = 3) {
    const k = kind(w), all = [], lv = lvl(w), r0 = stats[w[0]];
    for (const set of SETS) for (const x of set.words) if (!all.some(y => y[0] === x[0])) all.push(x);
    const cand = all.filter(x => x[0] !== w[0] && mean(x) !== mean(w));
    const out = [], add = x => { if (x && out.length < n && !out.includes(x) && !out.some(y => mean(y) === mean(x))) out.push(x) };
    // 1. Личные путаницы: с какими словами ты реально путал это слово
    const conf = r0 && r0.conf ? Object.entries(r0.conf).sort((a, b) => b[1] - a[1]) : [];
    const maxConf = lv >= 4 ? 2 : lv >= 2 ? 1 : (conf[0] && conf[0][1] >= 2 ? 1 : 0);
    for (const [kana] of conf.slice(0, maxConf)) add(cand.find(x => x[0] === kana));
    // 2. Созвучные: сложность растёт с уровнем слова (новое — без подлянок, выученное — злые варианты)
    const r = Math.random();
    const wantSound = out.length + (lv <= 1 ? 0 : lv >= 4 ? (r < .5 ? 1 : 2) : (r < .25 ? 0 : r < .75 ? 1 : 2));
    const sounds = cand.map(x => [soundSim(w[0], x[0]) + (pool.includes(x) ? 1 : 0) + Math.random(), x]).filter(([v]) => v >= 3).sort((a, b) => b[0] - a[0]).map(p => p[1]);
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
    el.innerHTML = `<div class="l">${back ? `<a class="back" href="../" aria-label="Home">←</a>` : ""}<h1 id="ttl"></h1></div>
      <div class="hr"><button id="snd"></button><select id="lang" aria-label="Language"><option value="en">EN</option><option value="uk">UK</option></select></div>`;
    const paint = () => {
      document.documentElement.lang = st.lang;
      el.querySelector("#ttl").textContent = titleKey ? t(titleKey) : "";
      el.querySelector("#lang").value = st.lang;
      const b = el.querySelector("#snd"); b.innerHTML = st.sound ? SPK : MUTE; b.classList.toggle("off", !st.sound); b.title = st.sound ? t("son") : t("soff"); b.setAttribute("aria-label", b.title);
    };
    el.querySelector("#snd").onclick = () => { st.sound = !st.sound; LS.set("sound", st.sound); if (!st.sound && "speechSynthesis" in window) speechSynthesis.cancel(); paint() };
    el.querySelector("#lang").onchange = e => { st.lang = e.target.value; LS.set("lang", st.lang); paint(); if (window.onLang) window.onLang() };
    paint();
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
    const h = getHist(), ch = d.hist || {};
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
        await rpc("save_progress", {p_name: st.name, p_pass: st.pass, p_data: {stats, hist: getHist()}});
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
  async function finish(card, mode, score, label, again) {
    const bk = "best-" + mode + ":" + (boardKey() || "custom"), best = LS.get(bk, null);
    const better = best === null || (LOWER[mode] ? score < best : score > best);
    if (better) LS.set(bk, score);
    card.innerHTML = `<div class="mute">${esc(t("over"))}</div><div class="big">${esc(label)}</div>
      <div class="mute" style="margin-top:4px">${esc(t("best"))}: ${esc(fmt(mode, better ? score : best))}</div>
      <div class="mute" id="savemsg" style="margin-top:8px"></div>
      <div id="board"></div>
      <button class="btn red" id="again">${esc(t("again"))}</button>
      <a class="btn alt" href="../">${esc(t("home"))}</a>`;
    card.querySelector("#again").onclick = again;
    const msg = card.querySelector("#savemsg");
    if (!BOARDS) msg.textContent = "";
    else if (boardKey() === null) msg.textContent = t("custom");
    else if (st.acct === "locked") msg.textContent = t("lockedMsg");
    else if (!st.name) msg.textContent = t("noname");
    else if (BOARDS) { try { if (await addScore(mode, score)) msg.textContent = t("saved") } catch (e) {} }
    if (BOARDS) drawBoard(card.querySelector("#board"), mode, 5);
  }

  setTimeout(login, 0);

  window.NH = {LS, T, st, t, esc, shuffle, speak, say, SPK, SETS, MIN, words, toggleSet, setWord, countOn, isOff: (id, w) => st.off.has(key(id, w)), boardKey, pick, record, distractors, recall, lvl, pct, trend, mean, question, header, top, drawBoard, finish, fmt,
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
