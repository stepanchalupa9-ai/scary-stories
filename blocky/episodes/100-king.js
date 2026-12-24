import { T, HERO, LOOKS, M, cam, town, box, put, ease, lerp } from '../engine.js';
import { note } from '../kit2.js';
import { castle, crown } from '../kit5.js';
import { front, sun, shovel } from '../kit9.js';
import { sandwich } from '../kit8.js';
import { reel, arm, arms, den, car } from '../kit11.js';
import { act, dolly, troupe, grp, orb, ladder, apron, bucket, helmet, broom, table, say, hop, wob } from '../kit13.js';
import { cyl } from '../kit4.js';
import { glove, tower } from '../kit15.js';
export const KEY = new Set(['SEEN', 'HAND', 'MORNING', 'WORKS', 'SCHOOL', 'THANK', 'GLOVE', 'BROOM', 'AGO', 'CLEANING', 'ROADS?', 'SCHOOL?', 'BACK']);
export const UI = {};
const H = { ...HERO, shirt: 0x2fa35c, pants: 0x23252b, art: 1 }, CL = { skin: 0xf0c6a0, shirt: 0x7a5fc4, pants: 0x3a3f5e, hair: 0xb9bfc9, style: 4, glasses: 1 }, PI = Math.PI;
export default L => {
  const { S, f, at, cut } = reel(L);
  const gb = () => { const b = broom(0xffc21f), g = glove(); b.rotation.x = PI; b.position.y = 1.5; g.position.y = 1.45; return grp(b, g); };   // broom upside down is hidden: the glove sits on the stick
  const mk = s => { const c = troupe(s, { h: H, cl: CL, a: LOOKS[0], b: LOOKS[1], d: LOOKS[3], e: LOOKS[4], w: LOOKS[6], g: LOOKS[5], y: LOOKS[2] }); c.ap = apron(c.cl, 0xffffff); c.he = helmet(0xffd61f); c.he.position.y = .42; c.he.scale.setScalar(1.3); c.cl.part.head.add(c.he); const bun = c.cl; c.gl = c.add(glove()); c.gl2 = c.add(glove()); c.br = c.add(broom()); c.bu = c.add(bucket()); const b0 = c.base; c.base = (t, k = 0) => { b0(t); c.he.visible = !!k; [c.cl.part.legL, c.cl.part.legR, c.ap].forEach(o => { o.visible = true; }); }; void bun; return c; };
  const s = town(), c = mk(s), tw = tower(15); put(s, tw, 0, -19); const WX = 0, WY = 9.7, WZ = -19 + 3.5;
  const wave = (t, on = 1) => { const o = c.show(c.gl, WX, WZ, 0, WY, 1.7); o.rotation.set(0, 0, wob(t, 7, .38)); o.visible = !!on; };
  const crowd = (t, F, fn) => [['a', -1.75, .6, .15], ['b', 1.8, .5, -.15], ['d', -2.6, -2, .2], ['e', 2.7, -2.1, -.2], ['g', -.95, -1.6, .1], ['w', 1, -1.7, -.1]].forEach(([k, x, z, r], i) => act(c[k], x, z, r, F, fn(i, x)));
  at(0, s, (t, u, m) => { c.base(t); act(c.h, 0, 2, .2, 'wide', { R: [2.7, .1], l: 1 }); crowd(t, 'wide', i => ({ a: [.3, .1], h: [0, wob(t, 2, .3, i), 0] })); cam(m, [.3, 2.4, 11], [.1, 2.5, 10], [0, 4.6, -4], [0, 4.9, -4], ease(u * 1.2)); }, 1600);
  at(1, s, (t, u, m) => { c.base(t); wave(t); cam(m, [.4, 9.6, -6.6], [.1, 9.8, -8], [0, 10.2, -16], [0, 10.4, -16], u); }, 1580);
  const cr = c.add(car(0x2f7fd6)), cr2 = c.add(car(0xe63946)), tl = c.add(grp(box(.16, 3.6, .16, 0x3b4048, 0, 1.8, 0), box(.6, 1.6, .5, 0x23252b, 0, 4.1, 0, .06), orb(.2, 0x4a1a1a, 0, 4.6, .2), orb(.2, 0x4a4010, 0, 4.1, .2), orb(.21, M(0x35e060, { emissive: 0x18c040, emissiveIntensity: .9 }), 0, 3.6, .2)));
  at(2, s, (t, u, m) => { c.base(t); c.show(tl, -2.5, 1.2, .1); c.show(cr, .9, lerp(-13, 3.4, u), 0); c.show(cr2, -1.5, lerp(-3, -15, u), PI); act(c.h, 2.7, .6, -.5, 'laugh', { R: [2.5 + wob(t, 8, .25), .2], l: -1 }); cam(m, [.3, 3.6, 11], [.1, 3.4, 10.4], [0, 2.7, 0], [0, 2.6, 0], u); }, 1560);
  const sc = front(0xe8a07a, 'SCHOOL', 0x2f6fc4, '#fff4d6'), C = mk(sc);
  cut(f(2, .62), sc, (t, u, m) => { C.base(t); sc.door.open(1); sc.door.l.intensity *= .25; [['a', -1.6, 0], ['b', 1.5, .3], ['y', -.2, 1], ['d', 2.2, 1.4]].forEach(([k, x, o], i) => act(C[k], x * (1 - u * .5), 3.4 - u * 1.4 - o, i % 2 ? -2.4 : 2.4, 'laugh', { t: t + i * .2, w: 8, g: .7, a: undefined })); cam(m, [.3, 3, 11.4], [.1, 2.9, 10.8], [0, 3.1, 0], [0, 3.1, 0], u); }, 1580);
  const ld = c.add(ladder(13.6, 1.1));
  at(3, s, (t, u, m) => { c.base(t); wave(t); const y = lerp(1.6, 5.4, u); c.show(ld, .1, -14.9, 0, -.2).rotation.x = -.08; act(c.h, .1, -14.35, PI - .75, 'smile', { y, a: [2.4, .05], l: 1, h: [-.25, 0, 0] }); c.h.part.armL.rotation.x = -(2.5 + wob(t, 9, .55)); c.h.part.armR.rotation.x = -(2.5 - wob(t, 9, .55)); c.h.part.legL.rotation.x = -.35 - wob(t, 9, .35); c.h.part.legR.rotation.x = -.35 + wob(t, 9, .35); cam(m, [3.2, y0(u) + 1.4, -4.4], [2.6, y0(u) + 1.7, -5], [0, y0(u) + 2.2, -15], [0, y0(u) + 2.4, -15], u); }, 1580);
  function y0(u) { return lerp(1.6, 5.4, u); }
  // the tower room
  const r = den(0xb4b0c4), R = mk(r), tb = R.add(table(2.8, 1.5, 0x8a5a34)), sw = R.add(sandwich()), sh = R.add(shovel()), ch = R.add(grp(box(1, .12, 1, 0x8a5a34, 0, 1.1, 0), box(1, 1.3, .12, 0x8a5a34, 0, 1.8, -.45), ...[-1, 1].flatMap(q => [box(.12, 1.1, .12, 0x7a4a2b, q * .42, .55, .4), box(.12, 1.1, .12, 0x7a4a2b, q * .42, .55, -.4)]))), rug = R.add(cyl(2.7, 2.7, .05, 0xc4283a, 0, .03, 0)), stk = R.add(cyl(.055, .055, 2.6, 0xa8683a, 0, 0, 0)), brh = R.add(grp(box(.7, .16, .22, 0xe63946, 0, .28, 0, .04), box(.74, .42, .2, 0xffc21f, 0, 0, 0, .03)));
  // broom with the glove on top, standing at (x, z)
  const prop = (t, x, z, y = 0, w = 1, k = 1) => { const a = wob(t, 6, .2) * w; for (const [o, d] of [[brh, .24], [stk, 1.75], [R.gl, 3.2]]) { R.show(o, x - Math.sin(a) * d * k, z, 0, y + Math.cos(a) * d * k, k * (o === R.gl ? 1.05 : 1)).rotation.set(0, 0, a); } };
  const room = t => { R.base(t); R.show(rug, 0, .6, 0, .04); };
  at(4, r, (t, u, m) => { room(t); prop(t, .75, 1, 0, u > .4 ? .2 : 1); act(R.h, -1.05, .4, .6, u > .15 ? 'wow' : 'wide', { l: 1, a: [.8, .5], h: [-.12, 0, 0] }); dolly(m, u, [0, 2.7, .6], 8.4, 7, .1, .2); }, 1580);
  const ca = castle(0), K = mk(ca), kr = K.add(crown()), nt = K.add(note(['GONE', 'FISHING'], 1.9, 1.3, '#fff4d6', 'Cap', 110)), web = [...Array(26)].map((_, i) => K.add(orb(.05, 0xc9c4b4, 0, 0, 0)));
  at(5, ca, (t, u, m) => { K.base(t); K.show(nt, 0, -6.35, 0, 3.25, 1); K.show(kr, 0, -6.3, .3, 2.24, 1.3); web.forEach((o, i) => { const k = (t * .06 + i * .37) % 1; K.show(o, Math.sin(i * 2.4) * 2.6, -4.6 + (i % 4) * .7, 0, 5.6 * (1 - k) + .8, .8); }); cam(m, [.4, 3.4, 5.4], [.1, 3.1, 1.4], [0, 3, -7], [0, 2.9, -7], ease(u)); }, 1580);
  at(6, r, (t, u, m) => { room(t); act(R.cl, .5, .6, -.2, 'smile', { L: [1.5, .05], R: [.3, .1], l: -1 }); prop(t, -.2, 1.45, .25, .6, .98); R.show(R.bu, 1.75, 1.2, .3, 0, 1.15); act(R.h, -1.75, -.6, .7, 'wow', { l: 1, a: [.7, .4] }); dolly(m, u, [.1, 2.6, .5], 8.6, 7.6, .1, .3); }, 1580);
  at(7, r, (t, u, m) => { room(t); act(R.cl, .25, .8, -.1, 'smile', { a: [.95, -.35], h: [0, 0, wob(t, 2, .06)], l: -1 }); say(R.cl, t, 0, 'smile'); prop(t, -1.35, .3, 0, .5); dolly(m, u, [0, 2.6, .6], 6.8, 5.6, -.1, .1); }, 1560);
  at(8, r, (t, u, m) => { room(t); act(R.h, -.15, .9, .25, 'open', { R: [1.4, .55], L: u > .55 ? [1.4, .55] : [.3, .1], l: 1 }); say(R.h, t, 1); prop(t, 1.75, -.9, 0, .5); dolly(m, u, [0, 2.6, .6], 7, 5.9, .1, .1); }, 1560);
  at(9, r, (t, u, m) => { room(t); R.he.visible = true; R.show(tb, 0, 1.1, 0, -.25); const q = Math.abs(Math.sin(t * 2.2)); act(R.cl, 0, -.2, 0, q > .75 ? 'yawn' : 'smile', { y: .15, a: [1.15 + q * .35, -.42] }); R.show(sw, 0, 1.02, 0, 1.62 + q * .3, .8).rotation.x = .25; R.show(sh, 1.65, .4, -.1, 0, 1.25).rotation.z = -.14; R.show(R.bu, -1.7, .9, .4, 0, 1.1); prop(t, -1.75, -.9, 0, .4); dolly(m, u, [0, 2.3, .5], 7.4, 6.4, .1, .3); }, 1580);
  const wc = c.cl;
  at(10, s, (t, u, m) => { c.base(t); wave(t); const big = c.gl; big.position.x = .55; big.position.y = 10; big.scale.setScalar(1.25); act(wc, -.3, -15.75, 0, 'laugh', { y: 8.75, a: [.4, .1] }); wc.scale.setScalar(.85); [wc.part.legL, wc.part.legR, c.ap].forEach(o => { o.visible = false; }); act(c.h, 0, 2, .15, 'laugh', { R: [2.8 + wob(t, 8, .25), .25], y: hop(t, 6, .08) }); crowd(t, 'laugh', (i, x) => ({ [x < 0 ? 'L' : 'R']: [2.8 + wob(t, 8, .25, i), .25], y: hop(t + i * .17, 6, .1) })); cam(m, [.3, 2.6, 11], [.1, 4.2, 8.4], [0, 4.7, -4], [0, 6.6, -8], ease(u)); }, 1600);
  void T; void arm; void arms; void sun; void gb; void WX; void ld;
  return S; };
