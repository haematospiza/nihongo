// 日本語 · память: наборы слов, уровни 0–5, выбор слов для повтора, похожие неправильные варианты.
(function () {
  const {LS, st, mean, shuffle} = NH;

  // ===== Наборы слов: можно выбрать несколько, отдельные слова можно выключить
  const SETS = window.SETS || [];
  const MIN = 4; // меньше 4 слов в игре быть не может
  // «Ошибки» (MISTAKES): не настоящий набор, а все слова из всех наборов, где последний ответ был ошибкой.
  // Ответил верно: слово уходит из списка.
  const MISTAKES = "mistakes";
  // Наборы перерезали в v0.0-146: сохранённый выбор, выключенные слова и «не считать» один раз переводим на новые id (window.SET_MOVED)
  const MOVED = window.SET_MOVED || {};
  {
    const old = LS.get("sets", []), off = LS.get("off", []), pOff = LS.get("progOff", []), uniq = a => [...new Set(a)], own = id => Object.hasOwn(MOVED, id);
    if (old.some(own)) LS.set("sets", uniq(old.flatMap(id => own(id) ? MOVED[id] : [id])));
    if (off.some(k => own(k.split(":")[0]))) LS.set("off", uniq(off.flatMap(k => {
      const i = k.indexOf(":"), w = k.slice(i + 1); if (!own(k.slice(0, i))) return [k];
      return SETS.filter(s => !s.mine && s.words.some(x => x[0] === w)).map(s => s.id + ":" + w) })));
    // новый набор не считаем, только если не считались все старые, из которых он собран
    if (pOff.some(own)) { const from = {}; for (const o in MOVED) for (const n of MOVED[o]) (from[n] = from[n] || []).push(o);
      LS.set("progOff", uniq([...pOff.filter(x => !own(x)), ...Object.keys(from).filter(n => from[n].every(o => pOff.includes(o)))])) }
  }
  st.sets = LS.get("sets", [SETS[0] && SETS[0].id]).filter(id => id === MISTAKES || SETS.some(s => s.id === id));
  if (!st.sets.length && SETS[0]) st.sets = [SETS[0].id];
  st.off = new Set(LS.get("off", []));
  const offKey = (setId, w) => setId + ":" + w[0];
  const isOff = (setId, w) => st.off.has(offKey(setId, w));

  // Слова выбранных наборов без повторов; если включённых слов слишком мало, берём все
  const wrongWords = () => { const seen = new Set(); return SETS.flatMap(s => s.words).filter(w => !seen.has(w[0]) && seen.add(w[0]) && stats[w[0]] && stats[w[0]].ok === false) };
  function words(ignoreOff) {
    const seen = new Set(), out = [];
    const add = w => { if (!seen.has(w[0])) { seen.add(w[0]); out.push(w) } };
    if (st.sets.includes(MISTAKES)) wrongWords().forEach(add);
    for (const s of SETS) {
      if (!st.sets.includes(s.id)) continue;
      for (const w of s.words) if (ignoreOff || !isOff(s.id, w)) add(w);
    }
    if (out.length >= MIN) return out;
    if (!ignoreOff) return words(true);
    // ошибок меньше 4 и больше ничего не выбрано: добиваем словами первого набора, чтобы игра работала
    for (const w of SETS[0] ? SETS[0].words : []) { if (out.length >= MIN) break; add(w) }
    return out;
  }
  // Кандзи в игре для режимов 漢 и 筆: всё, что есть в выбранных наборах (в самом слове и в подсказке:
  // набор «Числа» хранит 一 二 三 в подсказке). words: целые слова, chars: отдельные кандзи
  function kanjiInPlay() {
    const all = new Set(), chars = new Set();
    for (const w of words()) for (const s of [w[0], w[2]]) {
      if (!s) continue;
      all.add(s);
      for (const c of s) if (/[\u4e00-\u9fff々]/.test(c)) chars.add(c);
    }
    return {words: all, chars};
  }
  // Лучший уровень слова за всё время (0, если не встречалось): «знаю» для фильтра в Набор и Диктант = 3+
  const best = w => { const r = stats[w[0]]; return r ? Math.max(r.hi ?? 0, r.b ?? 0) : 0 };
  const countOn = () => words().length;
  // порядок наборов как в SETS, «Ошибки» первыми
  const order = ids => [...(ids.includes(MISTAKES) ? [MISTAKES] : []), ...SETS.filter(s => ids.includes(s.id)).map(s => s.id)];
  function toggleSet(id) {
    const on = st.sets.includes(id);
    if (on && st.sets.length === 1) return false;
    st.sets = on ? st.sets.filter(x => x !== id) : order([...st.sets, id]);
    LS.set("sets", st.sets); return true;
  }
  // Включить или выключить сразу несколько наборов (группа, «все»). Совсем пустым выбор не бывает
  function setSets(ids, on) {
    const next = on ? order([...st.sets, ...ids]) : st.sets.filter(x => !ids.includes(x));
    // всё сняли: остаётся первый набор (пустым выбор не бывает)
    st.sets = next.length ? next : [SETS[0].id]; LS.set("sets", st.sets); return true;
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
  const DUE = [4, 3, 3, 2.5, 2, 1.5]; // вес слова, которое пора повторить, по уровню (новое слово: 4)
  // Потолок точек зависит от того, насколько ответ доказывает знание слова:
  // узнал японское и выбрал перевод (jp) до 2, выбрал японское по переводу (tr) до 3,
  // понял на слух (ear) до 4, написал сам (type) до 5. Пары: узнавание, до 2. Кандзи и «Где кошка?»: выбор японского, до 3.
  const CAP = {jp: 2, tr: 3, ear: 4, type: 5};
  const leitner = {
    migrate(r) { if (r && r.b == null && r.S != null) { const S = r.S; r.b = S < .5 ? 0 : S < 1.5 ? 1 : S < 4 ? 2 : S < 10 ? 3 : S < 25 ? 4 : 5 } return r },
    // Давно не повторял (больше двух интервалов): уровень гаснет на 1. После ошибки не выше 1, пока не ответишь верно
    lvl(r) { if (!r || r.b == null) return -1; let b = r.b; if (b >= 2 && Date.now() - (r.t || 0) > 2 * INT[b]) b--; if (r.ok === false && !r.soft) b = Math.min(b, 1); return b },
    // Вес в выборе слов. Слово, которое ещё рано повторять, почти не берём: иначе только что
    // отвеченные слова шли чаще новых, и раунды подряд крутили одно и то же.
    // Ошибка: сразу не гоняем (её вернёт бэклог через 6+ карточек), а через 10 минут она снова в приоритете.
    weight(r) {
      if (!r || r.b == null) return 4;
      const ago = Date.now() - (r.t || 0);
      if (r.ok === false) return ago >= INT[1] ? 4 : 1;
      return ago >= INT[r.b] ? DUE[r.b] : .3;
    },
    update(r, ok, info) {
      const mode = info.mode || "mc", fresh = r.b == null;
      if (!ok) r.b = fresh ? 0 : info.soft ? r.b : Math.max(0, r.b - 2); // soft: ошибка в Блице и Выживании, точки не снимаем
      else if (fresh) r.b = 1;
      else if (!(info.ms > SLOW[mode]) && r.b < (CAP[info.dir] || (mode === "type" ? 5 : 3))) r.b++; // медленный ответ уровень не поднимает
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

  // История «сколько знаю» по дням: {день: {ключ: знаю}}. Ключ: набор или режим (@仮 кана, @漢 кандзи, @活 глаголы, @助 частицы).
  // У сегодняшнего дня есть ещё «0:ключ»: сколько было до первого ответа. Нули не храним, вчерашние «0:» выбрасываем: место
  const day = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const MODES = ["@仮", "@漢", "@活", "@助"];
  const knownAt = id => id[0] === "@" ? Object.keys(stats).filter(k => k.startsWith(id.slice(1) + ":") && lvl([k]) >= 3).length : known(SETS.find(s => s.id === id) || {words: []});
  function counts(pre) { const o = {}; for (const id of [...SETS.map(s => s.id), ...MODES]) { const n = knownAt(id); if (n) o[pre + id] = n } return o }
  // v: 4 у дня значит (число растёт, когда меняем состав наборов в words.js, иначе убранные слова дали бы ложный минус), что он записан уже с новой нарезкой (id вида a-, b-, n-). В днях без метки таких наборов просто нет, это не ноль
  const isNew = id => /^([ab]|n[45])-/.test(id), BORN = Object.fromEntries(SETS.filter(s => s.born).map(s => [s.id, s.born]));
  // свой набор: дни до его появления и сам день создания не в счёт, иначе знакомые слова показались бы выученными сегодня
  const has = (T, id, d) => !!T && (!isNew(id) || T.v === 4) && (!BORN[id] || day(new Date(BORN[id])) < d);
  const pickNew = o => Object.fromEntries(Object.entries(o).filter(([k]) => isNew(k.replace("0:", ""))));
  function dayStart() {
    const h = getHist(), d = day(new Date()); if (h[d] && h[d].v === 4) return;
    h[d] = h[d] ? {...h[d], ...pickNew(counts("")), ...pickNew(counts("0:")), v: 4} : {...counts(""), ...counts("0:"), "0": 1, v: 4}; setHist(h);
  }
  function snapshot() {
    const h = getHist(), d = day(new Date()), start = Object.fromEntries(Object.entries(h[d] || {}).filter(([k]) => k === "0" || k.startsWith("0:")));
    h[d] = {...counts(""), ...start, v: 4};
    const keys = Object.keys(h).sort(); while (keys.length > 90) delete h[keys.shift()];
    for (const k of keys) if (k !== d && h[k] && h[k]["0"]) for (const x in h[k]) if (x === "0" || x.startsWith("0:")) delete h[k][x];
    setHist(h);
  }
  // На сколько больше знаю: week за 7 дней, today с первого ответа сегодня (что забылось за ночь, сюда не попадает)
  function gain(id) {
    const h = getHist(), now = day(new Date()), keys = Object.keys(h).filter(k => k < now && has(h[k], id, k)).sort(), wk = day(new Date(Date.now() - 7 * DAY));
    const k7 = keys.filter(k => k <= wk).pop() || keys[0], last = keys[keys.length - 1], n = knownAt(id), T = has(h[now], id, now) ? h[now] : null;
    if (!keys.length && (isNew(id) || BORN[id])) { const x = T ? n - (T["0:" + id] || 0) : 0; return {week: x, today: x} } // первый день после перерезки
    return {week: n - (k7 && h[k7][id] || 0), today: !T ? 0 : n - ((T["0"] ? T["0:" + id] : last && h[last][id]) || 0)};
  }
  // Пора повторить: слово уже встречалось и его срок вышел (или была ошибка больше 10 минут назад)
  const due = ws => ws.filter(w => stats[w[0]] && stats[w[0]].b != null && weight(w) > 1);

  // Запись ответа. info: {mode: "mc" | "type", ms: время ответа, picked: какое слово выбрал вместо верного, shown: показанные варианты}
  // Ошибки запоминаются как личные путаницы пары слов, верные ответы их постепенно гасят. Возвращает функцию отмены.
  function record(w, ok, info = {}) {
    const keys = [w[0], info.picked && info.picked[0]].filter(Boolean), prev = {};
    for (const k of keys) prev[k] = stats[k] ? JSON.stringify(stats[k]) : null;
    const undo = () => { for (const k of keys) { if (prev[k] === null) delete stats[k]; else stats[k] = JSON.parse(prev[k]) } saveStats() };
    dayStart();
    const r = M.migrate(stats[w[0]] || {c: 0, x: 0});
    M.update(r, ok, info);
    ok ? r.c++ : r.x++; r.ok = ok; r.t = Date.now();
    if (r.b != null) r.hi = Math.max(r.hi ?? r.b, r.b);        // лучший уровень за всё время (для сложности вариантов)
    r.last = !ok && info.picked ? info.picked[0] : undefined; // с чем перепутал только что
    r.soft = !ok && info.soft ? true : undefined;              // ошибка «в спешке» (Блиц, Выживание): слово в бэклоге, но точки целы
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

  // ===== Неправильные варианты (ловушки). Чтобы ответ не угадывался без знания слова.
  // Источники ловушек: каждый просто даёт список кандидатов. Сценарий решает, сколько взять из каждого.
  // Сценарий бросается на каждый вопрос, вероятности зависят от точек слова: новое слово чаще мягко,
  // выученное чаще злыми ловушками. Твои личные путаницы подмешиваются всегда. В конце добираем из группы.
  const SET_OF = {};
  for (const set of SETS) for (const w of set.words) if (!SET_OF[w[0]]) SET_OF[w[0]] = set.id;
  const KIND = {kanji: "kanji", kn5: "kanji", kn4: "kanji"};
  const WK = window.WORD_KIND || {};
  const kind = w => WK[w[0]] || (/^to /.test(w[1].en) ? "verb" : KIND[SET_OF[w[0]]] || "noun");
  const ALL = []; { const seen = new Set(); for (const s of SETS) for (const w of s.words) if (!seen.has(w[0])) { seen.add(w[0]); ALL.push(w) } }
  const BY = {}; for (const w of ALL) BY[w[0]] = w;
  // Пары из data/words.js: opposite и near. Строка «a b c» связывает все слова в ней друг с другом
  const links = type => { const m = {}; for (const line of (window.WORD_PAIRS || {})[type] || []) { const ws = line.split(" "); for (const a of ws) for (const b of ws) if (a !== b) (m[a] = m[a] || []).push(b) } return m };
  const OPP = links("opposite"), NEAR = links("near");

  // Созвучие: совпадающие слоги на тех же местах (с начала и с конца) + общие слоги
  function soundSim(a, b) {
    const A = [...a], B = [...b]; let s = 0;
    for (let i = 0; i < Math.min(A.length, B.length); i++) { if (A[i] === B[i]) s += 2; if (A[A.length - 1 - i] === B[B.length - 1 - i]) s += 1.5 }
    const set = new Set(A); for (const ch of new Set(B)) if (set.has(ch)) s += .5;
    if (A.length === B.length) s += 1; else if (Math.abs(A.length - B.length) > 1) s -= 2;
    return s;
  }
  const byScore = (list, f) => list.map(x => [f(x), x]).sort((a, b) => b[0] - a[0]).map(p => p[1]);
  const SOURCES = {
    // с какими словами ты реально путал это слово, чаще путал: раньше
    conf: w => { const c = (stats[w[0]] || {}).conf || {}; return Object.keys(c).sort((a, b) => c[b] - c[a]).map(k => BY[k]) },
    sound: (w, cand) => byScore(cand, x => soundSim(w[0], x[0]) + (kind(x) === kind(w) ? 2 : -3) + Math.random()).filter(x => soundSim(w[0], x[0]) >= (kind(x) === kind(w) ? 3 : 4.5)), // другой тип слова: только очень похожие
    opposite: w => shuffle((OPP[w[0]] || []).map(k => BY[k])),
    near: w => shuffle((NEAR[w[0]] || []).map(k => BY[k])),
    // слова, которые ты учишь прямо сейчас (0–2 точки): лишний раз увидеть их полезно
    fresh: (w, cand, pool) => shuffle(cand.filter(x => pool.includes(x) && lvl(x) >= 0 && lvl(x) <= 2)).sort((a, b) => (kind(b) === kind(w)) - (kind(a) === kind(w))),
    // тема: та же группа слов, выбранные наборы, тот же набор
    group: (w, cand, pool) => byScore(cand, x => (kind(x) === kind(w) ? 6 : 0) + (pool.includes(x) ? 5 : 0) + (SET_OF[x[0]] === SET_OF[w[0]] ? 3 : 0) + Math.random() * 2.5)
  };
  // Сценарии: сколько ловушек взять из каждого источника (остальное из группы)
  const SCENARIOS = {
    soft: {},                                  // всё из темы
    mixed: {sound: 1, opposite: 1, near: 1},   // по одной ловушке разного типа, сколько найдётся
    sound: {sound: 3},                         // все созвучные: различаешь ли слово на слух
    mirror: {opposite: 1, near: 2},            // смысловые: противоположность и близкие по смыслу
    fresh: {fresh: 2}                          // слова, которые учишь сейчас
  };
  // Сложность вариантов зависит от опыта со словом, а не от текущих точек: после ошибки точки падают,
  // но слово ты уже знаешь, и давить надо сильнее, а не слабее. Опыт: лучший уровень и число верных ответов.
  // (Выбором больше 3 точек не набрать, поэтому в Квизе «знаю» засчитывается и по 8 верным ответам.)
  function stage(w) {
    const r = stats[w[0]]; if (!r) return 0;
    const hi = Math.max(r.hi ?? 0, r.b ?? 0), c = r.c || 0;
    return hi >= 4 || c >= 8 ? 2 : hi <= 1 && c < 3 ? 0 : 1;
  }
  // Шансы сценариев: новое слово, учишь, знаешь
  const ODDS = [
    {soft: 6, mixed: 2, fresh: 2, mirror: 1, sound: 0},
    {soft: 2, mixed: 3, fresh: 2, mirror: 2, sound: 1.5},
    {soft: .5, mixed: 2, fresh: 1, mirror: 3, sound: 3}
  ];
  // Направление вопроса: выбираешь японское слово (tr) или на слух (ear): созвучные бьют сильнее;
  // видишь японское и выбираешь перевод (jp): сильнее смысловые ловушки
  const DIR = {jp: {sound: .6, mirror: 1.4}, tr: {sound: 1.4, mirror: 1.2}, ear: {sound: 2, mirror: .8}};
  // В Блице и Выживании злые сценарии вдвое реже: там важен темп
  const CALM = {sound: .5, mirror: .5};
  // Есть ли у слова материал для сценария: иначе он молча стал бы мягким
  function possible(sc, w, cand, pool) {
    if (sc === "mirror") return !!(OPP[w[0]] || NEAR[w[0]]);
    if (sc === "sound") return SOURCES.sound(w, cand, pool).length >= 2;
    if (sc === "fresh") return SOURCES.fresh(w, cand, pool).length >= 2;
    if (sc === "mixed") return !!(OPP[w[0]] || NEAR[w[0]]) || SOURCES.sound(w, cand, pool).length >= 1;
    return true;
  }
  function rollScenario(w, cand, pool, opts) {
    const odds = ODDS[stage(w)], dir = DIR[opts.dir] || {}, wt = {};
    let sum = 0;
    for (const k in odds) { wt[k] = possible(k, w, cand, pool) ? odds[k] * (dir[k] || 1) * (opts.calm && CALM[k] || 1) : 0; sum += wt[k] }
    let r = Math.random() * sum; for (const k in wt) { r -= wt[k]; if (wt[k] && r <= 0) return k }
    return "soft";
  }
  // opts: {dir: "jp" | "tr" | "ear", calm: Блиц/Выживание, scenario: задать сценарий вручную}
  function distractors(w, pool, n = 3, opts = {}) {
    const st0 = stage(w), r0 = stats[w[0]] || {}, cand = ALL.filter(x => x[0] !== w[0] && mean(x) !== mean(w));
    const out = [], ok = x => x && cand.includes(x) && !out.includes(x) && !out.some(y => mean(y) === mean(x));
    const add = x => { if (out.length < n && ok(x)) out.push(x) };
    const take = (src, k) => { if (k <= 0) return; let got = 0; for (const x of SOURCES[src](w, cand, pool)) { if (out.length >= n || got >= k) break; if (ok(x)) { out.push(x); got++ } } };
    // Только что перепутал: та же ловушка снова, пока не ответишь верно
    if (r0.ok === false && r0.last) add(BY[r0.last]);
    // Личные путаницы: у нового слова только повторяющиеся, у знакомого одна, у выученного до двух
    const top = Math.max(0, ...Object.values(r0.conf || {}));
    take("conf", st0 === 2 ? 2 : st0 === 1 ? 1 : top >= 2 ? 1 : 0);
    const sc = opts.scenario || rollScenario(w, cand, pool, opts);
    for (const [src, k] of Object.entries(SCENARIOS[sc])) take(src, k);
    take("group", n);
    out.scenario = sc;
    return out;
  }
  // Вопрос с 4 вариантами (для Блица и Выживания), без одного и того же слова подряд
  let last = null;
  function question(pool, dir) {
    const w = pick(pool, 1, last ? [last] : null)[0] || pool[0]; last = w;
    const d = distractors(w, pool, 3, {calm: true, dir});
    return {w, dir, opts: shuffle([w, ...d]), scenario: d.scenario};
  }

  // ===== Незаконченные раунды (Квиз, Набор, Диктант, Кандзи): можно вернуться, в том числе с другого устройства.
  // Закончил раунд: остаётся пометка {end}, чтобы на другом устройстве старый раунд не «воскрес». Старше суток не предлагаем.
  const RK = () => "runs:" + st.name.toLowerCase();
  const getRuns = () => LS.get(RK(), {});

  // ===== Для синхронизации: свежий ответ (по времени) побеждает, историю «знаю» берём максимальную
  const mem = {
    stats: () => stats,
    hist: getHist,
    runs: getRuns,
    run(mode) { const r = getRuns()[mode]; return r && !r.end && Date.now() - r.t < DAY ? r : null },
    saveRun(mode, data) { const all = getRuns(); all[mode] = Object.assign(data || {end: true}, {t: Date.now()}); LS.set(RK(), all); if (NH.push) NH.push() },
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
      const runs = getRuns(), cr = d.runs || {};
      for (const m in cr) if (!runs[m] || (cr[m].t || 0) > (runs[m].t || 0)) runs[m] = cr[m];
      LS.set(RK(), runs);
    }
  };

  Object.assign(NH, {SETS, MIN, MISTAKES, wrongWords, best, kanjiInPlay, words, toggleSet, setSets, setWord, isOff, setsKey, lvl, known, gain, due, pick, record, distractors, question, mem, SCENARIOS});
})();
