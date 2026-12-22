import { T, HERO, person, put, cam, town, house, tree, box, M, ease, lerp } from '../engine.js';
import { film, rest, crowd, lamp } from '../kit.js';
import { edge } from '../kit3.js';
export const KEY = new Set(['EDGE', 'MAP', 'NOTHING', 'LIGHT', 'HOUSE', 'TREE', 'END', 'DOWN', 'UP', 'BOY', 'SKY', 'PRETENDED', 'LEAVE', 'HERE']);
export const UI = {};
const K = { ...HERO, shirt: 0x6b4fd0, pants: 0x27304a };
export default L => {
  const { S, f, at } = film(L), s = edge(), h = put(s, person(K), 0, 0), G = person({ skin: 0xffcc99, shirt: 0x3fa7d6, pants: 0x222222, hair: 0x5a2d14, style: 0, glasses: 1 }), gl = lamp(s, 0x9fd0ff, 0, 0, 6, -20, 60); G.scale.setScalar(26); G.position.set(0, -44, -78); G.traverse(o => { o.castShadow = o.receiveShadow = false; for (const m of [].concat(o.material || [])) m.fog = false; }); s.add(G); const gk = new T.PointLight(0xcfe6ff, 0, 260, .6); gk.position.set(-20, 30, -20); s.add(gk);
  for (const [x, z, c] of [[-9, 10, 0x8ecae6], [9, 13, 0xffd166], [-10, 2, 0xfaf3dd]]) put(s, house(c, 0x34507a, 6, 5, 5, 1), x, z, x < 0 ? .5 : -.5); for (const [x, z] of [[5, -4], [-5, -7], [8, -9]]) put(s, tree(1.2, 0x3b8f4f), x, z); lamp(s, 0xffd9a0, 30, 2, 5, 6, 18); const beam = box(60, .2, .2, M(0x9fd8ff, { emissive: 0x7fc4ff, emissiveIntensity: 2 }), 0, .02, -13.95); s.add(beam);
  const hl = lamp(s, 0xdfe8ff, 22, 0, 4, 0, 11), follow = () => { hl.position.set(h.position.x - 1.2, 4, h.position.z + 4); }; const base = t => { rest(h, t); h.visible = true; h.rotation.y = Math.PI; G.visible = false; gk.intensity = 0; gl.intensity = 20 + Math.sin(t * 3) * 5; h.position.set(0, 0, -12.6); };
  const giant = (t, k = 1, face = 'wide') => { G.visible = true; G.idle(t * .3); G.face(face); G.part.head.rotation.x = .12; gk.intensity = 210 * k; }, d = town(), dh = put(d, person(K), 0, 0), DW = crowd(d, [[-1.4, -1], [1.4, -1.3], [-1.8, -3.6], [1.8, -4], [0, -5]], 1);
  at(0, s, (t, u, c) => { base(t); h.position.z = lerp(-6, -10, u); h.walk(t, 7, .5); cam(c, [1.4, 4.4, 1.5], [.8, 3.8, -1.5], [0, 1.6, -14], [0, 1.6, -15], u); });
  const day = t => { rest(dh, t); DW.forEach((p, i) => rest(p, t, i)); };
  at(1, d, (t, u, c) => { day(t); dh.position.set(0, 0, 1.6); dh.rotation.y = Math.PI; DW.forEach((p, i) => { p.face('blinkflat'); p.part.head.rotation.y = Math.sin(t * 6) * .3; }); cam(c, [.9, 2.8, 9], [.6, 2.7, 8], [0, 1.9, -1], [0, 1.9, -1], u); });
  at(2, s, (t, u, c) => { base(t); h.position.set(-.5, 0, 9); h.rotation.y = Math.PI; gl.intensity = 60 + 40 * Math.sin(t * 4); cam(c, [.8, 2.7, 15.4], [.6, 2.6, 14.4], [0, 2.4, 0], [0, 2.4, 0], u); });
  at(3, s, (t, u, c) => { base(t); h.position.set(-3.2, 0, lerp(10, 5, u)); h.walk(t, 9, .7); cam(c, [-.6, 2.8, 16.5], [-1, 2.8, 13], [-4.4, 2, 6], [-4.6, 2, 3], u); });
  at(4, s, (t, u, c) => { base(t); h.position.set(3, 0, lerp(-1, -6, u)); h.walk(t, 9, .7); cam(c, [1, 3, 5.6], [1.4, 3, 1.4], [4, 2, -5], [4, 2, -9], u); });
  at(5, s, (t, u, c) => { base(t); cam(c, [3.6, 5.4, -4.4], [4.6, 7.4, -2.6], [0, .6, -14], [0, -1, -17], u); });
  at(6, s, (t, u, c) => { base(t); h.position.z = -13.3; h.part.head.rotation.x = .5; cam(c, [.2, 6.4, -9.6], [0, 7.4, -11], [0, 0, -14.6], [0, -4, -16.5], u); });
  at(7, s, (t, u, c) => { base(t); h.position.z = -13.2; h.rotation.y = 0; h.position.z = -13; const k = ease((u - .3) * 2); h.part.head.rotation.x = -.6 * k; h.face(k > .5 ? 'scared' : 'wide'); gk.intensity = 34 * k; h.rotation.y = 0; gk.position.set(0, 14, -2); cam(c, [.4, 2, -8], [.2, 1.5, -9.4], [0, 2, -13], [0, 2.3, -13], u); }, 1480);
  at(8, s, (t, u, c) => { base(t); gk.position.set(-20, 30, -20); giant(t, ease(u * 2)); h.position.z = -12.8; cam(c, [.5, 1.4, -5.4], [.3, 1.2, -4.8], [0, 6.4, -20], [0, 7.4, -20], u); }, 1600);
  at(9, s, (t, u, c) => { base(t); gk.position.set(-20, 30, -20); giant(t, 1, u > .55 ? 'open' : 'wide'); G.part.head.rotation.y = u > .4 ? -.35 * ease((u - .4) * 4) : 0; h.visible = false; cam(c, [0, 4, -12], [0, 8, -22], [0, 14, -70], [0, 17, -78], u); }, 1500);
  at(10, d, (t, u, c) => { day(t); dh.position.set(0, 0, lerp(-3, 2, u)); dh.walk(t, 8, .6); dh.face('smile', Math.sin(t * 5) > .6 ? 1 : 0); DW.forEach((p, i) => { p.position.x = i % 2 ? 2.3 : -2.3; p.face('smile'); }); cam(c, [.3, 2.6, 9.6], [.1, 2.5, 8.6], [0, 1.9, 0], [0, 1.9, 0], u); });
  const line = t => { day(t * .15); dh.position.set(0, 0, 1.4); DW.forEach((p, i) => { p.position.set([-1.5, 1.5, -1.9, 1.9, 0][i], 0, [-.2, -.2, -2.6, -2.6, -3][i]); }); };
  at(11, d, (t, u, c) => { line(t); dh.face('smile'); DW.forEach(p => p.face('smile')); if (u > .55) { d.sun.intensity = lerp(2.5, .3, ease((u - .55) * 3)); } else d.sun.intensity = 2.5; cam(c, [0, 2.7, 10], [0, 2.6, 9], [0, 1.9, 0], [0, 1.9, 0], u); });
  at(12, d, (t, u, c) => { line(t); d.sun.intensity = .3; dh.face('wide'); DW.forEach(p => p.face('wide')); [dh, ...DW].forEach(p => p.part.head.rotation.x = -.12); cam(c, [0, 2.6, 7.4], [0, 2.5, 5.4], [0, 2, 0], [0, 2.1, 0], u); }, 1480);
  for (const q of S) { const F = q[2]; q[2] = (t, u, c) => { F(t, u, c); follow(); }; }
  return S; };
