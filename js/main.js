import { GAMES } from './registry.js';
import { ART, UI } from './icons.js';
import { settings, store, pick } from './core/store.js';
import { h, fill, svg, modal, toast, segmented, closeAll, topModal, confirmBox, playerChip } from './core/ui.js';
import { input, initInput } from './core/input.js';
import { sfx, setVolume } from './core/audio.js';
import * as fx from './core/fx.js';
import { players, playersModal, whoStarts, offerImport, unb64 } from './core/players.js';
import { night, resultView, summaryModal, penaltyNode } from './core/night.js';
import { initPlatform, toggleFull, canFull, isSafari, isInstalled } from './core/platform.js';
import { customModal } from './core/deck.js';
import { rollChaos, chaosNode } from './core/chaos.js';
import { tourModal } from './core/tour.js';
import { THEMES } from '../data/temalar.js';

const $ = (id) => document.getElementById(id);
const home = $('home'), game = $('game'), stage = $('stage'), bar = $('gamebar');
let tab = store.get('tab', 'sosyal'), cur = null, leaveAt = 0;
const VOL = ['Sessiz', 'Orta', 'Yüksek'];

// ---------- Ana ekran ----------
const card = (g) => h('button.gcard', { style: { '--c': g.color }, 'data-id': g.id, onclick: () => { sfx.start(); openGame(g); } },
  svg(ART[g.id], 'art'), h('span.gname', {}, g.name), h('span.gtags', {}, g.tags.map((t) => h('span', {}, t))));
const navBtn = (icon, label, fn) => h('button.nav', { onclick: fn }, svg(UI[icon]), h('span', {}, label));
function drawHome() {
  const n = players.all().length;
  fill(home,
    h('header.top', {},
      h('h1.brand', {}, 'PARTİ', h('em', {}, 'GECESİ')),
      h('nav.navs', { 'aria-label': 'Araçlar' },
        navBtn('people', n ? `Oyuncular (${n})` : 'Oyuncular', () => playersModal(drawHome)), navBtn('wheel', 'Kim Başlasın?', whoStarts), navBtn('star', 'Gecenin Özeti', summaryModal),
        navBtn('cards', 'Özel Deste', customModal), navBtn('gear', 'Ayarlar', settingsModal), canFull && navBtn('full', 'Tam Ekran', toggleFull))),
    h('div.tabs', {},
      h('div.tabset', { role: 'tablist' }, [['sosyal', 'Sosyal & Muhabbet', 5], ['arcade', 'Hızlı & Arcade', 10]].map(([k, t, c]) => h('button.tab', { role: 'tab', 'aria-selected': String(tab === k), onclick: () => { tab = store.set('tab', k); sfx.tap(); drawHome(); } }, t, h('small', {}, c)))),
      h('button.tour', { onclick: () => tourModal((g, t, again) => (g ? openGame(g, t, again) : tryLeave(true))) }, svg(UI.trophy), 'Gece Modu'),
      h('button.random', { onclick: randomGame }, svg(UI.dice), 'Rastgele Oyun Aç')),
    h('main.grid', { class: tab }, GAMES.filter((g) => g.group === tab).map(card)));
}
function randomGame() {
  const g = pick(GAMES), face = h('div.slot'), name = h('div.who-name', {}, '…');
  let i = 0, t; const m = modal({ title: 'Kader seçiyor', cls: 'small center', body: [face, name], onclose: () => clearTimeout(t) });
  const step = () => {
    const x = i >= 16 ? g : pick(GAMES);
    fill(face, svg(ART[x.id], 'art')); face.style.setProperty('--c', x.color); name.textContent = x.name; sfx.tick(i % 2);
    if (i++ < 16) t = setTimeout(step, 40 + i * i * 0.9); else { sfx.good(); t = setTimeout(() => { m.close(true); openGame(g); }, 750); }
  };
  step();
}
function cycleVolume() { const v = (settings.get('volume') + 1) % 3; setVolume(v); sfx.tap(); toast('Ses: ' + VOL[v], { ms: 1100 }); if (cur) drawBar(); }

