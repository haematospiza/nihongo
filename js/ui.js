// 日本語 · общий интерфейс: шапка с настройками, кнопка 注, экран перед игрой, экран конца игры.
(function () {
  const {LS, st, t, T, esc, ICON, ACCENTS, applyTheme} = NH;

  // 注: маленькая кнопка «примечание» вместо текстовых пояснений (так помечают сноски в японских текстах)
  let tip = null, taps = 0, tapT = null;
  function info(host, key, before) {
    if (!tip) {
      tip = document.createElement("div"); tip.className = "chutip"; tip.hidden = true; tip.setAttribute("role", "tooltip");
      document.body.appendChild(tip); document.addEventListener("click", () => { tip.hidden = true });
    }
    const b = document.createElement("button");
    b.type = "button"; b.className = "chu"; b.textContent = "注"; b.setAttribute("aria-label", t(key));
    b.onclick = e => {
      e.preventDefault(); e.stopPropagation();
      // 5 кликов подряд по 注: режим проверки (подпись сценария ловушек под вопросом)
      clearTimeout(tapT); tapT = setTimeout(() => { taps = 0 }, 1500);
      let text = t(key);
      if (++taps >= 5) { taps = 0; st.debug = !st.debug; LS.set("debug", st.debug); text = "debug " + (st.debug ? "on" : "off"); if (window.onSettings) window.onSettings() }
      else if (!tip.hidden && tip.dataset.k === key && taps < 2) { tip.hidden = true; return }
      tip.textContent = text; tip.dataset.k = key; const r = b.getBoundingClientRect();
      tip.style.top = (r.bottom + scrollY + 6) + "px"; tip.style.left = Math.max(8, Math.min(r.left + scrollX - 10, innerWidth - 248)) + "px"; tip.hidden = false;
    };
    before ? host.prepend(b) : host.appendChild(b);
    return b;
  }

  // Название голоса: без хвоста в скобках («(Japanese (Japan))»), но с качеством. На iPhone улучшенный голос
  // называется так же, как обычный («Kyoko»), отличается только voiceURI, поэтому качество берём и оттуда
  function vLabel(v) {
    const base = v.name.replace(/\s*\(.*\)\s*$/, ""), q = NH.vQuality(v);
    if (st.debug) return base + " · " + (v.voiceURI || "?"); // отладка (5 нажатий на 注): видно, что именно отдал браузер
    return q ? base + " · " + q : base;
  }

  // Настройки: всплывающее окно под кнопкой. 注 в углу показывает короткие пояснения под строками.
  // Адрес собирается из кусков: простые сборщики почты ищут готовую строку с @ в коде
  const MAIL = ["y300313+nihongo", "gmail.com"].join("@");
  function settings(btn) {
    const pop = document.createElement("div"); pop.className = "cfgp"; pop.hidden = true; document.body.appendChild(pop);
    let help = false, vopen = false; // vopen: список голосов раскрыт (своё меню вместо системного select)
    const hd = key => help ? `<div class="hd">${esc(t(key + "H"))}</div>` : "";
    const toggle = (k, label) => `<button class="tg" data-k="${k}" role="switch" aria-checked="${!!st[k]}" title="${esc(t(label + "H"))}"><span>${esc(t(label))}</span><i></i></button>${hd(label)}`;
    const row = (key, ctrl, withHelp) => `<div class="rl" ${withHelp ? `title="${esc(t(key + "H"))}"` : ""}><span>${esc(t(key))}</span>${ctrl}</div>${withHelp ? hd(key) : ""}`;
    const seg = (attr, items, cur, cls = "") => `<div class="seg2 ${cls}">${items.map(([v, l]) => `<button data-${attr}="${v}" aria-pressed="${cur === v}">${esc(l)}</button>`).join("")}</div>`;
    // Три группы, как в настройках телефона: ответы, звук, вид
    const sec = (key, body) => `<div class="sec"><div class="sh">${esc(t(key))}</div><div class="grp">${body}</div></div>`;
    function draw() {
      const voices = NH.voices(), voice = NH.voice();
      pop.innerHTML = `<div class="ttl"><b>${esc(t("settings"))}</b><button class="chu" id="cfgh" aria-pressed="${help}">注</button></div>` +
        sec("secAnswers", toggle("auto", "autoNext") + toggle("think", "thinkFirst") + toggle("trans", "showTrans") + toggle("romaji", "romajiOpt")) +
        sec("secRound", row("roundBy", seg("rb", [["count", t("rbCount")], ["time", t("rbTime")]], st.roundBy, "th"), true)) +
        sec("secSound", toggle("slow", "slowAudio") + toggle("rep", "repVoice") +
          // строка есть всегда: на телефоне голос часто один, но его можно послушать и узнать, где взять другие
          (row("voice", `<button class="vbtn" id="vbtn" aria-expanded="${vopen}">${esc(voice ? vLabel(voice) : t("vNone"))}<i></i></button>`) +
            (vopen ? `<div class="vlist" role="listbox">${voices.map(v => `<button role="option" data-vu="${esc(v.voiceURI)}" aria-selected="${!!voice && v.voiceURI === voice.voiceURI}">${esc(vLabel(v))}</button>`).join("")}${voices.length < 2 ? `<div class="vmore">${esc(t(/iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1) ? "vMoreIos" : "vMore"))}</div>` : ""}</div>` : ""))) +
        sec("secLook", row("color", `<div class="sw">${ACCENTS.map(([id, kj, c]) => `<button data-ac="${id}" title="${kj}" aria-label="${kj}" aria-pressed="${st.accent === id}" style="--c:${c}"></button>`).join("")}</div>`) +
          row("theme", seg("th", [["auto", t("thAuto")], ["light", t("thLight")], ["dark", t("thDark")]], st.theme, "th"))) +
        `<a class="mail" href="mailto:${MAIL.replace("+", "%2B")}?subject=${encodeURIComponent("日本語 v" + NH.VERSION)}"><span>${esc(t("contact"))}</span><b>${esc(MAIL)}</b></a>`;
    }
    const set = (k, v) => { st[k] = v; LS.set(k, v) };
    btn.setAttribute("aria-label", t("settings"));
    btn.onclick = e => {
      e.stopPropagation();
      if (!pop.hidden) { pop.hidden = true; return }
      vopen = false;
      // под кнопкой, прижато к правому краю экрана (на телефоне иначе уезжает влево за край)
      draw(); const r = btn.getBoundingClientRect(), narrow = innerWidth < 520;
      pop.style.top = (r.bottom + scrollY + 8) + "px"; pop.style.right = (narrow ? 8 : Math.max(8, innerWidth - r.right)) + "px"; pop.hidden = false;
    };
    pop.addEventListener("click", e => {
      e.stopPropagation();
      const q = s => e.target.closest(s);
      if (q("#cfgh")) help = !help;
      else if (q("#vbtn")) vopen = !vopen;
      else if (q("[data-vu]")) { NH.setVoice(q("[data-vu]").dataset.vu); vopen = false; NH.speak("こんにちは、ラーメンを ください", true) }
      else if (q("[data-ac]")) { set("accent", q("[data-ac]").dataset.ac); applyTheme() }
      else if (q("[data-th]")) { set("theme", q("[data-th]").dataset.th); applyTheme() }
      else if (q("[data-rb]")) { set("roundBy", q("[data-rb]").dataset.rb); document.dispatchEvent(new Event("nh-roundby")) }
      else if (q(".tg")) { const k = q(".tg").dataset.k; set(k, !st[k]) }
      else return;
      draw();
      if (q(".tg") && window.onSettings) window.onSettings();
    });
    document.addEventListener("click", () => { pop.hidden = true });
  }

  // Шапка: ← назад, название с 注, ↻ заново, настройки, звук, язык.
  // Страница может задать window.onRestart, onSettings, onLang.
  // Иконки режимов (как плитки на главной): крупно на экране перед игрой
  const MODE_IC = {quiz: "問", match: "対", arcade: "速", blitz: "速", survival: "命", type: "書", dict: "聞", where: "猫", kanji: "漢", write: "筆", nums: "数", kana: "あ", verbs: "活", parts: "助"};
  let page = "", picker = null;
  // Режимы, которые берут слова или кандзи из выбранных наборов: у них на экране старта есть селектор
  const USES_SETS = ["quiz", "match", "arcade", "blitz", "survival", "type", "dict", "kanji", "write"];
  const LANG_NAME = {en: "English", uk: "Українська", es: "Español"};
  function header(el, titleKey, back) {
    page = titleKey;
    el.className = "top";
    el.innerHTML = `<div class="l">${back ? `<a class="back" href="../" aria-label="Home">←</a>` : ""}<h1 id="ttl"></h1></div>
      <div class="hr">${back ? `<button class="ib" id="rst">${ICON.restart}</button>` : ""}<button class="ib" id="cfg" aria-haspopup="true">${ICON.sliders}</button><button class="ib" id="snd"></button><div class="ld"><button class="ib lb" id="lang" aria-haspopup="true" aria-expanded="false" aria-label="Language"></button><div class="lm" id="lm" role="menu" hidden></div></div></div>`;
    const $ = s => el.querySelector(s);
    settings($("#cfg"));
    // Экран старта продолжает главную: 日本語 и селектор на тех же местах. Во время игры спрятаны (.prehead в site.css)
    if (back) {
      el.insertAdjacentHTML("afterend", `<div class="prehead"><div class="hero">日本語</div>${USES_SETS.includes(titleKey) ? `<div id="dd"></div>` : ""}</div>`);
      // страница собрала слова при загрузке: сменили наборы, перечитываем её (настройки игры остаются открытыми, если были)
      if (USES_SETS.includes(titleKey)) picker = NH.setPicker(document.getElementById("dd"), {onChange: () => { keepSettings(); location.reload() }});
    }
    const paint = () => {
      document.documentElement.lang = st.lang;
      $("#ttl").textContent = titleKey ? t(titleKey) : "";
      if (titleKey && T.en[titleKey + "D"]) info($("#ttl"), titleKey + "D");
      $("#lang").innerHTML = `<span class="fl">${NH.FLAG[st.lang]}</span>`; $("#lang").title = LANG_NAME[st.lang]; // в шапке только кандзи
      $("#lm").innerHTML = NH.LANGS.map(l => `<button role="menuitemradio" aria-checked="${l === st.lang}" aria-label="${LANG_NAME[l]}" title="${LANG_NAME[l]}" data-l="${l}"><span class="fl">${NH.FLAG[l]}</span>${LANG_NAME[l]}</button>`).join(""); // имя рядом: чужой язык по одному кандзи не узнать
      if (picker) picker.repaint();
      const s = $("#snd"); s.innerHTML = st.sound ? ICON.speaker : ICON.mute; s.classList.toggle("off", !st.sound);
      s.title = t(st.sound ? "son" : "soff"); s.setAttribute("aria-label", s.title);
      const r = $("#rst"); if (r) { r.title = t("restart"); r.setAttribute("aria-label", r.title) }
    };
    if ($("#rst")) $("#rst").onclick = () => window.onRestart && window.onRestart();
    $("#snd").onclick = () => { st.sound = !st.sound; LS.set("sound", st.sound); if (st.sound) NH.speak("はい"); else NH.hush(); paint() }; // включил: сразу слышно, что звук есть
    // «Назад» в браузере достаёт страницу из памяти со старыми настройками: берём свежие
    addEventListener("pageshow", e => { if (e.persisted) { st.sound = LS.get("sound", false); paint() } });
    // Язык: своё выпадающее меню в стиле сайта (кандзи + название), открывается вниз, прижато вправо
    const lm = $("#lm"), lb = $("#lang");
    const closeL = () => { lm.hidden = true; lb.setAttribute("aria-expanded", "false") };
    lb.onclick = e => { e.stopPropagation(); lm.hidden = !lm.hidden; lb.setAttribute("aria-expanded", String(!lm.hidden)) };
    lm.onclick = e => {
      e.stopPropagation(); const b = e.target.closest("[data-l]"); if (!b) return;
      closeL(); if (b.dataset.l === st.lang) return;
      st.lang = b.dataset.l; LS.set("lang", st.lang); paint(); if (window.onLang) window.onLang();
    };
    document.addEventListener("click", closeL);
    document.addEventListener("keydown", e => { if (e.key === "Escape") closeL() });
    paint();
  }

  // Экран перед игрой: пара коротких настроек (запоминаются) и «Старт».
  // rows: [{key, label, opts: [[value, label], ...], def, when}]; when(get): показывать ряд, только если верно (get(key) = выбранное в другом ряду)
  // top(box): дорисовать что-то над настройками (плитка «Продолжить»); вызывается после каждой перерисовки
  // Настройки свёрнуты под нейтральной кнопкой «Game settings», раскрываются под «Начать». Открыто остаётся, пока не начал
  // раунд (перерисовки из-за синхронизации не схлопывают); «Изменить настройки» после раунда открывает сразу
  let gsOpen = false;
  try { gsOpen = !!sessionStorage.getItem("nh-gs"); sessionStorage.removeItem("nh-gs") } catch (e) {}
  // выбор в настройках ведёт на другую страницу (Писать, Аркада): там они тоже должны быть открыты
  const keepSettings = () => { try { if (gsOpen) sessionStorage.setItem("nh-gs", "1") } catch (e) {} };
  function pre(el, mode, rows, onStart, top) {
    const k = r => "opt-" + mode + "-" + r.key;
    // multi: можно выбрать несколько вариантов (значение массив, хотя бы один)
    const val = r => {
      const v = LS.get(k(r), r.def);
      if (r.step) return r.values.includes(v) ? v : r.def;
      if (r.multi) { const a = (Array.isArray(v) ? v : []).filter(x => r.opts.some(o => o[0] === x)); return a.length ? a : r.def }
      return r.opts.some(o => o[0] === v) ? v : r.def;
    };
    const on = (r, v) => r.multi ? val(r).includes(v) : val(r) === v;
    const shown = () => rows.filter(r => !r.when || r.when(key => val(rows.find(x => x.key === key))));
    // Подпись над рядом только там, где кнопки сами не говорят, что это: голые цифры (пары, жизни, пропуски) или cap: true
    const face = l => esc(l).replace("🔊", ICON.speaker); // 🔊 в подписи рисуем своим динамиком, а не эмодзи
    const cap = r => r.cap || r.opts.every(o => /^\d+$/.test(o[1])) ? `<span>${esc(t(r.label))}</span>` : "";
    const draw = () => {
      // «Начать» с иконкой режима, под ней настройки раунда карточками
      el.innerHTML = `<div class="pre">
        <button class="btn red go" id="startbtn">${MODE_IC[page] ? `<b class="jp" aria-hidden="true">${MODE_IC[page]}</b>` : ""}${esc(t("go"))}<span aria-hidden="true">→</span></button>
        <button class="gs" id="gsbtn" type="button" aria-expanded="${gsOpen}" aria-controls="gsrows">${ICON.sliders}${esc(t("gameSet"))}</button>
        <div class="prs" id="gsrows" ${gsOpen ? "" : "hidden"}>${shown().map(r => r.step ? stepRow(r) : `<div class="prr" role="group" aria-label="${esc(t(r.label))}">${cap(r)}<div class="tiles" style="--n:${r.cols || (r.multi ? 5 : Math.min(r.opts.length, 4))}">${r.opts.map(([v, l]) => `<button class="${String(l).length > 3 && !/^[\u3040-\u30ff]+$/.test(l) && !/^[\u{1F1E6}-\u{1F1FF}\s→]+$/u.test(l) ? "sm" : ""}" data-k="${r.key}" data-v="${v}" aria-pressed="${on(r, v)}"${String(l).includes("🔊") ? ` aria-label="${esc(l.replace("🔊", t("ear")))}"` : ""}>${face(l)}</button>`).join("")}</div></div>`).join("")}</div></div>`;
      el.querySelector("#startbtn").onclick = () => { const cfg = {}; for (const r of rows) cfg[r.key] = val(r); gsOpen = false; onStart(cfg) };
      el.querySelector("#gsbtn").onclick = e => { gsOpen = !gsOpen; e.currentTarget.setAttribute("aria-expanded", gsOpen); el.querySelector("#gsrows").hidden = !gsOpen };
      if (top) top(el.querySelector(".pre"));
    };
    // степпер: − значение +  (значения по списку r.values, 0 = без конца)
    const stepRow = r => { const v = val(r), i = r.values.indexOf(v);
      return `<div class="prr" role="group" aria-label="${esc(t(r.label))}"><div class="stp"><button data-sk="${r.key}" data-d="-1" aria-label="−" ${i <= 0 ? "disabled" : ""}>−</button><div class="sv"><b>${v ? v : "∞"}</b><small>${esc(r.unit(v))}</small></div><button data-sk="${r.key}" data-d="1" aria-label="+" ${i >= r.values.length - 1 ? "disabled" : ""}>+</button></div></div>` };
    el.onclick = e => {
      const sb = e.target.closest("[data-sk]");
      if (sb && el.querySelector(".pre")) { const r = rows.find(x => x.key === sb.dataset.sk), i = r.values.indexOf(val(r)) + +sb.dataset.d; if (i >= 0 && i < r.values.length) { LS.set(k(r), r.values[i]); draw() } return }
      const b = e.target.closest("[data-v]"); if (!b || !el.querySelector(".pre")) return;
      const r = rows.find(x => x.key === b.dataset.k), v = r.opts.find(o => String(o[0]) === b.dataset.v)[0];
      if (r.multi) { const a = val(r), next = a.includes(v) ? a.filter(x => x !== v) : [...a, v]; if (!next.length) return; LS.set(k(r), next) }
      else LS.set(k(r), v);
      draw();
    };
    draw();
  }

  // Ряд плиток действий в конце раунда или игры (как плитки режимов на главной).
  // items: [{ic: кандзи, label: ключ надписи, n: число в кружке, go: функция или ссылка}]; первая плитка главная
  function actions(el, items) {
    const box = document.createElement("div"); box.className = "acts"; box.style.gridTemplateColumns = `repeat(${items.length},minmax(0,1fr))`;
    box.innerHTML = items.map((x, i) => {
      const inner = `<span class="ic">${x.ic}</span><b>${esc(t(x.label))}</b>${x.sub ? `<small>${esc(x.sub)}</small>` : ""}${x.n ? `<em>${x.n}</em>` : ""}`;
      return typeof x.go === "string" ? `<a class="act" href="${x.go}">${inner}</a>` : `<button class="act ${i ? "" : "main"}" data-a="${i}">${inner}</button>`;
    }).join("");
    box.onclick = e => { const b = e.target.closest("[data-a]"); if (b) items[+b.dataset.a].go() };
    el.appendChild(box);
  }
  const AGAIN = go => ({ic: "再", label: "aAgain", go}), CHANGE = go => ({ic: "設", label: "aChange", go: () => { gsOpen = true; go() }}), HOME = {ic: "戻", label: "aHome", go: "../"};

  // Экран конца игры: счёт, личный рекорд, «Ещё раз» / «Изменить настройки» / «На главную».
  // lower: меньше = лучше (время в Парах). variant: настройка игры, у каждой свой рекорд.
  const secs = ms => (ms / 1000).toFixed(1) + " " + t("sec");
  function finish(card, {mode, score, label, again, change, variant, lower}) {
    const bk = "best-" + mode + (variant ? "-" + variant : "") + ":" + (NH.setsKey() || "custom"), best = LS.get(bk, null);
    const better = best === null || (lower ? score < best : score > best);
    if (better) LS.set(bk, score);
    const show = v => lower ? secs(v) : String(v);
    card.innerHTML = `<div class="mute">${esc(t("over"))}</div><div class="big">${esc(label || show(score))}</div>
      <div class="mute" style="margin-top:4px">${esc(t("best"))}: ${esc(show(better ? score : best))}</div>`;
    actions(card, [AGAIN(again), ...(change ? [CHANGE(change)] : []), HOME]);
  }

  Object.assign(NH, {keepSettings, info, header, pre, finish, secs, actions, AGAIN, CHANGE, HOME});
})();
