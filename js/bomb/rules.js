// Bomba İmha kurallarının TEK kaynağı. Oyun (imha.js) ve kılavuz (kilavuz.html) aynı dosyayı okur.
import { rint, pick, shuffle } from '../core/store.js';
export const WIRE = { kirmizi: ['Kırmızı', '#ff3b52'], mavi: ['Mavi', '#3f8cff'], sari: ['Sarı', '#ffd400'], yesil: ['Yeşil', '#22c55e'], beyaz: ['Beyaz', '#ffffff'] };
const n = (w, c) => w.filter((x) => x === c).length, odd = (b) => b.digit % 2 === 1;
// Kurallar yukarıdan aşağı okunur, ilk uyan uygulanır. cut: 0'dan başlayan kablo sırası.
export const WIRE_RULES = {
  3: [
    { t: 'Hiç sarı kablo yoksa', d: '1. kabloyu kes', when: (w) => !n(w, 'sari'), cut: () => 0 },
    { t: 'İlk kablo kırmızıysa', d: 'Son kabloyu kes', when: (w) => w[0] === 'kirmizi', cut: (w) => w.length - 1 },
    { t: 'Hiçbiri değilse', d: '2. kabloyu kes', when: () => true, cut: () => 1 }],
  4: [
    { t: 'Birden fazla mavi kablo varsa', d: 'İlk maviyi kes', when: (w) => n(w, 'mavi') > 1, cut: (w) => w.indexOf('mavi') },
    { t: 'Seri numarasının sonu tekse', d: '3. kabloyu kes', when: (w, b) => odd(b), cut: () => 2 },
    { t: 'Hiç yeşil kablo yoksa', d: '1. kabloyu kes', when: (w) => !n(w, 'yesil'), cut: () => 0 },
    { t: 'Hiçbiri değilse', d: 'Son kabloyu kes', when: () => true, cut: (w) => w.length - 1 }],
  5: [
    { t: 'Son kablo beyazsa', d: '2. kabloyu kes', when: (w) => w[4] === 'beyaz', cut: () => 1 },
    { t: 'Tam 1 kırmızı kablo varsa', d: 'Kırmızıyı kes', when: (w) => n(w, 'kirmizi') === 1, cut: (w) => w.indexOf('kirmizi') },
    { t: 'Bombada 2\'den fazla pil varsa', d: '4. kabloyu kes', when: (w, b) => b.battery > 2, cut: () => 3 },
    { t: 'Hiçbiri değilse', d: '1. kabloyu kes', when: () => true, cut: () => 0 }],
};
export const solveWires = (w, b) => WIRE_RULES[w.length].find((r) => r.when(w, b)).cut(w);

