// tools/build-sw.mjs tarafından üretilir, elle düzenleme.
const CACHE = 'pg-9942e1f268';
const FILES = [
 "./css/kilavuz.css",
 "./css/style.css",
 "./data/dalgaboyu.js",
 "./data/encokkim.js",
 "./data/gorevler.js",
 "./data/ihale.js",
 "./data/siralama.js",
 "./data/temalar.js",
 "./fonts/outfit-latin-ext-wght-normal.woff2",
 "./fonts/outfit-latin-wght-normal.woff2",
 "./fonts/rubik-latin-ext-wght-normal.woff2",
 "./fonts/rubik-latin-wght-normal.woff2",
 "./icons/icon-192.png",
 "./icons/icon-512.png",
 "./icons/icon.svg",
 "./icons/maskable-512.png",
 "./js/bomb/manual.js",
 "./js/bomb/rules.js",
 "./js/core/arcade.js",
 "./js/core/audio.js",
 "./js/core/chaos.js",
 "./js/core/deck.js",
 "./js/core/fx.js",
 "./js/core/input.js",
 "./js/core/night.js",
 "./js/core/pass.js",
 "./js/core/peek.js",
 "./js/core/platform.js",
 "./js/core/players.js",
 "./js/core/store.js",
 "./js/core/tour.js",
 "./js/core/ui.js",
 "./js/games/bomba.js",
 "./js/games/cift.js",
 "./js/games/dalgaboyu.js",
 "./js/games/encokkim.js",
 "./js/games/ihale.js",
 "./js/games/imha.js",
 "./js/games/jackpot.js",
 "./js/games/kirmizi.js",
 "./js/games/klasik.js",
 "./js/games/kor.js",
 "./js/games/patates.js",
 "./js/games/refleks.js",
 "./js/games/ritim.js",
 "./js/games/siralama.js",
 "./js/games/stroop.js",
 "./js/icons.js",
 "./js/main.js",
 "./js/registry.js",
 "./vendor/qrcode.mjs",
 "./index.html",
 "./kilavuz.html",
 "./manifest.webmanifest"
];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['./', ...FILES].map((f) => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('pg-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('message', (e) => { if (e.data === 'skip') self.skipWaiting(); });
// Önce önbellek: çevrimdışı ve sıfır bekleme. Yeni sürüm arka planda kurulur.
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then((c) => c.match(e.request, { ignoreSearch: true })).then((r) => r || fetch(e.request)));
});
