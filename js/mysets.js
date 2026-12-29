// 日本語 · свои наборы слов. Хранятся на устройстве (mysets:имя) и в аккаунте (sync.js), в коде сайта их нет.
// Подключается после core и до memory: дописывает наборы в window.SETS, дальше они живут как обычные.
//
// Хранилище: {id: {n: имя, w: [слово, …], t: время}}; удалённый набор: {del: 1, t}, чтобы не воскрес с другого устройства.
// Слово: [как показывать, перевод, чтение, ключ слова на сайте или ""]. Если ключ есть, перевод берём с сайта,
// а записанный остаётся запасным (вдруг слово с сайта уберут).
(function () {
  const {LS, st, mean, toRomaji} = NH;
  const LIM = {bytes: 150000, sets: 50, words: 300, name: 40, jp: 40, mean: 80}; // сервер режет на 200 КБ (supabase.sql)
  const K = name => "mysets:" + name.toLowerCase();
  const all = (name = st.name) => LS.get(K(name), {}) || {};
  const bytes = d => new TextEncoder().encode(JSON.stringify(d)).length;

  // Слова сайта: по написанию и по чтению, пробелы не важны
  const flat = s => s.replace(/[\s　]/g, ""), BASE = {}, READ = {};
  for (const s of window.SETS) for (const w of s.words) { BASE[flat(w[0])] = BASE[flat(w[0])] || w; if (w[3]) READ[flat(w[3])] = READ[flat(w[3])] || w }

  // ===== Разбор текста: строка = слово. Подходит «さかな», «さかな - риба», «食べる (たべる) - їсти», «食べる たべる їсти»,
  // «їсти - たべる», строки из таблиц (через табуляцию или |), номера и ромадзи в начале перевода отбрасываем
  const JC = "ぁ-ゖァ-ヺー々〆一-鿿〜～・、。？！　", isJ = s => /[ぁ-ゖァ-ヺ一-鿿]/.test(s), isKanji = s => /[一-鿿々]/.test(s);
  const plain = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  function line(raw) {
    let s = raw.trim().replace(/^\|\s*/, "").replace(/\s*\|$/, "").replace(/^(\d+[.)]|[-*•])\s+/, "").replace(/\*\*/g, "");
    let jp, read = "", rest = "";
    const m = new RegExp(`^([${JC} ]+)(.*)$`).exec(s);
    if (m && isJ(m[1])) { jp = m[1]; rest = m[2] }
    else {
      const p = s.split(/\s*(?:[\t|=;]|\s[-–—:]\s)\s*/).filter(Boolean), i = p.findIndex(isJ);
      if (i < 0) return {bad: raw.trim()};
      jp = p[i]; rest = p.filter((_, k) => k !== i).join(", ");
    }
    jp = jp.replace(/　/g, " ").trim();
    // несколько чтений в скобках (みず, すい): берём первое
    // чтение в скобках или вторым словом: 食べる たべる (окончания совпадают, иначе это просто фраза: 薬を のむ)
    const b = /^\s*[(（\[]([ぁ-ゖァ-ヺー ]+)(?:[,、，\/／・;][ぁ-ゖァ-ヺー ,、，\/／・;]*)?[)）\]]/.exec(rest); if (b) { read = b[1].trim(); rest = rest.slice(b[0].length) }
    const b2 = /^(.+?)\s*[(（]([ぁ-ゖァ-ヺー ]+)[)）]$/.exec(jp); if (b2) { jp = b2[1]; read = b2[2] }
    const tk = jp.split(/[\s、]+/).filter(Boolean);
    if (!read && tk.length === 2 && isKanji(tk[0]) && !isKanji(tk[1]) && tk[1].endsWith(/[ぁ-ゖ]*$/.exec(tk[0])[0])) [jp, read] = tk;
    if (!isKanji(jp)) read = "";
    rest = rest.replace(/^[\s\t|=:;,.\-–—]+/, "").trim();
    // «たべる | taberu | есть»: ромадзи не перевод
    const cell = rest.split(/\s*[|\t]\s*/), r = flat(plain(toRomaji(flat(read || jp))));
    if (flat(plain(cell[0])).replace(/'/g, "") === r.replace(/'/g, "")) cell.shift();
    rest = cell.filter(Boolean).join(", ").slice(0, LIM.mean);
    jp = jp.slice(0, LIM.jp); read = read.slice(0, LIM.jp);
    if (rest) return {w: [jp, rest, read, ""]};
    const site = BASE[flat(jp)] || READ[flat(jp)] || (read && READ[flat(read)]);
    return site ? {w: [jp, mean(site), read, site[0]]} : {bad: raw.trim()};
  }
  function parse(text) {
    const words = [], bad = [], seen = new Set();
    for (const l of text.split(/\r?\n/)) {
      if (!l.trim() || /^[|\s:\-]+$/.test(l) || /^\s*```/.test(l)) continue; // рамки таблиц и блоков кода из ответа AI
      const r = line(l);
      if (r.bad !== undefined) bad.push(r.bad); else if (!seen.has(flat(r.w[0]))) { seen.add(flat(r.w[0])); words.push(r.w) }
    }
    return {words, bad};
  }
  // Обратно в текст для правки: слову с сайта перевод не пишем
  const text = s => s.w.map(([jp, m, read, from]) => jp + (read ? ` (${read})` : "") + (from && BASE[flat(from)] ? "" : " - " + m)).join("\n");

  // Слово в том виде, в каком его ждёт весь сайт: [показывать, {en, uk, es}, подсказка, чтение]
  function toWord([jp, m, read, from]) {
    const b = from && BASE[flat(from)];
    if (b && flat(b[0]) === flat(jp)) return b;                 // то же слово: общий прогресс
    if (b) return [jp, b[1], b[0]];                              // написал каной, на сайте кандзи: кандзи в подсказку
    return read ? [jp, {en: m, uk: m, es: m}, read, read] : [jp, {en: m, uk: m, es: m}, ""];
  }
  const live = d => Object.entries(d).filter(([, s]) => s && !s.del && Array.isArray(s.w) && s.w.length).sort((a, b) => a[0] < b[0] ? -1 : 1);
  const mine = live(all());
  for (const [id, s] of mine) window.SETS.push({id, ic: "私", mine: true, name: {en: s.n, uk: s.n, es: s.n}, words: s.w.map(toWord)});
  if (mine.length) window.SET_GROUPS.push({id: "mine", ic: "私", name: {en: "My sets", uk: "Мої набори", es: "Mis listas"}, sets: mine.map(x => x[0])});

  // ===== Запись. put возвращает "ok" или что не так
  function put(id, name, words) {
    const d = all(), isNew = !id;
    if (isNew) { if (live(d).length >= LIM.sets) return "sets"; id = "my-" + Date.now().toString(36) }
    if (words.length > LIM.words) return "words";
    d[id] = {n: name.trim().slice(0, LIM.name), w: words, t: Date.now()};
    if (bytes(d) > LIM.bytes) return "bytes";
    LS.set(K(st.name), d);
    if (!all()[id] || all()[id].t !== d[id].t) return "bytes"; // память браузера полна
    if (isNew) LS.set("sets", [...LS.get("sets", [window.SETS[0].id]), id]);
    return "ok";
  }
  function remove(id) { const d = all(); d[id] = {del: 1, t: Date.now()}; LS.set(K(st.name), d) }
  // Слить с облаком: по каждому набору побеждает более свежая запись. local: здесь стало новее, cloud: в облаке устарело
  function merge(remote, name = st.name) {
    const d = all(name), r = remote || {}; let local = false, cloud = false;
    for (const id in r) if (!d[id] || (r[id].t || 0) > (d[id].t || 0)) { d[id] = r[id]; local = true }
    for (const id in d) if (!r[id] || (d[id].t || 0) > (r[id].t || 0)) cloud = true;
    if (local) LS.set(K(name), d);
    return {local, cloud, data: d};
  }
  NH.mysets = {LIM, all, parse, text, put, remove, merge, shown: JSON.stringify(mine), now: () => JSON.stringify(live(all()))};
})();
