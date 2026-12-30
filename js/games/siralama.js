import data from '../../data/siralama.js';
import { h, fill, playerChip } from '../core/ui.js';
import { createDeck, deckBar, emptyDeck, themeTag } from '../core/deck.js';
import { shuffle, clamp } from '../core/store.js';
import { night } from '../core/night.js';
import { peekButton } from '../core/peek.js';
import { playersModal } from '../core/players.js';
const EM = ['🔴', '🔵', '🟢', '🟡', '🟣', '🟠', '⚪', '🟤', '🩷', '🩵'], CO = ['#ff5f5f', '#5f9bff', '#4dff88', '#ffe23d', '#b08bff', '#ff8a3c', '#dfe4ff', '#b98058', '#ff9ccb', '#7ef0ff'];
export default function (ctx) {
  const m = ctx.mem; m.deck ||= createDeck('siralama', data); const deck = m.deck, roster = ctx.players.all();
  if (!m.team) return setup();
  const card = m.card || (m.card = deck.next());
  if (!card) return emptyDeck(ctx, deck, () => { m.card = null; ctx.restart(); });
  const go = (c) => { m.card = c; ctx.restart(); };
  const cap = m.team[m.cap % m.team.length], crew = m.team.filter((p) => p !== cap), nums = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, crew.length), secret = new Map(crew.map((p, i) => [p, nums[i]]));
  const q = () => [h('div.qcard', {}, themeTag(card), h('h2', {}, card.f[0]), h('div.row', {}, h('span.diff.kolay', {}, '1 = ' + card.f[1]), h('span.diff.zor', {}, '10 = ' + card.f[2])))];
  ctx.setActive(false);
  ctx.show('center', q(), ctx.chaosNode(ctx.chaos('genel')), h('div.hint', {}, `Kaptan: ${cap.emoji} ${cap.name}. Diğerleri sırayla sayısına bakacak.`), h('button.bigbtn', { 'data-primary': true, onclick: () => deal(0) }, 'SAYILARI DAĞIT'), h('div.row', {}, deckBar(deck, { onback: () => go(deck.back()), onskip: () => go(null), onchange: () => go(null) }), h('button.btn.ghost', { onclick: () => { m.team = null; ctx.restart(); } }, '👥 Kadro')));

  function setup() {
    ctx.setActive(false); let on = new Set(roster.slice(0, 10).map((p) => p.id)), guests = clamp(m.guests || 4, 3, 10);
    const real = roster.length >= 3, msg = h('div.hint', {}, real ? 'Kimler oynuyor? (3–10 kişi)' : 'Kaç kişisiniz?'), n = h('b', {}, guests);
    const start = () => { const t = real ? roster.filter((p) => on.has(p.id)) : Array.from({ length: guests }, (_, i) => ({ id: null, name: `${i + 1}. Oyuncu`, emoji: EM[i], color: CO[i] })); if (t.length < 3 || t.length > 10) { msg.textContent = 'En az 3, en fazla 10 kişi seç!'; ctx.fx.shake(); return; } m.team = t; m.cap = 0; m.card = null; ctx.restart(); };
    ctx.show('center', msg, real ? h('div.chips', {}, roster.map((p) => playerChip(p, { 'aria-pressed': String(on.has(p.id)), onclick: (e) => { on.has(p.id) ? on.delete(p.id) : on.add(p.id); e.currentTarget.setAttribute('aria-pressed', String(on.has(p.id))); } })))
      : [h('div.stepper', {}, h('button', { 'aria-label': 'Azalt', onclick: () => { guests = clamp(guests - 1, 3, 10); m.guests = guests; n.textContent = guests; } }, '−'), n, h('button', { 'aria-label': 'Artır', onclick: () => { guests = clamp(guests + 1, 3, 10); m.guests = guests; n.textContent = guests; } }, '+')), h('button.btn.ghost', { onclick: () => playersModal(() => ctx.restart()) }, 'İsimlerle oynamak için oyuncu ekle')],
    h('button.bigbtn', { 'data-primary': true, onclick: start }, 'HAZIRIZ!'));
  }
  function deal(i) {
    if (i >= crew.length) return talk();
    ctx.setActive(true); const p = crew[i], sh = h('div.shield', {}, '🙈'), next = h('button.btn.main', { disabled: true, onclick: () => deal(i + 1) }, i + 1 < crew.length ? `Gördüm. Cihazı ver: ${crew[i + 1].emoji} ${crew[i + 1].name} →` : 'Gördüm, hazırız →');
    const btn = peekButton(ctx, { onshow: () => { sh.classList.add('open'); fill(sh, h('div.secret', {}, secret.get(p))); next.disabled = false; }, onhide: () => { sh.classList.remove('open'); fill(sh, '🙈'); } });
    ctx.show('center', h('div.holder', { style: { color: p.color } }, `${p.emoji} ${p.name}`), sh, h('div.hint', {}, 'Sayını yalnız sen gör.'), btn, next);
  }
  function talk() {
    ctx.setAction(null);
    ctx.show('center', q(), h('div.hint', {}, 'Herkes sırayla sayısına uygun bir cevap uydursun. Sayıyı söylemek yasak!'), h('button.bigbtn', { 'data-primary': true, onclick: sort }, 'KAPTAN DİZSİN'));
  }
  function sort() {
    let order = shuffle(crew), sel = null, shown = 0; const list = h('div.sortlist.no-tap'), rows = new Map(), avail = Math.max(260, ctx.stage.clientHeight - 260), rh = clamp(avail / order.length, 52, 82);
    list.style.height = rh * order.length + 'px';
    for (const p of order) { const r = h('div.srow', { style: { '--pc': p.color, height: rh - 8 + 'px' } }, h('span', {}, p.emoji), h('span', {}, p.name), h('span.grip', {}, '⇅')); rows.set(p, r); list.append(r); }
    const place = (skip) => order.forEach((p, i) => { if (p !== skip) rows.get(p).style.top = i * rh + 'px'; }); place();
    const btn = h('button.bigbtn', { 'data-primary': true, onclick: reveal }, 'SAYILARI AÇ');
    let held = null, off = 0, moved = false, y0 = 0;
    const select = (p) => { rows.forEach((r) => r.classList.remove('sel')); if (sel && p && sel !== p) { const a = order.indexOf(sel), b = order.indexOf(p); [order[a], order[b]] = [order[b], order[a]]; sel = null; ctx.sfx.pop(); place(); } else { sel = sel === p ? null : p; if (sel) rows.get(sel).classList.add('sel'); } };
    list.addEventListener('pointerdown', (e) => { if (shown || held) return; const r = e.target.closest('.srow'); if (!r) return; held = [...rows].find(([, x]) => x === r)[0]; off = e.clientY - r.getBoundingClientRect().top; y0 = e.clientY; moved = false; list.setPointerCapture(e.pointerId); });
    list.addEventListener('pointermove', (e) => { if (!held) return; if (!moved && Math.abs(e.clientY - y0) < 8) return; const r = rows.get(held); if (!moved) { moved = true; r.classList.add('held'); select(null); }
      const y = clamp(e.clientY - list.getBoundingClientRect().top - off, 0, rh * (order.length - 1)), i = Math.round(y / rh), c = order.indexOf(held); r.style.top = y + 'px'; if (i !== c) { order.splice(c, 1); order.splice(i, 0, held); ctx.sfx.tick(); place(held); } });
    const drop = () => { if (!held) return; const p = held; held = null; rows.get(p).classList.remove('held'); if (moved) place(); else select(p); };
    list.addEventListener('pointerup', drop); list.addEventListener('pointercancel', drop);
    const hint = h('div.hint', {}, `${cap.emoji} ${cap.name}, sürükle ya da iki isme dokunup yer değiştir.`), scaleTop = h('div.scale', {}, h('b', {}, '1 '), card.f[1]), scaleBot = h('div.scale', {}, h('b', {}, '10 '), card.f[2]);
    ctx.show('center', h('div.hint', {}, card.f[0]), hint, scaleTop, list, scaleBot, btn);
    let wrong = 0, max = 0;
    function reveal() {
      if (shown >= order.length) return; select(null);
      const p = order[shown], v = secret.get(p), r = rows.get(p), ok = v > max; if (!ok) wrong++; max = Math.max(max, v); shown++;
      r.lastChild.className = 'num'; r.lastChild.textContent = v; r.classList.remove('sel'); r.classList.add(ok ? 'right' : 'wrong'); if (ok) ctx.sfx.hit(shown * 2); else { ctx.sfx.bad(); ctx.fx.fail(); }
      btn.textContent = shown < order.length ? 'SIRADAKİNİ AÇ' : 'SONUÇ';
      if (shown < order.length) return;
      ctx.setActive(false); ctx.guard(500); const perfect = !wrong; if (perfect) { ctx.fx.confetti(220); ctx.sfx.fanfare(); if (cap.id) night.log(cap, 'sira'); }
      hint.textContent = perfect ? 'KUSURSUZ DİZİLİŞ!' : wrong === 1 ? 'Tek hata! Ucundan kaçtı.' : `${wrong} kişi yanlış yerde.`; hint.style.color = perfect ? 'var(--good)' : 'var(--warn)';
      if (!perfect) { const n = ctx.penaltyNode(cap.id ? cap : null); if (n) hint.after(n); }
      btn.replaceWith(h('button.bigbtn', { 'data-primary': true, onclick: () => { m.cap++; go(null); } }, 'YENİ TUR'));
    }
  }
}
