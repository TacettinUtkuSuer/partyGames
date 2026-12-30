// Sıfır gecikmeli girdi: her şey keydown / pointerdown anında tetiklenir.
import { unlock } from './audio.js';
import { topModal, closeTop } from './ui.js';
import { buzz, ripple } from './fx.js';

let action = null, release = null, guardUntil = 0, swallow = false, tabNav = false;
const hooks = {};
export const input = {
  setAction(fn, up = null) { action = fn; release = up; },
  // Tur bitiminde panikle yapılan ikinci basışın yeni turu başlatmasını önler.
  guard(ms = 550) { guardUntil = performance.now() + ms; },
  hooks,
};
const guarded = () => performance.now() < guardUntil;
const stamp = (e) => { const n = performance.now(); return e.timeStamp > 0 && n - e.timeStamp >= 0 && n - e.timeStamp < 250 ? e.timeStamp : n; };
const typing = (t) => t?.matches?.('input, textarea, select');

export function initInput(stage) {
  addEventListener('keydown', (e) => {
    unlock();
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape') { closeTop(); return; }
    if (typing(e.target)) return;
    if (e.key === 'Tab') { tabNav = true; return; }
    const main = e.code === 'Space' || e.code === 'Enter' || e.code === 'NumpadEnter';
    if (main) {
      const top = topModal();
      if (action && !top) {
        e.preventDefault();
        if (!e.repeat && !guarded()) { buzz(12); action({ t: stamp(e), side: e.code === 'Space' ? 1 : 2, kind: 'key' }); }
        return;
      }
      if (tabNav && document.activeElement?.matches('button, a')) { if (e.repeat) e.preventDefault(); return; }
      e.preventDefault();
      if (e.repeat || guarded()) return;
      [...(top || document.getElementById('app')).querySelectorAll('[data-primary]')].find((b) => b.offsetParent)?.click();
      return;
    }
    if (e.repeat) { if (e.key === 'Backspace') e.preventDefault(); return; }
    if (e.key === 'Backspace') { e.preventDefault(); if (!closeTop()) hooks.back?.(); }
    else if (e.code === 'KeyM') hooks.volume?.();
    else if (e.code === 'KeyR' && !topModal()) hooks.restart?.();
  });
  addEventListener('keyup', (e) => { if ((e.code === 'Space' || e.code === 'Enter' || e.code === 'NumpadEnter') && !typing(e.target)) { if (release) { e.preventDefault(); release({ t: stamp(e), kind: 'key' }); } } });

  addEventListener('pointerdown', (e) => {
    unlock(); tabNav = false; swallow = false;
    if (guarded() && stage.contains(e.target)) { swallow = true; return; }
    ripple(e);
    if (e.target.closest?.('button')) buzz(12);
    if (e.button > 0 || !action || topModal() || !stage.contains(e.target) || e.target.closest('button, input, a, .no-tap')) return;
    swallow = true; buzz(12);
    action({ t: stamp(e), side: e.clientX < innerWidth / 2 ? 1 : 2, kind: 'pointer', x: e.clientX, y: e.clientY });
  }, { capture: true });
  // Basış ekranı değiştirdiyse, parmak kalkınca oluşan "click" alttaki yeni düğmeye gitmesin.
  addEventListener('click', (e) => {
    if (e.isTrusted && e.detail > 0 && swallow) { swallow = false; e.preventDefault(); e.stopPropagation(); return; }
    if (e.isTrusted && e.detail > 0) e.target.closest?.('button')?.blur();
  }, { capture: true });

  // Tarayıcı kilitleri
  addEventListener('contextmenu', (e) => { if (!typing(e.target)) e.preventDefault(); });
  addEventListener('dblclick', (e) => { if (!typing(e.target)) e.preventDefault(); });
  addEventListener('dragstart', (e) => e.preventDefault());
  ['gesturestart', 'gesturechange'].forEach((n) => addEventListener(n, (e) => e.preventDefault(), { passive: false }));
  addEventListener('wheel', (e) => { if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) e.preventDefault(); }, { passive: false });
}
