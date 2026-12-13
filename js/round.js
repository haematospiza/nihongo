// 日本語 · раунд для Квиза, Набора, Диктанта и Кандзи.
// Сначала экран настроек (длина раунда и то, что добавит страница), потом вопросы.
// Берёт слова по весам, ошибки возвращает в конец (в ∞ через пару вопросов), ведёт полоску,
// кнопки «Дальше» / «Завершить» и экран итогов. Страница только рисует вопрос и сообщает ответ.
//
// Незаконченный раунд сохраняется после каждого вопроса (и в облако); на экране настроек плитка «Продолжить».
//
// const R = NH.round({mode, pool, rows, setup(cfg), ask(w), item(w), autoMs, keep})
//   keep: false, если раунд не надо сохранять (Числа: задания случайные)
//   mode: ключ для запоминания настроек;  rows(): доп. строки экрана настроек (как в NH.pre)
//   setup(cfg): применить выбранные настройки;  ask(w): нарисовать вопрос;  item(w): строка в списке ошибок
//   R.lock(): true, если на этот вопрос ещё не отвечали (и запирает его)
//   R.answer(ok): ответ дан;  R.first(): ответ на слово первый за раунд (его и записываем в прогресс)
//   R.forgive(): «Засчитать как верный» после ошибки;  R.start(words?): новый раунд (words: повтор ошибок)
NH.round = function (o) {
  const {t, esc, st} = NH, $ = id => document.getElementById(id);
  const pool = () => typeof o.pool === "function" ? o.pool() : o.pool;
  let queue = [], miss = new Set(), again = new Map(), tries = new Map(), seen = new Set(), recent = [], done = 0, total = 0, size = 0, timer = null, endless = false, cfg = null;
  const R = {cur: null, answered: false, t0: 0};

  const bar = () => { $("prog").style.width = (total ? done / total * 100 : 0) + "%" };
  const labels = () => { $("next").textContent = t("next"); $("fin").innerHTML = esc(t("finish")) + (done ? `<em>${done}</em>` : "") };
  const buttons = on => { $("next").hidden = !on; if (!on) $("fin").hidden = true };

  // Экран настроек перед раундом. Длину раунда по умолчанию берём из старой общей настройки
  const lenRow = () => ({key: "n", label: "roundLen", opts: [[10, "10"], [20, "20"], [0, "∞"]], def: NH.LS.get("round", 10)});
  function preScreen() {
    clearTimeout(timer); R.cur = null; cfg = null; total = 0; buttons(false); bar();
    document.querySelector(".bar").style.visibility = "";
    // Незаконченный раунд: плитка «Продолжить» над настройками (только если в нём уже был хоть один ответ)
    const saved = keep && restore(true);
    const tile = saved && saved.done > 0 ? pre => {
      const box = document.createElement("div");
      NH.actions(box, [{ic: "続", label: "aResume", sub: saved.endless ? String(saved.done) : saved.done + " / " + saved.total, go: () => restore()}]);
      pre.prepend(box.firstChild);
    } : null;
    NH.pre($("card"), o.mode, [...(o.rows ? o.rows() : []), lenRow()], c => { cfg = c; if (o.setup) o.setup(c); R.start() }, tile);
  }

  // ===== Сохранение раунда: слова по ключам (w[0]), чтобы пережить перезагрузку и другое устройство
  const keep = o.keep !== false;
  const keys = a => a.map(w => w[0]);
  // текущий вопрос сохраняем в начале очереди, пока на него не ответили
  function save() {
    if (!keep || !cfg) return;
    NH.mem.saveRun(o.mode, {cfg, q: keys(R.cur && !R.answered ? [R.cur, ...queue] : queue), miss: keys([...miss]), seen: keys([...seen]), done, total, size, endless});
  }
  // check: только проверить, можно ли продолжить (без запуска)
  function restore(check) {
    const s = NH.mem.run(o.mode); if (!s) return null;
    const by = new Map(pool().map(w => [w[0], w])), get = a => (a || []).map(k => by.get(k)).filter(Boolean);
    const q = get(s.q);
    if (!q.length && !s.endless) return null;
    if (check) return s;
    clearTimeout(timer);
    cfg = s.cfg; if (o.setup) o.setup(cfg);
    queue = q; miss = new Set(get(s.miss)); again = new Map(); tries = new Map(); seen = new Set(get(s.seen)); recent = [];
    done = s.done || 0; total = Math.max(s.total || 0, done + queue.length); size = s.size || total; endless = !!s.endless;
    $("fin").hidden = !endless; document.querySelector(".bar").style.visibility = endless ? "hidden" : "";
    next();
  }

  // ∞: держим в очереди 12 слов (без последних четырёх), чтобы ошибку было куда отодвинуть
  function refill() {
    while (queue.length < 12) { const w = NH.pick(pool(), 1, [...recent, ...queue])[0]; if (!w) break; queue.push(w) }
  }
  R.start = words => {
    if (!cfg) return preScreen();
    clearTimeout(timer);
    endless = !words && cfg.n === 0;
    const W = pool();
    queue = words ? NH.shuffle(words) : NH.pick(W, Math.min(endless ? 3 : cfg.n, W.length));
    total = size = queue.length; done = 0; miss = new Set(); again = new Map(); tries = new Map(); seen = new Set(); recent = [];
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
    save();
  }
  R.next = next;
  R.lock = () => { if (R.answered || !R.cur) return false; R.answered = true; return true };
  R.first = () => !miss.has(R.cur);
  // Повтор ошибки с растущим зазором (как в Anki при обучении): ошибся, и слово вернётся через 3–4 карточки,
  // ответил на повторе верно, и оно придёт ещё раз через 8–12 для закрепления. Снова ошибся: опять 3–4.
  // Если до конца раунда меньше карточек, слово встаёт в конец.
  // Не душим: за раунд слово возвращается не больше 2 раз. Дальше оно просто попадает в список ошибок,
  // а по весам придёт снова в следующих раундах. Закрепление (второй повтор) только если есть зазор.
  const later = (w, a, b) => { tries.set(w, (tries.get(w) || 0) + 1); queue.splice(Math.min(queue.length, a + Math.floor(Math.random() * (b - a + 1))), 0, w); total++ };
  const canRetry = w => (tries.get(w) || 0) < 2;
  R.answer = ok => {
    const w = R.cur, step = again.get(w) || 0;
    if (!ok) { miss.add(w); if (canRetry(w)) { again.set(w, 1); later(w, 3, 4) } else again.delete(w) }
    else if (step === 1 && canRetry(w) && (endless || queue.length >= 3)) { again.set(w, 2); later(w, 8, 12) }
    else again.delete(w);
    done++; bar(); labels(); save();
    if (ok && st.auto) timer = setTimeout(next, o.autoMs || 1100);
    $("next").disabled = false;
  };
  R.forgive = () => {
    if (!miss.delete(R.cur)) return;
    again.delete(R.cur);
    const i = queue.lastIndexOf(R.cur); if (i >= 0) queue.splice(i, 1);
    total--; bar();
  };
  function end() {
    clearTimeout(timer); R.cur = null;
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

  $("next").onclick = next;
  $("fin").onclick = end;
  $("card").before($("fin")); // «Завершить» сверху над карточкой: внизу его легко задеть вместо «Дальше»
  // Enter: дальше, если уже ответил (пока не ответил, Enter отправляет поле ввода)
  document.addEventListener("keydown", e => {
    if (e.key !== "Enter" || e.target.closest("select") || $("next").hidden || $("next").disabled) return;
    e.preventDefault(); next();
  });
  window.onRestart = () => R.start();
  // облако подтянулось (вход, другое устройство): обновить плитку «Продолжить»
  document.addEventListener("nh-sync", () => { if (!cfg) preScreen() });
  return R;
};

// Поле ввода ответа: ромадзи на лету превращаются в кану под полем. Общая разметка для Набора и Кандзи.
NH.answerBox = placeholder => `<form id="f" autocomplete="off"><input id="in" class="jp" placeholder="${NH.esc(placeholder)}" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="${NH.esc(NH.t("answer"))}"><button id="go" aria-label="${NH.esc(NH.t("check"))}" title="${NH.esc(NH.t("check"))}">${NH.ICON.arrow}</button></form><div class="kana jp" id="kana"></div><div class="res jp" id="res"></div>`;
NH.liveKana = card => card.addEventListener("input", e => { if (e.target.id === "in") document.getElementById("kana").textContent = /[a-z]/i.test(e.target.value) ? romaji.toKana(e.target.value) : "" });