function settingsModal() {
  const off = () => settings.get('themesOff');
  const themes = Object.entries(THEMES).filter(([k]) => k !== 'ozel').map(([k, t]) => h('button.modebtn.slim', { 'aria-pressed': String(!off().includes(k)), style: { '--tc': t.color }, onclick: (e) => {
    settings.set('themesOff', off().includes(k) ? off().filter((x) => x !== k) : [...off(), k]); e.currentTarget.setAttribute('aria-pressed', String(!off().includes(k))); } }, h('span', {}, t.icon), h('b', {}, t.name)));
  modal({ title: 'Ayarlar', body: [
    segmented([[0, 'Sessiz'], [1, 'Orta'], [2, 'Yüksek']], settings.get('volume'), (v) => { setVolume(v); sfx.good(); }, 'Ses'),
    segmented([['kapali', 'Kapalı'], ['gorev', '🎭 Eğlenceli Görev'], ['icki', '🍺 İçkili Mod']], settings.get('penalty'), (v) => settings.set('penalty', v), 'Kaybedene ceza'),
    h('p.muted', {}, 'İçkili Mod en fazla 2 yudum verir, arada su molası çıkarır. İçmeyen oyuncuyu Oyuncular ekranında işaretle, ona görev gelsin.'),
    segmented([[false, 'Kapalı'], [true, 'Açık']], settings.get('chaos'), (v) => settings.set('chaos', v), 'Kaos Modifikatörü: bazı turlara sürpriz şart'),
    'vibrate' in navigator && segmented([[true, 'Açık'], [false, 'Kapalı']], settings.get('haptic'), (v) => { settings.set('haptic', v); fx.buzz(60); }, 'Titreşim'),
    h('div.field', {}, h('span.field-label', {}, 'Kart temaları: istemediğin konuya dokun, kapansın'), h('div.modes', {}, themes)),
    h('div.row', {}, h('button.btn.ghost', { onclick: () => confirmBox('Kartlar sıfırlansın mı?', 'Oynanmış ve "bir daha çıkmasın" denmiş tüm kartlar desteye geri döner.', 'Sıfırla', () => { store.set('played', {}); store.set('banned', []); toast('Tüm kartlar desteye döndü.'); }) }, '🔄 Oynanan kartları geri getir'),
      h('a.btn.ghost', { href: './kilavuz.html', target: '_blank', rel: 'noopener' }, '📖 Bomba kılavuzu')),
    h('p.muted', {}, 'Kısayollar: Space / Enter ana hamle, R turu sıfırla, M ses, Backspace menü.'),
  ] });
}

// ---------- Oyun kabuğu ----------
function makeCtx(g, tour, mem) {
  const timers = new Set(), frames = new Set(); let dead = false; const unmounts = [];
  const ctx = {
    game: g, stage, tour, mem, fx, sfx, active: false,
    setActive(b) { ctx.active = b; stage.classList.toggle('active', !!b); },
    setAction: (fn, up) => input.setAction(fn, up), guard: input.guard,
    show(cls, ...nodes) { stage.className = 'stage ' + cls; stage.classList.toggle('active', ctx.active); fill(stage, nodes); stage.scrollTop = 0; },
    after(ms, fn) { const t = setTimeout(() => { timers.delete(t); if (!dead) fn(); }, ms); timers.add(t); return () => { clearTimeout(t); timers.delete(t); }; },
    frame(fn) { let on = true; const f = (t) => { if (!on || dead) return; fn(performance.now(), t); if (on) requestAnimationFrame(f); }; requestAnimationFrame(f); const stop = () => { on = false; frames.delete(stop); }; frames.add(stop); return stop; },
    stopAll() { timers.forEach(clearTimeout); timers.clear(); [...frames].forEach((s) => s()); fx.edge(false); },
    player: () => (tour ? tour.player() : players.current()), players,
    opt: (k, d) => (tour ? d : store.get('opt', {})[g.id + '.' + k] ?? d),
    choice: (k, label, items, d, cb) => (tour ? null : segmented(items, ctx.opt(k, d), (v) => { store.set('opt', { ...store.get('opt', {}), [g.id + '.' + k]: v }); cb?.(v); }, label)),
    chaos: (...kinds) => rollChaos(kinds), chaosNode, penaltyNode,
    result: (o) => resultView(ctx, o),
    restart() { ctx.destroy(); mount(g, tour, mem); },
    refreshTurn: drawBar,
    onunmount(fn) { unmounts.push(fn); },
    destroy() { dead = true; ctx.stopAll(); input.setAction(null); unmounts.forEach((f) => f()); },
  };
  return ctx;
}
function mount(g, tour, mem) { cur.ctx = makeCtx(g, tour, mem); drawBar(); cur.mod.default(cur.ctx); }

