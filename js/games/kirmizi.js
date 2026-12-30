import { h, digits, fmtS } from '../core/ui.js';
import { idle, zero, runClock, sec } from '../core/arcade.js';
export default function (ctx) {
  const mode = ctx.opt('mod', 'a'), pick = () => ctx.choice('mod', 'Mod', [['a', 'En yakın kazanır'], ['b', 'Yükselen sınır']], mode, () => { ctx.mem.b = null; ctx.restart(); });
  if (mode === 'a') {
    idle(ctx, { top: [h('div.hint', {}, '10.000\'e yaklaş, sakın geçme'), zero()], opts: [pick()], onstart(t0) {
      const el = digits('0.000'); ctx.sfx.start(); ctx.show('tap', h('div.hint', {}, 'Sınır 10.000'), el, h('div.bigbtn.alt', {}, 'DUR!'));
      ctx.after(Math.max(0, 8000 - (performance.now() - t0)), () => ctx.fx.edge(true));
      const bust = (e) => { ctx.stopAll(); ctx.result({ tone: 'bad', word: 'YANDIN!', big: fmtS(e), sub: 'Sınırı geçtin.', score: null, key: 'kirmizi:a', lower: true, fmt: sec, lost: true }); };
      runClock(ctx, t0, el, { limit: 10400, onlimit: bust });
      ctx.setAction(({ t }) => { const e = Math.floor(t - t0); if (e < 250) return; if (e > 10000) return bust(e); ctx.stopAll(); const g = 10000 - e;
        ctx.result({ tone: g <= 100 ? 'good' : 'mid', word: g <= 30 ? 'CESUR YÜREK!' : g <= 100 ? 'HARİKA!' : g <= 1000 ? 'GÜVENDE' : 'KORKAK TAVUK!', big: fmtS(e), sub: `Sınıra ${fmtS(g)} sn kaldı`, score: g, key: 'kirmizi:a', lower: true, fmt: sec }); });
    } });
    return;
  }
  // Mod B: herkes sırayla oynar, her tur sınır +1 sn. Geçerli aralık: son 1 saniye. Erken basan da elenir.
  const roster = ctx.players.all();
  const s = ctx.mem.b ||= { alive: roster.length > 1 ? roster.map((p) => p.id) : ['solo'], i: 0, n: 3, out: [], round: [] };
  const P = (id) => ctx.players.byId(id), multi = roster.length > 1, who = multi ? P(s.alive[s.i]) : ctx.player();
  if (multi && !who) { ctx.mem.b = null; ctx.restart(); return; }
  if (multi) { ctx.players.setCurrent(who.id); ctx.refreshTurn(); }
  idle(ctx, { top: [who && h('div.holder', { style: { color: who.color } }, `${who.emoji} ${who.name}`), h('div.hint', {}, `${s.n - 1}.000 ile ${s.n}.000 arasında dur. Sayaç 1 saniye sonra gizlenir.`), digits(`${s.n}.000`), multi && h('div.hint', {}, `Kalan: ${s.alive.map((x) => P(x)?.emoji).join(' ')}`)], opts: [pick()], onstart(t0) {
    const el = digits('0.000'); ctx.sfx.start(); ctx.show('tap', h('div.hint', {}, `Sınır ${s.n}.000`), el, h('div.bigbtn.alt', {}, 'DUR!'));
    const done = (e) => {
      ctx.stopAll(); ctx.setAction(null); const ok = e >= (s.n - 1) * 1000 && e <= s.n * 1000;
      if (!multi) { if (ok) { s.n++; ctx.sfx.good(); } }
      if (!multi && !ok) { const best = s.n - 1; ctx.mem.b = null; ctx.result({ tone: 'bad', word: e < 1000 * best ? 'ERKEN!' : 'YANDIN!', big: fmtS(e), sub: best > 2 ? `${best} saniyelik sınıra kadar dayandın.` : 'İlk sınırda elendin.', score: best > 2 ? best : null, key: 'kirmizi:b', fmt: (v) => v + ' sn sınır', lost: true }); return; }
      let finish = null;
      if (multi) {
        if (!ok) s.round.push(who.id);
        s.i++;
        if (s.i >= s.alive.length) { const left = s.alive.filter((x) => !s.round.includes(x)); if (left.length === 1) finish = left[0]; if (left.length) s.alive = left; s.round = []; s.i = 0; s.n++; if (!left.length) s.n--; s.again = !left.length; }
      }
      if (finish) { const w = P(finish), lim = s.n - 1; ctx.mem.b = null; ctx.result({ tone: 'good', word: `${w.emoji} ${w.name}`, sub: `Son kalan! ${lim} saniyelik sınırı gördü. (Son süre ${fmtS(e)})`, score: lim, key: 'kirmizi:b', fmt: (v) => v + ' sn sınır', player: w, group: true }); return; }
      ctx.setActive(false); ctx.guard(); if (!ok) { ctx.fx.fail(); ctx.sfx.bad(); } else ctx.sfx.good();
      ctx.show((ok ? 'good' : 'bad') + ' center', h('div.word', {}, ok ? 'GEÇTİN!' : e < (s.n - 2) * 1000 ? 'ERKEN!' : 'YANDIN!'), digits(fmtS(e), 'mid'), !ok && ctx.penaltyNode(who), s.again && h('div.hint', {}, 'Herkes yandı, aynı sınır tekrar!'), h('button.bigbtn', { 'data-primary': true, onclick: () => { s.again = false; ctx.restart(); } }, 'DEVAM'));
    };
    runClock(ctx, t0, el, { hideAt: 1000, limit: s.n * 1000 + 2500, onlimit: done });
    ctx.setAction(({ t }) => { if (t - t0 > 250) done(t - t0); });
  } });
}
