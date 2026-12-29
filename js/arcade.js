// 日本語 · общий движок Блица и Выживания: вопрос с 4 вариантами, быстрый темп.
// Это одна плитка «Аркада»: на экране старта выбор игры (Блиц / Выживание), выбор другой открывает её страницу.
// После «Старт» крупный отсчёт 3-2-1 поверх карточки, вопрос появляется после него.
// opts: {mode, row (настройка на экране перед игрой), init(cfg) → run, onAsk, onAnswer(run, ok), onEarly, paint(run), stop}
window.arcade = function (opts) {
  const {esc, mean} = NH, $ = id => document.getElementById(id);
  const W = NH.words(), LEAD = 3000;
  let q = null, locked = false, run = null, t0 = 0, cfg = null, cd = null;
  NH.LS.set("opt-arcade-game", opts.mode); NH.LS.set("arcade-last", opts.mode); // эта страница = выбранная игра
  const gameRow = {key: "game", label: "arGame", opts: [["blitz", NH.t("blitz")], ["survival", NH.t("survival")]], def: opts.mode};

  function draw() {
    const jp = q.dir === "jp";
    $("card").innerHTML = `<div class="q ${jp ? "jp" : "tr"}">${jp ? esc(q.w[0]) + NH.ro(q.w[0]) : esc(mean(q.w))}</div>
      <div class="chs">${q.opts.map((o, i) => `<button class="ch ${jp ? "" : "jp"}" data-i="${i}">${jp ? esc(mean(o)) : esc(o[0]) + NH.ro(o[0])}</button>`).join("")}</div>${NH.tag(q)}`;
  }
  function ask() {
    q = NH.question(W, Math.random() < .5 ? "jp" : "tr"); locked = false; draw();
    if (q.dir === "jp") NH.say(q.w);
    t0 = Math.max(performance.now(), run.start);
    if (opts.onAsk) opts.onAsk(run);
  }
  // i = -1: время вышло
  function answer(i) {
    if (locked || !run || run.over) return; locked = true;
    const ok = i >= 0 && q.opts[i] === q.w;
    document.querySelectorAll(".ch").forEach((b, j) => { if (q.opts[j] === q.w) b.classList.add("ok"); else if (j === i) b.classList.add("bad") });
    if (q.dir === "tr" || !ok) NH.say(q.w);
    NH.record(q.w, ok, {mode: "mc", dir: q.dir, soft: true, ms: performance.now() - t0, picked: i >= 0 && !ok ? q.opts[i] : null, shown: q.opts});
    opts.onAnswer(run, ok);
    if (run.over) return;
    const r = run; setTimeout(() => { if (run === r && !r.over) ask() }, ok ? 280 : 900);
  }
  window.onSettings = () => { if (q && run && !run.over && !locked && performance.now() >= run.start) draw() };
  function stop() { clearInterval(cd); if (run) run.over = true; if (opts.stop) opts.stop() }
  function preScreen() {
    stop(); run = null; opts.paint(null);
    NH.pre($("card"), "arcade", [gameRow, opts.row], c => { cfg = c; begin() },
      () => { const g = NH.LS.get("opt-arcade-game", opts.mode); if (g !== opts.mode) { NH.keepSettings(); location.replace("../" + g + "/") } });
  }
  function begin() {
    stop(); run = opts.init(cfg); run.start = performance.now() + LEAD; opts.paint(run);
    const r = run, tickCd = () => { const n = Math.ceil((r.start - performance.now()) / 1000); if (n > 0) $("card").innerHTML = `<div class="cdn">${n}</div>`; else { clearInterval(cd); if (run === r && !r.over) ask() } };
    tickCd(); cd = setInterval(tickCd, 100);
  }
  function end() {
    run.over = true;
    NH.finish($("card"), {mode: opts.mode, score: run.score, again: begin, change: preScreen, variant: String(cfg[opts.row.key])});
  }

  $("card").addEventListener("click", e => { const c = e.target.closest(".ch"); if (c) answer(+c.dataset.i) });
  document.addEventListener("keydown", e => { if (!e.target.closest("select, input") && /^[1-4]$/.test(e.key)) answer(+e.key - 1) });
  NH.header($("top"), "arcade", true);
  window.onLang = () => opts.paint(run);
  window.onRestart = () => cfg ? begin() : preScreen();
  preScreen();
  return {end, timeout: () => answer(-1), get run() { return run }};
};
