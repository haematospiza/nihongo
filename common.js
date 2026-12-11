// Общее для всех тулзов: язык, звук, имя, наборы слов, таблица лидеров.
(function () {
  const LS = {
    get(k, d) { try { const v = localStorage.getItem("nh-" + k); return v === null ? d : JSON.parse(v) } catch (e) { return d } },
    set(k, v) { try { localStorage.setItem("nh-" + k, JSON.stringify(v)) } catch (e) {} }
  };

  const T = {
    en: {custom: "Some words are switched off — scores aren't ranked", words: "Words", edit: "Edit words", minNote: "At least 4 words must stay on", all: "All", close: "Close", oneSet: "At least one set must stay on", sub: "Japanese study tools", name: "Your name", namePh: "for the leaderboard", set: "Word set", modes: "Modes",
      quiz: "Quiz", quizD: "Learn: 4 options, with audio", match: "Pairs", matchD: "Match 6 pairs as fast as you can",
      blitz: "Blitz 60", blitzD: "Max points in 60 s, streaks multiply", survival: "Survival", survivalD: "3 lives, it keeps getting faster", setD: "Pick which words to practise in every mode",
      leaders: "Leaderboard", empty: "No scores yet — be the first", offline: "Leaderboard unavailable right now",
      time: "Time", score: "Score", lives: "Lives", streak: "Streak", again: "Play again", home: "Home",
      noname: "Enter your name on the home page to get on the leaderboard", saved: "Saved to the leaderboard", best: "Your best",
      retry: "Retry mistakes", next: "Next", slow: "Slow", auto: "Auto-next if correct", done: "Done", err: "Mistakes", of: "of",
      ear: "Listening", tapStart: "Tap a tile — the timer starts", penalty: "Wrong pair: +1 s", over: "Game over", go: "Start",
      nov: "No Japanese voice found: add Japanese in your device's speech settings.", nos: "This browser can't speak — open it in Chrome or Safari.",
      son: "Sound on", soff: "Sound off", sec: "s"},
    ru: {custom: "Часть слов выключена — результат не идёт в таблицу", words: "Слова", edit: "Редактировать слова", minNote: "Должно остаться минимум 4 слова", all: "Все", close: "Закрыть", oneSet: "Хотя бы один набор должен остаться", sub: "Тулзы для японского", name: "Твоё имя", namePh: "для таблицы лидеров", set: "Набор слов", modes: "Режимы",
      quiz: "Квиз", quizD: "Учить: 4 варианта, со звуком", match: "Пары", matchD: "Собери 6 пар на скорость",
      blitz: "Блиц 60", blitzD: "Максимум очков за 60 секунд, серии умножают", survival: "Выживание", survivalD: "3 жизни, всё быстрее и быстрее", setD: "Какие слова гонять во всех режимах",
      leaders: "Таблица лидеров", empty: "Пока пусто — будь первым", offline: "Таблица сейчас недоступна",
      time: "Время", score: "Очки", lives: "Жизни", streak: "Серия", again: "Ещё раз", home: "На главную",
      noname: "Впиши имя на главной, чтобы попасть в таблицу", saved: "Записано в таблицу", best: "Твой рекорд",
      retry: "Прогнать ошибки", next: "Дальше", slow: "Медленно", auto: "Сразу дальше, если верно", done: "Готово", err: "Ошибок", of: "из",
      ear: "На слух", tapStart: "Нажми плитку — пошёл таймер", penalty: "Не та пара: +1 с", over: "Игра окончена", go: "Старт",
      nov: "Японский голос не найден: добавь японский в настройках озвучки.", nos: "Браузер не умеет озвучивать — открой в Chrome или Safari.",
      son: "Звук включён", soff: "Звук выключен", sec: "с"},
    uk: {custom: "Частину слів вимкнено — результат не йде в таблицю", words: "Слова", edit: "Редагувати слова", minNote: "Має лишитися щонайменше 4 слова", all: "Усі", close: "Закрити", oneSet: "Хоча б один набір має лишитися", sub: "Інструменти для японської", name: "Твоє імʼя", namePh: "для таблиці лідерів", set: "Набір слів", modes: "Режими",
      quiz: "Квіз", quizD: "Вчити: 4 варіанти, зі звуком", match: "Пари", matchD: "Збери 6 пар на швидкість",
      blitz: "Бліц 60", blitzD: "Максимум очок за 60 секунд, серії множать", survival: "Виживання", survivalD: "3 життя, дедалі швидше", setD: "Які слова ганяти в усіх режимах",
      leaders: "Таблиця лідерів", empty: "Поки порожньо — будь першим", offline: "Таблиця зараз недоступна",
      time: "Час", score: "Очки", lives: "Життя", streak: "Серія", again: "Ще раз", home: "На головну",
      noname: "Впиши імʼя на головній, щоб потрапити в таблицю", saved: "Записано в таблицю", best: "Твій рекорд",
      retry: "Повторити помилки", next: "Далі", slow: "Повільно", auto: "Одразу далі, якщо правильно", done: "Готово", err: "Помилок", of: "з",
      ear: "На слух", tapStart: "Натисни плитку — пішов таймер", penalty: "Не та пара: +1 с", over: "Гру завершено", go: "Старт",
      nov: "Японський голос не знайдено: додай японську в налаштуваннях озвучення.", nos: "Браузер не вміє озвучувати — відкрий у Chrome або Safari.",
      son: "Звук увімкнено", soff: "Звук вимкнено", sec: "с"}
  };

  const st = {lang: LS.get("lang", "en"), sound: LS.get("sound", false), slow: LS.get("slow", false), name: LS.get("name", "")};
  if (!T[st.lang]) st.lang = "en";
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
  // Ключ таблицы лидеров: набор(ы) целиком; если слова выключены — не в зачёт
  function boardKey() {
    for (const set of SETS) if (st.sets.includes(set.id) && set.words.some(w => st.off.has(key(set.id, w)))) return null;
    return [...st.sets].sort().join("+");
  }
  function countOn() { let n = 0; const seen = new Set(); for (const s of SETS) if (st.sets.includes(s.id)) for (const w of s.words) if (!seen.has(w[0]) && !st.off.has(key(s.id, w))) { seen.add(w[0]); n++ } return n }

  // Вопрос с 4 вариантами
  function question(pool, dir) {
    const w = pool[Math.floor(Math.random() * pool.length)];
    const others = shuffle(pool.filter(x => x !== w && mean(x) !== mean(w))).slice(0, 3);
    return {w, dir, opts: shuffle([w, ...others])};
  }

  // Шапка
  function header(el, titleKey, back) {
    el.className = "top";
    el.innerHTML = `<div class="l">${back ? `<a class="back" href="../" aria-label="Home">←</a>` : ""}<h1 id="ttl"></h1></div>
      <div class="hr"><button id="snd"></button><select id="lang" aria-label="Language"><option value="en">EN</option><option value="ru">RU</option><option value="uk">UK</option></select></div>`;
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
    if (!okCfg || !st.name || k === null) return false;
    const r = await fetch(`${CFG.supabaseUrl}/rest/v1/scores`, {method: "POST", headers: {...hdr(), "Content-Type": "application/json", Prefer: "return=minimal"}, body: JSON.stringify({name: st.name.slice(0, 20), mode, sets: k, score: Math.round(score)})});
    return r.ok;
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
    if (boardKey() === null) msg.textContent = t("custom");
    else if (!st.name) msg.textContent = t("noname");
    else { try { if (await addScore(mode, score)) msg.textContent = t("saved") } catch (e) {} }
    drawBoard(card.querySelector("#board"), mode, 5);
  }

  window.NH = {LS, T, st, t, esc, shuffle, speak, say, SPK, SETS, MIN, words, toggleSet, setWord, countOn, isOff: (id, w) => st.off.has(key(id, w)), boardKey, mean, question, header, top, drawBoard, finish, fmt,
    setName(v) { st.name = v.trim().slice(0, 20); LS.set("name", st.name) },
    setSlow(v) { st.slow = !!v; LS.set("slow", st.slow) }};
})();
