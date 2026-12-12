// 日本語 · память: наборы слов, уровни 0–5, выбор слов для повтора, похожие неправильные варианты.
(function () {
  const {LS, st, mean, shuffle} = NH;

  // ===== Наборы слов: можно выбрать несколько, отдельные слова можно выключить
  const SETS = window.SETS || [];
  const MIN = 4; // меньше 4 слов в игре быть не может
  st.sets = LS.get("sets", [SETS[0] && SETS[0].id]).filter(id => SETS.some(s => s.id === id));
  if (!st.sets.length && SETS[0]) st.sets = [SETS[0].id];
  st.off = new Set(LS.get("off", []));
  const offKey = (setId, w) => setId + ":" + w[0];
  const isOff = (setId, w) => st.off.has(offKey(setId, w));

  // Слова выбранных наборов без повторов; если включённых слов слишком мало, берём все
  function words(ignoreOff) {
    const seen = new Set(), out = [];
    for (const s of SETS) {
      if (!st.sets.includes(s.id)) continue;
      for (const w of s.words) { if (seen.has(w[0]) || (!ignoreOff && isOff(s.id, w))) continue; seen.add(w[0]); out.push(w) }
    }
    return out.length >= MIN || ignoreOff ? out : words(true);
  }
  const countOn = () => words().length;
  function toggleSet(id) {
    const on = st.sets.includes(id);
    if (on && st.sets.length === 1) return false;
    st.sets = on ? st.sets.filter(x => x !== id) : SETS.filter(s => s.id === id || st.sets.includes(s.id)).map(s => s.id);
    LS.set("sets", st.sets); return true;
  }
  function setWord(setId, w, on) {
    if (on) st.off.delete(offKey(setId, w));
    else { if (countOn() <= MIN) return false; st.off.add(offKey(setId, w)) }
    LS.set("off", [...st.off]); return true;
  }
  // Ключ выбранных наборов (для личного рекорда); null, если часть слов выключена
  function setsKey() {
    for (const s of SETS) if (st.sets.includes(s.id) && s.words.some(w => isOff(s.id, w))) return null;
    return [...st.sets].sort().join("+");
  }

  // ===== Прогресс хранится отдельно для каждого имени, чтобы на общем ноутбуке не смешивался
  const SK = () => "stats:" + st.name.toLowerCase(), HK = () => "hist2:" + st.name.toLowerCase();
  let stats = LS.get(SK(), {});
  const saveStats = () => LS.set(SK(), stats);
  const getHist = () => LS.get(HK(), {}), setHist = h => LS.set(HK(), h);
  const DAY = 864e5;

  // ===== Модель памяти. Сейчас Лейтнер: на ~100 словах он не хуже и понятнее.
  // FSRS (как в новом Anki) оставлен ниже: когда слов станет много, поменять "leitner" на "fsrs".
  const MODEL = "leitner";
  const SLOW = {mc: 7000, type: 20000}, FAST = {mc: 2500, type: 6000};

  // --- Лейтнер: уровень 0–5, у каждого уровня свой интервал повторения
  const INT = [0, 10 * 6e4, DAY, 3 * DAY, 7 * DAY, 21 * DAY];
  const W8 = [8, 6, 4, 2, 1, .5];
  const MC_CAP = 3; // выбором из вариантов максимум уровень 3, выше только если написал сам
  const leitner = {
    migrate(r) { if (r && r.b == null && r.S != null) { const S = r.S; r.b = S < .5 ? 0 : S < 1.5 ? 1 : S < 4 ? 2 : S < 10 ? 3 : S < 25 ? 4 : 5 } return r },
    // Давно не повторял (больше двух интервалов): уровень гаснет на 1. После ошибки не выше 1, пока не ответишь верно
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
  const migrateAll = () => { for (const k in stats) M.migrate(stats[k]) };
  migrateAll(); saveStats();

  // Уровень 0–5 (точки в прогрессе); -1: слово ещё не встречалось. «Знаю» = 3 и выше
  const lvl = w => M.lvl(stats[w[0]]);
  const weight = w => M.weight(stats[w[0]]);
  const known = set => set.words.filter(w => lvl(w) >= 3).length;

  // n слов из pool случайно, но с весом: чаще то, что пора повторить или в чём ошибаешься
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

  // История «сколько знаю» по дням, для «+N за неделю»
  const day = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  function snapshot() {
    const h = getHist(), d = day(new Date()); h[d] = {};
    for (const s of SETS) h[d][s.id] = known(s);
    const keys = Object.keys(h).sort(); while (keys.length > 90) delete h[keys.shift()];
    setHist(h);
  }
  function trend(set) {
    const h = getHist(), keys = Object.keys(h).sort(), wk = day(new Date(Date.now() - 7 * DAY));
    const base = keys.filter(k => k <= wk).pop() || keys.find(k => k !== day(new Date())) || null;
    const then = base && h[base][set.id] != null ? h[base][set.id] : 0;
    return known(set) - then;
  }

  // Запись ответа. info: {mode: "mc" | "type", ms: время ответа, picked: какое слово выбрал вместо верного, shown: показанные варианты}
  // Ошибки запоминаются как личные путаницы пары слов, верные ответы их постепенно гасят. Возвращает функцию отмены.
  function record(w, ok, info = {}) {
    const keys = [w[0], info.picked && info.picked[0]].filter(Boolean), prev = {};
    for (const k of keys) prev[k] = stats[k] ? JSON.stringify(stats[k]) : null;
    const undo = () => { for (const k of keys) { if (prev[k] === null) delete stats[k]; else stats[k] = JSON.parse(prev[k]) } saveStats() };
    const r = M.migrate(stats[w[0]] || {c: 0, x: 0});
    M.update(r, ok, info);
    ok ? r.c++ : r.x++; r.ok = ok; r.t = Date.now();
    if (!ok && info.picked && info.picked[0] !== w[0]) {
      const p = info.picked[0], pr = stats[p] || (stats[p] = {c: 0, x: 0});
      r.conf = r.conf || {}; r.conf[p] = (r.conf[p] || 0) + 1;
      pr.conf = pr.conf || {}; pr.conf[w[0]] = (pr.conf[w[0]] || 0) + 1;
    }
    if (ok && r.conf && info.shown) for (const x of info.shown) if (r.conf[x[0]]) { r.conf[x[0]] -= 1; if (r.conf[x[0]] <= 0) delete r.conf[x[0]] }
    stats[w[0]] = r; saveStats(); snapshot();
    if (NH.push) NH.push();
    return undo;
  }

  // ===== Неправильные варианты: похожие, чтобы ответ не угадывался без знания слова.
  // Тот же тип слова (глагол к глаголу), созвучные, личные путаницы. Чем лучше знаешь слово, тем злее варианты.
  const SET_OF = {};
  for (const set of SETS) for (const w of set.words) if (!SET_OF[w[0]]) SET_OF[w[0]] = set.id;
  const KIND = {numbers: "num", kanji: "kanji", phrases: "phrase", days: "day"};
  const kind = w => /^to /.test(w[1].en) ? "verb" : KIND[SET_OF[w[0]]] || "noun";
  // Созвучие: совпадающие слоги на тех же местах (с начала и с конца) + общие слоги
  function soundSim(a, b) {
    const A = [...a], B = [...b]; let s = 0;
    for (let i = 0; i < Math.min(A.length, B.length); i++) { if (A[i] === B[i]) s += 2; if (A[A.length - 1 - i] === B[B.length - 1 - i]) s += 1.5 }
    const set = new Set(A); for (const ch of new Set(B)) if (set.has(ch)) s += .5;
    if (A.length === B.length) s += 1; else if (Math.abs(A.length - B.length) > 1) s -= 2;
    return s;
  }
  const ALL = []; { const seen = new Set(); for (const s of SETS) for (const w of s.words) if (!seen.has(w[0])) { seen.add(w[0]); ALL.push(w) } }
  function distractors(w, pool, n = 3) {
    const k = kind(w), lv = lvl(w), r0 = stats[w[0]];
    const cand = ALL.filter(x => x[0] !== w[0] && mean(x) !== mean(w));
    const out = [], add = x => { if (x && out.length < n && !out.includes(x) && !out.some(y => mean(y) === mean(x))) out.push(x) };
    // 1. Личные путаницы: с какими словами ты реально путал это слово
    const conf = r0 && r0.conf ? Object.entries(r0.conf).sort((a, b) => b[1] - a[1]) : [];
    const maxConf = lv >= 4 ? 2 : lv >= 2 ? 1 : (conf[0] && conf[0][1] >= 2 ? 1 : 0);
    for (const [kana] of conf.slice(0, maxConf)) add(cand.find(x => x[0] === kana));
    // 2. Созвучные: новое слово без подлянок, выученное со злыми вариантами
    const r = Math.random();
    const wantSound = out.length + (lv <= 1 ? 0 : lv >= 4 ? (r < .5 ? 1 : 2) : (r < .25 ? 0 : r < .75 ? 1 : 2));
    const sounds = cand.map(x => [soundSim(w[0], x[0]) + (pool.includes(x) ? 1 : 0) + (kind(x) === k ? 2 : -3) + Math.random(), x])
      .filter(([v]) => v >= 3).sort((a, b) => b[0] - a[0]).map(p => p[1]);
    for (const x of sounds) { if (out.length >= Math.min(n, wantSound)) break; add(x) }
    // 3. Остальное из темы: тот же тип слова, выбранные наборы, тот же набор
    const topic = x => (kind(x) === k ? 6 : 0) + (pool.includes(x) ? 5 : 0) + (SET_OF[x[0]] === SET_OF[w[0]] ? 3 : 0) + Math.random() * 2.5;
    for (const [, x] of cand.map(x => [topic(x), x]).sort((a, b) => b[0] - a[0])) add(x);
    return out;
  }
  // Вопрос с 4 вариантами (для Блица и Выживания), без одного и того же слова подряд
  let last = null;
  function question(pool, dir) {
    const w = pick(pool, 1, last ? [last] : null)[0] || pool[0]; last = w;
    return {w, dir, opts: shuffle([w, ...distractors(w, pool)])};
  }

  // ===== Для синхронизации: свежий ответ (по времени) побеждает, историю «знаю» берём максимальную
  const mem = {
    stats: () => stats,
    hist: getHist,
    reload() { stats = LS.get(SK(), {}); migrateAll() },
    // При входе с этого устройства без имени: что нарешал до входа, переносится в аккаунт
    adopt(anon, anonHist) { if (!Object.keys(stats).length && Object.keys(anon).length) { stats = anon; saveStats(); setHist(anonHist) } },
    merge(d) {
      if (!d) return;
      const cs = d.stats || {};
      for (const k in cs) if (!stats[k] || (cs[k].t || 0) > (stats[k].t || 0)) stats[k] = cs[k];
      migrateAll(); saveStats();
      const h = getHist(), ch = d.hist2 || {};
      for (const dd in ch) { h[dd] = h[dd] || {}; for (const id in ch[dd]) h[dd][id] = Math.max(h[dd][id] || 0, ch[dd][id]) }
      setHist(h);
    }
  };

  Object.assign(NH, {SETS, MIN, words, toggleSet, setWord, isOff, setsKey, lvl, known, trend, pick, record, distractors, question, mem});
})();
