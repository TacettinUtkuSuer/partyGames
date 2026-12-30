import data from '../../data/ihale.js';
import { h, playerChip, setDigits, digits } from '../core/ui.js';
import { createDeck, deckBar, emptyDeck, themeTag } from '../core/deck.js';
import { clamp } from '../core/store.js';
import { night } from '../core/night.js';
const START = { kolay: 8, orta: 6, zor: 4 };
export default function (ctx) {
  const m = ctx.mem; m.deck ||= createDeck('ihale', data); const deck = m.deck;
  const card = m.card || (m.card = deck.next());
  if (!card) return emptyDeck(ctx, deck, () => { m.card = null; ctx.restart(); });
  const chaos = ctx.chaos('genel', 'sure'), all = ctx.players.all(), secs = chaos?.id === 'kisa' ? 15 : 20;
  const go = (c) => { m.card = c; m.bid = 0; ctx.restart(); }; let bid = m.bid || START[card.f[1]] || 6, who = ctx.player();
  const n = h('b', {}, bid), set = (d) => { bid = clamp(bid + d, 1, 40); m.bid = bid; n.textContent = bid; ctx.sfx.hit(bid); };
  const chips = all.map((p) => playerChip(p, { 'aria-pressed': String(p.id === who.id), onclick: (e) => { who = p; ctx.players.setCurrent(p.id); chips.forEach((c) => c.setAttribute('aria-pressed', String(c === e.currentTarget))); } }));
  const quiz = () => h('div.qcard', {}, h('div.tagrow', {}, themeTag(card), h('span.diff', { class: card.f[1] }, { kolay: 'Kolay', orta: 'Orta', zor: 'Zor' }[card.f[1]])), h('h2', {}, card.f[0]));
  ctx.setActive(false);
  ctx.show('center', quiz(), ctx.chaosNode(chaos), all.length > 1 && h('div.field', {}, h('span.field-label', {}, 'İddiacı kim?'), h('div.chips', {}, chips)),
    h('div.stepper', {}, h('button', { 'aria-label': 'Azalt', onclick: () => set(-1) }, '−'), n, h('button', { 'aria-label': 'Artır', onclick: () => set(1) }, '+')),
    h('button.bigbtn', { 'data-primary': true, onclick: start }, 'SAY O ZAMAN!', h('small', {}, `${secs} saniye`)),
    deckBar(deck, { onback: () => go(deck.back()), onskip: () => go(null), onchange: () => go(null) }));
  function start() {
    let got = 0, done = false; const t0 = performance.now(), end = t0 + secs * 1000, clock = digits(String(secs), 'mid'), cnt = h('div.word', {}, `0 / ${bid}`);
    const undo = h('button.btn.ghost', { onclick: () => { if (got > 0) { got--; cnt.textContent = `${got} / ${bid}`; } } }, '↩ Yanlış bastım (−1)');
    ctx.setActive(true); ctx.sfx.start(); ctx.guard(250);
    ctx.show('tap', h('div.hint', {}, card.f[0]), clock, cnt, h('div.bigbtn.alt', {}, 'SAYDI! +1'), undo);
    ctx.frame((now) => { const l = Math.max(0, end - now); setDigits(clock, String(Math.ceil(l / 1000))); if (l <= 5000) ctx.fx.edge(true); if (l <= 0) finish(false); });
    let hi = false; const tick = () => { if (done) return; const l = end - performance.now(); hi = !hi; ctx.sfx.tick(hi); ctx.after(l > 10000 ? 1000 : l > 5000 ? 500 : 220, tick); }; tick();
    ctx.setAction(() => { got++; cnt.textContent = `${got} / ${bid}`; ctx.sfx.hit(got * 2); if (got >= bid) finish(true); });
    function finish(ok) {
      if (done) return; done = true; ctx.stopAll(); ctx.setAction(null); ctx.setActive(false); ctx.guard(800);
      if (who) night.log(who, ok ? 'ihale+' : 'ihale-'); m.bid = 0;
      if (ok) { ctx.fx.confetti(180); ctx.sfx.fanfare(); } else { ctx.fx.fail(); ctx.sfx.boom(); }
      ctx.show((ok ? 'good' : 'bad') + ' center', h('div.hint', {}, card.f[0]), h('div.word', {}, ok ? 'HELAL OLSUN!' : 'BLÖF ÇÖKTÜ!'), h('div.res-big', {}, `${got} / ${bid}`), h('div.res-sub', {}, who ? `${who.emoji} ${who.name} ${ok ? 'sözünün eri çıktı.' : 'fazla uçtu.'}` : ok ? 'İddia tuttu.' : 'İddia tutmadı.'),
        !ok && ctx.penaltyNode(who), h('button.bigbtn', { 'data-primary': true, onclick: () => { if (all.length > 1) ctx.players.advance(); go(null); } }, 'SONRAKİ KART'));
    }
  }
}
