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
  let openSet = null, openS = null;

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

  // ===== Наборы: выпадающий список с галочками, больше двух выбрано: просто «N наборов»
  function pickLabel() {
    const names = [...(st.sets.includes(NH.MISTAKES) ? [t("mistakes")] : []), ...NH.SETS.filter(s => st.sets.includes(s.id)).map(s => s.name[st.lang])], n = names.length;
    const lab = n <= 2 ? names.join(", ") : t(n === NH.SETS.length ? "allSets" : "nSets").replace("{n}", n).replace(/\{(\S+?)\|(\S+?)\|(\S+?)\}/, (_, a, b, c) => NH.plural(n, a, b, c));
    $("pick").innerHTML = `<div class="ic">語</div><span>${esc(lab)}</span><em>${NH.words().length}</em>`;
  }
  // Группы наборов (SET_GROUPS в words.js): сверху «Все», у группы своя галочка (вкл / частично / выкл)
  // и стрелка, которая раскрывает её наборы. Раскрытые группы помним до перезагрузки.
  const GROUPS = (() => {
    const G = (window.SET_GROUPS || []).map(g => ({...g, sets: g.sets.filter(id => NH.SETS.some(s => s.id === id))}));
    const rest = NH.SETS.filter(s => !G.some(g => g.sets.includes(s.id))).map(s => s.id);
    if (rest.length) G.push({id: "other", ic: "他", name: {en: "Other", uk: "Інше", es: "Otros"}, sets: rest});
    return G.filter(g => g.sets.length);
  })();
  const openG = new Set();
  const state = ids => { const k = ids.filter(id => st.sets.includes(id)).length; return k === 0 ? "" : k === ids.length ? "on" : "part" };
  const count = ids => new Set(NH.SETS.filter(s => ids.includes(s.id)).flatMap(s => s.words.map(w => w[0]))).size; // без повторов, как в игре
  function menu() {
    const all = NH.SETS.map(s => s.id);
    // Набор: стрелка справа раскрывает его слова, каждое можно выключить (выключенные не попадают ни в один режим)
    const offN = s => s.words.filter(w => NH.isOff(s.id, w)).length;
    const setRowH = s => { const on = st.sets.includes(s.id), op = openS === s.id, off = offN(s);
      return `<div class="row sub ${on ? "on" : ""}" role="menuitemcheckbox" aria-checked="${on}" tabindex="0" data-id="${esc(s.id)}"><span class="box"></span><span class="sic">${esc(s.ic || "語")}</span>${esc(s.name[st.lang].replace(/^N[45] · /, ""))}<span class="n">${off ? (s.words.length - off) + " / " : ""}${s.words.length}</span><button class="chev ${op ? "open" : ""}" data-oset="${esc(s.id)}" aria-label="${esc(t("edit"))}" aria-expanded="${op}"></button></div>` +
        (op ? (s.mine ? `<button class="edit in" data-my="${esc(s.id)}">${esc(t("myEdit"))}</button>` : "") + s.words.map((w, i) => { const wo = !NH.isOff(s.id, w); return `<div class="row wd ${wo ? "on" : ""}" role="menuitemcheckbox" aria-checked="${wo}" tabindex="0" data-ws="${esc(s.id)}" data-wi="${i}"><span class="box"></span><span class="jp">${esc(w[0])}</span><span class="m">${esc(mean(w))}</span></div>` }).join("") + `<div class="mnote" id="mnote"></div>` : "") }; // внутри группы JLPT уровень уже в заголовке
    $("menu").innerHTML = `<div class="row grp ${state(all)}" role="menuitemcheckbox" aria-checked="${state(all) === "on"}" tabindex="0" data-all="1"><span class="box"></span><span class="sic">全</span>${esc(t("all"))}<span class="n">${count(all)}</span><span class="chev"></span></div>` +
      (() => { const on = st.sets.includes(NH.MISTAKES), n = NH.wrongWords().length;
        return `<div class="row ${on ? "on" : ""}" role="menuitemcheckbox" aria-checked="${on}" tabindex="0" data-id="${NH.MISTAKES}" title="${esc(t("mistakesD"))}"><span class="box"></span><span class="sic">誤</span>${esc(t("mistakes"))}<span class="n">${n}</span><span class="chev"></span></div>` })() +
      GROUPS.map(g => {
        const st8 = state(g.sets), open = openG.has(g.id);
        return `<div class="row grp ${st8}" role="menuitemcheckbox" aria-checked="${st8 === "on" ? "true" : st8 === "part" ? "mixed" : "false"}" tabindex="0" data-g="${esc(g.id)}"><span class="box"></span><span class="sic">${esc(g.ic)}</span>${esc(g.name[st.lang])}<span class="n">${count(g.sets)}</span><button class="chev ${open ? "open" : ""}" data-open="${esc(g.id)}" aria-label="${esc(g.name[st.lang])}" aria-expanded="${open}"></button></div>` +
          (open ? NH.SETS.filter(s => g.sets.includes(s.id)).map(setRowH).join("") : "");
      }).join("") +
      `<button class="edit" data-my=""><span class="sic">＋</span>${esc(t("myNew"))}</button>`;
  }
  function openMenu() { menu(); $("menu").hidden = false; $("pick").setAttribute("aria-expanded", "true") }
  function closeMenu() { $("menu").hidden = true; $("pick").setAttribute("aria-expanded", "false") }
  $("pick").onclick = e => { e.stopPropagation(); $("menu").hidden ? openMenu() : closeMenu() };
  $("menu").addEventListener("click", e => {
    e.stopPropagation();
    const o = e.target.closest("[data-open]");
    if (o) { const id = o.dataset.open; openG.has(id) ? openG.delete(id) : openG.add(id); menu(); return }
    const os = e.target.closest("[data-oset]");
    if (os) { openS = openS === os.dataset.oset ? null : os.dataset.oset; menu(); return }
    const my = e.target.closest("[data-my]"); if (my) { closeMenu(); return myEditor(my.dataset.my) }
    const wr = e.target.closest("[data-ws]");
    if (wr) { const set = NH.SETS.find(x => x.id === wr.dataset.ws), w = set.words[+wr.dataset.wi], on = wr.classList.contains("on");
      if (!NH.setWord(set.id, w, !on)) { $("mnote").textContent = t("minNote"); return }
      const y = $("menu").scrollTop; menu(); $("menu").scrollTop = y; pickLabel(); return }
    const r = e.target.closest(".row"); if (!r) return;
    if (r.dataset.all) { const all = NH.SETS.map(s => s.id); NH.setSets(all, state(all) !== "on") }
    // группа (и «Все»): если вся включена, выключаем, иначе включаем всю. Сняли всё: остаётся первый набор
    else if (r.dataset.g) { const g = GROUPS.find(x => x.id === r.dataset.g); NH.setSets(g.sets, state(g.sets) !== "on") }
    else NH.toggleSet(r.dataset.id);
    menu(); pickLabel();
  });
  $("menu").addEventListener("keydown", e => {
    const r = e.target.closest(".row"); if (!r || (e.key !== " " && e.key !== "Enter")) return;
    e.preventDefault(); const sel = r.dataset.ws ? `[data-ws="${r.dataset.ws}"][data-wi="${r.dataset.wi}"]` : r.dataset.id ? `[data-id="${r.dataset.id}"]` : r.dataset.g ? `[data-g="${r.dataset.g}"]` : "[data-all]";
    r.click(); const n = document.querySelector(".row" + sel); if (n) n.focus();
  });
  document.addEventListener("click", closeMenu);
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
        P.words.map(w => `<div class="mr"><span class="jp">${esc(w[0])}</span>${w[2] ? `<span class="jp rd">${esc(w[2])}</span>` : ""}<span class="m">${esc(w[1])}</span></div>`).join("");
    };
    let tm; q("#myt").oninput = () => { clearTimeout(tm); tm = setTimeout(show, 150) }; q("#myn").oninput = () => { if (!id) draft = {n: q("#myn").value, t: q("#myt").value} };
    const reopen = () => { try { sessionStorage.setItem("nh-mine", "1") } catch (e) {} location.reload() }; // наборы встраиваются при загрузке
    $("mys").onclick = () => {
      clearTimeout(tm); show(); if ($("mys").disabled) return;
      const r = M.put(id, q("#myn").value.trim() || t("myNew"), P.words);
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
  // Тап по иконке: тема серая и не считается в общем прогрессе (список в LS "progOff"); тап по остальной строке раскрывает слова
  const offList = () => NH.LS.get("progOff", []), isOff = id => offList().includes(id);
  const openPG = new Set();
  // Группа выключена, если выключены все её темы; тап по иконке группы выключает / включает их все
  function groupRow(g, gs, k, n, d) {
    const id = "g:" + g.id, off = gs.every(s => isOff(s.id)), op = openPG.has(g.id);
    return `<div class="psw grp${off ? " off" : ""}"><button class="ps" data-g="${esc(g.id)}" data-sets="${esc(gs.map(s => s.id).join(","))}" aria-expanded="${op}"><span class="sic" data-off="${esc(id)}" role="switch" aria-checked="${!off}" title="${esc(t("progToggle"))}">${esc(g.ic)}</span><span class="nm">${esc(g.name[st.lang])}</span><span class="br"><i style="width:${n ? k / n * 100 : 0}%"></i></span><span class="pc">${k} / ${n}</span><span class="tr ${d > 0 ? "up" : ""}" title="${esc(t("week"))}">${d ? (d > 0 ? "+" : "") + d : ""}</span></button></div>`;
  }
  function setRow(id, ic, name, list, k, n, d) {
    const row = `<div class="psw${isOff(id) ? " off" : ""}"><button class="ps" data-id="${esc(id)}" aria-expanded="${openSet === id}"><span class="sic" data-off="${esc(id)}" role="switch" aria-checked="${!isOff(id)}" title="${esc(t("progToggle"))}">${esc(ic)}</span><span class="nm">${esc(name)}</span><span class="br"><i style="width:${k / n * 100}%"></i></span><span class="pc">${k} / ${n}</span><span class="tr ${d > 0 ? "up" : ""}" title="${esc(t("week"))}">${d ? (d > 0 ? "+" : "") + d : ""}</span></button></div>`;
    return row + (openSet === id ? `<div class="wl">${list()}</div>` : "");
  }
  // Ключи как в режимах 活 и 助 (verbs/, particles/): у каждой пары «глагол + форма» и каждого предложения свои точки
  const END = {masu: "ます", masen: "ません", mashita: "ました", masendeshita: "ませんでした"};
  const I = {"う": "い", "く": "き", "ぐ": "ぎ", "す": "し", "つ": "ち", "ぬ": "に", "ぶ": "び", "む": "み", "る": "り"};
  const stem = x => x.g === "x" ? {"する": "し", "くる": "き"}[x.v] : x.g === "ru" ? x.v.slice(0, -1) : x.v.slice(0, -1) + I[x.v.slice(-1)];
  const verbItems = () => (window.VERBS || []).flatMap(x => Object.keys(END).map(f => Object.assign(["活:" + x.v + ":" + f], {verb: x.v, ans: stem(x) + END[f]})));
  const partItems = () => (window.PARTICLE_SENTENCES || []).map(x => Object.assign(["助:" + x.jp], {plain: x.jp.replace(/\[([^\]\/]+)[^\]]*\]/g, "$1")}));
  function progress() {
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
    // «+3 сегодня · +12 за неделю»: сегодня появляется после первого ответа за день, нули не показываем
    const g = NH.gains(), sg = (n, key) => n ? `<span class="${n > 0 ? "up" : ""}">${n > 0 ? "+" : "−"}${Math.abs(n)} ${esc(t(key))}</span>` : "";
    const gl = [sg(g.today, "today"), sg(g.week, "week")].filter(Boolean).join(" · ");
    if (gl) $("lprog").insertAdjacentHTML("beforeend", `<small class="gain">${gl}</small>`);
    const K = (window.KANJI || []).filter(w => w.lvls.includes("mine") || seen(w)), KN = window.KANA || [], VB = verbItems(), PS = partItems();
    const one = s => setRow(s.id, s.ic || "語", s.name[st.lang],
        () => s.words.map(w => `<div><span><span class="jp">${esc(w[0])}</span> <span class="mute">${esc(mean(w))}</span></span>${dots(NH.lvl(w))}</div>`).join(""),
        NH.known(s), s.words.length, NH.trend(s));
    // Наборы по группам, как в меню наборов: строка группы со сводкой, стрелка раскрывает её темы
    $("prog").innerHTML = GROUPS.map(g => {
      const gs = SETS.filter(s => g.sets.includes(s.id)); if (!gs.length) return "";
      if (gs.length === 1) return one(gs[0]);
      const on = gs.filter(s => !isOff(s.id)), live = on.length ? on : gs, u = new Map(); for (const s of live) for (const w of s.words) u.set(w[0], w);
      const k = [...u.values()].filter(w => NH.lvl(w) >= 3).length, d = live.reduce((a, s) => a + NH.trend(s), 0);
      return groupRow(g, gs, k, u.size, d) + (openPG.has(g.id) ? `<div class="pgk">${gs.map(one).join("")}</div>` : "");
    }).join("") +
      (K.length ? setRow("kanji-read", "漢", t("kanji"),
        () => K.map(w => `<div><span><span class="jp">${esc(w.shown)}</span> <span class="mute">${esc(w[2])}</span></span>${dots(NH.lvl(w))}</div>`).join(""),
        NH.known({words: K}), K.length, 0) : "") +
      (KN.length ? setRow("kana", "あ", t("kana"),
        () => KN.map(w => `<div><span><span class="jp">${esc(w.shown)}</span> <span class="mute">${esc(w[1].en)}</span></span>${dots(NH.lvl(w))}</div>`).join(""),
        NH.known({words: KN}), KN.length, 0) : "") +
      (VB.length ? setRow("verbs", "活", t("verbs"),
        () => VB.map(w => `<div><span><span class="jp">${esc(w.ans)}</span> <span class="mute">${esc(w.verb)}</span></span>${dots(NH.lvl(w))}</div>`).join(""),
        NH.known({words: VB}), VB.length, 0) : "") +
      (PS.length ? setRow("parts", "助", t("parts"),
        () => PS.map(w => `<div><span><span class="jp">${esc(w.plain)}</span></span>${dots(NH.lvl(w))}</div>`).join(""),
        NH.known({words: PS}), PS.length, 0) : "");
  }
  $("prog").addEventListener("click", e => {
    const o = e.target.closest("[data-off]");
    if (o) {
      const id = o.dataset.off, a = offList();
      if (id.startsWith("g:")) { const ids = o.closest(".ps").dataset.sets.split(","), allOff = ids.every(x => a.includes(x));
        NH.LS.set("progOff", allOff ? a.filter(x => !ids.includes(x)) : [...new Set([...a, ...ids])]) }
      else NH.LS.set("progOff", a.includes(id) ? a.filter(x => x !== id) : [...a, id]);
      progress(); return
    }
    const gb = e.target.closest(".ps[data-g]");
    if (gb) { const g = gb.dataset.g; openPG.has(g) ? openPG.delete(g) : openPG.add(g); progress(); return }
    const b = e.target.closest(".ps"); if (!b) return; openSet = openSet === b.dataset.id ? null : b.dataset.id; progress() });

  function paint() {
    pickLabel(); if (!$("menu").hidden) menu();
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
  try { if (sessionStorage.getItem("nh-mine")) { sessionStorage.removeItem("nh-mine"); openG.add("mine"); openMenu(); $("menu").scrollTop = $("menu").scrollHeight } } catch (e) {}
})();
