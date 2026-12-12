// 日本語 · раунд для Квиза, Набора, Диктанта и Кандзи.
// Сначала экран настроек (длина раунда и то, что добавит страница), потом вопросы.
// Берёт слова по весам, ошибки возвращает в конец (в ∞ через пару вопросов), ведёт полоску,
// кнопки «Дальше» / «Завершить» и экран итогов. Страница только рисует вопрос и сообщает ответ.
//
// const R = NH.round({mode, pool, rows, setup(cfg), ask(w), item(w), autoMs})
//   mode: ключ для запоминания настроек;  rows(): доп. строки экрана настроек (как в NH.pre)
//   setup(cfg): применить выбранные настройки;  ask(w): нарисовать вопрос;  item(w): строка в списке ошибок
//   R.lock(): true, если на этот вопрос ещё не отвечали (и запирает его)
//   R.answer(ok): ответ дан;  R.first(): ответ на слово первый за раунд (его и записываем в прогресс)
//   R.forgive(): «Засчитать как верный» после ошибки;  R.start(words?): новый раунд (words: повтор ошибок)
NH.round = function (o) {
  const {t, esc, st} = NH, $ = id => document.getElementById(id);
  const pool = () => typeof o.pool === "function" ? o.pool() : o.pool;
  let queue = [], miss = new Set(), seen = new Set(), recent = [], done = 0, total = 0, size = 0, timer = null, endless = false, cfg = null;
  const R = {cur: null, answered: false, t0: 0};

  const bar = () => { $("prog").style.width = (total ? done / total * 100 : 0) + "%" };
  const labels = () => { $("next").textContent = t("next"); $("fin").innerHTML = esc(t("finish")) + (done ? `<em>${done}</em>` : "") };
  const buttons = on => { $("next").hidden = !on; if (!on) $("fin").hidden = true };

  // Экран настроек перед раундом. Длину раунда по умолчанию берём из старой общей настройки
  const lenRow = () => ({key: "n", label: "roundLen", opts: [[10, "10"], [20, "20"], [0, "∞"]], def: NH.LS.get("round", 10)});
  function preScreen() {
    clearTimeout(timer); R.cur = null; cfg = null; total = 0; buttons(false); bar();
    document.querySelector(".bar").style.visibility = "";
    NH.pre($("card"), o.mode, [...(o.rows ? o.rows() : []), lenRow()], c => { cfg = c; if (o.setup) o.setup(c); R.start() });
  }

  // ∞: держим в очереди 3 слова, без последних четырёх, чтобы не было одного и того же через раз
  function refill() {
    while (queue.length < 3) { const w = NH.pick(pool(), 1, [...recent, ...queue])[0]; if (!w) break; queue.push(w) }
  }
  R.start = words => {
    if (!cfg) return preScreen();
    clearTimeout(timer);
    endless = !words && cfg.n === 0;
    const W = pool();
    queue = words ? NH.shuffle(words) : NH.pick(W, Math.min(endless ? 3 : cfg.n, W.length));
    total = size = queue.length; done = 0; miss = new Set(); seen = new Set(); recent = [];
    $("fin").hidden = !endless; document.querySelector(".bar").style.visibility = endless ? "hidden" : "";
    next();
  };
  function next() {
    clearTimeout(timer);
    if (endless) refill();
    R.cur = queue.shift() || null; R.answered = false;
    $("next").hidden = false; $("next").disabled = true; labels();
    if (!R.cur) { end(); return }
    seen.add(R.cur); recent = [R.cur, ...recent].slice(0, Math.min(4, pool().length - 1));
    bar(); o.ask(R.cur); R.t0 = performance.now();
  }
  R.next = next;
  R.lock = () => { if (R.answered || !R.cur) return false; R.answered = true; return true };
  R.first = () => !miss.has(R.cur);
  R.answer = ok => {
    if (!ok) { miss.add(R.cur); if (endless) queue.splice(2, 0, R.cur); else queue.push(R.cur); total++ }
    done++; bar(); labels();
    if (ok && st.auto) timer = setTimeout(next, o.autoMs || 1100);
    $("next").disabled = false;
  };
  R.forgive = () => {
    if (!miss.delete(R.cur)) return;
    const i = queue.lastIndexOf(R.cur); if (i >= 0) queue.splice(i, 1);
    total--; bar();
  };
  function end() {
    clearTimeout(timer); R.cur = null;
    if (endless) size = seen.size;
    buttons(false); $("prog").style.width = "100%";
    const m = [...miss];
    $("card").innerHTML = `<div class="big">${esc(t("done"))}</div><div class="mute" style="margin-top:6px">${esc(t("err"))}: ${m.length} ${esc(t("of"))} ${size}</div>` +
      (m.length ? `<div class="list">${m.map(w => `<div>${o.item(w)}</div>`).join("")}</div><button class="btn red" id="retry">${esc(t("retry"))} (${m.length})</button>` : "") +
      `<button class="btn ${m.length ? "alt" : "red"}" id="again">${esc(t("again"))}</button><button class="btn alt" id="change">${esc(t("change"))}</button>`;
    if (m.length) $("retry").onclick = () => R.start(m);
    $("again").onclick = () => R.start();
    $("change").onclick = preScreen;
  }
  R.end = end;
  R.labels = labels;
  R.onPre = () => !cfg;
  R.pre = preScreen;

  $("next").onclick = next;
  $("fin").onclick = end;
  // Enter: дальше, если уже ответил (пока не ответил, Enter отправляет поле ввода)
  document.addEventListener("keydown", e => {
    if (e.key !== "Enter" || e.target.closest("select") || $("next").hidden || $("next").disabled) return;
    e.preventDefault(); next();
  });
  window.onRestart = () => R.start();
  return R;
};

// Поле ввода ответа: ромадзи на лету превращаются в кану под полем. Общая разметка для Набора и Кандзи.
NH.answerBox = placeholder => `<form id="f" autocomplete="off"><input id="in" class="jp" placeholder="${NH.esc(placeholder)}" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="${NH.esc(NH.t("answer"))}"><button id="go" aria-label="${NH.esc(NH.t("check"))}" title="${NH.esc(NH.t("check"))}">${NH.ICON.arrow}</button></form><div class="kana jp" id="kana"></div><div class="res jp" id="res"></div>`;
NH.liveKana = card => card.addEventListener("input", e => { if (e.target.id === "in") document.getElementById("kana").textContent = /[a-z]/i.test(e.target.value) ? romaji.toKana(e.target.value) : "" });