function drawBar() {
  if (!cur) return;
  const { g, tour } = cur, p = tour ? tour.player() : players.current(), list = players.all();
  const turn = tour ? h('span.tourtag', {}, `🏆 ${tour.label}`, !g.party && ` · ${p.emoji} ${p.name}`)
    : p && g.group === 'arcade' && !g.party && g.id !== 'refleks' ? h('button.pchip', { style: { '--pc': p.color }, 'aria-label': 'Sıradaki oyuncu: ' + p.name, onclick: () => { if (cur.ctx.active) return; const m = modal({ title: 'Sıra kimde?', cls: 'small', body: h('div.chips', {}, list.map((x) => playerChip(x, { onclick: () => { players.setCurrent(x.id); m.close(); drawBar(); } }))) }); } }, h('span.pemoji', {}, p.emoji), h('span', {}, p.name)) : null;
  fill(bar, h('button.menu', { onclick: tryLeave, 'aria-label': 'Menüye dön' }, svg(UI.menu), 'Menü'), h('div.gtitle', {}, g.name), turn, h('div.spacer'),
    h('button.round', { 'aria-label': 'Turu sıfırla', title: 'Turu sıfırla (R)', onclick: restart }, svg(UI.redo)),
    h('button.round', { 'aria-label': 'Ses: ' + VOL[settings.get('volume')], title: 'Ses (M)', onclick: cycleVolume }, svg(UI['vol' + settings.get('volume')])),
    h('button.round', { 'aria-label': 'Nasıl oynanır?', title: 'Nasıl oynanır?', onclick: () => rules(g) }, svg(UI.help)));
}
function rules(g, start) {
  const m = modal({ cls: 'rules', dismiss: !start, title: start ? '' : g.name, body: [
    h('div.rule-top', { style: { '--c': g.color } }, svg(ART[g.id], 'art'), h('h2', {}, g.goal)),
    h('div.steps', {}, g.steps.map(([i, t]) => h('div.step', {}, h('span', {}, i), t))),
    h('div.example', {}, h('b', {}, g.example[0]), h('span', {}, g.example[1])),
    h('div.row.nowrap', {}, start && h('button.btn.ghost', { onclick: () => tryLeave(true) }, 'Menü'), h('button.bigbtn', { 'data-primary': true, onclick: () => { m.close(true); sfx.start(); start?.(); } }, start ? 'ANLADIM, BAŞLA!' : 'TAMAM'))] });
}
function restart() {
  if (!cur?.ctx) return;
  if (cur.tour) { toast('Gece Modu\'nda tur sıfırlanamaz. Kader böyle!'); return; }
  sfx.tap(); cur.ctx.restart();
}
async function openGame(g, tour = null, again = false) {
  if (again && cur) { cur.ctx.destroy(); mount(g, tour, cur.mem); return; }
  const wasIn = !!cur; cur?.ctx?.destroy();
  let mod; try { mod = await import(`./games/${g.id}.js`); } catch (e) { console.error(e); toast('Bu oyun yüklenemedi. Bir kez internete bağlanıp sayfayı yenile.'); return; }
  cur = { g, tour, mod, mem: {}, ctx: null };
  document.documentElement.style.setProperty('--c', g.color);
  home.hidden = true; game.hidden = false; drawBar(); fill(stage); stage.className = 'stage';
  if (!wasIn) history.pushState({ game: g.id }, '');
  rules(g, () => cur && mount(g, tour, cur.mem));
}
function closeGame() {
  closeAll(); cur?.ctx?.destroy(); cur = null; game.hidden = true; home.hidden = false; fill(stage);
  document.documentElement.style.removeProperty('--c'); fx.edge(false); drawHome();
}
// Aktif turda çıkış iki basış ister.
function mayLeave(force) {
  if (force || !(cur?.ctx?.active || cur?.tour) || performance.now() - leaveAt < 2600) { leaveAt = 0; return true; }
  leaveAt = performance.now(); fx.buzz(30); toast(cur.tour ? 'Gece Modu biter! Çıkmak için tekrar bas' : 'Çıkmak için tekrar bas', { ms: 2500 }); return false;
}
function leave() { if (cur) history.back(); }
function tryLeave(force) { if (cur && mayLeave(force === true)) { leaveAt = -1; leave(); } }
addEventListener('popstate', () => {
  if (!cur) return;
  if (leaveAt === -1 || mayLeave(!!topModal())) { leaveAt = 0; closeGame(); } else history.pushState({ game: cur.g.id }, '');
});
input.hooks.back = () => (cur ? tryLeave() : null);
input.hooks.volume = cycleVolume;
input.hooks.restart = restart;

// ---------- Açılış ----------
initInput(stage);
drawHome();
initPlatform();
const imp = location.hash.match(/^#aktar=([\w-]+)$/);
if (imp) { history.replaceState(null, '', location.pathname + location.search); try { offerImport(unb64(imp[1]), drawHome); } catch { toast('Aktarım kodu okunamadı.'); } }
else if (night.stale()) toast('Önceki geceden kayıtlar duruyor.', { label: 'Yeni gece başlat', ms: 9000, action: () => night.reset() });
else if (isSafari && !isInstalled() && !store.get('safariTip', false)) { store.set('safariTip', true); toast('Safari: Dosya → Dock\'a Ekle ile kur. Yoksa 7 gün kullanmayınca kayıtlar silinebilir.', { ms: 9000 }); }
// Oyunları arka planda hazırla: ilk açılış da beklemesin.
setTimeout(() => GAMES.forEach((g) => import(`./games/${g.id}.js`).catch(() => {})), 1500);
