// Общий движок для Блица и Выживания: вопрос с 4 вариантами, быстрый темп.
window.arcade = function (opts) {
  const {t, esc, mean, speak} = NH, $ = id => document.getElementById(id);
  const W = NH.words();
  let q = null, locked = false, run = null, t0 = 0, cfg = null;
  const LEAD = 3000; // 3 секунды «−3, −2, −1» перед стартом; клик раньше — старт сразу

  function ask() {
    q = NH.question(W, Math.random() < .5 ? "jp" : "tr"); locked = false;
    const jp = q.dir === "jp";
    $("card").innerHTML = `<div class="q ${jp ? "jp" : "tr"}">${jp ? esc(q.w[0]) + NH.ro(q.w[0]) : esc(mean(q.w))}</div>
      <div class="chs">${q.opts.map((o, i) => `<button class="ch ${jp ? "" : "jp"}" data-i="${i}">${jp ? esc(mean(o)) : esc(o[0]) + NH.ro(o[0])}</button>`).join("")}</div>`;
    if (jp) NH.say(q.w);
    t0 = Math.max(performance.now(), run.start);
    opts.onAsk && opts.onAsk(run);
  }
  function answer(i) {
    if (locked || !run || run.over) return; locked = true;
    if (performance.now() < run.start) { run.start = performance.now(); t0 = run.start; opts.onEarly && opts.onEarly(run) }
    const ok = i >= 0 && q.opts[i] === q.w;
    document.querySelectorAll(".ch").forEach((b, j) => { if (q.opts[j] === q.w) b.classList.add("ok"); else if (j === i) b.classList.add("bad") });
    if (q.dir === "tr" || !ok) NH.say(q.w);
    NH.record(q.w, ok, {mode: "mc", ms: performance.now() - t0, picked: i >= 0 && !ok ? q.opts[i] : null, shown: q.opts});
    opts.onAnswer(run, ok);
    if (run.over) return;
    const r = run; setTimeout(() => { if (run === r && !r.over) ask() }, ok ? 280 : 900);
  }
  // Экран перед игрой: сложность + настройка режима, потом «Старт»
  function preScreen() {
    if (run) run.over = true;
    run = null; opts.stop && opts.stop(); opts.paint(null);
    NH.pre($("card"), opts.mode, [opts.row], c => { cfg = c; begin() });
  }
  function begin() {
    if (run) run.over = true;
    opts.stop && opts.stop(); NH.setDiff("normal");
    run = opts.init(cfg); run.start = performance.now() + LEAD; opts.paint(run); ask();
  }
  function end() {
    run.over = true;
    NH.finish($("card"), opts.mode, run.score, String(run.score), begin, preScreen, String(cfg[opts.row.key]));
  }
  $("card").addEventListener("click", e => { const c = e.target.closest(".ch"); if (c) answer(+c.dataset.i) });
  document.addEventListener("keydown", e => { if (!e.target.closest("select,input") && /^[1-4]$/.test(e.key)) answer(+e.key - 1) });
  NH.header($("top"), opts.mode, true);
  window.onLang = () => { opts.paint(run) };
  window.onRestart = () => cfg ? begin() : preScreen();
  opts.paint(null); preScreen();
  return {end, timeout: () => answer(-1), get run() { return run }};
};
