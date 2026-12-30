import { h, digits, fmtS, fmtDev } from '../core/ui.js';
import { idle, zero, runClock, judge, sec } from '../core/arcade.js';
export default function (ctx) {
  let target = ctx.opt('hedef', 10);
  const big = h('div.hint', {}, `Hedef: ${target}.000`);
  idle(ctx, { top: [big, zero()], opts: [ctx.choice('hedef', 'Hedef', [[5, '5 sn'], [10, '10 sn'], [15, '15 sn']], target, (v) => { target = v; big.textContent = `Hedef: ${v}.000`; })],
    onstart(t0) {
      const el = digits('0.000'); ctx.sfx.start();
      ctx.show('tap', h('div.hint', {}, `Hedef: ${target}.000`), el, h('div.bigbtn.alt', {}, 'DURDUR!'));
      const stop = (e) => { ctx.stopAll(); const dev = Math.round(e - target * 1000), [tone, word] = judge(dev);
        ctx.result({ tone, word, big: fmtS(e), sub: `Sapma ${fmtDev(dev)} sn`, score: Math.abs(dev), key: 'klasik:' + target, lower: true, fmt: sec, lost: tone === 'bad' }); };
      runClock(ctx, t0, el, { limit: target * 1000 + 8000, onlimit: stop });
      ctx.setAction(({ t }) => { if (t - t0 > 250) stop(t - t0); });
    } });
}
