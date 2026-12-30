// Gece Modu: birkaç oyunu sırayla açar, puan toplar, şampiyonu ilan eder.
import { GAMES } from '../registry.js';
import { shuffle } from './store.js';
import { players, playersModal } from './players.js';
import { h, modal, toast, segmented } from './ui.js';
import { night } from './night.js';
import { confetti } from './fx.js';
import { sfx } from './audio.js';

export function tourModal(open) {
  if (players.all().length < 2) { toast('Gece Modu için en az 2 oyuncu gerekiyor.', { label: 'Ekle', ms: 5000, action: () => playersModal() }); return; }
  let n = 5;
  const m = modal({ title: 'Gece Modu', cls: 'small', body: [
    h('p.lead', {}, 'Rastgele oyunlar, tek puan tablosu, gece sonunda bir şampiyon.'),
    h('div.steps', {}, [['🎮', 'Her oyunda herkes bir kez oynar.'], ['🥇', 'Sıralamaya göre 5, 3, 2 ve 1 puan.'], ['💣', 'Bombada yanan 0, kurtulan 3 puan alır.']].map(([i, t]) => h('div.step', {}, h('span', {}, i), t))),
    segmented([[3, '3 oyun'], [5, '5 oyun'], [7, '7 oyun']], n, (v) => { n = v; }, 'Uzunluk'),
    h('button.bigbtn', { 'data-primary': true, onclick: () => { m.close(); start(n, open); } }, 'GECEYİ BAŞLAT')] });
}
function start(n, open) {
  const list = shuffle(players.all()), pts = Object.fromEntries(list.map((p) => [p.id, 0]));
  const solo = shuffle(GAMES.filter((g) => g.tour && !g.party)), party = shuffle(GAMES.filter((g) => g.party));
  const np = n > 3 ? 2 : 1, games = shuffle([...solo.slice(0, n - np), ...party.slice(0, np)]);
  let gi = 0, pi = 0, res = [];
  const tour = {
    get label() { return `${gi + 1}/${games.length}`; },
    player: () => list[pi], list,
    peek: () => (res.length && !res.group && pi + 1 < list.length ? list[pi + 1] : null),
    report(p, score, lower) { res.push({ p, score }); res.lower = lower; },
    reportLoser(p) { res = list.map((x) => ({ p: x, score: x.id === p.id ? 0 : 1 })); res.group = true; },
    advance() { if (tour.peek()) { pi++; open(games[gi], tour, true); } else standings(); },
  };
  function award() {
    const gain = {};
    if (res.group) res.forEach((r) => { gain[r.p.id] = r.score ? 3 : 0; });
    else {
      const ok = res.filter((r) => r.score !== null).sort((a, b) => (res.lower ? a.score - b.score : b.score - a.score));
      ok.forEach((r) => { const rank = ok.findIndex((x) => x.score === r.score); gain[r.p.id] = [5, 3, 2][rank] || 1; });
    }
    for (const id in gain) pts[id] += gain[id];
    return gain;
  }
  function standings() {
    const gain = award(), last = gi === games.length - 1, order = [...list].sort((a, b) => pts[b.id] - pts[a.id]), best = pts[order[0].id];
    const champs = order.filter((p) => pts[p.id] === best);
    if (last) { champs.forEach((p) => night.log(p, 'sampiyon')); confetti(260); } sfx.fanfare();
    const m = modal({ title: last ? 'Gecenin Şampiyonu' : `Puan Durumu ${tour.label}`, dismiss: false, body: [
      last && h('div.champ', {}, h('div.who-face', {}, champs.map((p) => p.emoji).join(' ')), h('div.who-name', {}, champs.map((p) => p.name).join(' & '))),
      h('ol.board.big', {}, order.map((p) => h('li', { class: pts[p.id] === best ? 'me' : '' }, h('span', {}, `${p.emoji} ${p.name}`), h('b', {}, `${pts[p.id]}`, h('small', {}, ` +${gain[p.id] || 0}`))))),
      h('button.bigbtn', { 'data-primary': true, onclick: () => { m.close(true); if (last) open(null); else { gi++; pi = 0; res = []; open(games[gi], tour); } } }, last ? 'MENÜYE DÖN' : `SIRADAKİ: ${games[gi + 1].name}`)] });
  }
  open(games[0], tour);
}
