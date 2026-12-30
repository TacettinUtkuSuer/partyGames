// İsteğe bağlı Kaos Modifikatörü: bazı turlara ekstra şart ekler.
import { settings, pick } from './store.js';
import { h } from './ui.js';
import { CHAOS } from '../../data/gorevler.js';
export function rollChaos(kinds) {
  if (!settings.get('chaos') || Math.random() > 0.4) return null;
  return pick(CHAOS.filter((c) => kinds.includes(c.kind)));
}
export const chaosNode = (c) => c && h('div.chaos', {}, h('span', {}, c.icon), h('b', {}, c.name), h('span', {}, c.text));
