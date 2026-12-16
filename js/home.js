// 日本語 · главная: вход, выбор наборов и редактор слов, плитки режимов, прогресс.
(function () {
  const {t, esc, mean, st} = NH, $ = id => document.getElementById(id);
  const GAMES = [["match", "対", "match/"], ["blitz", "速", "blitz/"], ["survival", "命", "survival/"], ["type", "書", "type/?m=type"], ["dict", "聞", "type/?m=dict"], ["where", "猫", "where/"], ["kanji", "漢", "kanji/"], ["nums", "数", "numbers/"], ["kana", "あ", "kana/"], ["verbs", "活", "verbs/"], ["parts", "助", "particles/"]];
  const dots = l => { l = Math.max(0, l); return `<span class="d ${l >= 3 ? "k" : ""}" title="${esc(t("lvl"))} ${l}/5">${"●".repeat(l)}${"○".repeat(5 - l)}</span>` };
  let openSet = null;

  // ===== Вход: кнопка с именем справа сверху (не вошёл: «Log in»), под шапкой полоска с полями
  function nameChip() {
    const old = $("who"); if (old) old.remove();
    const b = document.createElement("button");
    b.id = "who"; b.className = "who" + (st.name ? " set" : "");
    b.textContent = st.name || t("login");
    if (st.acct === "locked") b.classList.add("bad");
    if (st.name && st.acct === "offline") { b.classList.add("off"); b.title = t("cloudOff") }
    b.onclick = e => { e.stopPropagation(); $("pw").hidden ? openPw() : closePw() };
    document.querySelector(".hr").prepend(b);
  }
  const closePw = () => { $("pw").hidden = true };
  const say = (m, text, bad) => { m.textContent = text; m.className = "msg" + (bad ? " bad" : "") };
  function openPw() {
    const locked = st.acct === "locked";
    if (st.name && !locked) {
      // вошёл: смена пароля и выход
      $("pw").innerHTML = `<form id="pwf"><input id="p2" type="password" autocomplete="new-password" placeholder="${esc(t("chPass"))}" aria-label="${esc(t("chPass"))}"><button>${esc(t("ok"))}</button><button type="button" class="out" id="out">${esc(t("logout"))}</button></form><div class="msg" id="pwm"></div>`;
      $("pwf").onsubmit = async e => {
        e.preventDefault(); const v = $("p2").value, m = $("pwm");
        if (v.length < 3) return say(m, t("passShort"), true);
        try { const r = await NH.setPassword(v); say(m, t(r === "ok" ? "passSet" : "wrongPass"), r !== "ok"); $("p2").value = "" } catch (err) { say(m, t("cloudOff"), true) }
      };
      $("out").onclick = () => { NH.signOut(); closePw() };
    } else {
      // не вошёл (или пароль на этом устройстве не подходит): имя + пароль сразу
      $("pw").innerHTML = `<form id="pwf"><input id="n2" maxlength="20" autocomplete="username" placeholder="${esc(t("name"))}" aria-label="${esc(t("name"))}" value="${esc(st.name)}"><input id="p2" type="password" autocomplete="current-password" placeholder="${esc(t("pass"))}" aria-label="${esc(t("pass"))}"><button>${esc(t("login"))}</button></form><div class="msg" id="pwm">${locked ? esc(t("enterPass")) : ""}</div>`;
      if (!locked) NH.info($("pwf"), "signHint");
      $("pwf").onsubmit = async e => {
        e.preventDefault(); const m = $("pwm"); say(m, "…");
        const r = await NH.signIn($("n2").value, $("p2").value);
        if (r === "ok") return closePw();
        say(m, t({short: "passShort", wrong: "wrongPass", name: "name"}[r] || "cloudOff"), true);
      };
    }
    $("pw").hidden = false;
    $("pw").querySelector("input").focus();
  }
  $("pw").addEventListener("click", e => e.stopPropagation());
  document.addEventListener("click", closePw);
  document.addEventListener("nh-sync", () => { nameChip(); progress(); if (st.acct === "locked") openPw() });

  // ===== Наборы: выпадающий список с галочками, больше двух выбрано: просто «N наборов»
  function pickLabel() {
    const names = NH.SETS.filter(s => st.sets.includes(s.id)).map(s => s.name[st.lang]), n = names.length;
    const lab = n <= 2 ? names.join(", ") : t(n === NH.SETS.length ? "allSets" : "nSets").replace("{n}", n).replace(/\{(\S+?)\|(\S+?)\|(\S+?)\}/, (_, a, b, c) => NH.plural(n, a, b, c));
    $("pick").innerHTML = `<div class="ic">語</div><span>${esc(lab)}</span><em>${NH.words().length}</em>`;
  }
  function menu() {
    $("menu").innerHTML = NH.SETS.map(s => { const on = st.sets.includes(s.id); return `<div class="row ${on ? "on" : ""}" role="menuitemcheckbox" aria-checked="${on}" tabindex="0" data-id="${esc(s.id)}"><span class="box"></span><span class="sic">${esc(s.ic || "語")}</span>${esc(s.name[st.lang])}<span class="n">${s.words.length}</span></div>` }).join("") +
      `<hr><button class="edit" id="editbtn">${esc(t("edit"))}</button>`;
    $("editbtn").onclick = () => { closeMenu(); editor() };
  }
  function openMenu() { menu(); $("menu").hidden = false; $("pick").setAttribute("aria-expanded", "true") }
  function closeMenu() { $("menu").hidden = true; $("pick").setAttribute("aria-expanded", "false") }
  $("pick").onclick = e => { e.stopPropagation(); $("menu").hidden ? openMenu() : closeMenu() };
  $("menu").addEventListener("click", e => { e.stopPropagation(); const r = e.target.closest(".row"); if (!r) return; NH.toggleSet(r.dataset.id); menu(); pickLabel() });
  $("menu").addEventListener("keydown", e => {
    const r = e.target.closest(".row"); if (!r || (e.key !== " " && e.key !== "Enter")) return;
    e.preventDefault(); const id = r.dataset.id; r.click(); const n = document.querySelector(`.row[data-id="${id}"]`); if (n) n.focus();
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
  function closeEditor() { if (!$("sheet").hidden) { $("sheet").hidden = true; pickLabel() } }
  $("ex").onclick = closeEditor;
  $("sheet").addEventListener("click", e => {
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
  function setRow(id, ic, name, list, k, n, d) {
    const row = `<button class="ps" data-id="${esc(id)}" aria-expanded="${openSet === id}"><span class="sic">${esc(ic)}</span><span class="nm">${esc(name)}</span><span class="br"><i style="width:${k / n * 100}%"></i></span><span class="pc">${k} / ${n}</span><span class="tr ${d > 0 ? "up" : ""}" title="${esc(t("week"))}">${d ? (d > 0 ? "+" : "") + d : ""}</span></button>`;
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
    const uniq = new Map(); for (const s of NH.SETS) for (const w of s.words) if (!uniq.has(w[0])) uniq.set(w[0], w);
    const kn = [...uniq.values()].filter(w => NH.lvl(w) >= 3).length;
    $("lprog").innerHTML = `<span class="pk">進</span>${esc(t("progress"))} · ${kn} / ${uniq.size}`;
    NH.info($("lprog"), "memHint");
    const K = window.KANJI || [], KN = window.KANA || [], VB = verbItems(), PS = partItems();
    $("prog").innerHTML = NH.SETS.map(s => setRow(s.id, s.ic || "語", s.name[st.lang],
        () => s.words.map(w => `<div><span><span class="jp">${esc(w[0])}</span> <span class="mute">${esc(mean(w))}</span></span>${dots(NH.lvl(w))}</div>`).join(""),
        NH.known(s), s.words.length, NH.trend(s))).join("") +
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
  $("prog").addEventListener("click", e => { const b = e.target.closest(".ps"); if (!b) return; openSet = openSet === b.dataset.id ? null : b.dataset.id; progress() });

  function paint() {
    $("quiz").innerHTML = `<span class="qk">問</span><b>${esc(t("quiz"))}</b><i>→</i>`;
    $("quiz").href = "quiz/";
    pickLabel(); if (!$("menu").hidden) menu();
    $("sqs").innerHTML = GAMES.map(([m, ic, path]) => `<a class="sq" data-d="${m}D" href="${path}"><div class="ic">${ic}</div><b>${esc(t(m))}</b></a>`).join("");
    progress(); nameChip();
  }
  NH.header($("top"), null, false);
  window.onLang = () => { paint(); if (!$("sheet").hidden) editor() };
  addEventListener("pageshow", e => { if (e.persisted) paint() });
  paint();
})();
