// "Basılı Tutarak Bak" kalkanı: parmak/tuş çekildiği an kapanır.
import { h } from './ui.js';
export function peekButton(ctx, { onshow, onhide, label = 'BASILI TUT VE BAK' }) {
  let open = false; const btn = h('button.bigbtn.peekbtn', {}, label);
  const show = () => { if (open) return; open = true; btn.classList.add('peeking'); btn.textContent = 'BIRAKINCA KAPANIR'; ctx.sfx.tap(); onshow(); };
  const hide = () => { if (!open) return; open = false; btn.classList.remove('peeking'); btn.textContent = label; onhide(); };
  btn.addEventListener('pointerdown', (e) => { if (e.button > 0) return; try { btn.setPointerCapture(e.pointerId); } catch { /* sorun değil */ } show(); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => btn.addEventListener(n, hide));
  const vis = () => document.hidden && hide();
  window.addEventListener('blur', hide); document.addEventListener('visibilitychange', vis);
  ctx.onunmount(() => { window.removeEventListener('blur', hide); document.removeEventListener('visibilitychange', vis); });
  ctx.setAction((e) => { if (e.kind === 'key') show(); }, hide);
  return btn;
}
