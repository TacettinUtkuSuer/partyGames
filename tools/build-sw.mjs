// Önbelleğe alınacak dosyaları tarar, içerik özetinden sürüm üretir ve sw.js yazar.
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url)), out = [];
const walk = (d) => { for (const f of readdirSync(root + d).sort()) { const p = d + f; if (statSync(root + p).isDirectory()) walk(p + '/'); else if (!/\.txt$/.test(f)) out.push(p); } };
['css/', 'data/', 'fonts/', 'icons/', 'js/', 'vendor/'].forEach(walk);
out.push('index.html', 'kilavuz.html', 'manifest.webmanifest');
const tpl = `const CACHE = 'pg-VERSION';
const FILES = LIST;
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['./', ...FILES].map((f) => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('pg-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('message', (e) => { if (e.data === 'skip') self.skipWaiting(); });
// Önce önbellek: çevrimdışı ve sıfır bekleme. Yeni sürüm arka planda kurulur.
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then((c) => c.match(e.request, { ignoreSearch: true })).then((r) => r || fetch(e.request)));
});
`;
const v = createHash('sha256').update(tpl); for (const f of out) v.update(f).update(readFileSync(root + f));
const ver = v.digest('hex').slice(0, 10);
writeFileSync(root + 'sw.js', '// tools/build-sw.mjs tarafından üretilir, elle düzenleme.\n' + tpl.replace('VERSION', ver).replace('LIST', JSON.stringify(out.map((f) => './' + f), null, 1)));
console.log('sw.js', ver, out.length + ' dosya');
