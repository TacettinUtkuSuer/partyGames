// Gecenin kayıtları: tek olay listesi. Rekorlar ve unvanlar bu listeden hesaplanır.
import { store, settings, shuffle, pick } from './store.js';
import { h, modal, confirmBox, playerChip, toast } from './ui.js';
import { players } from './players.js';
import { confetti } from './fx.js';
import { sfx } from './audio.js';
import { TASKS, DRINKS, WATER, TITLES, FALLBACK_TITLES } from '../../data/gorevler.js';

const get = () => store.get('night', { start: Date.now(), last: Date.now(), ev: [] });
const put = (n) => store.set('night', { ...n, last: Date.now(), ev: n.ev.slice(-4000) });
export const night = {
  events: () => get().ev,
  log(p, k, v = 1) { const e = { p: p?.id || null, k, v }, n = get(); n.ev = [...n.ev, e]; put(n); return e; },
  touch: () => put(get()),
  remove(e) { const n = get(); n.ev = n.ev.filter((x) => x !== e); put(n); },
  top(k, lower, n = 5) { return get().ev.filter((e) => e.k === k).sort((a, b) => (lower ? a.v - b.v : b.v - a.v)).slice(0, n); },
  reset: () => store.set('night', { start: Date.now(), last: Date.now(), ev: [] }),
  stale: () => { const n = get(); return n.ev.length > 0 && Date.now() - n.last > 14 * 3600e3; },
};
export const nameOf = (id) => { const p = players.byId(id); return p ? `${p.emoji} ${p.name}` : id ? 'Eski oyuncu' : '👤 Misafir'; };

// ---- Ceza / görev ----
let served = 0;
export function getPenalty(p) {
  const mode = settings.get('penalty');
  if (mode === 'kapali') return null;
  if (p) night.log(p, 'ceza');
  if (mode === 'icki') {
    served++;
    if (served % 5 === 0) return { icon: '💧', text: pick(WATER) };
    if (!p?.dry) return { icon: '🍺', text: pick(DRINKS) };
  }
  return { icon: '🎭', text: pick(TASKS) };
}
export const penaltyNode = (p, who) => { const c = getPenalty(p); return c && h('div.penalty', {}, h('span', {}, c.icon), h('b', {}, who === false || !p ? c.text : `${p.name}: ${c.text}`)); };

// ---- Gecenin Özeti ----
export function titles() {
  const ev = get().ev, out = new Map();
  for (const t of TITLES) {
    const agg = {};
    for (const e of ev) {
      if (!e.p || !players.byId(e.p) || !t.keys.includes(e.k)) continue;
      const a = agg[e.p];
      agg[e.p] = a === undefined ? e.v : t.mode === 'min' ? Math.min(a, e.v) : t.mode === 'max' ? Math.max(a, e.v) : a + e.v;
    }
    const rank = Object.entries(agg).filter(([, v]) => t.mode === 'min' || v > 0).sort((a, b) => (t.mode === 'min' ? a[1] - b[1] : b[1] - a[1]));
    if (rank.length) { const [id, v] = rank[0]; if (!out.has(id)) out.set(id, []); out.get(id).push({ ...t, v }); }
  }
  return out;
}
export function summaryModal() {
  const all = players.all(), t = titles(), spare = shuffle(FALLBACK_TITLES);
  const rows = all.map((p, i) => { const mine = t.get(p.id) || [];
    return h('div.sumcard', { style: { '--pc': p.color } }, h('div.sum-emoji', {}, p.emoji), h('b.sum-name', {}, p.name),
      (mine.length ? mine.slice(0, 3) : [{ icon: '🎟️', title: spare[i % spare.length] }]).map((x) => h('div.sum-title', {}, `${x.icon} ${x.title}`, x.show && h('small', {}, x.show(x.v))))); });
  const none = !night.events().length;
  const m = modal({ title: 'Gecenin Özeti', cls: 'wide', body: [
    !all.length ? h('p.big-muted', {}, 'Unvan dağıtmak için önce Gecenin Oyuncuları\'nı ekleyin.') : none ? h('p.big-muted', {}, 'Henüz oynanmış tur yok. Birkaç oyundan sonra unvanlar burada.') : h('div.sumgrid', {}, rows),
    h('div.row', {}, h('button.btn.ghost', { onclick: () => confirmBox('Yeni gece başlasın mı?', 'Rekorlar ve unvanlar sıfırlanır. Oyuncular ve özel deste kalır.', 'Yeni gece', () => { night.reset(); m.close(); toast('Yeni gece başladı. İyi eğlenceler!'); }) }, '🌙 Yeni gece başlat')),
  ] });
  if (all.length && !none) { confetti(160); sfx.fanfare(); }
}

