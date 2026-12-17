// 日本語 · сервис-воркер: сайт хранит свои файлы на устройстве.
// Сначала всегда пробуем сеть (чтобы обновления приходили сразу), а если сети нет или она висит дольше 4 секунд,
// отдаём сохранённую копию. Так сайт открывается при плохой связи, без интернета и после выгрузки вкладки.
const CACHE = "nihongo";

// Сразу при установке кладём все страницы и файлы, чтобы без сети открывался и режим, где ещё не был
const PAGES = ["./", "quiz/", "kana/", "type/", "kanji/", "numbers/", "match/", "blitz/", "survival/", "where/", "verbs/", "particles/", "write/"];
const FILES = ["config.js", "manifest.webmanifest", "img/icon.svg", "img/apple-touch-icon.png", "css/site.css", "data/words.js", "data/kanji.js", "data/kana.js", "data/grammar.js", "data/strokes.js",
  ...["strings", "core", "memory", "sync", "ui", "round", "arcade", "home", "romaji"].map(f => "js/" + f + ".js")];
// Каждая версия сайта регистрирует sw.js?v=… заново (см. core.js), поэтому установка проходит при каждом обновлении
// и перекладывает все файлы свежими, мимо HTTP-кэша. Без сети тогда открывается любая страница новой версии.
self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => Promise.all([...PAGES, ...PAGES.map(p => p + "index.html"), ...FILES]
    .map(u => fetch(new Request(u, {cache: "reload"})).then(r => r.ok && c.put(key(new URL(u, location).href), r)).catch(() => {})))));
});
// старые копии с ?v=… от прошлых версий больше не нужны
self.addEventListener("activate", e => e.waitUntil(caches.open(CACHE)
  .then(c => c.keys().then(ks => Promise.all(ks.filter(r => new URL(r.url).search).map(r => c.delete(r)))))
  .then(() => self.clients.claim())));

// Ключ без ?v=…: у каждого файла одна копия, последняя скачанная. Раньше копии копились по версиям,
// и без сети могла достаться старая версия скрипта к новой странице.
const key = url => { const u = new URL(url); u.search = ""; return u.href };

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return; // Supabase и прочее не трогаем
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await Promise.race([fetch(req), new Promise((_, no) => setTimeout(no, 4000))]);
      if (res.ok) cache.put(key(req.url), res.clone());
      return res;
    } catch (err) {
      return (await cache.match(key(req.url))) || (await cache.match(req, {ignoreSearch: true})) || Response.error();
    }
  })());
});