const s = (d) => `<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
// Bilerek tarif etmesi zor semboller. "Kuyruklu patates" diyen kazanır.
export const SYMBOLS = {
  a: s('<circle cx="18" cy="16" r="10"/><path d="M26 23q8 4 6 13"/><circle cx="18" cy="16" r="2"/>'),
  b: s('<path d="M20 4v32M8 12q12 10 24 0M10 30q10-9 20 0"/>'),
  c: s('<path d="M30 8Q8 4 9 20t22 12M9 20h14"/><circle cx="30" cy="20" r="2.500"/>'),
  d: s('<path d="M20 5l14 28H6Z"/><circle cx="20" cy="24" r="4"/>'),
  e: s('<path d="M8 8q12 0 12 12t12 12M32 8Q20 8 20 20T8 32"/><circle cx="20" cy="6" r="1.500"/>'),
  f: s('<path d="M7 16q0-10 7-10t6 10q0-10 7-10t6 10q0 12-13 18Q7 28 7 16Z"/><path d="M20 16v8"/>'),
  g: s('<path d="M12 5v30M12 8h16q6 8-2 12H12M20 20l10 14"/><path d="M6 14h12"/>'),
  h: s('<circle cx="20" cy="20" r="14"/><path d="M20 6q-9 7 0 14t0 14"/>'),
  i: s('<path d="M8 34V14q0-9 9-9t7 9-7 8M24 34l8-10M24 24l8 10"/>'),
  j: s('<path d="M20 4l4 12 12 1-9 8 3 12-10-7-10 7 3-12-9-8 12-1Z"/>'),
  k: s('<path d="M5 20q15-18 30 0-15 18-30 0Z"/><path d="M20 12v16M12 5l3 5M28 5l-3 5"/>'),
  l: s('<path d="M10 6v18q0 10 10 10t10-10V6M4 6h12M24 6h12"/><circle cx="20" cy="22" r="2"/>'),
  m: s('<path d="M6 30q6-24 14-10T34 10M28 8l7 1-2 7"/><path d="M10 35h18"/>'),
  n: s('<rect x="8" y="8" width="24" height="24" rx="3" transform="rotate(45 20 20)"/><path d="M13 20h14"/>'),
  o: s('<path d="M20 34V16M20 16q-14 2-13-11 13-1 13 11ZM20 22q12 1 12-10-11 0-12 10Z"/>'),
  p: s('<path d="M7 10h26M7 10q0 10 13 10T33 10M20 20v14M12 34h16"/>'),
  r: s('<path d="M20 20q0-5 5-5t5 7-10 8T8 19 21 6t14 13"/>'),
  t: s('<path d="M14 5v30M26 5v30M6 14h28M6 26h28"/>'),
};
export const COLUMNS = ['aehkrt', 'bdfjlt', 'cgimoh', 'npajdc', 'ekolbg'].map((x) => [...x]);

export const BTN = { mavi: ['Mavi', '#3f8cff', '#fff'], kirmizi: ['Kırmızı', '#ff3b52', '#fff'], sari: ['Sarı', '#ffd400', '#0b0e22'], beyaz: ['Beyaz', '#ffffff', '#0b0e22'] };
export const LABELS = ['BAS', 'PATLAT', 'DUR', 'TUT'];
export const HOLD_RULES = [
  { t: 'Düğme mavi ve üstünde DUR yazıyorsa', hold: true, when: (m) => m.color === 'mavi' && m.label === 'DUR' },
  { t: '2\'den fazla pil var ve PATLAT yazıyorsa', hold: false, when: (m, b) => b.battery > 2 && m.label === 'PATLAT' },
  { t: 'Düğme kırmızıysa', hold: false, when: (m) => m.color === 'kirmizi' },
  { t: 'Düğme sarıysa', hold: true, when: (m) => m.color === 'sari' },
  { t: 'TUT yazıyor ve seri numarasının sonu tekse', hold: false, when: (m, b) => m.label === 'TUT' && odd(b) },
  { t: 'Hiçbiri değilse', hold: true, when: () => true },
];
export const mustHold = (m, b) => HOLD_RULES.find((r) => r.when(m, b)).hold;
// Basılı tutunca yanan şeridin rengi → sayaçta bu rakam görünürken bırak.
export const STRIP = { mavi: 4, sari: 5, kirmizi: 1, beyaz: 2 };

export const CODE = { kirmizi: [7, 3], mavi: [2, 8], yesil: [5, 1], sari: [9, 6] }; // [seri sonu çift, tek]
export const solveCode = (lights, b) => { const c = lights.map((l) => CODE[l][odd(b) ? 1 : 0]); return (b.battery >= 3 ? c.reverse() : c).join(''); };

export const TYPES = ['kablo', 'sembol', 'dugme', 'sifre'];
export function makeBomb(count) {
  const L = 'ABCDEFGHKLMNPRSTUVYZ', digit = rint(0, 9);
  const b = { serial: pick(L) + pick(L) + rint(1, 9) + pick(L) + digit, digit, battery: rint(1, 4) };
  const order = shuffle(TYPES), types = count <= 4 ? order.slice(0, count) : shuffle([...order, ...shuffle(TYPES).slice(0, count - 4)]);
  b.mods = types.map((type) => {
    if (type === 'kablo') return { type, wires: Array.from({ length: rint(3, 5) }, () => pick(Object.keys(WIRE))) };
    if (type === 'sembol') { const col = pick(COLUMNS); return { type, symbols: shuffle(shuffle(col).slice(0, 4)) }; }
    if (type === 'dugme') return { type, color: pick(Object.keys(BTN)), label: pick(LABELS), strip: pick(Object.keys(STRIP)) };
    return { type, lights: Array.from({ length: 4 }, () => pick(Object.keys(CODE))) };
  });
  return b;
}
export const symbolOrder = (symbols) => COLUMNS.find((c) => symbols.every((x) => c.includes(x))).filter((x) => symbols.includes(x));
