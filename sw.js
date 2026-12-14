// 日本語 · сервис-воркер: сайт хранит свои файлы на устройстве.
// Сначала всегда пробуем сеть (чтобы обновления приходили сразу), а если сети нет или она висит дольше 4 секунд,
// отдаём сохранённую копию. Так сайт открывается при плохой связи, без интернета и после выгрузки вкладки.
const CACHE = "nihongo";

// Сразу при установке кладём все страницы и файлы, чтобы без сети открывался и режим, где ещё не был
const PAGES = ["./", "quiz/", "kana/", "type/", "kanji/", "numbers/", "match/", "blitz/", "survival/", "where/"];
const FILES = ["config.js", "manifest.webmanifest", "img/icon.svg", "img/apple-touch-icon.png", "css/site.css", "data/words.js", "data/kanji.js", "data/kana.js",
  ...["strings", "core", "memory", "sync", "ui", "round", "arcade", "home", "romaji"].map(f => "js/" + f + ".js")];
self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => Promise.all([...PAGES, ...PAGES.map(p => p + "index.html"), ...FILES].map(u => c.add(u).catch(() => {})))));
});
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return; // Supabase и прочее не трогаем
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const fromCache = () => cache.match(req, {ignoreSearch: true}); // ?v=… не важен для запасной копии
    try {
      const res = await Promise.race([fetch(req), new Promise((_, no) => setTimeout(no, 4000))]);
      if (res.ok) cache.put(req, res.clone());
      return res;
    } catch (err) {
      return (await fromCache()) || Response.error();
    }
  })());
});
