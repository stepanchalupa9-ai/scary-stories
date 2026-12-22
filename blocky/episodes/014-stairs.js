import { T, HERO, box, M, person, put, cam, ease, lerp } from '../engine.js';
import { film, rest, kitchen, lamp } from '../kit.js';
import { stairs, onStep, note } from '../kit2.js';
export const KEY = new Set(['THIRTEEN', 'TWICE', 'RULE', 'FOURTEEN', 'MISTAKE', 'AGAIN', 'TWENTY', 'THIRTY', 'FORTY', 'BOTTOM', 'COUNTING', 'UP', 'NUMBER', 'TWELVE']);
export const UI = {};
export default L => {
  const { S, f, at } = film(L), s = stairs(), h = put(s, person({ ...HERO, shirt: 0x6fa8ff, pants: 0x6fa8ff, hair: 0x8a5a2b, art: 1, s: .85 }), 0, 0), x = put(s, person({ skin: 0x030306, shirt: 0x030306, pants: 0x030306, hair: 0x030306, style: 5, s: 1.1 }), 0, 0), fl = lamp(s, 0xffe3b0, 24, 0, 0, 0, 9);
  for (const q of [-1, 1]) { const e = new T.Mesh(new T.SphereGeometry(.055, 14, 10), new T.MeshBasicMaterial({ color: 0xffffff, fog: false })); e.position.set(q * .12, .38, .3); x.part.head.add(e); }
  const base = (t, i = 0, face = 0) => { rest(h, t); rest(x, t); x.visible = false; h.position.x = face ? 0 : -.5; onStep(h, i); h.rotation.y = face ? Math.PI : Math.PI; fl.position.set(0, h.position.y + 3.2, h.position.z + (face ? -2 : 2)); s.key.intensity = 40; };
  const down = (c, i, u, a = [.7, 5, 5.6], b = [.4, 4.8, 5]) => { const y = -i * .5, z = -i * .8; cam(c, [a[0], y + a[1], z + a[2]], [b[0], y + b[1], z + b[2]], [0, y - .3, z - 2.4], [0, y - .5, z - 2.8], u); }, up = (c, i, u, d = 5, y1 = 1.7) => { const y = -i * .5, z = -i * .8; cam(c, [.5, y + y1 - .4, z - d], [.2, y + y1 - .2, z - d + .9], [0, y + y1, z], [0, y + y1 + .1, z], u); };
  const step = (t, i0, i1, a, b) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))), v = lerp(i0, i1, k), n = Math.floor(v), q = v - n, i = n + ease(Math.min(1, q * 1.6)); base(t, i); if (k < 1) h.walk(t, 12, .6); return i; };
  at(0, s, (t, u, c) => { base(t, 0); s.key.intensity = 60; down(c, 0, u, [.9, 5.4, 6.4], [.5, 5.2, 5.4]); });
  const k = kitchen(0); k.cake.visible = false; const n = note(['THERE ARE', '13 STAIRS.', 'NEVER COUNT', 'THEM TWICE.'], 1.5, 1.7, '#fff3a8', 'Typew', 96); n.position.set(5.1, 3.1, -4.42); k.add(n, box(.18, .18, .08, 0xe63946, 5.1, 3.86, -4.4));
  at(1, k, (t, u, c) => cam(c, [4.4, 3.2, 1.6], [4.9, 3.1, -.6], [5.1, 3.05, -5], [5.1, 3.05, -5], u));
  at(2, s, (t, u, c) => { const i = step(t, 1, 13, f(2, .05), f(2, 1.1)); down(c, i, u); });
  at(3, s, (t, u, c) => { const i = step(t, 10, 14, f(3, .1), f(3, .9)); if (u > .8) h.face('scared'); down(c, i, u, [.7, 4.6, 4.8], [.6, 4, 3.6]); });
  at(4, s, (t, u, c) => { base(t, 14, 1); h.face('wide', Math.sin(t * 5) > 0 ? 1 : -1); up(c, 14, u); });
  at(5, s, (t, u, c) => { const i = step(t, 1, 9, f(5, .05), f(5, 1.1)); down(c, i, u, [-.8, 5, 5.4], [-.6, 4.6, 4.8]); });
  at(6, s, (t, u, c) => { const i = step(t, 14, 40, f(6, 0), f(6, 1)); h.walk(t, 20, 1); down(c, i, u, [.4, 5.4, 5.6], [-.4, 4.4, 4.6]); });
  at(7, s, (t, u, c) => { base(t, 40); h.position.x = -.9; h.part.head.rotation.x = .3; down(c, 40, u, [.6, 4.4, 5.4], [.7, 3.8, 3.6]); });
  at(8, s, (t, u, c) => { base(t, 40); h.position.x = -1; x.visible = u > .3; onStep(x, 53); x.position.x = .4; x.rotation.y = 0; down(c, 40, u, [.6, 4, 4.4], [.7, 3.4, 2.8]); });
  at(9, s, (t, u, c) => { base(t, 40, 1); h.visible = false; x.visible = true; onStep(x, 51 - Math.floor(u * 2.2)); x.part.head.rotation.z = .2; fl.position.set(0, x.position.y + 4, x.position.z + 3); fl.intensity = 10; c.position.set(.2, x.position.y + 5.6, x.position.z + 5.6 - u * .8); c.lookAt(0, x.position.y + 1.9, x.position.z); fl.intensity = 24; }, 1500);
  at(10, s, (t, u, c) => { base(t, 40, 1); h.face('scared'); up(c, 40, u, 4.4); }, 1480);
  at(11, s, (t, u, c) => { base(t, 40, 1); h.face('blinkflat'); const q = ease((t - f(11, .78)) / .4); if (q > 0 && q < 1) h.jump(); h.position.y += Math.sin(q * Math.PI) * 1.1; h.position.z -= q * 1.2; h.position.y -= q * .75; up(c, 40, u, 5.6, 1.8); });
  at(12, s, (t, u, c) => { base(t, 12, 1); s.key.intensity = 30; h.visible = true; const e = x; e.visible = u > .45; onStep(e, 0); e.position.z = 1.6; e.rotation.y = Math.PI; e.traverse(() => 0); base; h.face('wide'); c.position.set(.4, -6 + 1.4, -9.6 - 5.4 + u * .5); c.lookAt(0, -6 + 3, -8); fl.position.set(0, -3, -12); }, 1480);
  return S; };
