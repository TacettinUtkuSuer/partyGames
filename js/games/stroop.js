import { h } from '../core/ui.js';
import { idle } from '../core/arcade.js';
import { pick } from '../core/store.js';
const C = [['KIRMIZI', '#ff3b52'], ['MAVİ', '#4d8dff'], ['YEŞİL', '#3de873'], ['SARI', '#ffe23d'], ['MOR', '#c065ff'], ['BEYAZ', '#ffffff']];
export default function (ctx) {
  const word = h('div.stroop-word', { style: { color: C[1][1] } }, 'KIRMIZI'), fillb = h('i'), n = h('div.word', {}, '0');
  idle(ctx, { top: [h('div.hint', {}, 'Yazı ile rengi aynıysa bas'), word, h('div.hint', {}, 'Bu farklı: basmazsın')], onstart() {
    let streak = 0, win = 1900, end = 0, match = false, open = false, run = 0; const bar = h('div.timebar', {}, fillb);
    ctx.show('tap', n, word, bar, h('div.bigbtn.alt', {}, 'AYNI!')); ctx.sfx.start();
    const lose = (w, why) => { open = false; ctx.stopAll(); ctx.setAction(null); ctx.result({ tone: streak >= 20 ? 'good' : streak >= 8 ? 'mid' : 'bad', word: w, big: streak, sub: why, score: streak, key: 'stroop', fmt: (v) => v + ' seri', lost: streak < 8 }); };
    const next = () => {
      const a = pick(C), same = run >= 2 ? false : run <= -2 ? true : Math.random() < 0.5; const b = same ? a : pick(C.filter((x) => x !== a));
      run = same ? Math.max(1, run + 1) : Math.min(-1, run - 1); match = same; word.textContent = a[0]; word.style.color = b[1]; word.style.visibility = ''; win = Math.max(620, win * 0.96); end = performance.now() + win; open = true;
    };
    const ok = () => { open = false; streak++; n.textContent = streak; ctx.sfx.hit(streak); word.style.visibility = 'hidden'; if (streak % 10 === 0) ctx.fx.confetti(60); ctx.after(170, next); };
    ctx.frame((now) => { if (!open) return; const k = Math.max(0, (end - now) / win); fillb.style.transform = `scaleX(${k})`; if (k <= 0) match ? lose('GEÇ KALDIN!', 'Aynıydı, basmalıydın.') : ok(); });
    ctx.setAction(() => { if (!open) return; match ? ok() : lose('YANDIN!', 'Yazı ile renk farklıydı.'); });
    next();
  } });
}
