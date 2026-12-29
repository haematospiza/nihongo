// 日本語 · раунд для Квиза, Набора, Диктанта и Кандзи.
// Сначала экран настроек (длина раунда и то, что добавит страница), потом вопросы.
// Берёт слова по весам; ошибки уходят в бэклог и возвращаются потом случайно (10%), ведёт полоску,
// кнопки «Дальше» / «Завершить» и экран итогов. Страница только рисует вопрос и сообщает ответ.
//
// Незаконченный раунд сохраняется после каждого вопроса (и в облако); на экране настроек плитка «Продолжить».
//
// const R = NH.round({mode, pool, rows, setup(cfg), ask(w), item(w), autoMs, keep})
//   find(key): слово по ключу, если его нет в pool() (Кана: другие ряды, случайные тройки), чтобы «Продолжить» работало
//   fresh(): перед каждым новым раундом (страница может собрать новый pool)
//   only(): слова именно для этого раунда (Квиз: «Повторить» с главной) или null
//   keep: false, если раунд не надо сохранять (Числа: задания случайные)
//   mode: ключ для запоминания настроек;  rows(): доп. строки экрана настроек (как в NH.pre)
//   setup(cfg): применить выбранные настройки;  ask(w): нарисовать вопрос;  item(w): строка в списке ошибок
//   R.lock(): true, если на этот вопрос ещё не отвечали (и запирает его)
//   R.answer(ok): ответ дан;  R.first(): ответ на слово первый за раунд (его и записываем в прогресс)
//   R.forgive(): «Засчитать как верный» после ошибки;  R.start(words?): новый раунд (words: повтор ошибок)
NH.round = function (o) {
  const {t, esc, st} = NH, $ = id => document.getElementById(id);
  const pool = () => typeof o.pool === "function" ? o.pool() : o.pool;
  let lastShown = [], queue = [], miss = new Set(), seen = new Set(), recent = [], done = 0, total = 0, size = 0, timer = null, endless = false, cfg = null;
  // Раунд на время (настройка «Раунд: по времени»): вопросы идут без конца, пока не выйдет время; полоска тает
  let deadline = 0, span = 0, clock = null;
  const R = {cur: null, answered: false, t0: 0};

  const bar = () => { $("prog").style.width = (deadline ? Math.max(0, deadline - Date.now()) / span * 100 : total ? done / total * 100 : 0) + "%" };
  // «Завершить» есть только в бесконечном раунде: иконка 終 в шапке рядом с ↻, в кружке число ответов
  const labels = () => { $("next").textContent = t("next"); $("fin").innerHTML = "終" + (done ? `<em>${done}</em>` : ""); $("fin").title = t("finish"); $("fin").setAttribute("aria-label", t("finish")) };
  const placeFin = () => { const hr = document.querySelector(".top .hr"); if (hr && $("fin").parentNode !== hr) { $("fin").className = "ib fin jp"; hr.prepend($("fin")) } };
  const buttons = on => { $("next").hidden = !on; if (!on) $("fin").hidden = true };

  // Экран настроек перед раундом. Длина раунда: степпер − 20 +, в вопросах или минутах (настройка «Раунд»)
  const lenRow = () => st.roundBy === "time"
    ? {key: "t", label: "roundLen", step: true, values: [3, 5, 10, 15, 20, 30, 0], def: 5, unit: v => t(v ? "rbMin" : "rbEndless")}
    : {key: "n", label: "roundLen", step: true, values: [5, 10, 15, 20, 30, 50, 0], def: 10, unit: v => t(v ? "rbQ" : "rbEndless")};
  function preScreen() {
    clearTimeout(timer); clearInterval(clock); deadline = 0; R.cur = null; cfg = null; total = 0; buttons(false); bar();
    document.querySelector(".bar").style.visibility = "";
    // Незаконченный раунд: кнопка «Продолжить» под «Начать» (только если в нём уже был хоть один ответ)
    const saved = keep && restore(true);
    const tile = saved && saved.done > 0 ? pre => {
      const b = document.createElement("button"); b.className = "btn alt cont"; b.id = "contbtn";
      b.innerHTML = `<b class="jp" aria-hidden="true">続</b>${esc(t("aResume"))}<small>${saved.endless ? saved.done : saved.done + " / " + saved.total}</small>`;
      b.onclick = () => restore(); pre.querySelector("#startbtn").after(b);
    } : null;
    NH.pre($("card"), o.mode, [...(o.rows ? o.rows() : []), lenRow()], c => { cfg = c; if (o.setup) o.setup(c); R.start() },
      pre => { if (tile) tile(pre); if (o.preExtra) o.preExtra(pre) }); // preExtra: страница может дорисовать своё (таблица каны)
  }

  // ===== Сохранение раунда: слова по ключам (w[0]), чтобы пережить перезагрузку и другое устройство
  const keep = o.keep !== false;
  const keys = a => a.map(w => w[0]);
  // текущий вопрос сохраняем в начале очереди, пока на него не ответили
  function save() {
    if (!keep || !cfg || cfg.t !== undefined) return; // раунд на время не сохраняем
    NH.mem.saveRun(o.mode, {cfg, q: keys(R.cur && !R.answered ? [R.cur, ...queue] : queue), miss: keys([...miss]), seen: keys([...seen]), done, total, size, endless});
  }
  // check: только проверить, можно ли продолжить (без запуска)
  function restore(check) {
    const s = NH.mem.run(o.mode); if (!s) return null;
    const by = new Map(pool().map(w => [w[0], w])), get = a => (a || []).map(k => by.get(k) || (o.find && o.find(k))).filter(Boolean);
    const q = get(s.q);
    if (!q.length && !s.endless) return null;
    if (check) return s;
    clearTimeout(timer);
    cfg = s.cfg; if (o.setup) o.setup(cfg);
    queue = q; miss = new Set(get(s.miss)); seen = new Set(get(s.seen)); recent = [];
    done = s.done || 0; total = Math.max(s.total || 0, done + queue.length); size = s.size || total; endless = !!s.endless;
    placeFin(); $("fin").hidden = !endless; document.querySelector(".bar").style.visibility = endless ? "hidden" : "";
    next();
  }

  // ∞: держим в очереди 3 слова (без последних четырёх)
  function refill() {
    while (queue.length < 3) { const w = NH.pick(pool(), 1, [...recent, ...queue])[0]; if (!w) break; queue.push(w) }
  }
  R.start = words => {
    if (!cfg) return preScreen();
    if (!words && o.only) words = o.only() || undefined;
    clearTimeout(timer); clearInterval(clock); deadline = 0;
    const mins = !words && cfg.t !== undefined ? cfg.t : null;
    endless = !words && (cfg.n === 0 || mins !== null);
    if (mins) { span = mins * 60000; deadline = Date.now() + span; clock = setInterval(bar, 1000) }
    if (mins !== null && keep) NH.mem.saveRun(o.mode, null);
    if (!words && o.fresh) o.fresh();
    const W = pool();
    queue = words ? NH.shuffle(words) : NH.pick(W, Math.min(endless ? 3 : cfg.n, W.length));
    // только что виденные слова (конец прошлого раунда) в начало нового не ставим
    queue = [...queue.filter(w => !lastShown.includes(w)), ...queue.filter(w => lastShown.includes(w))];
    total = size = queue.length; done = 0; miss = new Set(); seen = new Set(); recent = [];
    placeFin(); $("fin").hidden = !endless; document.querySelector(".bar").style.visibility = endless && !deadline ? "hidden" : "";
    next();
  };
  // ===== Бэклог ошибок: слова, на которых ты последний раз ошибся (хранится в прогрессе, общий для всех раундов).
  // Ошибка не возвращается сразу: с шансом 10% вместо очередной карточки приходит случайное слово из бэклога,
  // но не из последних 6 показанных. Ответил верно, и слово выходит из бэклога.
  const BACKLOG = .1, GAP = 6;
  function fromBacklog() {
    if (!queue.length || Math.random() >= BACKLOG) return null;
    const s = NH.mem.stats(), c = pool().filter(w => s[w[0]] && s[w[0]].ok === false && !lastShown.includes(w) && w !== queue[0]);
    return c.length ? c[Math.floor(Math.random() * c.length)] : null;
  }
  function next() {
    $("card").classList.remove("skipped");
    clearTimeout(timer);
    if (deadline && Date.now() >= deadline) { end(); return } // время вышло: заканчиваем после текущего вопроса
    if (endless) refill();
    // слово из бэклога занимает место очередной карточки, длина раунда не меняется
    const b = fromBacklog();
    if (b) { const i = queue.indexOf(b); queue.splice(i >= 0 ? i : 0, 1) }
    R.cur = b || queue.shift() || null; R.back = !!b; R.answered = false;
    $("next").hidden = false; $("next").disabled = false; $("next").classList.add("wait"); labels();
    if (!R.cur) { end(); return }
    seen.add(R.cur); recent = [R.cur, ...recent].slice(0, Math.min(4, pool().length - 1)); lastShown = [R.cur, ...lastShown].slice(0, GAP);
    bar(); o.ask(R.cur); R.t0 = performance.now();
    save();
  }
  R.next = next;
  R.lock = () => { if (R.answered || !R.cur) return false; R.answered = true; return true };
  // в прогресс пишем первый ответ на слово за раунд; слово из бэклога пишем всегда (прошло 6+ карточек)
  R.first = () => R.back || !miss.has(R.cur);
  // Ошибка не возвращается в этот раунд принудительно: она уходит в бэклог (см. выше) и в список ошибок в конце
  R.answer = ok => {
    if (!ok) miss.add(R.cur);
    done++; bar(); labels(); save();
    if (ok && st.auto) timer = setTimeout(next, o.autoMs || 1100);
    $("next").disabled = false; $("next").classList.remove("wait");
  };
  R.forgive = () => { miss.delete(R.cur) };
  function end() {
    clearTimeout(timer); clearInterval(clock); deadline = 0; R.cur = null;
    if (keep) NH.mem.saveRun(o.mode, null);
    if (endless) size = seen.size;
    buttons(false); $("prog").style.width = "100%";
    const m = [...miss];
    $("card").innerHTML = `<div class="big">${esc(t("done"))}</div><div class="mute" style="margin-top:6px">${esc(t("err"))}: ${m.length} ${esc(t("of"))} ${size}</div>` +
      (m.length ? `<div class="list">${m.map(w => `<div>${o.item(w)}</div>`).join("")}</div>` : "");
    NH.actions($("card"), [...(m.length ? [{ic: "復", label: "aRetry", n: m.length, go: () => R.start(m)}] : []), NH.AGAIN(() => R.start()), NH.CHANGE(preScreen), NH.HOME]);
  }
  R.end = end;
  R.labels = labels;
  R.onPre = () => !cfg;
  R.pre = preScreen;

  // «Дальше» без ответа работает как «Не знаю»: страница показывает правильный ответ (её скрытая кнопка #idk),
  // а следующее нажатие идёт дальше. Варианты спрятаны («сначала подумай»): сначала открываем их
  function skip() {
    if ($("reveal")) $("reveal").click();
    // пропуск: ответ показываем серым, а не зелёным, чтобы не выглядел угаданным (.skipped в site.css)
    const b = $("idk"); if (b) { $("card").classList.add("skipped"); b.click() }
  }
  $("next").onclick = () => { if (R.cur && !R.answered) skip(); else next() };
  $("fin").onclick = end;
  // Enter и пробел: дальше, если уже ответил (пока не ответил, Enter отправляет поле ввода, пробел открывает варианты).
  // stopImmediatePropagation: иначе обработчик страницы тем же пробелом сразу откроет варианты следующего вопроса
  document.addEventListener("keydown", e => {
    if (!NH.nextKey(e) || $("next").hidden || !R.answered) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (!e.repeat && !$("next").classList.contains("wait")) next(); // wait: результат ещё показывается (Частицы, 0,7 с)
  });
  window.onRestart = () => R.start();
  // сменили «Раунд: вопросы / время» в настройках, пока открыт экран перед игрой: перерисовать степпер
  document.addEventListener("nh-roundby", () => { if (!cfg) preScreen() });
  // облако подтянулось (вход, другое устройство): обновить плитку «Продолжить»
  document.addEventListener("nh-sync", () => { if (!cfg) preScreen() });
  return R;
};

