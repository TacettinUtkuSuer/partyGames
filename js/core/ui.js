// DOM yardımcıları, modal, bildirim ve ortak bileşenler.
import { sfx } from './audio.js';

export function h(tag, props, ...kids) {
  const [name, ...cls] = tag.split('.');
  const el = document.createElement(name || 'div');
  if (cls.length) el.className = cls.join(' ');
  for (const [k, v] of Object.entries(props || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'style') for (const [s, x] of Object.entries(v)) el.style.setProperty(s, x);
    else if (k === 'class') el.className += ' ' + v;
    else if (k === 'value') el.value = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  add(el, kids);
  return el;
}
function add(el, kids) {
  for (const k of kids.flat(9)) if (k !== null && k !== undefined && k !== false) el.append(k instanceof Node ? k : String(k));
}
export const fill = (el, ...kids) => { el.textContent = ''; add(el, kids); return el; };
// Yalnızca uygulamanın kendi sabit SVG metinleri için.
export function svg(markup, cls = '') {
  const s = document.createElement('span'); s.className = 'svg ' + cls; s.setAttribute('aria-hidden', 'true'); s.innerHTML = markup; return s;
}

const stack = [];
export const topModal = () => stack[stack.length - 1]?.el || null;
export function closeTop() { const m = stack[stack.length - 1]; if (m && m.dismiss) { m.close(); return true; } return false; }
export function closeAll() { while (stack.length) stack[stack.length - 1].close(true); }

export function modal({ title, body, cls = '', dismiss = true, onclose } = {}) {
  const box = h('div.modal-box', { role: 'dialog', 'aria-modal': 'true', 'aria-label': title || 'Pencere' },
    (title || dismiss) && h('div.modal-head', {}, h('h2', {}, title || ''), dismiss && h('button.x', { 'aria-label': 'Kapat', onclick: () => m.close() }, '✕')),
    h('div.modal-body', {}, body));
  const el = h('div.modal', { class: cls }, box);
  let downOn = null;
  el.addEventListener('pointerdown', (e) => { downOn = e.target; });
  el.addEventListener('click', (e) => { if (dismiss && e.target === el && downOn === el) m.close(); });
  const m = { el, dismiss, close(silent) {
    const i = stack.indexOf(m); if (i < 0) return;
    stack.splice(i, 1); el.remove(); if (!silent) onclose?.();
  } };
  stack.push(m); document.body.append(el);
  return m;
}
let toastTimer;
export function toast(msg, { action, label, ms = 2600 } = {}) {
  document.querySelector('.toast')?.remove(); clearTimeout(toastTimer);
  const t = h('div.toast', { role: 'status' }, msg, action && h('button.toast-btn', { onclick: () => { t.remove(); action(); } }, label));
  document.body.append(t); toastTimer = setTimeout(() => t.remove(), ms);
}
export function confirmBox(title, text, yes, fn) {
  const m = modal({ title, cls: 'small', body: [h('p', {}, text), h('div.row', {}, h('button.btn.ghost', { onclick: () => m.close() }, 'Vazgeç'), h('button.btn.main', { 'data-primary': true, onclick: () => { m.close(); fn(); } }, yes))] });
}
// Parçalı seçim düğmesi. items: [[değer, etiket], ...]
export function segmented(items, value, onchange, label) {
  const wrap = h('div.seg.no-tap', { role: 'group', 'aria-label': label || '' });
  const btns = items.map(([v, t]) => h('button', { 'aria-pressed': String(v === value), onclick: () => {
    btns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn(v)))); sfx.tap(); onchange(v);
  } }, t));
  const btn = (v) => btns[items.findIndex((i) => i[0] === v)];
  wrap.append(...btns);
  return label ? h('div.field.no-tap', {}, h('span.field-label', {}, label), wrap) : wrap;
}
// Her rakam sabit genişlikli kutuda durur: sayaç asla titremez.
export function setDigits(el, str) {
  const n = el.children.length;
  if (n !== str.length) { el.textContent = ''; for (const _ of str) el.append(document.createElement('i')); }
  for (let i = 0; i < str.length; i++) {
    const c = el.children[i], ch = str[i];
    if (c.textContent !== ch) { c.textContent = ch; c.className = /[\d?]/.test(ch) ? '' : 'p'; }
  }
}
export function digits(str, cls = '') { const el = h('div.digits', { class: cls }); setDigits(el, str); return el; }
export const fmtS = (ms, d = 3) => (ms / 1000).toFixed(d);
export const fmtDev = (ms) => (ms >= 0 ? '+' : '−') + (Math.abs(ms) / 1000).toFixed(3);
export const playerChip = (p, props = {}) => h('button.pchip', { style: { '--pc': p.color }, ...props }, h('span.pemoji', {}, p.emoji), h('span', {}, p.name));
