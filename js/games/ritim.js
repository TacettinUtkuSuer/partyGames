import { h, svg } from '../core/ui.js';
import { idle } from '../core/arcade.js';
const HEART = 'M50 88C18 66 11 50 13 38c4-20 27-23 37-4 10-19 33-16 37 4 2 12-5 28-37 50Z';
export default function (ctx) {
  const heart = h('div.heart', {}, svg(`<svg viewBox="0 0 100 100"><path d="${HEART}" fill="#0005" stroke="#fff" stroke-width="2.500" stroke-dasharray="4 3"/><g class="fillh"><path d="${HEART}" fill="#ff2f6d"/></g></svg>`));
  const f = heart.querySelector('.fillh'), fb = h('div.fb'), combo = h('span', {}, 'Kombo 0'), pts = h('span', {}, '0 puan'), lives = h('span', {}, '❤️❤️❤️');
  f.style.transform = 'scale(.5)';
  idle(ctx, { top: [h('div.hint', {}, 'Kalp çizgiyi doldurduğu an bas'), heart], onstart(t0) {
    let per = 1500, prev = t0, peak = t0 + 1500, miss = 0, c = 0, score = 0, best = 0, dead = false;
    ctx.show('tap', h('div.hud', {}, lives, pts, combo), heart, fb);
    const next = () => { prev = peak; per = Math.max(620, per * 0.965); peak += per; };
    const say = (cls, t) => { fb.className = 'fb ' + cls; fb.textContent = t; };
    const fail = (t) => { c = 0; miss++; say('k', t); lives.textContent = '❤️'.repeat(3 - miss) + '🖤'.repeat(miss); combo.textContent = 'Kombo 0'; ctx.sfx.bad(); ctx.fx.shake();
      if (miss >= 3) { dead = true; ctx.stopAll(); ctx.setAction(null); ctx.after(500, () => ctx.result({ tone: score >= 1500 ? 'good' : score >= 400 ? 'mid' : 'bad', word: score >= 1500 ? 'METRONOM!' : 'KALP DURDU!', big: score, sub: `En iyi kombo ×${best}`, score, key: 'ritim', fmt: (v) => v + ' puan', lost: score < 400 })); } };
    ctx.frame((now) => {
      if (dead) return;
      if (now > peak + 170) { next(); fail('KAÇIRDIN!'); if (dead) return; }
      const k = (now - prev) / (peak - prev), s = k <= 1 ? 0.5 + 0.5 * (0.5 + 0.5 * Math.cos(2 * Math.PI * k)) : 1 - 0.5 * ((now - peak) / per);
      f.style.transform = `scale(${s.toFixed(4)})`;
    });
    ctx.setAction(({ t }) => {
      const d = t - peak; // Tepe noktasına göre sapma
      if (prev !== t0 && t - prev < 200) return; // aynı atıma çift basış
      if (Math.abs(d) <= 170) { const p = Math.abs(d) <= 65; next(); c++; best = Math.max(best, c); score += (p ? 100 : 50) + c * 5; say(p ? 'p' : 'i', p ? 'MÜKEMMEL!' : 'İYİ'); combo.textContent = 'Kombo ' + c; pts.textContent = score + ' puan'; ctx.sfx.heart(); if (p) ctx.sfx.hit(c); }
      else { next(); fail('ERKEN!'); }
    });
  } });
}
