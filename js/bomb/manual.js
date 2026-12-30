// Kılavuz sayfası: içeriği oyunla aynı kural dosyasından üretir.
import { WIRE, WIRE_RULES, SYMBOLS, COLUMNS, HOLD_RULES, STRIP, CODE } from './rules.js';
import { h, svg } from '../core/ui.js';
const dot = (c) => h('span.dot', { style: { background: WIRE[c][1] } });
const rules = (list) => h('ol.rules', {}, list.map(([t, d]) => h('li', {}, h('div', {}, t + ':', h('b', {}, d)))));
const sec = (id, title, ask, ...kids) => h('section', { id }, h('h2', {}, title), h('p.ask', {}, 'Sor: ' + ask), kids);
document.getElementById('main').append(
  h('section', { id: 'genel' }, h('h2', {}, 'Önce bunları öğren'), h('ul', { style: { 'margin-top': '10px' } }, ['Seri numarasının son rakamı tek mi, çift mi? (0 çifttir)', 'Üst şeritte kaç pil var?', '3 hatada bomba patlar.'].map((t) => h('li', {}, '• ' + t)))),
  sec('kablo', 'Renkli Kablolar', 'Kaç kablo var? Yukarıdan aşağı renkleri say.', h('p', {}, 'Yalnızca bir kablo kesilir. İlk uyan kuralı uygula.'), Object.entries(WIRE_RULES).map(([n, r]) => [h('h3', {}, n + ' kablo'), rules(r.map((x) => [x.t, x.d]))])),
  sec('sembol', 'Sembol Sırası', 'Dört sembolü tarif et.', h('p', { style: { 'margin-bottom': '10px' } }, 'Dördünün birden bulunduğu sütunu bul. Yukarıdan aşağı sırayla bastır.'), h('div.cols', {}, COLUMNS.map((c) => h('ul', {}, c.map((x) => h('li', {}, svg(SYMBOLS[x]))))))),
  sec('dugme', 'Basılı Tutma Butonu', 'Düğme ne renk, üstünde ne yazıyor?', h('p', { style: { 'margin-bottom': '10px' } }, 'İlk uyan kuralı uygula.'), rules(HOLD_RULES.map((r) => [r.t, r.hold ? 'BASILI TUT' : 'Bas ve hemen bırak'])),
    h('h3', {}, 'Basılı tutuyorsa: şerit ne renk yandı?'), h('table', {}, Object.entries(STRIP).map(([c, d]) => h('tr', {}, h('td', {}, dot(c), WIRE[c][0]), h('td', { style: { 'font-size': '18px' } }, `Sayaçta ${d} görünürken bırak`))))),
  sec('sifre', 'Renkli Şifre', 'Dört ışığın rengini soldan sağa say.', h('table', {}, h('tr', {}, h('th', {}, 'Renk'), h('th', {}, 'Seri sonu çift'), h('th', {}, 'Seri sonu tek')), Object.entries(CODE).map(([c, [a, b]]) => h('tr', {}, h('td', {}, dot(c), WIRE[c][0]), h('td', {}, a), h('td', {}, b)))), h('p.ask', {}, '3 veya 4 pil varsa şifreyi tersten gir!')));
document.getElementById('nav').append(...[['kablo', 'Kablolar'], ['sembol', 'Semboller'], ['dugme', 'Buton'], ['sifre', 'Şifre']].map(([i, t]) => h('a', { href: '#' + i }, t)));
document.getElementById('print').onclick = () => print();
document.getElementById('save').onclick = async () => {
  const css = (await (await fetch('./css/kilavuz.css')).text()).replace(/@font-face[^}]*}/g, ''), d = document.documentElement.cloneNode(true);
  d.querySelectorAll('script, link, .tools, noscript').forEach((x) => x.remove()); d.querySelector('head').append(h('style', {}, css));
  const a = h('a', { href: URL.createObjectURL(new Blob(['<!DOCTYPE html>' + d.outerHTML], { type: 'text/html' })), download: 'bomba-imha-kilavuzu.html' }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
};
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
