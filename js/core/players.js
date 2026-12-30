// Gecenin Oyuncuları + cihazlar arası aktarım + Kim Başlasın?
import { store, pick, shuffle } from './store.js';
import { h, fill, modal, toast, confirmBox } from './ui.js';
import { sfx } from './audio.js';
import { confetti, buzz } from './fx.js';
import qrcode from '../../vendor/qrcode.mjs';

const EMOJI = ['🦊', '🐸', '🦄', '🐙', '🦖', '🐼', '🦩', '🐯', '🦉', '🐵', '🦈', '🐝', '🦥', '🐨', '🦔', '🐲', '🥑', '🌶️', '🍕', '👽', '🤖', '👻', '🧿', '🥒'];
const COLORS = ['#ff5fae', '#2fe0ff', '#a6f03c', '#ffc93c', '#ff8a3c', '#b08bff', '#3df0b0', '#ff6b6b', '#7fa6ff', '#f5a3ff', '#e8ff6b', '#7ef0ff'];
export const MAX = 16;
let current = null;
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const clean = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();

export const players = {
  all: () => store.get('players', []),
  byId: (id) => players.all().find((p) => p.id === id),
  save(list) { store.set('players', list); if (!list.some((p) => p.id === current)) current = list[0]?.id || null; },
  add(name, dry = false) {
    name = clean(name).slice(0, 16); const list = players.all();
    if (!name || list.length >= MAX) return null;
    const free = (arr, k) => pick(arr.filter((x) => !list.some((p) => p[k] === x)).length ? arr.filter((x) => !list.some((p) => p[k] === x)) : arr);
    const p = { id: uid(), name, emoji: free(EMOJI, 'emoji'), color: free(COLORS, 'color'), dry: !!dry };
    players.save([...list, p]); return p;
  },
  current() { const l = players.all(); return l.find((p) => p.id === current) || l[0] || null; },
  setCurrent(id) { current = id; },
  next() { const l = players.all(); if (!l.length) return null; const i = l.findIndex((p) => p.id === players.current().id); return l[(i + 1) % l.length]; },
  advance() { const n = players.next(); if (n) current = n.id; return n; },
};

export function playersModal(onclose) {
  const list = h('div.plist');
  const inp = h('input.text', { type: 'text', maxlength: 16, placeholder: 'İsim yaz, Enter\'a bas', 'aria-label': 'Oyuncu ismi', autocomplete: 'off', enterkeyhint: 'done' });
  const draw = () => {
    const l = players.all();
    fill(list, l.length ? l.map((p) => h('div.prow', { style: { '--pc': p.color } },
      h('button.pemoji', { 'aria-label': 'Simgeyi değiştir', onclick: () => { players.save(players.all().map((x) => (x.id === p.id ? { ...x, emoji: pick(EMOJI.filter((e) => e !== p.emoji)) } : x))); sfx.pop(); draw(); } }, p.emoji),
      h('b', {}, p.name),
      h('button.mini', { 'aria-pressed': String(!!p.dry), title: 'İçkili Mod\'da bu kişiye içki yerine görev gelir', onclick: () => { players.save(players.all().map((x) => (x.id === p.id ? { ...x, dry: !x.dry } : x))); draw(); } }, p.dry ? '🚫🍺 İçmiyor' : '🍺 İçiyor'),
      h('button.mini.del', { 'aria-label': p.name + ' sil', onclick: () => { players.save(players.all().filter((x) => x.id !== p.id)); draw(); } }, '✕'),
    )) : h('p.muted', {}, 'Henüz kimse yok. İsim ekle ya da boş bırak, misafir modda oynayın.'));
  };
  const addNow = (e) => { e?.preventDefault(); if (!clean(inp.value)) return; if (players.add(inp.value)) { sfx.pop(); inp.value = ''; draw(); inp.focus(); } else toast(`En fazla ${MAX} oyuncu eklenebilir.`); };
  draw();
  modal({ title: 'Gecenin Oyuncuları', onclose, body: [
    h('form.row', { onsubmit: addNow }, inp, h('button.btn.main', { type: 'submit' }, 'Ekle')), list,
    h('div.row', {}, h('button.btn.ghost', { onclick: transferModal }, '📲 Başka cihaza aktar'),
      h('button.btn.ghost', { onclick: () => { players.save(shuffle(players.all())); sfx.pop(); draw(); } }, '🔀 Sırayı karıştır')),
  ] });
  if (matchMedia('(pointer: fine)').matches) inp.focus();
}

