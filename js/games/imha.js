import { h, svg, fill } from '../core/ui.js';
import { ART } from '../icons.js';
import { qrNode } from '../core/players.js';
import { WIRE, SYMBOLS, BTN, STRIP, solveWires, mustHold, solveCode, symbolOrder, makeBomb } from '../bomb/rules.js';
const LEVEL = { kolay: [3, 240, 'Kolay'], orta: [4, 270, 'Orta'], zor: [5, 270, 'Zor'] };
const mmss = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
export default function (ctx) {
  let lv = ctx.opt('zorluk', 'kolay'); const url = new URL('./kilavuz.html', location.href.split(/[?#]/)[0]).href;
  ctx.setActive(false); ctx.setAction(null);
  ctx.show('imha-start', h('div', {}, qrNode(url), h('div.url', {}, url)),
    h('div', {}, h('div.hint', {}, 'Uzmanlar kılavuzu telefondan açsın, bu ekrana bakmasın!'),
      h('a.btn.ghost', { href: './kilavuz.html', target: '_blank', rel: 'noopener' }, '📖 Kılavuzu aç / yazdır'),
      ctx.choice('zorluk', 'Zorluk', Object.entries(LEVEL).map(([k, v]) => [k, `${v[2]} · ${v[0]} modül`]), lv, (v) => { lv = v; }), ctx.chaosNode(ctx.chaos('genel')),
      h('button.bigbtn', { 'data-primary': true, onclick: play }, 'BOMBAYI KUR')));

  function play() {
    const [count, secs] = LEVEL[lv], bomb = makeBomb(count), end = performance.now() + secs * 1000; let strikes = 0, solved = 0, over = false;
    const time = h('div.btime', {}, mmss(secs * 1000)), st = h('div.strikes', { 'aria-label': 'Hatalar' }), left = () => Math.max(0, end - performance.now());
    const drawSt = () => fill(st, [0, 1, 2].map((i) => (i < strikes ? h('b', {}, '✖') : '✖'))); drawSt();
    const strike = (el) => { if (over) return; strikes++; drawSt(); ctx.fx.fail(); ctx.sfx.bad(); el.classList.remove('err'); void el.offsetWidth; el.classList.add('err'); ctx.after(450, () => el.classList.remove('err')); if (strikes >= 3) finish(false, 'Üç hata yaptınız.'); };
    const solve = (el) => { if (over || el.classList.contains('ok')) return; el.classList.add('ok'); solved++; ctx.sfx.good(); ctx.fx.buzz(40); if (solved === count) finish(true); };
    const done = (el) => over || el.classList.contains('ok');
    const build = {
      kablo(m, el) { const good = solveWires(m.wires, bomb);
        return h('div.wires', {}, m.wires.map((c, i) => h('button.wire', { style: { '--w': WIRE[c][1] }, 'aria-label': `${i + 1}. kablo, ${WIRE[c][0]}`, onclick: (e) => { const b = e.currentTarget; if (done(el) || b.classList.contains('cut')) return; b.classList.add('cut'); ctx.sfx.tick(true); i === good ? solve(el) : strike(el); } }, `${i + 1}`, h('span.cord')))); },
      sembol(m, el) { const order = symbolOrder(m.symbols); let k = 0;
        return h('div.syms', {}, m.symbols.map((s, i) => h('button.sym', { 'aria-label': `Sembol ${i + 1}`, onclick: (e) => { const b = e.currentTarget; if (done(el) || b.classList.contains('ok')) return; if (s === order[k]) { k++; b.classList.add('ok'); ctx.sfx.hit(k * 3); if (k === 4) solve(el); } else strike(el); } }, svg(SYMBOLS[s])))); },
      dugme(m, el) { const strip = h('div.strip'), [, w, k] = BTN[m.color]; let t0 = 0, stop = null;
        const b = h('button.holdbtn', { style: { '--w': w, '--k': k } }, m.label);
        b.addEventListener('pointerdown', (e) => { if (done(el) || t0 || e.button > 0) return; try { b.setPointerCapture(e.pointerId); } catch { /* sorun değil */ } t0 = performance.now(); stop = ctx.after(450, () => { strip.style.background = WIRE[m.strip][1]; strip.style.setProperty('--s', WIRE[m.strip][1]); strip.classList.add('on'); ctx.sfx.beep(600); }); });
        const up = () => { if (!t0) return; const held = performance.now() - t0 >= 450; t0 = 0; stop(); strip.classList.remove('on'); strip.style.background = ''; if (done(el)) return;
          const need = mustHold(m, bomb); (held === need && (!held || mmss(left()).includes(String(STRIP[m.strip])))) ? solve(el) : strike(el); };
        b.addEventListener('pointerup', up); b.addEventListener('pointercancel', () => { t0 = 0; stop?.(); strip.classList.remove('on'); strip.style.background = ''; });
        return h('div.holdrow', {}, b, strip); },
      sifre(m, el) { const good = solveCode(m.lights, bomb), out = h('div.code', {}, ''); let v = '';
        return [h('div.lights', {}, m.lights.map((c) => h('span', { style: { '--w': WIRE[c][1] }, role: 'img', 'aria-label': WIRE[c][0] }))), out, h('div.pad', {}, [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d) => h('button', { onclick: () => { if (done(el)) return; v += d; out.textContent = v; ctx.sfx.hit(d); if (v.length === 4) { if (v === good) solve(el); else { v = ''; strike(el); ctx.after(250, () => { out.textContent = ''; }); } } } }, d)))]; },
    };
    const mods = bomb.mods.map((m) => { const el = h('div.mod'); fill(el, h('span.lamp-s'), build[m.type](m, el)); return el; });
    ctx.setActive(true); ctx.setAction(null); ctx.sfx.start();
    ctx.show('defuse', h('div.bhead', {}, time, st, h('div', {}, h('small', {}, 'Seri No'), bomb.serial), h('div', {}, h('small', {}, 'Pil'), '🔋'.repeat(bomb.battery))), h('div.mods', { style: { '--cols': count === 4 ? 2 : 3 } }, mods));
    if (ctx.stage.clientWidth >= 1100 && count === 4) ctx.stage.querySelector('.mods').style.setProperty('--cols', 4);
    ctx.frame(() => { const t = mmss(left()); if (time.textContent !== t) time.textContent = t; if (left() < 30000) ctx.fx.edge(true); if (left() <= 0) finish(false, 'Süre bitti.'); });
    let hi = false; const tick = () => { if (over) return; hi = !hi; ctx.sfx.tick(hi); ctx.after(left() < 10000 ? 250 : left() < 30000 ? 500 : 1000 - strikes * 200, tick); }; tick();
    function finish(ok, why) {
      if (over) return; over = true; const l = left(); ctx.stopAll(); ctx.setActive(false); ctx.guard(900);
      if (ok) { ctx.fx.confetti(260); ctx.sfx.fanfare(); } else { ctx.sfx.boom(); ctx.fx.fail(); }
      ctx.show((ok ? 'good' : 'bad') + ' center', h('div.bombwrap', {}, svg(ok ? ART.imha : ART.bomba, 'art')), h('div.word', {}, ok ? 'BOMBA SUSTU!' : 'BOOOM!'), h('div.res-sub', {}, ok ? `${mmss(l)} kala, ${strikes} hatayla kurtardınız.` : `${why} ${solved}/${count} modül çözülmüştü.`), !ok && ctx.penaltyNode(null), h('button.bigbtn', { 'data-primary': true, onclick: play }, 'YENİ BOMBA'), h('button.btn.ghost', { onclick: () => ctx.restart() }, 'Zorluk / QR ekranı'));
    }
  }
}
