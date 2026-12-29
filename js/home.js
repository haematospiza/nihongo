// 日本語 · главная: вход, выбор наборов и редактор слов, плитки режимов, прогресс.
(function () {
  const {t, esc, mean, st} = NH, $ = id => document.getElementById(id);
  // Плитки режимов по разделам. Аркада (Блиц / Выживание) и Писать (с перевода / на слух) открывают то, что выбирал в прошлый раз
  const SECTIONS = [
    ["secWords", [["quiz", "問", "quiz/"], ["match", "対", "match/"], ["arcade", "速", () => (NH.LS.get("arcade-last", "blitz")) + "/"], ["type", "書", () => "type/?m=" + NH.LS.get("type-last", "type")], ["nums", "数", "numbers/"]]],
    ["secScript", [["kana", "あ", "kana/"], ["kanji", "漢", "kanji/"], ["write", "筆", "write/"]]],
    ["secGrammar", [["verbs", "活", "verbs/"], ["parts", "助", "particles/"], ["where", "猫", "where/"]]]
  ];
  const dots = l => { l = Math.max(0, l); return `<span class="d ${l >= 3 ? "k" : ""}" title="${esc(t("lvl"))} ${l}/5">${"●".repeat(l)}${"○".repeat(5 - l)}</span>` };
  let openSet = null;

  // ===== Вход: кнопка с именем справа сверху (не вошёл: «Log in»), под шапкой полоска с полями
  function nameChip() {
    const old = $("who"); if (old) old.remove();
    const b = document.createElement("button");
    b.id = "who"; b.className = "who" + (st.name ? " set" : "");
    b.textContent = st.name || t("login");
    if (["locked", "wait", "open"].includes(st.acct)) b.classList.add("bad");
    if (st.name && st.acct === "offline") { b.classList.add("off"); b.title = t("cloudOff") }
    b.onclick = e => { e.stopPropagation(); $("pw").hidden ? openPw() : closePw() };
    document.querySelector(".hr").prepend(b);
  }
  const closePw = () => { $("pw").hidden = true };
  const say = (m, text, bad) => { m.textContent = text; m.className = "msg" + (bad ? " bad" : "") };
  function openPw() {
    const locked = st.acct === "locked" || st.acct === "wait";
    if (st.name && !locked) {
      // вошёл: смена пароля и выход
      $("pw").innerHTML = `<form id="pwf"><input id="p2" type="password" autocomplete="new-password" placeholder="${esc(t("chPass"))}" aria-label="${esc(t("chPass"))}"><button>${esc(t("ok"))}</button><button type="button" class="out" id="out">${esc(t("logout"))}</button></form><div class="msg ${st.acct === "open" ? "bad" : ""}" id="pwm">${st.acct === "open" ? esc(t("setPassNow")) : ""}</div>`;
      $("pwf").onsubmit = async e => {
        e.preventDefault(); const v = $("p2").value, m = $("pwm");
        if (v.length < 6) return say(m, t("passShort"), true);
        try { const r = await NH.setPassword(v); say(m, t({ok: "passSet", short: "passShort", wait: "tooMany"}[r] || "wrongPass"), r !== "ok"); $("p2").value = "" } catch (err) { say(m, t("cloudOff"), true) }
      };
      $("out").onclick = () => { NH.signOut(); closePw() };
    } else {
      // не вошёл (или пароль на этом устройстве не подходит): имя + пароль сразу
      $("pw").innerHTML = `<form id="pwf"><input id="n2" maxlength="20" autocomplete="username" placeholder="${esc(t("name"))}" aria-label="${esc(t("name"))}" value="${esc(st.name)}"><input id="p2" type="password" autocomplete="current-password" placeholder="${esc(t("pass"))}" aria-label="${esc(t("pass"))}"><button>${esc(t("login"))}</button></form><div class="msg" id="pwm">${st.acct === "wait" ? esc(t("tooMany")) : locked ? esc(t("enterPass")) : ""}</div>`;
      if (!locked) NH.info($("pwf"), "signHint");
      $("pwf").onsubmit = async e => {
        e.preventDefault(); const m = $("pwm"); say(m, "…");
        const r = await NH.signIn($("n2").value, $("p2").value);
        if (r === "ok") return closePw();
        say(m, t({short: "passShort", wrong: "wrongPass", wait: "tooMany", name: "name"}[r] || "cloudOff"), true);
      };
    }
    $("pw").hidden = false;
    $("pw").querySelector("input").focus();
  }
  $("pw").addEventListener("click", e => e.stopPropagation());
  document.addEventListener("click", closePw);
  document.addEventListener("nh-sync", () => { nameChip(); progress(); if (["locked", "wait", "open"].includes(st.acct)) openPw() });

  // ===== Наборы: селектор общий со страницами игр (sets.js), здесь к нему добавлен редактор своих наборов
  const {GROUPS, openG, openMenu, closeMenu, pickLabel, repaint} = NH.setPicker($("dd"), {my: id => myEditor(id), onPaint: () => review()});
  document.addEventListener("keydown", e => { if (e.key === "Escape") { closeMenu(); closeEditor() } });

  // ===== Редактор: выключить отдельные слова в выбранных наборах (минимум 4 должно остаться)
  function editor() {
    $("eh").textContent = t("edit"); $("note").textContent = "";
    $("ebody").innerHTML = NH.SETS.filter(s => st.sets.includes(s.id)).map(s => `<h4>${esc(s.name[st.lang])}<button data-all="${esc(s.id)}">${esc(t("all"))}</button></h4>` +
      s.words.map((w, i) => { const on = !NH.isOff(s.id, w); return `<div class="row ${on ? "on" : ""}" role="checkbox" aria-checked="${on}" tabindex="0" data-s="${esc(s.id)}" data-i="${i}"><span class="box"></span><span class="jp">${esc(w[0])}</span><span class="m">${esc(mean(w))}</span></div>` }).join("")).join("");
    $("sheet").hidden = false; $("ex").focus();
  }
  // ===== Свой набор: имя и слова текстом, под ними сразу видно, как сайт их понял
  let draft = null; // недописанный новый набор: закрыл случайно, открыл снова, текст на месте
  function myEditor(id) {
    const M = NH.mysets, s = id && M.all()[id], q = x => $("ebody").querySelector(x);
    $("sheet").dataset.my = id || "new"; $("note").textContent = "";
    $("eh").textContent = t(id ? "myEdit" : "myNew"); NH.info($("eh"), "myHint");
    $("ebody").innerHTML = `<div class="my"><input id="myn" maxlength="${M.LIM.name}" placeholder="${esc(t("myName"))}" aria-label="${esc(t("myName"))}"><textarea id="myt" rows="7" spellcheck="false" autocapitalize="off" autocorrect="off" aria-label="${esc(t("edit"))}" placeholder="さかな&#10;かぜを ひく - ${esc({en: "to catch a cold", uk: "застудитися", es: "resfriarse"}[st.lang])}&#10;食べる (たべる)"></textarea>
      <button class="ai" id="mya" type="button">${esc(t("myAi"))}</button>
      <div class="msg">${st.acct !== "ok" ? esc(t("myLogin")) : M.cloud === "off" ? esc(t("myLocal")) : ""}</div>
      <div class="myb"><button class="btn red" id="mys"></button>${id ? `<button class="btn alt" id="myd">${esc(t("myDel"))}</button>` : ""}</div><div id="myp"></div></div>`;
    q("#myn").value = s ? s.n : draft ? draft.n : ""; q("#myt").value = s ? M.text(s) : draft ? draft.t : "";
    q("#mya").onclick = async e => {
      const b = e.currentTarget, text = t("myPrompt"); let ok = true;
      try { await navigator.clipboard.writeText(text) } catch (err) { // старый браузер или нет разрешения
        const x = document.createElement("textarea"); x.value = text; x.style.cssText = "position:fixed;opacity:0"; $("sheet").append(x); x.select(); ok = document.execCommand("copy"); x.remove();
      }
      if (ok) { b.textContent = t("myAiOk"); b.classList.add("ok") } else $("myp").innerHTML = `<pre class="aip">${esc(text)}</pre>`; // не вышло: показываем текст под полем, его можно скопировать руками
    };
    let P;
    const show = () => {
      P = M.parse(q("#myt").value); if (!id) draft = {n: q("#myn").value, t: q("#myt").value};
      $("mys").textContent = t("mySave") + (P.words.length ? " · " + P.words.length : ""); $("mys").disabled = !P.words.length || !!P.bad.length;
      $("myp").innerHTML = (P.bad.length ? `<h4 class="bad">${esc(t("myNeed"))}</h4>` + P.bad.map(b => `<div class="mr bad">${esc(b)}</div>`).join("") : "") +
        P.words.map((w, i) => P.h.filter(x => x[0] === i && x[1]).map(x => `<h4>${esc(x[1])}</h4>`).join("") + `<div class="mr"><span class="jp">${esc(w[0])}</span>${w[2] ? `<span class="jp rd">${esc(w[2])}</span>` : ""}<span class="m">${esc(w[1])}</span></div>`).join("");
    };
    let tm; q("#myt").oninput = () => { clearTimeout(tm); tm = setTimeout(show, 150) }; q("#myn").oninput = () => { if (!id) draft = {n: q("#myn").value, t: q("#myt").value} };
    const reopen = () => { try { sessionStorage.setItem("nh-mine", M.last || "1") } catch (e) {} location.reload() }; // наборы встраиваются при загрузке
    $("mys").onclick = () => {
      clearTimeout(tm); show(); if ($("mys").disabled) return;
      const r = M.put(id, q("#myn").value.trim() || t("myNew"), P.words, P.h);
      if (r !== "ok") { $("note").textContent = t({words: "myWords", sets: "mySets"}[r] || "myBytes"); return }
      reopen();
    };
    if (id) $("myd").onclick = e => { if (!e.target.dataset.sure) { e.target.dataset.sure = 1; e.target.textContent = t("myDel2"); return } M.remove(id); reopen() };
    show(); $("sheet").hidden = false; q(id ? "#myt" : "#myn").focus();
  }
  function closeEditor() { if (!$("sheet").hidden) { $("sheet").hidden = true; delete $("sheet").dataset.my; pickLabel() } }
  $("ex").onclick = closeEditor;
  $("sheet").addEventListener("click", e => {
    if ($("sheet").dataset.my) return; // свой набор закрывается только крестиком: мимо нажать легко, а текст жалко
    if (e.target === $("sheet")) return closeEditor();
    const a = e.target.closest("[data-all]");
    if (a) { const s = NH.SETS.find(x => x.id === a.dataset.all); s.words.forEach(w => NH.setWord(s.id, w, true)); return editor() }
    const r = e.target.closest(".row"); if (!r) return;
    const s = NH.SETS.find(x => x.id === r.dataset.s), w = s.words[+r.dataset.i], on = r.classList.contains("on");
    if (!NH.setWord(s.id, w, !on)) { $("note").textContent = t("minNote"); return }
    $("note").textContent = ""; r.classList.toggle("on", !on); r.setAttribute("aria-checked", String(!on));
  });
  $("sheet").addEventListener("keydown", e => { const r = e.target.closest(".row"); if (r && (e.key === " " || e.key === "Enter")) { e.preventDefault(); r.click() } });

  // ===== Плитки режимов: описание всплывает через 2 секунды наведения
  let tipT = null;
  function tipShow(el) {
    const tip = $("tip"), r = el.getBoundingClientRect();
    tip.textContent = t(el.dataset.d);
    tip.style.left = Math.max(8, Math.min(r.left + scrollX, innerWidth - 236)) + "px";
    tip.style.top = (r.bottom + scrollY + 6) + "px";
    tip.classList.add("on");
  }
  function tipHide() { clearTimeout(tipT); $("tip").classList.remove("on") }
  $("sqs").addEventListener("mouseover", e => { const el = e.target.closest("[data-d]"); if (!el || el.contains(e.relatedTarget)) return; tipHide(); tipT = setTimeout(() => tipShow(el), 2000) });
  $("sqs").addEventListener("mouseout", e => { const el = e.target.closest("[data-d]"); if (el && !el.contains(e.relatedTarget)) tipHide() });

  // ===== Прогресс: строка на каждый набор (раскрывается в слова с точками) + строка 漢
  // «Don't count» внутри раскрытой строки: тема не считается в общем прогрессе (список в LS "progOff"); тап по остальной строке раскрывает слова
  const offList = () => NH.LS.get("progOff", []), isOff = id => offList().includes(id);
  const openPG = new Set(); let openOff = false;
  // Группа выключена, если выключены все её темы; та же кнопка у группы выключает / включает их все
  // Цифра в строке: изменение за сегодня; сегодня ничего, тогда бледнее за неделю. Плюс зелёный, минус серый
  const signed = n => (n > 0 ? "+" : "−") + Math.abs(n);
  const sum = ids => ids.map(NH.gain).reduce((a, g) => ({today: a.today + g.today, week: a.week + g.week}), {today: 0, week: 0});
  const plus = d => { const k = d.today ? "today" : d.week ? "week" : ""; return `<span class="tr ${d[k] > 0 ? "up" : ""} ${k}" title="${k ? esc(t(k)) : ""}">${k ? signed(d[k]) : ""}</span>` };
  function groupRow(g, gs, k, n, d) {
    const on = gs.some(s => !isOff(s.id)), op = openPG.has(g.id);
    return `<div class="psw grp${on ? "" : " off"}"><div class="ps" data-g="${esc(g.id)}">${line(g.name[st.lang], k, n, d, op)}</div></div>`;
  }
  const cnt = (id, off, sets) => `<button class="cnt" data-off="${esc(id)}"${sets ? ` data-sets="${esc(sets.map(s => s.id).join(","))}"` : ""}>${esc(t(off ? "progDo" : "progDont"))}</button>`;
  const line = (name, k, n, d, op) => `<span class="nm">${esc(name)}</span><span class="br"><i style="width:${n ? k / n * 100 : 0}%"></i></span><span class="pc">${k} / ${n}</span>${plus(d)}<button class="chev${op ? " open" : ""}" aria-label="${esc(name)}" aria-expanded="${op}"></button>`;
  function setRow(id, name, list, k, n, d, top) {
    const off = isOff(id), op = openSet === id;
    return `<div class="psw${top === true ? " grp" : ""}${off ? " off" : ""}"><div class="ps" data-id="${esc(id)}">${line(name, k, n, d, op)}</div></div>` + (op ? `<div class="wl">${cnt(id, off)}${list()}</div>` : "");
  }
  // Ключи как в режимах 活 и 助 (verbs/, particles/): у каждой пары «глагол + форма» и каждого предложения свои точки
  const END = {masu: "ます", masen: "ません", mashita: "ました", masendeshita: "ませんでした"};
  const I = {"う": "い", "く": "き", "ぐ": "ぎ", "す": "し", "つ": "ち", "ぬ": "に", "ぶ": "び", "む": "み", "る": "り"};
  const stem = x => x.g === "x" ? {"する": "し", "くる": "き"}[x.v] : x.g === "ru" ? x.v.slice(0, -1) : x.v.slice(0, -1) + I[x.v.slice(-1)];
  const verbItems = () => (window.VERBS || []).flatMap(x => Object.keys(END).map(f => Object.assign(["活:" + x.v + ":" + f], {verb: x.v, ans: stem(x) + END[f]})));
  const partItems = () => (window.PARTICLE_SENTENCES || []).map(x => Object.assign(["助:" + x.jp], {plain: x.jp.replace(/\[([^\]\/]+)[^\]]*\]/g, "$1")}));
  // Кнопка «Повторить»: слова выбранных наборов, которым пора. Открывает Квиз сразу по ним (до 20 за раз)
  function review() { const n = NH.due(NH.words()).length; $("rev").hidden = !n; $("rev").innerHTML = `<b class="jp" aria-hidden="true">復</b>${esc(t("review"))}<em>${n}</em>` }
  function progress() {
    review();
    if (!st.name) {
      $("lprog").innerHTML = `<span class="pk">進</span>${esc(t("progress"))}`;
      $("prog").innerHTML = `<p class="mute" style="margin:6px"><a href="#" id="needlogin">${esc(t("needName"))}</a></p>`;
      $("needlogin").onclick = e => { e.preventDefault(); e.stopPropagation(); openPw() };
      return;
    }
    // Показываем только наборы, которые выбраны или уже встречались (иначе 1800 слов JLPT в прогрессе)
    const S = NH.mem.stats(), seen = w => !!S[w[0]];
    const SETS = NH.SETS.filter(s => st.sets.includes(s.id) || s.words.some(seen));
    const uniq = new Map(); for (const s of SETS) if (!isOff(s.id)) for (const w of s.words) if (!uniq.has(w[0])) uniq.set(w[0], w);
    const kn = [...uniq.values()].filter(w => NH.lvl(w) >= 3).length;
    $("lprog").innerHTML = `<span class="pk">進</span>${esc(t("progress"))} · ${kn} / ${uniq.size}`;
    NH.info($("lprog"), "memHint");
    // «+3 сегодня · +12 за неделю»: сумма включённых строк, нули не показываем
    const g = sum([...SETS.map(x => x.id), ...Object.entries({"kanji-read": "@漢", kana: "@仮", vforms: "@活", parts: "@助"}).filter(([id]) => !isOff(id)).map(x => x[1])].filter(id => !isOff(id))), sg = (n, key) => n ? `<span class="${n > 0 ? "up" : ""}">${signed(n)} ${esc(t(key))}</span>` : "";
    const gl = [sg(g.today, "today"), sg(g.week, "week")].filter(Boolean).join(" · ");
    if (gl) $("lprog").insertAdjacentHTML("beforeend", `<small class="gain">${gl}</small>`);
    const K = (window.KANJI || []).filter(w => w.lvls.includes("mine") || seen(w)), KN = window.KANA || [], VB = verbItems(), PS = partItems();
    const one = (s, top) => setRow(s.id, s.name[st.lang],
        () => s.words.map(w => `<div><span><span class="jp">${esc(w[0])}</span> <span class="mute">${esc(mean(w))}</span></span>${dots(NH.lvl(w))}</div>`).join(""),
        NH.known(s), s.words.length, sum([s.id]), top);
    // Режимы со своими точками (кана, чтение кандзи, формы глаголов, частицы): те же группы, названия как у разделов на главной
    const NAME = {kana: "kana", "kanji-read": "kanjiRead", vforms: "verbs", parts: "parts"}, SEC = {script: "secScript", grammar: "secGrammar"};
    const modeGroup = (gid, all) => {
      const ms = all.filter(m => m[2].length); if (!ms.length) return "";
      const ids = ms.map(m => ({id: m[0]})), on = ms.filter(m => !isOff(m[0])), live = on.length ? on : ms, tot = f => live.reduce((a, m) => a + f(m), 0);
      return groupRow({id: gid, name: {[st.lang]: t(SEC[gid])}}, ids, tot(m => NH.known({words: m[2]})), tot(m => m[2].length), sum(live.map(m => m[1])))
        + (openPG.has(gid) ? `<div class="pgk">${cnt("g:" + gid, !on.length, ids)}${ms.map(([id, key, ws, show]) => setRow(id, t(NAME[id]),
          () => ws.map(w => { const [a, b] = show(w); return `<div><span><span class="jp">${esc(a)}</span> <span class="mute">${esc(b)}</span></span>${dots(NH.lvl(w))}</div>` }).join(""),
          NH.known({words: ws}), ws.length, sum([key]))).join("")}</div>` : "");
    };
    // Наборы по группам, как в меню наборов: строка группы со сводкой, стрелка раскрывает её темы
    const rows = [...GROUPS.map(g => {
      const gs = SETS.filter(s => g.sets.includes(s.id)); if (!gs.length) return "";
      if (g.one) return one(gs[0], true);
      const on = gs.filter(s => !isOff(s.id)), live = on.length ? on : gs, u = new Map(); for (const s of live) for (const w of s.words) u.set(w[0], w);
      const k = [...u.values()].filter(w => NH.lvl(w) >= 3).length, d = sum(live.map(s => s.id));
      return groupRow(g, gs, k, u.size, d) + (openPG.has(g.id) ? `<div class="pgk">${cnt("g:" + g.id, !on.length, gs)}${gs.map(one).join("")}</div>` : "");
    }),
      modeGroup("script", [["kana", "@仮", KN, w => [w.shown, w[1].en]], ["kanji-read", "@漢", K, w => [w.shown, w[2]]]]),
      modeGroup("grammar", [["vforms", "@活", VB, w => [w.ans, w.verb]], ["parts", "@助", PS, w => [w.plain, ""]]])].filter(Boolean);
    // включённые сверху, выключенные (серые) свёрнуты внизу под «Unchecked»; тап по иконке переносит строку туда и обратно
    const off = rows.filter(r => /^<div class="psw( grp)? off"/.test(r)), on = rows.filter(r => !off.includes(r)), op = openOff || !on.length;
    // «Как в выбранных наборах»: считать ровно то, что выбрано в селекторе. Режимы (кана, формы глаголов…) не трогаем; уже совпадает: кнопки нет
    const same = !NH.SETS.some(x => st.sets.includes(x.id)) || SETS.every(x => isOff(x.id) !== st.sets.includes(x.id));
    $("prog").innerHTML = on.join("") + `<div class="pfoot">${off.length ? `<button class="offb" id="offb" aria-expanded="${op}">${esc(t("progOff"))} · ${off.length}</button>` : ""}${same ? "" : `<button class="match" id="match">${esc(t("progMatch"))}</button>`}</div>${off.length && op ? `<div class="offl">${off.join("")}</div>` : ""}`;
  }
  $("prog").addEventListener("click", e => {
    if (e.target.closest("#offb")) { openOff = !openOff; progress(); return }
    if (e.target.closest("#match")) { const all = NH.SETS.map(x => x.id); NH.LS.set("progOff", [...offList().filter(x => !all.includes(x)), ...all.filter(x => !st.sets.includes(x))]); progress(); return }
    const o = e.target.closest("[data-off]");
    if (o) {
      const id = o.dataset.off, a = offList();
      if (id.startsWith("g:")) { const ids = o.dataset.sets.split(","), allOff = ids.every(x => a.includes(x));
        NH.LS.set("progOff", allOff ? a.filter(x => !ids.includes(x)) : [...new Set([...a, ...ids])]) }
      else NH.LS.set("progOff", a.includes(id) ? a.filter(x => x !== id) : [...a, id]);
      progress(); return
    }
    const gb = e.target.closest(".ps[data-g]");
    if (gb) { const g = gb.dataset.g; openPG.has(g) ? openPG.delete(g) : openPG.add(g); progress(); return }
    const b = e.target.closest(".ps"); if (!b) return; openSet = openSet === b.dataset.id ? null : b.dataset.id; progress() });

  function paint() {
    repaint();
    $("sqs").innerHTML = SECTIONS.map(([h, items]) => `<div class="sh2">${esc(t(h))}</div>` +
      items.map(([m, ic, path]) => `<a class="sq" data-d="${m}D" href="${typeof path === "function" ? path() : path}"><div class="ic">${ic}</div><b>${esc(t(m))}</b></a>`).join("")).join("");
    progress(); nameChip();
  }
  NH.header($("top"), null, false);
  NH.info($("hero"), "howTo"); // как пользоваться сайтом
  window.onLang = () => { paint(); if (!$("sheet").hidden && !$("sheet").dataset.my) editor() };
  addEventListener("pageshow", e => { if (e.persisted) paint() });
  paint();
  // сохранил свой набор: страница перечиталась, показываем его в открытом списке
  try { const m = sessionStorage.getItem("nh-mine"); if (m) { sessionStorage.removeItem("nh-mine"); openG.add(m); openMenu(); $("menu").scrollTop = $("menu").scrollHeight } } catch (e) {}
})();