// ---- Aktarım ----
const CARD_KINDS = { encokkim: 1, ihale: 2, siralama: 3, dalgaboyu: 2 };
const exportData = () => ({ v: 1, players: players.all().map(({ name, emoji, color, dry }) => ({ name, emoji, color, dry })), custom: store.get('custom', {}) });
export function parseImport(text) {
  const d = JSON.parse(text);
  if (!d || typeof d !== 'object' || (!Array.isArray(d.players) && !d.custom)) throw new Error('biçim');
  const ps = (Array.isArray(d.players) ? d.players : []).slice(0, MAX).map((p) => ({
    id: uid(), name: clean(p?.name).slice(0, 16), emoji: clean(p?.emoji).slice(0, 8) || pick(EMOJI),
    color: /^#[0-9a-f]{6}$/i.test(p?.color) ? p.color : pick(COLORS), dry: !!p?.dry })).filter((p) => p.name);
  const custom = {};
  for (const [k, n] of Object.entries(CARD_KINDS)) {
    const arr = Array.isArray(d.custom?.[k]) ? d.custom[k] : [];
    custom[k] = arr.slice(0, 500).filter((c) => Array.isArray(c) && c.length === n && c.every((x) => typeof x === 'string' && x.trim())).map((c) => c.map((x) => clean(x).slice(0, 160)));
  }
  return { players: ps, custom };
}
function applyImport(d) {
  if (d.players.length) players.save(d.players);
  const cur = store.get('custom', {}), out = {};
  for (const k of Object.keys(CARD_KINDS)) { const seen = new Set(); out[k] = [...(cur[k] || []), ...d.custom[k]].filter((c) => { const s = c.join('|'); return !seen.has(s) && seen.add(s); }); }
  store.set('custom', out);
}
export function offerImport(text, done) {
  let d; try { d = parseImport(text); } catch { toast('Bu metin okunamadı. Tamamını kopyaladığından emin ol.'); return; }
  const n = Object.values(d.custom).reduce((a, c) => a + c.length, 0);
  confirmBox('İçe aktarılsın mı?', `${d.players.length} oyuncu ve ${n} özel kart gelecek.${d.players.length && players.all().length ? ' Buradaki oyuncu listesi değişecek.' : ''}`, 'Aktar', () => { applyImport(d); toast('Aktarıldı!'); sfx.good(); done?.(); });
}
export function qrNode(text) {
  const q = qrcode(0, 'L'); q.addData(text, 'Byte'); q.make();
  const n = q.getModuleCount(), c = h('canvas.qr', { role: 'img', 'aria-label': 'QR kod' }), m = 4, s = 8;
  c.width = c.height = (n + m * 2) * s; const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#0a0c1c';
  for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) x.fillRect((k + m) * s, (r + m) * s, s, s);
  return c;
}
const b64 = (s) => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const unb64 = (s) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)));
export function transferModal() {
  const json = JSON.stringify(exportData());
  const ta = h('textarea.text', { rows: 3, placeholder: 'Diğer cihazdan kopyaladığın metni buraya yapıştır', 'aria-label': 'İçe aktarılacak metin' });
  const url = new URL('./', location.href); url.hash = 'aktar=' + (json.length < 6000 ? b64(json) : '');
  const small = url.href.length <= 1300;
  modal({ title: 'Cihazlar arası aktarım', body: [
    h('div.transfer', {},
      small ? h('div', {}, qrNode(url.href), h('p.muted', {}, 'Diğer cihazın kamerasıyla okut.')) : h('p.muted', {}, 'Deste QR için büyük. Aşağıdaki düğmeyle metni kopyala.'),
      h('div', {},
        h('button.btn.main', { onclick: async () => { try { await navigator.clipboard.writeText(json); toast('Kopyalandı! Diğer cihaza gönderip yapıştır.'); } catch { ta.value = json; ta.select(); toast('Otomatik kopyalanamadı. Seçili metni elle kopyala.'); } } }, '📋 Metni kopyala'),
        ta, h('button.btn.ghost', { onclick: () => ta.value.trim() && offerImport(ta.value) }, '📥 Yapıştırılanı içe aktar'))),
  ] });
}

// ---- Kim Başlasın? ----
export function whoStarts() {
  const l = players.all();
  if (l.length < 2) { toast('Önce en az 2 oyuncu ekle.', { label: 'Ekle', action: () => playersModal() }); return; }
  const face = h('div.who-face'), name = h('div.who-name'), word = h('p.muted', {}, 'Seçiliyor…');
  const again = h('button.btn.main', { 'data-primary': true, onclick: () => run() }, 'Tekrar çevir');
  const m = modal({ title: 'Kim Başlasın?', cls: 'small center', body: [face, name, word, again], onclose: () => clearTimeout(t) });
  let t;
  function run() {
    again.style.visibility = 'hidden'; word.textContent = 'Seçiliyor…'; m.el.classList.remove('won');
    const win = Math.floor(Math.random() * l.length), steps = 22, off = (win - steps % l.length + l.length * 2) % l.length;
    let i = 0;
    const step = () => {
      const p = l[(off + i) % l.length];
      face.textContent = p.emoji; name.textContent = p.name; name.style.color = p.color; sfx.tick(i % 2);
      if (i++ < steps) { t = setTimeout(step, 30 + 160 * Math.pow(i / steps, 3)); return; }
      players.setCurrent(p.id); word.textContent = 'başlıyor!'; m.el.classList.add('won'); sfx.fanfare(); confetti(90); buzz(60); again.style.visibility = '';
    };
    step();
  }
  run();
}
