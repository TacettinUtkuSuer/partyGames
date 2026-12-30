import data from '../../data/dalgaboyu.js';
import { h, svg, fill } from '../core/ui.js';
import { createDeck, deckBar, emptyDeck, themeTag } from '../core/deck.js';
import { rint, clamp } from '../core/store.js';
import { night } from '../core/night.js';
import { peekButton } from '../core/peek.js';
const pt = (v, r) => { const a = Math.PI * (1 - v / 100); return [(200 + r * Math.cos(a)).toFixed(2), (200 - r * Math.sin(a)).toFixed(2)]; };
const slice = (a, b, c) => { a = clamp(a, 0, 100); b = clamp(b, 0, 100); return a >= b ? '' : `<path d="M200 200L${pt(a, 184)}A184 184 0 0 1 ${pt(b, 184)}Z" fill="${c}"/>`; };
const WIN = 10;
export default function (ctx) {
  const m = ctx.mem; m.deck ||= createDeck('dalgaboyu', data); m.score ||= [0, 0]; m.team ??= 0;
  const deck = m.deck; m.saved ||= new Map();
  const card = m.card && !m.fresh ? m.card : (m.fresh = false, m.card = deck.next());
  if (!card) return emptyDeck(ctx, deck, () => { m.card = null; ctx.restart(); });
  // Önceki karta dönülünce hedef aynı kalır.
  if (!m.saved.has(card.id)) m.saved.set(card.id, rint(4, 96));
  const target = m.saved.get(card.id), chaos = m.chaosFor === card.id ? m.chaos : (m.chaosFor = card.id, m.chaos = ctx.chaos('genel', 'puan')), all = ctx.players.all(), giver = all.length > 1 ? ctx.player() : null;
  let val = 50, show = false, locked = false;
  const dial = h('div', { style: { width: '100%', display: 'contents' } }), teams = h('div.scorebar');
  const draw = () => { fill(dial, svg(`<svg class="dial" viewBox="0 0 400 214"><path d="M6 206a194 194 0 0 1 388 0Z" fill="#05071a"/>${slice(0, 100, show ? '#f4eefc' : '#39418a')}${show ? slice(target - 15, target + 15, '#ffc93c') + slice(target - 9, target + 9, '#ff7a2f') + slice(target - 4, target + 4, '#ff2d46') : Array.from({ length: 9 }, (_, i) => { const [x, y] = pt((i + 1) * 10, 184), [a, b] = pt((i + 1) * 10, 168); return `<path d="M${x} ${y}L${a} ${b}" stroke="#ffffff55" stroke-width="2.500"/>`; }).join('')}${stage === 'peek' ? '' : (() => { const [x, y] = pt(val, 176); return `<path d="M200 200L${x} ${y}" stroke="#05071a" stroke-width="11" stroke-linecap="round"/><path d="M200 200L${x} ${y}" stroke="#ff3b52" stroke-width="6" stroke-linecap="round"/>`; })()}<circle cx="200" cy="200" r="19" fill="#ff3b52" stroke="#05071a" stroke-width="5"/></svg>`, 'dialwrap')); };
  const drawTeams = () => fill(teams, [0, 1].map((i) => h('div.team', { class: m.team === i ? 'on' : '' }, i ? 'B Takımı' : 'A Takımı', h('b', {}, m.score[i]))));
  let stage = 'peek';
  const go = (c) => { m.card = c; m.fresh = !c; ctx.restart(); };
  const top = () => [h('div.tagrow', {}, teams, themeTag(card), ctx.chaosNode(chaos)), h('div.ends', {}, h('div', {}, '← ' + card.f[0]), h('div', {}, card.f[1] + ' →'))];
  const tools = () => deckBar(deck, { onback: () => go(deck.back()), onskip: () => go(null), onchange: () => go(null) });
  drawTeams();
  function peek() {
    stage = 'peek'; draw();
    const btn = peekButton(ctx, { onshow: () => { show = true; seen = true; next.disabled = false; draw(); }, onhide: () => { show = false; draw(); } }); let seen = false;
    const next = h('button.btn.main', { disabled: true, onclick: guess }, 'İpucumu verdim, tahmine geç →');
    ctx.show('center', top(), dial, h('div.hint', {}, giver ? `${giver.emoji} ${giver.name}, hedefe yalnız sen bak!` : 'İpucu veren hedefe gizlice baksın.'), h('div.row.peekrow', {}, btn, next), tools());
  }
  function guess() {
    stage = 'guess'; show = false; draw(); ctx.setActive(true); ctx.setAction(null);
    ctx.show('center', top(), dial, h('div.hint', {}, `${m.team ? 'B' : 'A'} Takımı, ibreyi sürükle`), h('button.bigbtn', { 'data-primary': true, onclick: lock }, 'KİLİTLE & AÇ'));
    let drag = false;
    const move = (e) => { const r = dial.querySelector('svg').getBoundingClientRect(), k = Math.min(r.width / 400, r.height / 214), cx = r.left + r.width / 2, cy = r.top + r.height / 2 + (200 - 107) * k; const a = Math.atan2(Math.max(0, cy - e.clientY), e.clientX - cx); val = clamp(100 * (1 - a / Math.PI), 0, 100); draw(); };
    // Her çizimde SVG yenilendiği için olaylar sahneden dinlenir.
    const down = (e) => { if (locked || !e.target.closest('.dialwrap')) return; drag = true; move(e); }, mv = (e) => drag && !locked && move(e), up = () => { drag = false; };
    const key = (e) => { if (locked) return; if (e.key === 'ArrowLeft') { val = clamp(val - 1, 0, 100); draw(); } if (e.key === 'ArrowRight') { val = clamp(val + 1, 0, 100); draw(); } };
    addEventListener('pointerdown', down); addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('keydown', key);
    ctx.onunmount(() => { removeEventListener('pointerdown', down); removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); removeEventListener('keydown', key); });
  }
  function lock() {
    if (locked) return; locked = true; show = true; draw(); ctx.setActive(false); ctx.guard(500);
    const d = Math.abs(val - target), base = d <= 4 ? 4 : d <= 9 ? 3 : d <= 15 ? 2 : 0, p = base * (chaos?.id === 'cift' ? 2 : 1), side = m.team;
    m.score[side] += p; if (giver && p) night.log(giver, 'dalga', p);
    if (base >= 3) { ctx.fx.confetti(base === 4 ? 180 : 90); ctx.sfx.fanfare(); } else if (base) ctx.sfx.good(); else { ctx.sfx.bad(); ctx.fx.fail(); }
    const won = m.score[side] >= WIN; drawTeams();
    m.team = 1 - side; m.saved.delete(card.id); if (giver) ctx.players.advance();
    ctx.show(base ? 'good center' : 'bad center', teams, h('div.ends', {}, h('div', {}, '← ' + card.f[0]), h('div', {}, card.f[1] + ' →')), dial, h('div.word', { style: { 'font-size': 'clamp(38px,9vmin,84px)' } }, won ? `${side ? 'B' : 'A'} TAKIMI KAZANDI!` : ['ISKA!', '', 'YAKIN! +' + p, 'ÇOK İYİ! +' + p, 'TAM İSABET! +' + p][base]),
      !base && ctx.penaltyNode(giver), h('button.bigbtn', { 'data-primary': true, onclick: () => { if (won) { m.score = [0, 0]; } go(null); } }, won ? 'YENİ MAÇ' : `SIRA: ${m.team ? 'B' : 'A'} TAKIMI`));
    if (won) ctx.fx.confetti(240);
  }
  peek();
}
