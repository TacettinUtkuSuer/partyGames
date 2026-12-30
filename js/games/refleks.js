import { h, modal, playerChip } from '../core/ui.js';
import { rnd, pick } from '../core/store.js';
import { night } from '../core/night.js';
const GUEST = [{ id: null, name: '1. Oyuncu', emoji: '🔵', color: '#2fe0ff' }, { id: null, name: '2. Oyuncu', emoji: '🟣', color: '#ff4fae' }];
export default function (ctx) {
  const all = ctx.players.all(), m = ctx.mem;
  m.duo = all.length > 1 ? (m.duo?.every((p) => ctx.players.byId(p.id)) && m.duo) || (() => { const i = all.findIndex((p) => p.id === ctx.player().id); return [all[i], all[(i + 1) % all.length]]; })() : GUEST;
  const sc = [0, 0], best = [Infinity, Infinity]; let goal = ctx.opt('hedef', 5), phase = 'idle', green = 0;
  const choose = (i) => { if (all.length < 2) return; const md = modal({ title: `${i + 1}. oyuncu kim?`, cls: 'small', body: h('div.chips', {}, all.map((p) => playerChip(p, { onclick: () => { if (m.duo[1 - i].id === p.id) m.duo[1 - i] = m.duo[i]; m.duo[i] = p; md.close(); ctx.restart(); } }))) }); };
  ctx.setActive(false);
  ctx.show('center', h('div.row', {}, m.duo.map((p, i) => h('div.field', {}, h('span.field-label', {}, i ? 'Sağ taraf · Enter' : 'Sol taraf · Space'), playerChip(p, { onclick: () => choose(i) })))), h('div.hint', {}, 'Yeşilde bas. Kırmızıda ya da erken basarsan −1.'),
    ctx.chaosNode(ctx.chaos('genel')), ctx.choice('hedef', 'Hedef puan', [[3, '3'], [5, '5'], [7, '7']], goal, (v) => { goal = v; }), h('button.bigbtn', { 'data-primary': true, onclick: begin }, 'DÜELLO!'));
  function begin() {
    const half = m.duo.map((p, i) => { const s = h('div.score', {}, '0'), t = h('div.hint', {}, i ? 'Enter / sağ yarı' : 'Space / sol yarı'); return { el: h('div.half', { style: { '--pc': p.color } }, h('div.hint', {}, `${p.emoji} ${p.name}`), s, t), s, t }; });
    const mid = h('div.midword', {}, 'HAZIR…');
    ctx.setActive(true); ctx.show('duel tap', half.map((x) => x.el), mid); ctx.guard(300);
    const cls = (c) => { ctx.stage.classList.remove('go', 'trap'); if (c) ctx.stage.classList.add(c); };
    const round = () => { phase = 'wait'; cls(); half.forEach((x) => { x.el.classList.remove('win', 'lose'); }); mid.textContent = 'BEKLE…'; ctx.after(rnd(1300, 4200), Math.random() < 0.38 ? trap : go); };
    const trap = () => { phase = 'trap'; cls('trap'); mid.textContent = pick(['BASMA!', 'TUZAK!', 'SAKIN!']); ctx.sfx.beep(330); ctx.after(rnd(700, 1200), () => { phase = 'wait'; cls(); mid.textContent = 'BEKLE…'; ctx.after(rnd(700, 2600), go); }); };
    const go = () => { phase = 'go'; cls('go'); mid.textContent = 'BAS!'; green = performance.now(); requestAnimationFrame((t) => { if (phase === 'go') green = Math.max(green, t); }); ctx.sfx.beep(990); ctx.after(3000, () => { if (phase === 'go') { mid.textContent = 'UYUDUNUZ MU?'; phase = 'pause'; ctx.after(1200, round); } }); };
    ctx.setAction(({ t, side }) => {
      const i = side - 1, p = m.duo[i]; if (phase === 'pause') return;
      const was = phase; phase = 'pause'; ctx.stopAll(); cls();
      if (was === 'go' && t >= green - 5) { const ms = Math.max(1, Math.round(t - green)); sc[i]++; best[i] = Math.min(best[i], ms); half[i].t.textContent = `${ms} ms`; half[i].el.classList.add('win'); mid.textContent = `${ms} ms`; ctx.sfx.good(); if (p.id) night.log(p, 'refleks', ms); }
      else { sc[i]--; half[i].el.classList.add('lose'); half[i].t.textContent = was === 'trap' ? 'Tuzağa düştü!' : 'Erken bastı!'; mid.textContent = was === 'trap' ? 'YANDIN!' : 'ERKEN!'; ctx.fx.fail(); ctx.sfx.bad(); if (p.id) night.log(p, 'erken'); }
      half[i].s.textContent = sc[i];
      if (sc[i] >= goal) ctx.after(900, () => {
        const w = p, l = m.duo[1 - i];
        if (!w.id && best[i] < Infinity) night.log(null, 'refleks', best[i]);
        ctx.result({ tone: 'good', word: `${w.emoji} ${w.name}`, big: `${sc[i]} : ${sc[1 - i]}`, sub: best[i] < Infinity ? `En hızlı basış ${best[i]} ms` : '', score: null, key: 'refleks', lower: true, fmt: (v) => Math.round(v) + ' ms', player: w, group: true, extra: ctx.penaltyNode(l.id ? l : null) });
      }); else ctx.after(1500, round);
    });
    round();
  }
}
