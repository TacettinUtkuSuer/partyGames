import { h, digits, fmtS, fmtDev } from '../core/ui.js';
import { idle, zero, runClock, judge, sec } from '../core/arcade.js';
export default function (ctx) {
  idle(ctx, { top: [h('div.hint', {}, 'Önce 5.000, sonra 10.000'), zero()], onstart(t0) {
    const el = digits('0.000'), a = h('b', {}, '—'), b = h('b', {}, '—'), btn = h('div.bigbtn', {}, '5\'TE BAS!'); let first = null; ctx.sfx.start();
    ctx.show('tap', h('div.lockrow', {}, h('div', {}, '1. atış (5.000)', a), h('div', {}, '2. atış (10.000)', b)), el, btn);
    const end = (e) => { ctx.stopAll(); const d1 = first === null ? null : Math.round(first - 5000), d2 = Math.round(e - 10000), sum = Math.abs(d1 ?? 5000) + Math.abs(d2), [tone, word] = judge(sum / 2);
      ctx.result({ tone, word: sum > 2000 ? 'ISKA!' : word, big: fmtS(sum), sub: [h('div', {}, 'toplam sapma'), h('div', {}, `5'te ${d1 === null ? 'basmadın' : fmtDev(d1)} · 10'da ${fmtDev(d2)}`)], score: sum, key: 'cift', lower: true, fmt: sec, lost: tone === 'bad' }); };
    runClock(ctx, t0, el, { limit: 17000, onlimit: end });
    ctx.setAction(({ t }) => { const e = t - t0; if (e < 250) return;
      if (first === null) { first = e; a.textContent = fmtS(e); ctx.sfx.good(); ctx.fx.flash(ctx.game.color); btn.textContent = '10\'DA BAS!'; btn.classList.add('alt'); } else if (e - first > 200) end(e); });
  } });
}
