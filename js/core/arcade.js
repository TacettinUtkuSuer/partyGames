// Arcade oyunlarının ortak parçaları.
import { h, digits, setDigits, fmtS } from './ui.js';
// Bekleme ekranı: ekranın herhangi bir yerine basınca onstart(t) çağrılır.
export function idle(ctx, { top, opts = [], label = 'BAŞLA', onstart }) {
  ctx.setActive(false);
  const chaos = ctx.chaos('genel');
  ctx.show('tap', top, ctx.chaosNode(chaos), opts.some(Boolean) && h('div.opts.no-tap', {}, opts), h('div.bigbtn', { role: 'button', 'aria-label': label }, label));
  ctx.setAction(({ t }) => { ctx.setActive(true); onstart(t); });
}
export const zero = () => digits('0.000');
// Çalışan sayaç: her karede el'i günceller.
export function runClock(ctx, t0, el, { hideAt = Infinity, onhide, limit, onlimit } = {}) {
  let hidden = false;
  return ctx.frame((now) => {
    const e = Math.max(0, now - t0);
    if (limit && e > limit) { onlimit(e); return; }
    if (e >= hideAt) { if (!hidden) { hidden = true; setDigits(el, '??.???'); onhide?.(); } return; }
    setDigits(el, fmtS(e));
  });
}
export function judge(dev) {
  const a = Math.abs(dev);
  if (a <= 30) return ['good', 'EFSANE!']; if (a <= 100) return ['good', 'HARİKA!']; if (a <= 300) return ['mid', 'FENA DEĞİL!'];
  if (a <= 1000) return ['mid', dev < 0 ? 'ERKEN!' : 'GEÇ!']; return ['bad', dev < 0 ? 'ÇOK ERKEN!' : 'UYUDUN MU?'];
}
export const sec = (v) => fmtS(v) + ' sn';
