// 日本語 · ядро: настройки, перевод, тема, ромадзи для показа, озвучка.
// Каждый следующий файл (memory, sync, ui, round) дописывает свои функции в тот же window.NH.
(function () {
  const VERSION = "0.0-147";

  // localStorage с префиксом nh- и JSON внутри; без исключений, если хранилище недоступно
  const LS = {
    get(k, d) { try { const v = localStorage.getItem("nh-" + k); return v === null ? d : JSON.parse(v) } catch (e) { return d } },
    set(k, v) { try { localStorage.setItem("nh-" + k, JSON.stringify(v)) } catch (e) {} }
  };

  // Все настройки пользователя
  const st = {
    lang: LS.get("lang", "en"),
    sound: LS.get("sound", false),   // звук выключен по умолчанию
    slow: LS.get("slow", false),
    rep: LS.get("rep", true),        // повторять слово после верного ответа
    auto: LS.get("auto", true),
    think: LS.get("think", false),   // прятать варианты, пока не нажмёшь
    romaji: LS.get("romaji", false),
    trans: LS.get("trans", false),
    roundBy: LS.get("roundBy", "count"), // длина раунда: count (вопросы) или time (минуты)    // показывать перевод под японским словом (Диктант, Кандзи)
    theme: LS.get("theme", "auto"),  // auto берёт тему из системы
    accent: LS.get("accent", "shu"),
    name: LS.get("name", "")
  };
  const LANGS = ["en", "uk", "es"];
  // Языки кандзи вместо флагов, как пишут сами японцы: 日 Япония, 英 Британия, 宇 Украина (宇克蘭), 西 Испания (西班牙)
  const FLAG = {jp: "日", en: "英", uk: "宇", es: "西"};
  if (!LANGS.includes(st.lang)) st.lang = "en";

  const T = window.NH_STRINGS;
  const t = k => T[st.lang][k] ?? T.en[k] ?? k;
  const mean = w => w[1][st.lang] ?? w[1].en;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a };
  // Украинское множественное число: 1 набір, 3 набори, 5 наборів
  const plural = (n, one, few, many) => n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many;

  // Тема и цвет акцента (традиционные японские цвета)
  const ACCENTS = [["shu", "朱", "#c8372d"], ["ai", "藍", "#2b4b8c"], ["matcha", "抹茶", "#5b7f2a"], ["sakura", "桜", "#c2456f"], ["yamabuki", "山吹", "#b7791f"], ["murasaki", "紫", "#6b3fa0"]];
  function applyTheme() {
    const r = document.documentElement;
    if (st.theme === "auto") r.removeAttribute("data-theme"); else r.setAttribute("data-theme", st.theme);
    if (st.accent === "shu") r.removeAttribute("data-accent"); else r.setAttribute("data-accent", st.accent);
  }
  applyTheme();

  // Иконки (SVG, чтобы не превращались в эмодзи на телефонах)
  const svg = (d, w = 2) => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const ICON = {
    speaker: svg('<path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>'),
    mute: svg('<path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M17 9l5 6M22 9l-5 6"/>'),
    restart: svg('<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>'),
    sliders: svg('<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>'),
    arrow: svg('<path d="M5 12h13M13 6l6 6-6 6"/>', 2.5)
  };

  // Кана → ромадзи (Хэпберн, долгие гласные с чертой: ō, ū)
  const RO = {"あ":"a","い":"i","う":"u","え":"e","お":"o","か":"ka","き":"ki","く":"ku","け":"ke","こ":"ko","が":"ga","ぎ":"gi","ぐ":"gu","げ":"ge","ご":"go",
    "さ":"sa","し":"shi","す":"su","せ":"se","そ":"so","ざ":"za","じ":"ji","ず":"zu","ぜ":"ze","ぞ":"zo","た":"ta","ち":"chi","つ":"tsu","て":"te","と":"to",
    "だ":"da","ぢ":"ji","づ":"zu","で":"de","ど":"do","な":"na","に":"ni","ぬ":"nu","ね":"ne","の":"no","は":"ha","ひ":"hi","ふ":"fu","へ":"he","ほ":"ho",
    "ば":"ba","び":"bi","ぶ":"bu","べ":"be","ぼ":"bo","ぱ":"pa","ぴ":"pi","ぷ":"pu","ぺ":"pe","ぽ":"po","ま":"ma","み":"mi","む":"mu","め":"me","も":"mo",
    "や":"ya","ゆ":"yu","よ":"yo","ら":"ra","り":"ri","る":"ru","れ":"re","ろ":"ro","わ":"wa","を":"o","ん":"n"};
  const SMALL = {"ゃ":"a","ゅ":"u","ょ":"o"}, MAC = {a: "ā", i: "ī", u: "ū", e: "ē", o: "ō"};
  function toRomaji(text) {
    if (/^(こんにちは|こんばんは)$/.test(text)) return toRomaji(text.slice(0, -1)) + "wa";
    const h = String(text).replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
    let out = "";
    for (let i = 0; i < h.length; i++) {
      const c = h[i], n = h[i + 1];
      if (c === "っ") { const nx = RO[n] || ""; out += nx.startsWith("ch") ? "t" : nx[0] || ""; continue }
      if (c === "ー") { const v = out.slice(-1); if (MAC[v]) out = out.slice(0, -1) + MAC[v]; continue }
      if (SMALL[n] && RO[c]) { const b = RO[c]; out += (/^(shi|chi|ji)$/.test(b) ? b.slice(0, -1) : b.slice(0, -1) + "y") + SMALL[n]; i++; continue }
      // ファ フィ チェ ティ в заимствованных словах: согласная + маленькая гласная
      const sv = {"ぁ":"a","ぃ":"i","ぅ":"u","ぇ":"e","ぉ":"o"}[n];
      if (sv && RO[c]) { out += (c === "う" ? "w" : RO[c].replace(/[aiueo]$/, "")) + sv; i++; continue }
      if (c === "ん" && n && /^[aiueoy]/.test(RO[n] || "")) { out += "n'"; continue }
      if ((c === "う" && /[ou]$/.test(out)) || (c === "お" && /o$/.test(out))) { out = out.slice(0, -1) + MAC[out.slice(-1)]; continue }
      out += RO[c] != null ? RO[c] : c;
    }
    return out;
  }
  // Подсказка ромадзи под японским текстом: только если включена и текст целиком кана
  const ro = (text, cls = "ro") => st.romaji && /^[぀-ヿ ー]+$/.test(text) ? `<span class="${cls}">${esc(toRomaji(text))}</span>` : "";

  // Озвучка: лучший японский голос устройства по очкам, можно выбрать вручную в настройках
  let voice = null, voices = [];
  const vScore = v => {
    // на iPhone улучшенный голос часто называется так же («Kyoko»), отличие только в voiceURI (…enhanced… / …premium…)
    const n = v.name + " " + (v.voiceURI || ""); let s = 0;
    if (/natural|neural|online/i.test(n)) s += 50;
    if (/premium|enhanced|улучш|высок/i.test(n)) s += 40;
    if (/google/i.test(n)) s += 30;
    if (/nanami|keita|aoi|daichi|mayu|naoki|shiori/i.test(n)) s += 20;
    if (/kyoko|otoya|o-ren|hattori/i.test(n)) s += 10;
    if (/haruka|ayumi|ichiro|sayaka|desktop|compact/i.test(n)) s -= 20;
    if (v.localService === false) s += 5;
    return s;
  };
  // Качество голоса по имени и voiceURI: на iPhone улучшенный голос называется так же («Kyoko»)
  const vQuality = v => { const n = v.name + " " + (v.voiceURI || ""); return /premium/i.test(n) ? "Premium" : /enhanced|улучш/i.test(n) ? "Enhanced" : /compact/i.test(n) ? "Basic" : "" };
  const canSpeak = "speechSynthesis" in window;
  function pickVoice() {
    if (!canSpeak) return;
    // Safari на iPhone иногда отдаёт один и тот же голос дважды: оставляем по одному на имя и качество
    const seen = new Set();
    voices = speechSynthesis.getVoices().filter(x => /^ja/i.test(x.lang)).sort((a, b) => vScore(b) - vScore(a))
      .filter(v => { const k = v.name + "|" + vQuality(v); if (seen.has(k) || seen.has(v.voiceURI)) return false; seen.add(k); seen.add(v.voiceURI); return true });
    const want = LS.get("voice", "");
    voice = voices.find(v => v.voiceURI === want) || voices[0] || null;
  }
  // Браузер отдаёт список голосов не сразу: пока его нет, первая фраза ждёт (до 1.5 с), а не читается системным голосом
  let pending = null, waited = false;
  const flush = () => { if (pending) { const p = pending; pending = null; utter(...p) } };
  if (canSpeak) { pickVoice(); speechSynthesis.onvoiceschanged = () => { pickVoice(); flush() } }
  // iPhone (Safari) пускает речь только если первая фраза прозвучала прямо по нажатию пользователя.
  // Поэтому при первом касании говорим пустую тихую фразу: дальше речь разрешена и по таймеру.
  const iOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  // iPhone после блокировки экрана или возврата во вкладку часто «залипает»: речь висит на паузе или очередь занята,
  // и дальше не звучит ничего. Поэтому: каждый раз при возвращении на страницу чистим очередь и заново ждём касания,
  // перед каждой фразой снимаем паузу, а если фраза не началась за 1.2 с, сбрасываем движок и говорим её ещё раз.
  let unlocked = false;
  const unlock = () => {
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(" "); u.volume = 0; speechSynthesis.speak(u) } catch (e) {}
    unlocked = true; pickVoice(); removeEventListener("pointerdown", unlock, true); removeEventListener("keydown", unlock, true);
  };
  const arm = () => { if (!canSpeak) return; unlocked = false; addEventListener("pointerdown", unlock, true); addEventListener("keydown", unlock, true) };
  if (canSpeak) {
    arm();
    addEventListener("pageshow", e => { if (e.persisted) { try { speechSynthesis.cancel() } catch (x) {} arm() } });
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") { try { speechSynthesis.cancel() } catch (x) {} arm() } });
  }
  function utter(s, slow, retry) {
    try {
      // iPhone: cancel прямо перед speak иногда глотает фразу, поэтому отменяем только если что-то звучит
      if (speechSynthesis.speaking || speechSynthesis.pending) speechSynthesis.cancel();
      if (speechSynthesis.paused) speechSynthesis.resume();
      const u = new SpeechSynthesisUtterance(s); u.lang = "ja-JP"; if (voice) u.voice = voice; u.rate = st.slow || slow ? .5 : .9;
      let started = false; u.onstart = () => { started = true };
      // выбранный голос пропал из телефона (например, удалили улучшенный): говорим голосом по умолчанию
      u.onerror = e => { u.done = true; if (!started && !retry && e.error !== "interrupted" && e.error !== "canceled") { voice = null; utter(s, slow, true) } };
      speechSynthesis.speak(u);
      if (!retry) setTimeout(() => { if (!started && !u.done) { try { speechSynthesis.cancel(); speechSynthesis.resume() } catch (x) {} utter(s, slow, true) } }, 1500);
      u.onend = () => { u.done = true };
    } catch (e) {}
  }
  // force: даже если звук выключен (кнопка «прослушать»); slow: эту фразу медленно
  function speak(s, force, slow) {
    if ((!st.sound && !force) || !canSpeak) return;
    if (!voice) pickVoice();
    if (!voice && !waited && !iOS) { pending = [s, slow]; setTimeout(() => { waited = true; flush() }, 1500); return }
    utter(s, slow);
  }
  const say = (w, force) => speak(w[3] || w[0], force);
  const setVoice = uri => { voice = voices.find(v => v.voiceURI === uri) || voice; LS.set("voice", uri) };
  const hush = () => { if (canSpeak) speechSynthesis.cancel() };

  // Версия сайта мелко внизу каждой страницы: видно, долетело ли обновление
  // Режим проверки: под вопросом видно, какой сценарий ловушек выпал. Включается 5 кликами по 注 (см. ui.js)
  st.debug = LS.get("debug", false);
  const ver = () => {
    if (document.getElementById("ver")) return;
    const v = document.createElement("div"); v.id = "ver"; v.textContent = "v" + VERSION; document.body.appendChild(v);
  };
  const tag = () => ""; // подпись сценария ловушек (soft, mirror…) была для отладки, пользователю не нужна
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", ver) : ver();

  // Счётчик заходов GoatCounter (без кук и имён): haematospiza.goatcounter.com. Только на живом сайте, локальные проверки не считаем
  if (location.hostname === "haematospiza.github.io") {
    const g = document.createElement("script"); g.async = true; g.src = "https://gc.zgo.at/count.js";
    g.dataset.goatcounter = "https://haematospiza.goatcounter.com/count"; document.head.appendChild(g);
  }

  // Сайт хранит свои файлы на устройстве (sw.js в корне): открывается при плохой связи и без интернета
  try { sessionStorage.removeItem("nh-reloaded") } catch (e) {}
  const root = (document.currentScript && document.currentScript.src || "").replace(/js\/core\.js.*$/, "");
  if ("serviceWorker" in navigator && root && (location.protocol === "https:" || location.hostname === "localhost")) navigator.serviceWorker.register(root + "sw.js?v=" + VERSION).catch(() => {});

  window.NH = {VERSION, LS, st, LANGS, FLAG, T, t, mean, esc, shuffle, plural, tag, ACCENTS, applyTheme, ICON, SPK: ICON.speaker, toRomaji, ro,
    speak, say, hush, setVoice, vQuality, voices: () => voices, voice: () => voice};
})();
