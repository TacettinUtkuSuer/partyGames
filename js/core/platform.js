// Uyku kilidi, tam ekran, service worker.
import { toast } from './ui.js';
let lock = null;
async function wake() {
  if (!('wakeLock' in navigator) || document.visibilityState !== 'visible' || (lock && !lock.released)) return;
  try { lock = await navigator.wakeLock.request('screen'); } catch { /* düşük pil vb. */ }
}
export function initPlatform() {
  wake();
  document.addEventListener('visibilitychange', wake);
  addEventListener('pointerdown', wake); addEventListener('keydown', wake);
  if ('serviceWorker' in navigator) {
    let had = !!navigator.serviceWorker.controller, asked = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && asked) location.reload(); had = true; });
    navigator.serviceWorker.register('./sw.js').then((reg) => {
      const offer = (w) => toast('Yeni sürüm hazır.', { label: 'Güncelle', ms: 9000, action: () => { asked = true; w.postMessage('skip'); } });
      if (reg.waiting && had) offer(reg.waiting);
      reg.addEventListener('updatefound', () => { const w = reg.installing; w?.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) offer(w); }); });
    }).catch(() => {});
  }
  // Safari, kurulmamış sitelerin verisini 7 gün sonra silebilir.
  navigator.storage?.persist?.().catch(() => {});
}
const de = document.documentElement;
export const canFull = !!(de.requestFullscreen || de.webkitRequestFullscreen);
export function toggleFull() {
  const on = document.fullscreenElement || document.webkitFullscreenElement;
  const p = on ? (document.exitFullscreen || document.webkitExitFullscreen).call(document) : (de.requestFullscreen || de.webkitRequestFullscreen).call(de);
  p?.catch?.(() => {});
}
export const isSafari = /^((?!chrome|android|crios|fxios).)*safari/i.test(navigator.userAgent);
export const isInstalled = () => matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone === true;
