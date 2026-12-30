// Saatli Bomba ve Sıcak Patates için ortak "sırayı devret" halkası.
import { h } from './ui.js';
import { night } from './night.js';
export function partyRing(ctx) {
  const list = ctx.tour ? ctx.tour.list : ctx.players.all(); let i = 0; const count = {};
  if (list.length > 1) i = ctx.tour ? Math.floor(Math.random() * list.length) : Math.max(0, list.findIndex((p) => p.id === ctx.player()?.id));
  const on = list.length > 1;
  return { on, list, count, holder: () => (on ? list[i] : null),
    name: () => (on ? `${list[i].emoji} ${list[i].name}` : 'Bomba sende!'.replace('Bomba', ctx.game.id === 'patates' ? 'Patates' : 'Bomba')), color: () => (on ? list[i].color : '#fff'),
    pass() { if (on) { count[list[i].id] = (count[list[i].id] || 0) + 1; i = (i + 1) % list.length; } },
    intro: () => h('div.hint', {}, on ? `İlk elde: ${list[i].emoji} ${list[i].name}. Sıra listedeki gibi döner.` : 'Halka olun, cihazı elden ele geçirin.') };
}
export function partyEnd(ctx, ring, passes, key) {
  const loser = ring.holder(), log = [];
  if (loser) { night.log(loser, 'patlama'); for (const p of ring.list) if (p.id !== loser.id && ring.count[p.id]) night.log(p, 'devir', ring.count[p.id]); if (!ctx.tour) ctx.players.setCurrent(loser.id); ctx.tour?.reportLoser(loser); }
  // Rekor, yanmadan en çok devreden kişiye yazılır.
  const best = ring.on ? ring.list.filter((p) => p.id !== loser.id).sort((a, b) => (ring.count[b.id] || 0) - (ring.count[a.id] || 0))[0] : null, n = best ? ring.count[best.id] || 0 : passes;
  if (n > 0) night.log(best, key, n);
  ctx.result({ tone: 'bad', word: 'YANDIN!', big: loser ? `${loser.emoji} ${loser.name}` : '💥', sub: `${passes} devirden sonra patladı.${best && n ? ` En çok devreden: ${best.name} (${n})` : ''}`, score: null, key, fmt: (v) => v + ' devir', lost: true, player: loser, group: true, log });
}
