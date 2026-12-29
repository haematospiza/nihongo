// 日本語 · селектор наборов: кнопка «N sets» и список с галочками. Стоит на главной и на экране старта игр.
// NH.setPicker(место, {my: открыть редактор своего набора (только главная), onChange: список закрыли и выбор другой})
(function () {
  const {t, esc, mean, st} = NH, $ = id => document.getElementById(id);
  // Квадратик с кандзи вместо галочки: включено залит, частично красная рамка, выключено серая. Общий для наборов и прогресса.
  // Тап по нему включает / выключает, тап по остальной строке разворачивает
  NH.tile = (ic, name, state, attr) => `<button class="tile" role="checkbox" aria-checked="${state === "on" ? "true" : state === "part" ? "mixed" : "false"}" aria-label="${esc(name)}" ${attr}>${esc(ic)}</button>`;
  NH.setPicker = function (root, o = {}) {
  root.classList.add("dd");
  root.innerHTML = `<button class="pick" id="pick" aria-expanded="false" aria-haspopup="true"></button><div class="menu" id="menu" hidden></div>`;
  let openS = null;

  // ===== Наборы: выпадающий список с галочками, больше двух выбрано: просто «N наборов»
  function pickLabel() {
    const names = [...(st.sets.includes(NH.MISTAKES) ? [t("mistakes")] : []), ...NH.SETS.filter(s => st.sets.includes(s.id)).map(s => s.name[st.lang])], n = names.length;
    const lab = n <= 2 ? names.join(", ") : t(n === NH.SETS.length ? "allSets" : "nSets").replace("{n}", n).replace(/\{(\S+?)\|(\S+?)\|(\S+?)\}/, (_, a, b, c) => NH.plural(n, a, b, c));
    if (o.onPaint) o.onPaint();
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
  // Перерисовка не сбивает прокрутку и фокус
  function menu() {
    const m = $("menu"), y = m.scrollTop, f = m.contains(document.activeElement) && [...document.activeElement.attributes].find(x => /^data-(tid|tg|tall|open|oset)$/.test(x.name));
    paintMenu(); m.scrollTop = y;
    if (f) { const n = m.querySelector(`[${f.name}="${f.value}"]`); if (n) n.focus({preventScroll: true}) }
  }
  function paintMenu() {
    const all = NH.SETS.map(s => s.id);
    // Набор: стрелка справа раскрывает его слова, каждое можно выключить (выключенные не попадают ни в один режим)
    const editB = id => o.my ? `<button class="edit in" data-my="${esc(id)}">${esc(t("myEdit"))}</button>` : "";
    const offN = s => s.words.filter(w => NH.isOff(s.id, w)).length;
    const setRowH = (s, top) => { const on = st.sets.includes(s.id), op = openS === s.id, off = offN(s);
      return `<div class="row ${top === true ? "grp" : "sub"}" data-id="${esc(s.id)}">${NH.tile(s.ic || "語", s.name[st.lang], on ? "on" : "", `data-tid="${esc(s.id)}"`)}${esc(s.name[st.lang].replace(/^N[45] · /, ""))}<span class="n">${off ? (s.words.length - off) + " / " : ""}${s.words.length}</span><button class="chev ${op ? "open" : ""}" data-oset="${esc(s.id)}" aria-label="${esc(s.name[st.lang])}" aria-expanded="${op}"></button></div>` +
        (op ? (top === true ? editB(s.id) : "") + s.words.map((w, i) => { const wo = !NH.isOff(s.id, w); return `<div class="row wd ${wo ? "on" : ""}" role="menuitemcheckbox" aria-checked="${wo}" tabindex="0" data-ws="${esc(s.id)}" data-wi="${i}"><span class="box"></span><span class="jp">${esc(w[0])}</span><span class="m">${esc(mean(w))}</span></div>` }).join("") + `<div class="mnote" id="mnote"></div>` : "") }; // внутри группы JLPT уровень уже в заголовке
    $("menu").innerHTML = `<div class="row grp" data-all="1">${NH.tile("全", t("all"), state(all), "data-tall")}${esc(t("all"))}<span class="n">${count(all)}</span><span class="chev"></span></div>` +
      (() => { const on = st.sets.includes(NH.MISTAKES), n = NH.wrongWords().length;
        return `<div class="row" data-id="${NH.MISTAKES}" title="${esc(t("mistakesD"))}">${NH.tile("誤", t("mistakes"), on ? "on" : "", `data-tid="${NH.MISTAKES}"`)}${esc(t("mistakes"))}<span class="n">${n}</span><span class="chev"></span></div>` })() +
      GROUPS.map(g => {
        if (g.one) return setRowH(NH.SETS.find(s => s.id === g.sets[0]), true); // свой набор без тем
        const st8 = state(g.sets), open = openG.has(g.id);
        return `<div class="row grp" data-g="${esc(g.id)}">${NH.tile(g.ic, g.name[st.lang], st8, `data-tg="${esc(g.id)}"`)}${esc(g.name[st.lang])}<span class="n">${count(g.sets)}</span><button class="chev ${open ? "open" : ""}" data-open="${esc(g.id)}" aria-label="${esc(g.name[st.lang])}" aria-expanded="${open}"></button></div>` +
          (open ? (g.mine ? editB(g.id) : "") + NH.SETS.filter(s => g.sets.includes(s.id)).map(s => setRowH(s)).join("") : "");
      }).join("") +
      (o.my ? `<button class="edit" data-my=""><span class="sic">＋</span>${esc(t("myNew"))}</button>` : "");
  }
  const pickKey = () => JSON.stringify([st.sets, [...st.off]]);
  let was = "";
  function openMenu() { was = pickKey(); menu(); $("menu").hidden = false; $("pick").setAttribute("aria-expanded", "true") }
  function closeMenu() {
    if ($("menu").hidden) return;
    $("menu").hidden = true; $("pick").setAttribute("aria-expanded", "false");
    if (o.onChange && was !== pickKey()) o.onChange();
  }
  $("pick").onclick = e => { e.stopPropagation(); $("menu").hidden ? openMenu() : closeMenu() };
  $("menu").addEventListener("click", e => {
    e.stopPropagation();
    // «Все» и «Ошибки» разворачивать некуда: там вся строка работает как квадратик
    const tl = e.target.closest(".tile"), line = e.target.closest(".row");
    const op = !tl && line && line.dataset.g ? line.querySelector("[data-open]") : null;
    if (op) { const id = op.dataset.open; openG.has(id) ? openG.delete(id) : openG.add(id); menu(); return }
    const os = !tl && line && line.dataset.id ? line.querySelector("[data-oset]") : null;
    if (os) { openS = openS === os.dataset.oset ? null : os.dataset.oset; menu(); return }
    const my = e.target.closest("[data-my]"); if (my) { closeMenu(); return o.my(my.dataset.my) }
    const wr = e.target.closest("[data-ws]");
    if (wr) { const set = NH.SETS.find(x => x.id === wr.dataset.ws), w = set.words[+wr.dataset.wi], on = wr.classList.contains("on");
      if (!NH.setWord(set.id, w, !on)) { $("mnote").textContent = t("minNote"); return }
      menu(); pickLabel(); return }
    const r = e.target.closest(".row"); if (!r) return;
    if (r.dataset.all) { const all = NH.SETS.map(s => s.id); NH.setSets(all, state(all) !== "on") }
    // группа (и «Все»): если вся включена, выключаем, иначе включаем всю. Сняли всё: остаётся первый набор
    else if (r.dataset.g) { const g = GROUPS.find(x => x.id === r.dataset.g); NH.setSets(g.sets, state(g.sets) !== "on") }
    else NH.toggleSet(r.dataset.id);
    menu(); pickLabel();
  });
  $("menu").addEventListener("keydown", e => {
    // квадратики и стрелки: обычные кнопки, Enter / пробел у них свои; здесь только строки слов
    const r = e.target.closest(".row"); if (!r || e.target !== r || (e.key !== " " && e.key !== "Enter")) return;
    e.preventDefault(); const sel = `[data-ws="${r.dataset.ws}"][data-wi="${r.dataset.wi}"]`;
    r.click(); const n = document.querySelector(".row" + sel); if (n) n.focus();
  });
  document.addEventListener("click", closeMenu);
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeMenu() });
  const repaint = () => { pickLabel(); if (!$("menu").hidden) menu() };
  repaint();
  return {GROUPS, openG, openMenu, closeMenu, pickLabel, repaint};
  };
})();
