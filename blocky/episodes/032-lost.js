import { T, HERO, person, put, cam, M, ease, lerp } from '../engine.js';
import { film, rest } from '../kit.js';
import { whiteroom } from '../kit6.js';
export const KEY = new Set(['LOSE', 'HERE', 'SOCK', 'KEY', 'BALL', 'BOY', 'TOYS', 'LOST', 'HAND', 'HOURS', 'CALLING', 'MOM', 'TEN', 'YEARS']);
export const UI = {};
const K = { ...HERO, shirt: 0x2f7fd6, pants: 0x27304a, s: .95 }, B = { skin: 0xffcc99, shirt: 0xf5cd30, pants: 0x7a4a2b, hair: 0x2a1a12, style: 0, art: 3, s: .8 }, MM = { skin: 0xffcc99, shirt: 0xd23f7a, pants: 0x3a3f55, hair: 0x2a1a12, style: 1, s: 1.06 }, PI = Math.PI;
export default L => {
  const { S, f, at } = film(L), s = whiteroom(), h = put(s, person(K), 0, 0), b = put(s, person(B), 0, 0), m = put(s, person(MM), 0, 0), ball = put(s, new T.Mesh(new T.SphereGeometry(.36, 28, 20), M(0xe63946, { roughness: .25 })), 0, 0), F = [0, 1, 2, 3, 4, 5, 7, 8].map(i => put(s, s.item(i, [0xe63946, 0x2f7fd6, 0xffd61f, 0x2fa35c][i % 4]), 0, 0)); ball.castShadow = true;
  const near = s.children.filter(o => o.isGroup && Math.abs(o.position.x) < 4.4 && o.position.z > -4 && o !== h && o !== b && o !== m && !F.includes(o) && o !== s.pile);
  const base = t => { for (const p of [h, b, m]) { rest(p, t); p.visible = false; } ball.visible = false; F.forEach(q => q.visible = false); s.pile.visible = true; near.forEach(q => q.visible = false); }, P = (p, x, z, r = 0, y = 0) => { p.visible = true; p.position.set(x, y, z); p.rotation.y = r; }, sitB = (x, y, z, r = 0) => { P(b, x, z, r, y); b.part.legL.rotation.x = b.part.legR.rotation.x = -1.4; };
  at(0, s, (t, u, c) => { base(t); F.forEach((q, i) => { q.visible = true; const k = (t * .55 + i * .37) % 1; q.position.set(Math.sin(i * 2.6) * 2.4, lerp(9, .4, k * k), -1 + Math.cos(i * 4) * 1.5); q.rotation.set(t * 3 + i, t * 2, i); }); cam(c, [.4, 3.4, 9], [.2, 3.1, 7.6], [0, 2.3, -5], [0, 2.1, -5], u); });
  at(1, s, (t, u, c) => { base(t); const a = u < .5; F.forEach((q, i) => { q.visible = a ? i === 1 || i === 6 : i === 2 || i === 7; q.position.set((i > 4 ? .7 : -.7), .75 + Math.sin(t * 5 + i) * .1, 3); q.rotation.set(0, t * 2.4, .2); q.scale.setScalar(1.7); }); s.pile.visible = true; cam(c, [0, 1.8, 9.6], [0, 1.7, 8.8], [0, .95, 3], [0, .95, 3], u); });
  at(2, s, (t, u, c) => { base(t); F.forEach(q => q.scale.setScalar(1)); P(h, 0, lerp(-1, 2, u)); h.walk(t, 9, .6); h.part.head.rotation.y = Math.sin(t * 3) * .5; h.face('wide'); cam(c, [.6, 2.6, 9], [.3, 2.5, 8.4], [0, 1.8, 0], [0, 1.8, 1], u); });
  at(3, s, (t, u, c) => { base(t); P(h, -1.1, 2.4, PI * .93); h.part.head.rotation.x = -.15; sitB(.35, 1.75, -4.9); b.face('blinkflat'); cam(c, [.4, 2.8, 7.4], [.3, 3, 5.4], [.1, 2.2, -4], [.2, 2.7, -5], u); });
  at(4, s, (t, u, c) => { base(t); sitB(0, 1.75, -4.6); b.face(u > .5 ? 'scared' : 'blinkflat'); b.part.head.rotation.x = .1; b.part.armL.rotation.x = b.part.armR.rotation.x = -.7; cam(c, [.6, 3, 2.8], [.2, 3.3, .8], [0, 2.5, -5], [0, 3, -4.8], u); });
  const two = t => { base(t); P(h, -.8, 1.4, .5); P(b, .8, 1.6, -.5); };
  at(5, s, (t, u, c) => { two(t); h.face('wide', 1); b.face('blinkflat', -1); cam(c, [.1, 2.7, 8], [0, 2.5, 7], [0, 1.7, 1], [0, 1.7, 1], u); });
  at(6, s, (t, u, c) => { base(t); P(b, 0, 1.4); b.face('scared'); b.part.head.rotation.x = .12; cam(c, [.3, 2.1, 6], [0, 2, 4.8], [0, 1.75, 1.4], [0, 1.85, 1.4], u); }, 1480);
  at(7, s, (t, u, c) => { base(t); ball.visible = true; ball.position.set(0, .36, 2.6); P(h, -.2, lerp(1.4, -2, u), PI); h.walk(t, 7, .4); cam(c, [.5, 1.8, 7.4], [.3, 1.3, 6.4], [0, 1.3, 1], [0, 1, 1], u); });
  const pair = (t, z, w = 1) => { P(h, -.72, z); P(b, .72, z); if (w) { h.walk(t, 8, .6); b.walk(t, 8, .6); } h.part.armR.rotation.set(-.25, 0, .22); b.part.armL.rotation.set(-.25, 0, -.35); };
  at(8, s, (t, u, c) => { base(t); pair(t, 1.4, 0); h.face('smile', 1); b.face(u > .4 ? 'smile' : 'wide', -1); cam(c, [.1, 2.6, 7.6], [0, 2.4, 6.6], [0, 1.6, 1], [0, 1.6, 1], u); });
  at(9, s, (t, u, c) => { base(t); s.pile.visible = false; near.forEach(q => q.visible = false); const z = -22 + u * 14; pair(t, z); h.face('wide'); b.face('wide'); cam(c, [1.4, 3.4, 4], [.6, 3, 1], [0, 1.6, -14], [0, 1.6, -8], u); });
  at(10, s, (t, u, c) => { base(t); s.pile.visible = false; pair(t, 1.4, 0); h.face('wide', u > .3 ? 1 : 0); b.face(u > .3 ? 'scared' : 'wide', u > .3 ? 1 : 0); if (u > .3) h.part.head.rotation.y = b.part.head.rotation.y = .45; cam(c, [.2, 2.5, 7.4], [.3, 2.4, 6.4], [0, 1.7, 1], [0, 1.7, 1], u); });
  at(11, s, (t, u, c) => { base(t); s.pile.visible = false; P(m, 0, lerp(-16, -2.5, u)); m.walk(t, 17, 1.1); m.part.armL.rotation.x = m.part.armR.rotation.x = -1.4; m.face('scared'); P(b, .9, 3, PI * .98); cam(c, [-.4, 2.7, 8.4], [-.3, 2.5, 8], [0, 1.9, -4], [0, 1.9, -3], u); });
  at(12, s, (t, u, c) => { base(t); s.pile.visible = false; P(m, .35, .9, -.35); P(b, -.55, 1.3, .7); m.part.armL.rotation.x = -1.1; m.part.armR.rotation.x = -1.1; m.part.armL.rotation.z = -.2; m.face('smile', -1); m.part.head.rotation.x = .25; b.face('smile', 1); P(h, -2.1, -1, .6); h.face('smile', 1); cam(c, [-.2, 2.4, 5.8], [-.3, 2.8, 9], [-.1, 1.8, 1], [-.3, 1.7, .4], u); });
  for (const q of S) { const G = q[2]; q[2] = (t, u, c) => { F.forEach(z => z.scale.setScalar(1)); G(t, u, c); }; }
  return S; };