// ---- Arcade tur sonu ----
// o: { tone, word, big, sub, score|null, key, lower, fmt, lost, log:[[k,v]], player }
export function resultView(ctx, o) {
  ctx.setActive(false); ctx.setAction(null); ctx.guard();
  const p = 'player' in o ? o.player : ctx.player();
  const mine = [];
  if (o.score !== null && o.score !== undefined && o.key) mine.push(night.log(p, o.key, o.score));
  for (const [k, v] of o.log || []) mine.push(night.log(p, k, v));
  const isTop = mine[0] && o.key && o.score !== null && night.top(o.key, o.lower, 1)[0] === mine[0] && o.tone !== 'bad';
  if (o.tone === 'bad') { ctx.fx.fail(); sfx.bad(); } else if (isTop || o.tone === 'good') { ctx.fx.confetti(isTop ? 180 : 110); sfx.fanfare(); ctx.fx.buzz(40); } else sfx.good();
  const board = h('ol.board');
  const drawBoard = () => { board.textContent = ''; const t = night.top(o.key, o.lower); board.append(...(t.length ? t.map((e) => h('li', { class: e === mine[0] ? 'me' : '' }, h('span', {}, nameOf(e.p)), h('b', {}, o.fmt(e.v)))) : [h('li.empty', {}, 'Henüz rekor yok')])); };
  if (o.key) drawBoard();
  const tour = ctx.tour, list = players.all();
  let primary;
  if (tour) { if (!o.group) tour.report(p, o.score ?? null, o.lower); const more = tour.peek(); primary = h('button.bigbtn', { 'data-primary': true, onclick: () => tour.advance() }, more ? `SIRA: ${more.emoji} ${more.name}` : 'PUAN DURUMU'); }
  else {
    const nx = !o.group && list.length > 1 ? players.next() : null;
    primary = h('button.bigbtn', { 'data-primary': true, onclick: () => { if (nx) players.advance(); ctx.restart(); } }, 'TEKRAR!', nx && h('small', {}, `Sıra: ${nx.emoji} ${nx.name}`));
  }
  const assign = !tour && !o.group && mine.length && (list.length > 1 ? h('details.assign', {}, h('summary', {}, `${nameOf(p?.id)} oynadı. Değiştir`),
    h('div.chips', {}, list.map((x) => playerChip(x, { onclick: (e) => { mine.forEach((m) => { m.p = x.id; }); night.touch(); drawBoard(); players.setCurrent(x.id); ctx.refreshTurn(); const d = e.target.closest('details'); d.open = false; d.firstChild.textContent = `${nameOf(x.id)} oynadı. Değiştir`; } })))) : null);
  ctx.show('result ' + o.tone,
    h('div.res-main', {}, h('div.word', {}, o.word), o.big && h('div.res-big', {}, o.big), o.sub && h('div.res-sub', {}, o.sub), isTop && h('div.badge', {}, '🏆 Gecenin rekoru!'), o.extra, o.lost && penaltyNode(p), assign),
    o.key && h('div.res-side', {}, h('h3', {}, 'Gecenin İlk 5\'i'), board),
    primary);
}
