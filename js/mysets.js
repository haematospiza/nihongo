// 日本語 · свои наборы слов. Хранятся на устройстве (mysets:имя) и в аккаунте (sync.js), в коде сайта их нет.
// Подключается после core и до memory: дописывает наборы в window.SETS, дальше они живут как обычные.
//
// Строка «# Еда» делит набор на темы: в списке он становится группой, а темы её наборами. Без «#» это один набор.
// Хранилище: {id: {n: имя, w: [слово, …], t: время, h: [[с какого слова, тема, когда появилась], …]}} (h только если есть темы); удалённый набор: {del: 1, t}, чтобы не воскрес с другого устройства.
// Слово: [как показывать, перевод, чтение, ключ слова на сайте или ""]. Если ключ есть, перевод берём с сайта,
// а записанный остаётся запасным (вдруг слово с сайта уберут).
(function () {
  const {LS, st, mean, toRomaji} = NH;
  const LIM = {bytes: 150000, sets: 50, words: 1000, name: 40, jp: 40, mean: 80}; // сервер режет на 200 КБ (supabase.sql)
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
    const bad = [], seen = new Set(), parts = new Map([["", []]]); let cur = parts.get("");
    for (const l of text.split(/\r?\n/)) {
      if (!l.trim() || /^[|\s:\-]+$/.test(l) || /^\s*```/.test(l)) continue; // рамки таблиц и блоков кода из ответа AI
      const hd = /^\s*(?:\*\*)?\s*[#＃]+\s*(.*?)[\s*:：]*$/.exec(l); // «# Еда», «## **Еда**»: новая тема; то же имя ещё раз: дописываем в неё
      if (hd) { const n = hd[1].replace(/\*\*/g, "").trim().slice(0, LIM.name); if (n) { if (!parts.has(n)) parts.set(n, []); cur = parts.get(n) } continue }
      const r = line(l);
      if (r.bad !== undefined) bad.push(r.bad); else if (!seen.has(flat(r.w[0]))) { seen.add(flat(r.w[0])); cur.push(r.w) }
    }
    const words = [], h = [], full = [...parts].filter(([, w]) => w.length);
    for (const [n, w] of full) { h.push([words.length, n]); words.push(...w) }
    return {words, bad, h: full.length > 1 || full.some(([n]) => n) ? h : []};
  }
  const heads = s => Array.isArray(s.h) ? s.h.filter(x => Array.isArray(x) && x[0] < s.w.length) : [];
  // Обратно в текст для правки: слову с сайта перевод не пишем
  const text = s => s.w.map(([jp, m, read, from], i) => (heads(s).filter(x => x[0] === i && x[1]).map(x => (i ? "\n" : "") + "# " + x[1] + "\n").join("")) + jp + (read ? ` (${read})` : "") + (from && BASE[flat(from)] ? "" : " - " + m)).join("\n");

  // Слово в том виде, в каком его ждёт весь сайт: [показывать, {en, uk, es}, подсказка, чтение]
  function toWord([jp, m, read, from]) {
    const b = from && BASE[flat(from)];
    if (b && flat(b[0]) === flat(jp)) return b;                 // то же слово: общий прогресс
    if (b) return [jp, b[1], b[0]];                              // написал каной, на сайте кандзи: кандзи в подсказку
    return read ? [jp, {en: m, uk: m, es: m}, read, read] : [jp, {en: m, uk: m, es: m}, ""];
  }
  const live = d => Object.entries(d).filter(([, s]) => s && !s.del && Array.isArray(s.w) && s.w.length).sort((a, b) => a[0] < b[0] ? -1 : 1);
  // Темы набора: [{id, name, w, born}]. id темы из её имени, чтобы выключенные слова и история не съехали, если темы переставить
  const hash = s => { let h = 5381; for (const c of s) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36) };
  const parts = (id, s) => { const h = heads(s), at = parseInt(id.slice(3), 36) || 0;
    return h.length ? h.map(([i, n, born], k) => ({id: id + "~" + hash(n), name: n || s.n, w: s.w.slice(i, k + 1 < h.length ? h[k + 1][0] : undefined), born: born || at})) : [{id, name: s.n, w: s.w, born: at}] };
  const icon = (name, w) => (/[一-鿿]/.exec(name + w.map(x => x[0]).join("")) || ["私"])[0]; // кандзи из имени или из первого слова с ним
  const mine = live(all()), nm = n => ({en: n, uk: n, es: n});
  for (const [id, s] of mine) {
    const ps = parts(id, s);
    for (const p of ps) window.SETS.push({id: p.id, own: id, ic: icon(p.name, p.w), mine: true, born: p.born, name: nm(p.name), words: p.w.map(toWord)});
    window.SET_GROUPS.push({id, mine: true, one: !heads(s).length, ic: icon(s.n, s.w), name: nm(s.n), sets: ps.map(p => p.id)}); // one: без тем, в списке обычная строка
  }

  // ===== Запись. put возвращает "ok" или что не так
  function put(id, name, words, h = []) {
    const d = all(), isNew = !id, was = !isNew && d[id] && !d[id].del ? d[id] : null;
    if (isNew) { if (live(d).length >= LIM.sets) return "sets"; id = "my-" + Date.now().toString(36) }
    if (words.length > LIM.words) return "words";
    d[id] = {n: name.trim().slice(0, LIM.name), w: words, t: Date.now()};
    if (h.length) { const old = was ? Object.fromEntries(heads(was).map(x => [x[1], x[2]])) : {}; d[id].h = h.map(([i, n]) => [i, n, old[n] || Date.now()]) }
    if (bytes(d) > LIM.bytes) return "bytes";
    LS.set(K(st.name), d);
    if (!all()[id] || all()[id].t !== d[id].t) return "bytes"; // память браузера полна
    keep(id, was, d[id]); NH.mysets.last = id;
    return "ok";
  }
  // Набор разбили на темы или собрали обратно: выбор, «не считать» и выключенные слова переходят на новые id
  function keep(id, was, now) {
    const a = was ? parts(id, was).map(p => p.id) : [], ps = parts(id, now), b = ps.map(p => p.id);
    const move = (key, def) => {
      const cur = LS.get(key, def), on = a.filter(x => cur.includes(x)); if (was && !on.length) return;
      LS.set(key, [...cur.filter(x => !a.includes(x)), ...(on.length === a.length ? b : b.filter(x => on.includes(x) || (key === "sets" && !a.includes(x))))]);
    };
    move("sets", [window.SETS[0].id]); if (was) move("progOff", []);
    const off = LS.get("off", []), mineOff = k => a.some(x => k.startsWith(x + ":"));
    if (off.some(mineOff)) LS.set("off", [...new Set(off.flatMap(k => { if (!mineOff(k)) return [k];
      const w = k.slice(k.indexOf(":") + 1); return ps.filter(p => p.w.some(x => toWord(x)[0] === w)).map(p => p.id + ":" + w) }))]);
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
