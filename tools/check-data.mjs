// Kart hacmi, tekrar ve bomba kuralı denetimi.
import { existsSync } from 'node:fs';
import { THEMES, MODES } from '../data/temalar.js';
let bad = 0; const fail = (m) => { console.error('HATA', m); bad++; };
const NEED = { dalgaboyu: [100, 2], ihale: [100, 2], siralama: [80, 3], encokkim: [150, 1] }; let total = 0;
for (const [g, [min, n]] of Object.entries(NEED)) {
  const d = (await import(`../data/${g}.js`)).default, all = Object.values(d).flat(), seen = new Set();
  for (const t of Object.keys(d)) if (!THEMES[t]) fail(`${g}: bilinmeyen tema ${t}`);
  for (const c of all) { if (c.length !== n || c.some((x) => !x.trim())) fail(`${g}: biçim ${c}`); const k = c[0].toLocaleLowerCase('tr') + (g === 'dalgaboyu' ? c[1] : ''); if (seen.has(k)) fail(`${g}: tekrar ${c[0]}`); seen.add(k); if (g === 'ihale' && !['kolay', 'orta', 'zor'].includes(c[1])) fail('zorluk ' + c); }
  if (all.length < min) fail(`${g}: ${all.length} < ${min}`);
  total += all.length; console.log(g, all.length, Object.entries(d).map(([k, v]) => `${k}:${v.length}`).join(' '));
}
for (const [k, m] of Object.entries(MODES)) for (const t of m.themes) if (!THEMES[t]) fail(`mod ${k}: ${t}`);
console.log('toplam kart', total);
if (existsSync(new URL('../js/bomb/rules.js', import.meta.url))) {
  const R = await import('../js/bomb/rules.js'), hist = {};
  for (let i = 0; i < 20000; i++) {
    const b = R.makeBomb(3 + (i % 3));
    for (const m of b.mods) {
      if (m.type === 'kablo') { const c = R.solveWires(m.wires, b); if (!(c >= 0 && c < m.wires.length)) fail('kablo çözümsüz ' + JSON.stringify(m)); hist['k' + m.wires.length + ':' + R.WIRE_RULES[m.wires.length].findIndex((r) => r.when(m.wires, b))] = 1; }
      if (m.type === 'sembol') { const cols = R.COLUMNS.filter((c) => m.symbols.every((s) => c.includes(s))); if (cols.length !== 1) fail('sembol sütunu tek değil'); }
      if (m.type === 'dugme') hist['d' + R.HOLD_RULES.findIndex((r) => r.when(m, b))] = 1;
      if (m.type === 'sifre' && !/^\d{4}$/.test(R.solveCode(m.lights, b))) fail('şifre');
    }
  }
  const want = Object.entries(R.WIRE_RULES).flatMap(([n, r]) => r.map((_, i) => `k${n}:${i}`)).concat(R.HOLD_RULES.map((_, i) => 'd' + i));
  for (const w of want) if (!hist[w]) fail('ulaşılamayan bomba kuralı ' + w);
  console.log('bomba: 20000 bomba, tüm kurallar ulaşılabilir:', want.every((w) => hist[w]));
}
process.exit(bad ? 1 : 0);
