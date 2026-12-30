import data from '../../data/encokkim.js';
import { h, playerChip } from '../core/ui.js';
import { createDeck, deckBar, emptyDeck, themeTag } from '../core/deck.js';
import { night } from '../core/night.js';
export default function (ctx) {
  const m = ctx.mem; m.deck ||= createDeck('encokkim', data); const deck = m.deck;
  const card = m.card || (m.card = deck.next());
  if (!card) return emptyDeck(ctx, deck, () => { m.card = null; ctx.restart(); });
  const go = (c) => { m.card = c; ctx.restart(); }, chaos = ctx.chaos('genel'), all = ctx.players.all();
  const q = () => h('div.qcard', {}, themeTag(card), h('h2', {}, card.f[0]));
  const bar = () => deckBar(deck, { onback: () => go(deck.back()), onskip: () => go(null), onchange: () => go(null) });
  ctx.setActive(false);
  ctx.show('center', q(), ctx.chaosNode(chaos), h('button.bigbtn', { 'data-primary': true, onclick: vote }, '3-2-1 OYLA!'), bar());
  function vote() {
    ctx.setActive(true); let n = 3;
    const step = () => {
      ctx.sfx.count(n);
      if (n > 0) { ctx.show('center', h('div.hint', {}, card.f[0]), h('div.count', {}, n)); n--; ctx.after(800, step); return; }
      ctx.fx.flash('#fff700'); ctx.fx.buzz([80, 40, 160]); ctx.setActive(false); ctx.guard(500);
      ctx.show('center blast', h('div.word', {}, '👉 İŞARET ET! 👈'), h('div.hint', {}, card.f[0])); ctx.after(1500, after);
    };
    step();
  }
  function after() {
    let ev = null, pen = h('div'); const chips = all.map((p) => playerChip(p, { 'aria-pressed': 'false', onclick: (e) => {
      const b = e.currentTarget, was = b.getAttribute('aria-pressed') === 'true'; if (ev) night.remove(ev); ev = null; pen.textContent = ''; chips.forEach((c) => c.setAttribute('aria-pressed', 'false'));
      if (!was) { ev = night.log(p, 'gosterilen'); b.setAttribute('aria-pressed', 'true'); ctx.sfx.pop(); const node = ctx.penaltyNode(p); if (node) pen.append(node); }
    } }));
    ctx.show('center', q(), all.length > 1 && h('div.field', {}, h('span.field-label', {}, 'En çok kim gösterildi? (istersen dokun)'), h('div.chips', {}, chips)), pen, h('button.bigbtn', { 'data-primary': true, onclick: () => go(null) }, 'SONRAKİ SORU'), bar());
  }
}
