import { T, HERO, LOOKS, M, cam, world, box, put, ease, lerp } from '../engine.js';
import { note } from '../kit2.js';
import { doorway } from '../kit5.js';
import { pencil } from '../kit6.js';
import { reel, arm, arms, den, plant, pizza, pizzabox } from '../kit11.js';
import { act, dolly, troupe, grp, orb, shelf, ladder, say, hop, wob } from '../kit13.js';
import { doodle, openbook } from '../kit15.js';
export const KEY = new Set(['BOOK', 'NAME', 'BORN', 'GASPED', 'BEHIND', 'LAST', 'EMPTY', 'PENCIL', 'DOORBELL']);
export const UI = {};
const H = { ...HERO, shirt: 0x2f6fc4, pants: 0x23252b, art: 1 }, GU = { skin: 0xcc8e69, shirt: 0xe63946, pants: 0x23252b, hair: 0x3b2314, style: 3, hat: 0xe63946 }, PI = Math.PI;
export default L => {
  const { S, f, at, cut } = reel(L);
  // library: shelves behind and at the sides
  const s = world(); s.background = new T.Color(0x3a2a22); s.fog = null; s.add(box(20, .1, 20, 0x8a5a36, 0, -.05, 0), box(20, 12, .3, 0x6b4a36, 0, 6, -5.6)); for (let i = 0; i < 4; i++) { put(s, shelf(3.4, 5.6, 3 + i), -5.3 + i * 3.54, -4.9); const o = put(s, shelf(3.4, 5.6, 9 + i), -5.3 + i * 3.54, -4.95); o.position.y = 5.75; } for (const q of [-1, 1]) for (let i = 0; i < 3; i++) put(s, shelf(3.4, 7, 20 + i + q), q * 5.2, -2.6 + i * 3.6, -q * PI / 2); s.add(box(5, .05, 4, 0xb23a48, 0, .03, .6)); const ld = ladder(8, 1.1); put(s, ld, 2.2, -3.9); ld.rotation.x = -.1; const wl = new T.PointLight(0xffe0b0, 22, 16, 1.4); wl.position.set(0, 6, 2.5); s.add(wl);
  const big = (g, x, W, y = 90, px = 74) => { g.fillStyle = '#23252b'; g.font = px + 'px Cap'; g.fillText(x, W / 2, y); };
  const bk = openbook({
    p1: (g, W) => { big(g, 'PAGE 1', W); g.fillStyle = '#ffd1e0'; g.fillRect(96, 440, 320, 130); g.strokeStyle = '#23252b'; g.lineWidth = 8; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(100 + i * 39, 420); g.lineTo(100 + i * 39, 600); g.stroke(); } g.strokeRect(92, 420, 328, 180); doodle(g, 256, 440, 420, 'smile', { baby: 1 }); }, p1b: (g, W) => { big(g, 'HE IS', W, 330, 96); big(g, 'BORN.', W, 450, 96); },
    p40: (g, W) => { big(g, 'PAGE 40', W); doodle(g, 256, 640, 480, 'smile'); g.fillStyle = '#8a3b2e'; g.fillRect(166, 380, 180, 130); g.strokeStyle = '#23252b'; g.lineWidth = 8; g.strokeRect(166, 380, 180, 130); g.fillStyle = '#fff'; g.font = '60px Cap'; g.fillText('SAM', 256, 466); }, p40b: (g, W) => { big(g, 'HE FINDS', W, 330, 86); big(g, 'A BOOK.', W, 440, 86); },
    ga: (g, W) => { doodle(g, 256, 1000, 1020, 'wow'); }, gb: (g, W) => { big(g, 'HE', W, 320, 104); big(g, 'GASPS.', W, 440, 104); },
    lo: (g, W) => { doodle(g, 256, 660, 560, 'wow', { look: -20 }); big(g, '?', 200, 200, 150); big(g, '?', 824, 200, 150); }, lob: (g, W) => { big(g, 'HE LOOKS', W, 270, 84); big(g, 'BEHIND', W, 375, 84); big(g, 'HIM.', W, 480, 84); },
    pz: (g, W) => { g.fillStyle = '#e0a04a'; g.beginPath(); g.moveTo(256, 640); g.lineTo(90, 330); g.lineTo(422, 330); g.fill(); g.fillStyle = '#ffd24d'; g.beginPath(); g.moveTo(256, 590); g.lineTo(120, 352); g.lineTo(392, 352); g.fill(); g.fillStyle = '#d62f2f'; for (const [x, y] of [[200, 400], [300, 410], [250, 490]]) { g.beginPath(); g.arc(x, y, 30, 0, 7); g.fill(); } }, e: () => {} });
  const mk = s2 => { const c = troupe(s2, { h: H, g: GU, a: LOOKS[0] }); c.cv = c.add(grp(box(1.5, 1.95, .34, 0x8a3b2e, 0, 0, 0, .04), box(1.36, 1.84, .3, 0xf1e8d4, .1, 0, 0, .02), (() => { const n = note(['SAM'], 1.15, .62, '#ffd61f', 'Cap', 270); n.position.set(0, .25, .18); return n; })(), box(1.2, .07, .02, 0xffd61f, 0, -.35, .18))); return c; };
  const c = mk(s), pc = c.add(pencil()); c.add(bk);
  // hero reads the big book, head above it
  const read = (t, F, o = {}) => { act(c.h, 0, .4, 0, F, { y: 1.6, a: [.95, .35], h: [.24, 0, 0], ...o }); c.show(bk, 0, 1.35, 0, 2.05 + wob(t, 2, .02), .98); bk.flip(0); };
  const shot = (m, u, a = 8.8, b = 8) => cam(m, [.25, 3.1, a + 1.7], [.05, 3, b + 1.5], [0, 2.75, .5], [0, 2.7, .5], u);
  at(0, s, (t, u, m) => { c.base(t); act(c.h, 0, .8, 0, u > .45 ? 'wow' : 'open', { a: [1.3, -.12], h: [.12, 0, 0] }); c.show(c.cv, 0, 1.85, wob(t, 2, .06), 1.12, .78); dolly(m, u, [0, 2.2, .8], 7.6, 6.2, .1, .2); }, 1580);
  at(1, s, (t, u, m) => { c.base(t); read(t, 'smile'); bk.page('p1', 'p1b'); shot(m, u); }, 1640);
  at(2, s, (t, u, m) => { c.base(t); read(t, u > .5 ? 'wide' : 'smile'); const k = Math.min(1, (t - L[2].a) * 2.6); bk.page(k > .6 ? 'p40' : 'p1', k > .3 ? 'p40b' : 'p1b'); bk.flip(k); shot(m, u); }, 1640);
  at(3, s, (t, u, m) => { c.base(t); read(t, 'wide'); bk.page('ga', 'gb'); shot(m, u, 8, 6.8); }, 1640);
  at(4, s, (t, u, m) => { c.base(t); act(c.h, 0, .9, 0, 'wow', { y: Math.exp(-(t - L[4].a) * 6) * .35, a: [1.05, -.05], h: [-.06, 0, 0] }); c.show(c.cv, 0, 1.85, 0, .95, .78); dolly(m, u, [0, 2.55, .8], 5.2, 4.4, .05, .1); }, 1580);
  at(5, s, (t, u, m) => { c.base(t); read(t, 'scared'); bk.page('lo', 'lob'); shot(m, u, 8.4, 7.4); }, 1640);
  at(6, s, (t, u, m) => { c.base(t); const k = ease((t - f(6, .15)) * 1.1); act(c.h, -.55, 1.2, lerp(.25, 2.35, k), 'scared', { a: [.5, .1], h: [0, k * .55, 0], l: 0 }); c.show(c.cv, -.1, 1.9, .3, .95, .62).visible = k < .5; cam(m, [.4, 2.7, 7.6], [.2, 2.7, 6.2], [0, 2.5, 0], [.2, 2.6, 0], u); }, 1580);
  at(7, s, (t, u, m) => { c.base(t); read(t, 'scared', { a: [.95 + wob(t, 14, .1), .35] }); const q = (t - L[7].a) * 5, k = q % 1; bk.page('e', 'e'); bk.pg.e.position.x = -1.02; bk.flip(Math.max(.002, k)); shot(m, u, 8.8, 7.4); }, 1640);
  at(8, s, (t, u, m) => { c.base(t); read(t, u > .3 ? 'wow' : 'scared', { a: [1, .3] }); bk.page('e'); shot(m, u, 7.8, 6.8); }, 1640);
  const roll = (t, k) => { const o = c.show(pc, lerp(1.7, .75, k), 1.62, 0, lerp(3.35, 1.55, k * k), 1.25); o.rotation.set(0, 0, lerp(2.4, 1.05, k)); };
  at(9, s, (t, u, m) => { c.base(t); read(t, u > .6 ? 'smile' : 'wide', { h: [.24, .12, 0] }); bk.page('e'); roll(t, Math.min(1, u * 2)); shot(m, u, 7.4, 6.2); }, 1640);
  const line = ['AND THEN', 'HE HAD', 'PIZZA.'].map((x, i) => { const n = note([x], 1.75, .5, '#fffaf0', 'Cap', 165); n.position.set(-1.02, .75 - i * .62, .05); bk.add(n); return n; }); const wr = k => line.forEach((n, i) => { const q = Math.min(1, Math.max(0, k * 3 - i)); n.visible = q > .02; n.scale.x = Math.max(.01, q); n.position.x = -1.02 - .875 * (1 - q); n.material.map.repeat.x = Math.max(.01, q); }); line.forEach(n => { n.material.map.wrapS = T.ClampToEdgeWrapping; }); wr(0);
  const cb = c.base; c.base = t => { cb(t); wr(0); };
  at(10, s, (t, u, m) => { c.base(t); const k = Math.min(1, u * 1.35); read(t, 'laugh', { L: [1, .3], h: [.24, -.15, 0] }); bk.page('e', k > .92 ? 'pz' : 'x'); wr(k); const i = Math.min(2, Math.floor(k * 3)), q = k * 3 - i; if (k < 1) c.show(pc, -1.9 + q * 1.7, 1.55, 0, 2.6 - i * .62 + wob(t, 26, .04), 1).rotation.set(0, 0, -.5); else c.show(pc, .3, 1.7, 0, .72, 1).rotation.set(0, 0, -PI / 2 + .1); shot(m, u, 7.8, 7); }, 1660);
  const r = den(0xf3d9a8), R = mk(r), dr = put(r, doorway(0x2fa35c), .75, -4.6), pb = R.add(pizzabox('PIZZA')), pz = R.add(pizza()), pl = R.add(plant()), pc2 = R.add(pencil()); dr.l.intensity *= .25; r.children.forEach(o => { if (o.isMesh && o.position.y > 3 && o.position.z < -4.7 && Math.abs(o.position.x) < .1 && o.geometry.parameters === undefined) o.visible = o.visible; });
  at(11, r, (t, u, m) => { R.base(t); const k = ease((u - .25) * 4); dr.open(k); R.show(pl, -3.4, -3.6, 0, 0, 1.4); act(R.g, .8, -3.1, -.1, 'laugh', { a: [1.25, -.2], y: hop(t, 6, .05) }).visible; R.g.visible = k > .15; if (k > .15) R.show(pb, .72, -2.2, 0, 1.62, .95); act(R.h, -1.05, -.2, lerp(.2, 1.1, ease(u * 3)), u > .5 ? 'laugh' : 'wow', { L: [2.3, .1], R: [.7, .2], l: 1, y: u > .5 ? hop(t, 7, .15) : 0 }); R.show(pc2, -1.7, .35, 0, 2.6 + (u > .5 ? hop(t, 7, .15) : 0), 1).rotation.z = PI - .2; void pz; dolly(m, u, [0, 2.5, -.8], 8.2, 7.2, .1, .3); }, 1580);
  void M; void arm; void arms; void orb; void say; void cut;
  return S; };