// Поле ввода ответа: ромадзи на лету превращаются в кану под полем. Общая разметка для Набора и Кандзи.
// «Не знаю»: показать ответ и засчитать ошибку, без угадывания (угадывание записало бы ложную путаницу)
// Невидимая кнопка «не знаю»: её нажимает «Дальше», если ответа ещё нет (страницы слушают клик по #idk)
NH.idk = () => `<button id="idk" type="button" hidden></button>`;
// Перевод по настройке «Показывать перевод»: размытая строка, тап открывает. Выключено: перевода нет
NH.trLine = text => NH.st.trans ? `<button class="trb" type="button" aria-label="${NH.esc(NH.t("trShow"))}"><span>${NH.esc(text)}</span></button>` : "";
document.addEventListener("click", e => { const b = e.target.closest(".trb"); if (b) { b.classList.add("on"); b.removeAttribute("aria-label") } });
// Клавиша «Дальше»: Enter или пробел, но не в настройках, списках и полях, куда ещё печатают
NH.nextKey = e => (e.key === "Enter" || e.key === " ") && !e.target.closest("select, textarea, .cfgp, input:not([readonly])");
NH.answerBox = placeholder => `<form id="f" autocomplete="off"><input id="in" class="jp" placeholder="${NH.esc(placeholder)}" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="${NH.esc(NH.t("answer"))}"><button id="go" aria-label="${NH.esc(NH.t("check"))}" title="${NH.esc(NH.t("check"))}">${NH.ICON.arrow}</button></form>${NH.idk()}<div class="kana jp" id="kana"></div><div class="res jp" id="res"></div>`;
NH.liveKana = card => card.addEventListener("input", e => { if (e.target.id === "in") document.getElementById("kana").textContent = /[a-z]/i.test(e.target.value) ? romaji.toKana(e.target.value) : "" });
