import { h, digits, fmtS, fmtDev } from '../core/ui.js';
import { idle, runClock, judge, sec } from '../core/arcade.js';
export default function (ctx) {
  let vis = ctx.opt('gorunur', 3);
  idle(ctx, { top: [h('div.hint', {}, 'Hedef: 10.000'), digits('??.???')], opts: [ctx.choice('gorunur', 'Sayaç ne kadar görünsün?', [[2, '2 sn'], [3, '3 sn'], [4, '4 sn']], vis, (v) => { vis = v; })],
    onstart(t0) {
      const el = digits('0.000'), hint = h('div.hint', {}, 'Ritmi yakala…'); ctx.sfx.start();
      ctx.show('tap', hint, el, h('div.bigbtn.alt', {}, '10 OLDU!'));
      const stop = (e) => { ctx.stopAll(); const dev = Math.round(e - 10000), [tone, word] = judge(dev / 2);
        ctx.result({ tone, word, big: fmtS(e), sub: `Sapma ${fmtDev(dev)} sn`, score: Math.abs(dev), key: 'kor', lower: true, fmt: sec, lost: tone === 'bad' }); };
      runClock(ctx, t0, el, { hideAt: vis * 1000, onhide: () => { ctx.stage.classList.add('dark-out'); hint.textContent = 'İçinden say…'; ctx.sfx.beep(300); }, limit: 25000, onlimit: stop });
      ctx.setAction(({ t }) => { if (t - t0 > 250) stop(t - t0); });
    } });
}
