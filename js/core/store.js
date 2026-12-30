// Kalıcı veri katmanı. Aynı alan adındaki başka projelerle çakışmamak için "pg:" öneki kullanılır.
const mem = {};
export const store = {
  get(key, def) {
    if (key in mem) return mem[key];
    try {
      const raw = localStorage.getItem('pg:' + key);
      mem[key] = raw === null ? def : JSON.parse(raw);
    } catch { mem[key] = def; }
    return mem[key];
  },
  set(key, val) {
    mem[key] = val;
    try { localStorage.setItem('pg:' + key, JSON.stringify(val)); } catch { /* depolama dolu/kapalı: oturum belleğinde sürer */ }
    return val;
  },
};
export const settings = {
  defaults: { volume: 1, penalty: 'kapali', chaos: false, haptic: true, themesOff: [], deckMode: 'karisik', mixCustom: true },
  get(k) { return { ...this.defaults, ...store.get('settings', {}) }[k]; },
  set(k, v) { store.set('settings', { ...store.get('settings', {}), [k]: v }); },
};
export const rnd = (a, b) => a + Math.random() * (b - a);
export const rint = (a, b) => Math.floor(rnd(a, b + 1));
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
