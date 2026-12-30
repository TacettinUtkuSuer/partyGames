// Kalıcı Akıllı Torba: deste bitmeden kart tekrar gelmez (sayfa yenilense bile).
import { store, settings, shuffle } from './store.js';
import { THEMES, MODES } from '../../data/temalar.js';
import { h, modal, toast, segmented, svg } from './ui.js';

const hash = (s) => { let x = 5381; for (const c of s) x = ((x * 33) ^ c.codePointAt(0)) >>> 0; return x.toString(36); };
// data: { tema: [[...alanlar], ...] }
export function buildCards(game, data) {
  const out = [];
  for (const [theme, rows] of Object.entries(data)) for (const f of rows) out.push({ id: game + ':' + hash(f.join('|')), theme, f });
  for (const f of store.get('custom', {})[game] || []) out.push({ id: game + ':' + hash('oz|' + f.join('|')), theme: 'ozel', f });
  return out;
}
export function createDeck(game, data) {
  let bag = [], hist = [], at = -1;
  const marks = () => store.get('played', {}), banned = () => new Set(store.get('banned', []));
  const pool = () => {
    const mode = settings.get('deckMode'), off = settings.get('themesOff'), ban = banned(), mix = settings.get('mixCustom');
    return buildCards(game, data).filter((c) => !ban.has(c.id) && (mode === 'ozel' ? c.theme === 'ozel' : c.theme === 'ozel' ? mix : MODES[mode].themes.includes(c.theme) && !off.includes(c.theme)));
  };
  const left = () => { const p = new Set(marks()[game] || []); return pool().filter((c) => !p.has(c.id)); };
  const refill = () => { bag = shuffle(left()); };
  const deck = {
    game, get left() { return bag.length; }, get total() { return pool().length; },
    current: () => hist[at] || null,
    next() {
      if (at < hist.length - 1) return hist[++at];
      const c = bag.pop(); if (!c) return null;
      store.set('played', { ...marks(), [game]: [...(marks()[game] || []), c.id] });
      hist.push(c); at = hist.length - 1; return c;
    },
    canBack: () => at > 0,
    back() { if (at > 0) at--; return hist[at] || null; },
    ban() { const c = hist[at]; if (!c) return; store.set('banned', [...store.get('banned', []), c.id]); hist.splice(at, 1); at = hist.length - 1; bag = bag.filter((x) => x.id !== c.id); },
    reset() { const ids = new Set(pool().map((c) => c.id)); store.set('played', { ...marks(), [game]: (marks()[game] || []).filter((id) => !ids.has(id)) }); refill(); },
    refill,
  };
  refill(); return deck;
}
export const themeOf = (c) => THEMES[c.theme];
export const themeTag = (c) => h('span.theme', { style: { '--tc': themeOf(c).color } }, `${themeOf(c).icon} ${themeOf(c).name}`);

export function deckModal(onchange) {
  let dirty = false; const ch = () => { dirty = true; };
  const items = Object.entries(MODES).map(([k, m]) => h('button.modebtn', { 'aria-pressed': String(settings.get('deckMode') === k), style: { '--tc': m.color }, onclick: (e) => { settings.set('deckMode', k); ch(); items.forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); } }, h('span', {}, m.icon), h('b', {}, m.name), h('small', {}, m.desc)));
  modal({ title: 'Deste seç', body: [h('div.modes', {}, items), segmented([[true, 'Karışsın'], [false, 'Karışmasın']], settings.get('mixCustom'), (v) => { settings.set('mixCustom', v); ch(); }, 'Özel kartlarımız diğer destelere')], onclose: () => dirty && onchange?.() });
}
// Sosyal oyunların alt şeridi: deste, önceki kart, beğenmedim.
export function deckBar(deck, { onback, onskip, onchange }) {
  const m = MODES[settings.get('deckMode')];
  return h('div.deckbar.no-tap', {},
    h('button.btn.ghost', { onclick: () => deckModal(() => { deck.refill(); onchange(); }) }, `${m.icon} ${m.name}`, h('small', {}, `${deck.left} kart kaldı`)),
    h('button.btn.ghost', { disabled: !deck.canBack(), onclick: onback }, '↩ Önceki kart'),
    h('button.btn.ghost', { onclick: () => { deck.ban(); toast('Bu kart bir daha çıkmayacak.'); onskip(); } }, '👎 Bir daha çıkmasın'));
}
export function emptyDeck(ctx, deck, again) {
  ctx.setActive(false); ctx.setAction(null);
  const zero = deck.total === 0;
  ctx.show('center', h('div.word', {}, zero ? 'Bu deste boş' : 'Deste bitti!'), h('p.res-sub', {}, zero ? 'Başka bir deste seç, ayarlardan kapalı temaları aç ya da özel kart ekle.' : 'Bu destedeki tüm kartları oynadınız.'),
    zero ? h('button.bigbtn', { 'data-primary': true, onclick: () => deckModal(() => { deck.refill(); again(); }) }, 'DESTE SEÇ')
      : [h('button.bigbtn', { 'data-primary': true, onclick: () => { deck.reset(); again(); } }, 'DESTEYİ SIFIRLA'), h('button.btn.ghost', { onclick: () => deckModal(() => { deck.refill(); again(); }) }, 'Başka deste seç')]);
}

