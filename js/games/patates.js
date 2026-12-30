import { h, svg } from '../core/ui.js';
import { idle } from '../core/arcade.js';
import { ART } from '../icons.js';
import { rnd } from '../core/store.js';
import { partyRing, partyEnd } from '../core/pass.js';
export default function (ctx) {
  const ring = partyRing(ctx), wrap = h('div.bombwrap', {}, svg(ART.patates, 'art'));
  idle(ctx, { top: [wrap, ring.intro()], label: 'PATATESİ AL!', onstart(t0) {
    const name = h('div.holder'), sub = h('div.hint'); let passes = 0, free = 0, hand = t0, dur = 0, stopFuse = null, over = false;
    ctx.show('tap', wrap, name, h('div.bigbtn', {}, 'DEVRET!'), sub); wrap.classList.add('jit');
    const deal = (t) => {
      stopFuse?.(); hand = t; free = t + 450; dur = rnd(3000, 7000) * Math.pow(0.91, passes);
      if (passes > 2 && Math.random() < 0.22) dur *= 0.55; // beklenmedik kısalma
      dur = Math.max(900, dur); name.textContent = ring.name(); name.style.color = ring.color(); sub.textContent = passes ? `Devir: ${passes}, patates ısınıyor` : 'Çabuk ol!'; ctx.fx.edge(false);
      stopFuse = ctx.after(dur, () => { over = true; ctx.stopAll(); wrap.classList.remove('jit'); ctx.sfx.boom(); partyEnd(ctx, ring, passes, 'patates'); });
    };
    let hi = false; const tick = () => { if (over) return; const heat = Math.min(1, passes / 16), k = Math.min(1, (performance.now() - hand) / (7000 * Math.pow(0.91, passes))); hi = !hi; ctx.sfx.tick(hi); wrap.style.setProperty('--j', 2 + 8 * heat + 5 * k); if (k > 0.55) ctx.fx.edge(true, '#ff7a2f'); ctx.after(Math.max(75, 380 - 180 * heat - 170 * k), tick); };
    deal(t0); tick();
    ctx.setAction(({ t }) => { if (over || t < free) return; passes++; ring.pass(); ctx.sfx.hit(passes); deal(t); });
  } });
}
