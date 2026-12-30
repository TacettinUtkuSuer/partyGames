import { h } from '../core/ui.js';
import { idle } from '../core/arcade.js';
import { rnd } from '../core/store.js';
export default function (ctx) {
  const zone = h('div.zone'), lamp = h('div.lamp'), track = h('div.track', {}, zone, lamp), n = h('div.word', {}, '0');
  let width = 24, left = 38, speed = 0.75, phase = 0, last = 0, streak = 0;
  const place = () => { zone.style.left = left + '%'; zone.style.width = width + '%'; };
  const pos = (ph) => { const x = ph % 2; return (x < 1 ? x : 2 - x) * 100; };
  const draw = (ph) => { lamp.style.transform = `translateX(${pos(ph)}%)`; };
  place(); draw(0.1);
  idle(ctx, { top: [h('div.hint', {}, 'Işık yeşildeyken bas'), track], onstart(t0) {
    ctx.show('tap', h('div.hint', {}, 'Seri'), n, track, h('div.bigbtn.alt', {}, 'YAKALA!')); last = t0; ctx.sfx.start();
    ctx.frame((now) => { const d = Math.max(0, now - last) / 1000; last = Math.max(last, now); phase += d * speed; draw(phase); });
    ctx.setAction(({ t }) => {
      const at = phase + ((t - last) / 1000) * speed, x = pos(Math.max(0, at)), pad = 0.7;
      if (x >= left - pad && x <= left + width + pad) {
        streak++; n.textContent = streak; ctx.sfx.hit(streak); ctx.fx.flash('#4dff88'); if (streak % 5 === 0) ctx.fx.confetti(60);
        speed = Math.min(2.6, speed * 1.075); width = Math.max(5, width * 0.9);
        let nl; do nl = rnd(3, 97 - width); while (Math.abs(nl - left) < 14); left = nl; place();
      } else { ctx.stopAll(); draw(at); ctx.setAction(null); ctx.setActive(true); ctx.sfx.bad(); ctx.after(500, () => ctx.result({ tone: streak >= 10 ? 'good' : streak >= 4 ? 'mid' : 'bad', word: streak >= 10 ? 'JACKPOT!' : 'KAÇTI!', big: streak, sub: streak ? 'isabetlik seri' : 'Işık seni yendi.', score: streak, key: 'jackpot', fmt: (v) => v + ' seri', lost: streak < 4 })); }
    });
  } });
}