// ---- Özel Deste editörü ----
const KINDS = {
  encokkim: { name: 'En Çok Kim?', fields: [['Soru', 'Gruptan en çok kim geç kalır?']] },
  ihale: { name: 'Say O Zaman!', fields: [['Kategori', 'Bizim grubun gittiği mekânlar']] , extra: 'orta' },
  siralama: { name: 'Sıralama Kaosu', fields: [['Senaryo', 'Tatil evinde nasıl bir misafirsin?'], ['1 ne demek?', 'Bulaşığı ben yıkarım'], ['10 ne demek?', 'Havluyu da ben çaldım']] },
  dalgaboyu: { name: 'Dalgaboyu', fields: [['Sol uç', 'Bizim grubun en sakini'], ['Sağ uç', 'Bizim grubun en delisi']] },
};
export function customModal() {
  let kind = 'encokkim'; const form = h('form.custom-form'), list = h('div.clist');
  const data = () => store.get('custom', {});
  const draw = () => {
    const K = KINDS[kind], inputs = K.fields.map(([l, ph]) => h('input.text', { type: 'text', maxlength: 140, placeholder: 'Örn. ' + ph, 'aria-label': l, autocomplete: 'off' }));
    let diff = 'orta';
    form.textContent = ''; form.append(...inputs.map((i, n) => h('label.field', {}, h('span.field-label', {}, K.fields[n][0]), i)));
    if (K.extra) form.append(segmented([['kolay', 'Kolay'], ['orta', 'Orta'], ['zor', 'Zor']], diff, (v) => { diff = v; }, 'Zorluk'));
    form.append(h('button.btn.main', { type: 'submit' }, 'Kartı ekle'));
    form.onsubmit = (e) => { e.preventDefault(); const v = inputs.map((i) => i.value.replace(/\s+/g, ' ').trim()); if (v.some((x) => !x)) { toast('Boş alan kaldı.'); return; }
      store.set('custom', { ...data(), [kind]: [...(data()[kind] || []), K.extra ? [...v, diff] : v] }); draw(); if (matchMedia('(pointer: fine)').matches) form.querySelector('input').focus(); };
    const l = data()[kind] || [];
    list.textContent = ''; list.append(...(l.length ? l.map((c, i) => h('div.crow', {}, h('span', {}, c.join(' · ')), h('button.mini.del', { 'aria-label': 'Kartı sil', onclick: () => { store.set('custom', { ...data(), [kind]: l.filter((_, j) => j !== i) }); draw(); } }, '✕'))).reverse() : [h('p.muted', {}, 'Bu oyun için özel kart yok. Grubun iç şakalarını ekle.')]));
  };
  draw();
  modal({ title: 'Özel Deste', body: [segmented(Object.entries(KINDS).map(([k, v]) => [k, v.name]), kind, (v) => { kind = v; draw(); }), form, list] });
}
