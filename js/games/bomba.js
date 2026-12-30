import { h, svg } from '../core/ui.js';
import { idle } from '../core/arcade.js';
import { ART } from '../icons.js';
import { rnd } from '../core/store.js';
import { partyRing, partyEnd } from '../core/pass.js';
export default function (ctx) {
  const ring = partyRing(ctx), wrap = h('div.bombwrap', {}, svg(ART.bomba, 'art'));
  let len = ctx.opt('sure', 'orta'); const LEN = { kisa: [8, 20], orta: [14, 38], uzun: [25, 65] };
  idle(ctx, { top: [wrap, ring.intro()], opts: [ctx.choice('sure', 'Fitil', [['kisa', 'Kısa'], ['orta', 'Orta'], ['uzun', 'Uzun']], len, (v) => { len = v; })], label: 'FİTİLİ YAK!', onstart(t0) {
    const fuse = rnd(...LEN[len]) * 1000, max = LEN[len][1] * 1000, name = h('div.holder'), lock = h('div.lockbar'), btn = h('div.bigbtn', {}, 'AL SENDE!'), sub = h('div.hint');
    let passes = 0, free = 0, over = false;
    const show = (t) => { name.textContent = ring.name(); name.style.color = ring.color(); sub.textContent = `Devir: ${passes}`; free = t + 1000; lock.textContent = ''; lock.append(h('i', { style: { 'animation-duration': '1s' } })); };
    ctx.show('tap', wrap, name, lock, btn, sub); wrap.classList.add('jit'); show(t0);
    // Tik-tak hızı fitile değil, olası en uzun süreye bağlı: patlama anını ele vermez.
    let hi = false; const tick = () => { if (over) return; const k = Math.min(1, (performance.now() - t0) / max); hi = !hi; ctx.sfx.tick(hi); wrap.style.setProperty('--j', 1 + k * 13); if (k > 0.45) ctx.fx.edge(true); ctx.after(Math.max(85, 620 * Math.pow(1 - k, 1.4)), tick); }; tick();
    ctx.after(fuse, () => { over = true; ctx.stopAll(); wrap.classList.remove('jit'); ctx.sfx.boom(); partyEnd(ctx, ring, passes, 'bomba'); });
    ctx.setAction(({ t }) => { if (over || t < free) return; passes++; ring.pass(); ctx.sfx.pop(); show(t); });
  } });
}
