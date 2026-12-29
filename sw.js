// 日本語 · сервис-воркер: сайт хранит свои файлы на устройстве.
// Сначала всегда пробуем сеть (чтобы обновления приходили сразу), а если сети нет или она висит дольше 4 секунд,
// отдаём сохранённую копию. Так сайт открывается при плохой связи, без интернета и после выгрузки вкладки.
const CACHE = "nihongo";

// Сразу при установке кладём все страницы и файлы, чтобы без сети открывался и режим, где ещё не был
const PAGES = ["./", "quiz/", "kana/", "type/", "kanji/", "numbers/", "match/", "blitz/", "survival/", "where/", "verbs/", "particles/", "write/"];
const FILES = ["config.js", "manifest.webmanifest", "img/icon.svg", "img/apple-touch-icon.png", "css/site.css", "data/words.js", "data/kanji.js", "data/kana.js", "data/grammar.js", "data/strokes.js",
  ...["strings", "core", "mysets", "memory", "sync", "sets", "ui", "round", "arcade", "home", "romaji"].map(f => "js/" + f + ".js")];
// Версия сайта = ?v=… у самого sw.js (core.js регистрирует sw.js?v=VERSION). Файлы с ?v=этой версии не меняются,
// поэтому их отдаём сразу из кэша, без сети: переход между страницами и возврат на главную мгновенные.
// Страницы (HTML) по-прежнему сначала из сети, чтобы новая версия приходила сразу.
const V = new URL(location.href).searchParams.get("v") || "";
const ver = u => { const x = new URL(u, location); x.search = "?v=" + V; return x.href };
const plain = url => { const u = new URL(url); u.search = ""; return u.href };
self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => Promise.all([
    ...[...PAGES, ...PAGES.map(p => p + "index.html")].map(u => fetch(new Request(u, {cache: "reload"})).then(r => r.ok && c.put(plain(new URL(u, location).href), r)).catch(() => {})),
    ...FILES.map(u => fetch(new Request(ver(u), {cache: "reload"})).then(r => r.ok && c.put(ver(u), r)).catch(() => {}))
  ])));
});
// копии файлов от прошлых версий больше не нужны
self.addEventListener("activate", e => e.waitUntil(caches.open(CACHE)
  .then(c => c.keys().then(ks => Promise.all(ks.filter(r => { const q = new URL(r.url).searchParams.get("v"); return new URL(r.url).search && q !== V }).map(r => c.delete(r)))))
  .then(() => self.clients.claim())));

self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return; // Supabase и прочее не трогаем
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const fixed = V && url.searchParams.get("v") === V;
    if (fixed) { const hit = await cache.match(req.url); if (hit) return hit } // файл этой версии уже есть: без сети
    try {
      // страницы всегда сверяем с сервером (no-cache: если не менялась, ответ 304 и почти ничего не качаем).
      // Без этого телефон до 10 минут показывал старую страницу из HTTP-кэша GitHub Pages и не видел новую версию.
      const res = await Promise.race([fetch(fixed ? req : req.url, fixed ? undefined : {cache: "no-cache", credentials: "same-origin"}), new Promise((_, no) => setTimeout(no, 4000))]);
      if (res.ok) cache.put(fixed ? req.url : plain(req.url), res.clone());
      return res;
    } catch (err) {
      return (await cache.match(req.url)) || (await cache.match(plain(req.url))) || (await cache.match(req, {ignoreSearch: true})) || Response.error();
    }
  })());
});
