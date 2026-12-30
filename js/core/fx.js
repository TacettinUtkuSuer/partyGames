// Konfeti, ekran titremesi, flaş, son saniye çerçevesi, titreşim.
import { settings } from './store.js';
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let cv, cx, parts = [], raf = 0, last = 0;
function loop(t) {
  const dt = Math.min(0.04, (t - last) / 1000 || 0.016); last = t;
  cx.clearRect(0, 0, cv.width, cv.height);
  parts = parts.filter((p) => p.y < cv.height + 40 && p.life > 0);
  for (const p of parts) {
    p.vy += 1500 * dt; p.vx *= 0.985; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; p.life -= dt;
    cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.scale(1, Math.cos(p.r * 2)); cx.fillStyle = p.c;
    cx.fillRect(-p.s / 2, -p.s / 3, p.s, p.s / 1.5); cx.restore();
  }
  if (parts.length) raf = requestAnimationFrame(loop); else { raf = 0; cx.clearRect(0, 0, cv.width, cv.height); }
}
export function confetti(n = 140) {
  if (calm.matches) return;
  if (!cv) { cv = document.createElement('canvas'); cv.className = 'confetti'; cv.setAttribute('aria-hidden', 'true'); document.body.append(cv); cx = cv.getContext('2d'); }
  cv.width = innerWidth; cv.height = innerHeight;
  const cs = ['#ff3fa4', '#2fe0ff', '#a6f03c', '#ffc93c', '#ff7a2f', '#ffffff'];
  for (let i = 0; i < n; i++) {
    const left = i % 2;
    parts.push({ x: left ? 0 : cv.width, y: cv.height * 0.75, vx: (left ? 1 : -1) * (200 + Math.random() * cv.width * 0.9), vy: -500 - Math.random() * cv.height * 1.1, r: Math.random() * 6, vr: Math.random() * 14 - 7, s: 9 + Math.random() * 11, c: cs[i % 6], life: 4 });
  }
  if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
}
const replay = (el, cls, ms) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(() => el.classList.remove(cls), ms); };
export function shake() { replay(document.getElementById('app'), 'shake', 520); }
export function flash(color = '#ff2d46') {
  const f = document.getElementById('flash'); f.style.background = color; replay(f, 'on', 420);
}
export function edge(on, color = '#ff2d46') { const e = document.getElementById('edge'); e.style.setProperty('--ec', color); e.classList.toggle('on', !!on); }
export function buzz(pattern = 15) { if (settings.get('haptic')) try { navigator.vibrate?.(pattern); } catch { /* desteklenmiyor */ } }
export function fail() { shake(); flash(); buzz([120, 60, 260]); }
export function ripple(e) {
  const b = e.target.closest?.('button, .bigbtn, .gcard'); if (!b || calm.matches) return;
  const r = b.getBoundingClientRect(), s = document.createElement('span');
  s.className = 'ripple'; s.style.left = e.clientX - r.left + 'px'; s.style.top = e.clientY - r.top + 'px';
  b.append(s); setTimeout(() => s.remove(), 500);
}
