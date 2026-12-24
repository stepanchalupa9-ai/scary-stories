import { T, HERO, LOOKS, M, cam, world, ground, tree, box, put, ease, lerp } from '../engine.js';
import { pine } from '../kit3.js';
import { reel, arm, arms } from '../kit11.js';
import { act, dolly, troupe, grp, orb, words, signs, say, hop, wob } from '../kit13.js';
import { mountain, shout } from '../kit14.js';
import { pebble } from '../kit15.js';
export const KEY = new Set(['HELLO', 'ECHO', 'NAME', 'JOKE', 'LAUGHED', 'DAYS']);
export const UI = {};
const H = { ...HERO, shirt: 0xe63946, pants: 0x23252b, art: 2 }, PI = Math.PI;
export default L => {
  const { S, f, at, cut } = reel(L);
  const s = world(); ground(s, '#4b974b'); const mt = mountain(); s.add(mt); mt.position.set(0, 1, -44); s.add(box(58, 3.4, 30, 0x4b974b, 0, 0, -45, .8), box(46, 4.4, 24, 0x3f8a45, 0, 0, -45, .8)); s.fog.near = 70; s.fog.far = 220;
  for (let i = 0; i < 26; i++) { const x = (i % 2 ? 1 : -1) * (5.6 + (i * 7 % 9)), z = 1 - i * 1.5; put(s, i % 3 ? pine(1 + (i % 4) * .2) : tree(1 + (i % 3) * .15), x, z); }
  s.add(box(3.4, .05, 46, 0xc9b98a, 0, .03, -10, .02));
  const c = troupe(s, { h: H, a: LOOKS[0], b: LOOKS[1], e: LOOKS[4], d: LOOKS[3] }), ring = [0, 1].map(() => c.add(shout(0xffffff, 3))), rk = [...Array(14)].map((_, i) => c.add(pebble(.5 + (i % 4) * .28, i % 2 ? 0x8d8577 : 0x7d7668))), tb = c.add(signs(5.6, 1.7, 150)), sg = c.add(signs(2.6, 1, 130)), post = c.add(grp(box(.16, 2.2, .16, 0x7a4a2b, 0, 1.1, 0)));
  // the mountain talks: mouth follows the line, eyes open k 0..1
  const M0 = (t, talk = 0, open = 1, hap = 0) => { mt.face(talk ? .15 + .55 * Math.abs(Math.sin(t * 9) * Math.sin(t * 5.3 + 1)) + .1 : 0, open, hap); mt.position.set(0, 1, -44); mt.rotation.set(0, 0, 0); };
  const back = (x, z, F = 'open') => { act(c.h, x, z, PI - .45, F, {}); };
  at(0, s, (t, u, m) => { c.base(t); M0(t, 0, 0); mt.face(0, 0, 0); const q = t - f(0, .38); act(c.h, -.1, 2.2, .35, q > 0 && q < .9 ? 'yawn' : 'laugh', { a: [2.05, -.45], lean: -.12, h: [-.12, 0, 0], y: q > 0 && q < .9 ? hop(t, 12, .04) : 0 }); if (q > 0) { ring[0].go(q, 1.4, 2.2, 5); c.show(ring[0], .1, 2.9, .3, 2.5, .8); } cam(m, [.6, 2.7, 9.4], [.3, 2.9, 8.8], [0, 4, -4], [0, 4.4, -4], ease(u * 1.2)); }, 1580);
  at(1, s, (t, u, m) => { c.base(t); M0(t, 1, ease(u * 3), 1); act(c.h, -1.25, -14.8, 1.9, 'wow', { a: [.5, .3], h: [-.2, 0, 0] }); cam(m, [.6, 3.4, -5.4], [.4, 3.6, -6.6], [0, 8.6, -44], [0, 9, -44], u); }, 1640);
  at(2, s, (t, u, m) => { c.base(t); M0(t, 0, 1); act(c.h, 0, 1.6, 0, u > .4 ? 'wow' : 'scared', { a: [.95, .55], h: [0, 0, wob(t, 3, .06)] }); dolly(m, u, [0, 2.6, .6], 7.4, 6, .1, .3); }, 1560);
  at(3, s, (t, u, m) => { c.base(t); M0(t, 1, .45 + .2 * Math.sin(t), 0); mt.rotation.z = wob(t, .9, .02); cam(m, [.3, 6, -9], [.1, 6.6, -12], [0, 9.6, -44], [0, 9.8, -44], u); }, 1660);
  at(4, s, (t, u, m) => { c.base(t); M0(t, 0, 1); act(c.h, .1, 1.7, .4, 'open', { R: [1.25, .45], L: [.2, .1], l: 1, h: [-.18, 0, .06] }); say(c.h, t, 1); dolly(m, u, [.1, 2.6, .8], 6.8, 5.8, -.1, .1); }, 1560);
  at(5, s, (t, u, m) => { c.base(t); const k = t - L[5].a; M0(t, 0, 1, 1); mt.face(k < .7 ? .75 * Math.abs(Math.sin(k * 4.5)) + .05 : .08, 1, 1); cam(m, [.2, 6.6, -14], [.05, 7.6, -19], [0, 9.6, -44], [0, 9.9, -44], u); }, 1660);
  at(6, s, (t, u, m) => { c.base(t); M0(t, 0, 1, 1); act(c.h, -.55, 1.8, .3, 'laugh', { L: [1.2 + wob(t, 7, .3), .5], R: [1.2 + wob(t, 7, .3, 2), .5], h: [0, 0, wob(t, 5, .07)] }); say(c.h, t, 1, 'laugh'); cam(m, [.3, 2.6, 9.6], [.2, 2.7, 9], [.3, 4.4, -4], [.3, 4.6, -4], u); }, 1580);
  const quake = (t, u, m) => { M0(t, 0, .25, 1); mt.face(.55 + .4 * Math.abs(Math.sin(t * 8)), .1, 1); mt.position.set(wob(t, 31, .3), 1 + Math.abs(wob(t, 16, .7)), -44); mt.rotation.z = wob(t, 11, .018); rk.forEach((o, i) => { const k = (t * (.55 + (i % 3) * .12) + i * .27) % 1, q = i % 2 ? 1 : -1; const g = c.show(o, q * (2 + (i % 5) * 1.1 + k * 2.4), -13 + k * 12, t * 3 + i, 9 * (1 - k) * (1 - k) + Math.abs(Math.sin(k * 9)) * .8, 1.3); g.rotation.x = t * 5 + i; }); };
  at(7, s, (t, u, m) => { c.base(t); quake(t, u, m); act(c.h, 0, -2.2, .4, 'wow', { a: [1.4, .9], y: hop(t, 13, .12), l: 1 }); cam(m, [.4 + wob(t, 33, .04), 3.4, 10], [.3, 3.5, 9.4], [0, 7.4, -20], [0, 7.6, -20], u); }, 1620);
  at(8, s, (t, u, m) => { c.base(t); quake(t, u, m); tb.show(`DAY ${1 + Math.min(2, Math.floor(u * 3))}`, '#ffd61f'); c.show(tb, 0, -2, 0, 6.4, .8); act(c.h, 0, 1.5, 0, u > .6 ? 'blinkflat' : 'sneeze', { a: [2.35, -.55], y: hop(t, 13, .07) }); cam(m, [.3, 3.2, 10], [.1, 3.1, 9.2], [0, 4.3, 0], [0, 4.2, 0], u); }, 1580);
  at(9, s, (t, u, m) => { c.base(t); M0(t, 0, 0); mt.face(0, 0, 0); act(c.h, -1.1, 1.8, .15, 'laugh', { R: [1.7, .7], L: [.4, .2], l: 1 }); [[c.a, 1.1, -.2, .25], [c.b, 2.1, .8, .1]].forEach(([p, x, z, r], i) => act(p, x, z, r, t > f(9, .55) ? 'yawn' : 'smile', { a: t > f(9, .55) ? [2.05, -.45] : [.3, .1], l: -1 })); const q = t - f(9, .55); if (q > 0) { ring[1].go(q, 1.4, 2, 4); c.show(ring[1], 1.1, .7, .2, 2.5, .8); } cam(m, [.3, 2.8, 9.8], [.1, 2.9, 9.2], [.2, 3.4, 0], [.2, 3.6, 0], u); }, 1580);
  at(10, s, (t, u, m) => { c.base(t); M0(t, 0, 0); mt.face(0, .04 + .3 * ease((u - .5) * 3), 1); act(c.a, -1.15, 1, 2.1, 'wide', { a: [.4, .2], h: [-.15, 0, 0] }); act(c.b, 1.2, .8, -2.1, 'wide', { a: [.4, .2], h: [-.15, 0, 0] }); cam(m, [.3, 3.4, 9.8], [.1, 3.5, 8.8], [0, 7.2, -20], [0, 7.6, -20], u); }, 1620);
  at(11, s, (t, u, m) => { c.base(t); const k = t - L[11].a; M0(t, 0, 1, 1); mt.face(k < 1.1 ? .15 + .7 * Math.abs(Math.sin(k * 6)) : .3 + .1 * Math.sin(t * 6), 1, 1); mt.position.y = 1 + Math.max(0, wob(t, 6, .4)); [[c.a, -2, .6, .8], [c.b, 2, .6, -.8], [c.h, 0, 1.6, 0]].forEach(([p, x, z, r], i) => act(p, x, z, r, 'laugh', { a: [2.4, .3], y: hop(t + i * .15, 8, .12) })); cam(m, [.3, 3.2, 10.6], [.1, 3.4, 9.8], [0, 6, -14], [0, 6.4, -14], u); }, 1620);
  void T; void M; void arm; void arms; void orb; void words; void cut; void back; void sg; void post; void lerp;
  return S; };
