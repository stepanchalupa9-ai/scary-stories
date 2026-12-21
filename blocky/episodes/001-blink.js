import { T, HERO as H0, person, LOOKS, town, classroom, shadowMan, burst, vanish, ease, lerp } from '../engine.js';
export const KEY = new Set(['BLINK', 'DISAPPEARS', 'EVER', 'SNEEZED', 'GONE', 'BLINKED', 'WHOLE', 'CLASS', 'SHADOWS', 'ME', 'NEVER', 'WAKE']);
const HERO = { ...H0, pack: 0xf5cd30 }, TEACH = { skin: 0xe0ac7e, shirt: 0x6c4ab6, pants: 0x30343f, hair: 0x8d99ae, style: 4, glasses: 1, s: 1.15, art: 4, tag: 'Teacher' };
const at = (p, x, z, r = 0, y = 0) => { p.position.set(x, y, z); p.rotation.y = r; return p; };
export const UI = { stat: 'Blinks', players: [['bacon_ben12', 2], ['mika_plays', 0], ['turbo_zed44', 0], ['noodle_king', 0]], chat: [[.3, 'noodle_king', 'DONT BLINK'], [5.8, 'Teacher', 'welcome!!', '#ffd36b'], [12, 'mika_plays', 'bro what', '#ff8f8f']] };
export default function (L) {
  const a = i => L[i].a, b = i => L[i].b, f = (i, k) => lerp(a(i), b(i), k), S = [];
  const cast = (s, n, fn) => Array.from({ length: n }, (_, i) => { const p = person(LOOKS[i % 7]); fn(p, i); s.add(p); return p; });
  { // hook: blinker walks up, neighbour vanishes
    const s = town(), p = at(person(HERO), -.95, 1.5, .1), q = at(person(LOOKS[0]), 1.05, 1.3, -.12), bg = cast(s, 5, (c, i) => at(c, [-3.9, 3.7, -2.6, 2.3, .2][i], [-4, -6, -10, -13, -17][i], i, .1)); s.add(p, q); const B = burst(s, new T.Vector3(1.05, 0, 1.3), 40), tb = f(0, .55), tv = f(0, .86);
    S.push([0, s, (t, u, c) => { bg.forEach((x, i) => { x.walk(t + i, 6); x.position.z += .0; }); p.idle(t); q.idle(t, 2); p.face(t > tb && t < tb + .2 ? 'blink' : t > tv ? 'scared' : 'open', t > tv + .1 ? 1 : 0); q.face(t > tb + .2 ? 'scared' : 'smile', t > tb + .2 ? -1 : 0); vanish(q, B, t - tv); if (t > tv) p.part.head.rotation.y = .55 * ease((t - tv) * 6); else p.part.head.rotation.y = 0;
      const k = ease(u); c.position.set(lerp(-1.2, .15, k), lerp(2.1, 2.25, k), lerp(9.6, 7.6, k)); c.lookAt(0, 1.95, 0); }]);
  }
  { // staring crowd
    const s = town(), P = cast(s, 14, (c, i) => at(c, ((i % 5) - 2) * 2.05 + (i > 4) * .5, .8 - Math.floor(i / 5) * 2.1, 0));
    S.push([a(1) - .12, s, (t, u, c) => { P.forEach((p, i) => { p.idle(t * .3, i); p.face('wide'); p.part.head.rotation.z = Math.sin(i * 9) * .09; }); c.position.set(0, 2.35, lerp(9, 5.6, ease(u))); c.lookAt(0, 2.15, 0); }]);
  }
  { // sneeze + teacher gone
    const s = classroom(), h = at(person({ ...HERO }), -.95, -3.7, .2), te = at(person(TEACH), 1.15, -4.1, -.2); s.add(h, te); s.children.filter(o => o.isGroup && o !== h && o !== te).forEach(o => o.visible = false); const ts = f(2, .93), tv = f(2, 1.02), B = burst(s, new T.Vector3(1.15, 0, -4.1), 46, [0xffffff, 0xcdb4ff, 0xffe28a]);
    S.push([a(2) - .12, s, (t, u, c) => { h.idle(t); te.idle(t, 1); te.face('smile', -1); const w = ease((t - ts + .55) / .5), sn = t > ts && t < ts + .5; h.part.head.rotation.x = t < ts ? -.4 * w : sn ? .5 : .1; h.face(sn ? 'sneeze' : t > ts + .5 ? 'scared' : t > ts - .5 ? 'wide' : 'smile', t > ts + .5 ? 1 : 0); te.part.armR.rotation.x = -2.6 + Math.sin(t * 8) * .15; vanish(te, B, t - tv); const k = ease(u); c.position.set(lerp(0, .05, k), 2.6, lerp(4.2, 2.6, k)); c.lookAt(.05, 2.35, -5); }]);
    S.push([a(3) - .04, s, (t, u, c) => { te.visible = false; B.at(-1); h.idle(t); h.part.head.rotation.x = 0; h.part.head.rotation.y = .6; h.face('scared', 1); c.position.set(lerp(-.6, .1, u), 2.5, lerp(1.5, .7, u)); c.lookAt(-.15, 2.2, -4.2); }]);
    const h2 = at(person(HERO), 0, -4.6, 0), s2 = classroom(); s2.add(h2); S.push([a(4) - .1, s2, (t, u, c) => { h2.idle(t); const q = f(4, .62); h2.face(t > q && t < q + .25 ? 'blinkflat' : 'scared', t > q ? 0 : Math.sin(t * 14) > 0 ? 1 : -1); h2.part.armL.rotation.x = h2.part.armR.rotation.x = -2.7; h2.part.armL.rotation.z = .35; h2.part.armR.rotation.z = -.35; c.position.set(Math.sin(t * 31) * .02, 2.6, lerp(-.2, -1.6, ease(u))); c.lookAt(0, 2.42, -4.6); }]);
  }
  { // class pops; shadows remain, turn
    const mk = () => { const s = classroom({ desks: 0 }); s.background = new T.Color(0xf6e7c1); return s; }, s = mk(), pos = Array.from({ length: 12 }, (_, i) => new T.Vector3((i % 4 - 1.5) * 2.05 + (i > 3 && i < 8 ? .3 : 0), 0, -2.6 + Math.floor(i / 4) * 2.3)), P = [], B = [], SH = []; s.add(box0(s));
    pos.forEach((d, i) => { const p = at(person(LOOKS[(i * 3 + 1) % 7]), d.x, d.z + .95, Math.PI); s.add(p); P.push(p); B.push(burst(s, new T.Vector3(d.x, 0, d.z + .95), 22)); const m = shadowMan(.82); m.scale.setScalar(.7); m.position.set(d.x, .02, d.z + .95); s.add(m); SH.push(m); });
    const h = at(person(HERO), 0, -5, 0); s.add(h); P.forEach(p => p.rotation.y = Math.PI);
    const cam = (c, x, y, z, lx, ly, lz) => { c.position.set(x, y, z); c.lookAt(lx, ly, lz); };
    const ord = [5, 6, 1, 2, 9, 10, 4, 7, 0, 3, 8, 11], tv = ord.reduce((o, i, k) => (o[i] = f(5, .38 + .6 * k / 11), o), []);
    S.push([a(5) - .1, s, (t, u, c) => { P.forEach((p, i) => { p.idle(t, i); p.face('scared'); p.rotation.y = 0; vanish(p, B[i], t - tv[i]); }); SH.forEach(m => m.visible = false); h.visible = false; cam(c, lerp(-1, .6, u), 4.6, lerp(12.6, 11, u), 0, 1.5, 0); }]);
    const eyes = (m, o) => m.traverse(x => { if (x.name === 'eye') x.material.opacity = o; });
    S.push([a(6) - .1, s, (t, u, c) => { P.forEach((p, i) => { p.visible = false; B[i].at(-1); }); h.visible = false; SH.forEach((m, i) => { m.visible = true; m.rotation.y = Math.sin(i * 5) * .5 + 2.4; eyes(m, 0); }); cam(c, lerp(.5, -.4, u), lerp(8.6, 7, u), lerp(9, 7.4, u), 0, 0, .6); }]);
    S.push([a(7) - .1, s, (t, u, c) => { P.forEach(p => p.visible = false); h.visible = true; h.idle(t); h.face('scared', Math.sin(t * 9) > 0 ? 1 : -1); B.forEach(q => q.at(-1)); SH.forEach((m, i) => { const k = ease((t - f(7, .35) - i * .035) / .35), g = Math.atan2(-(h.position.x - m.position.x), -(h.position.z - m.position.z)); m.visible = true; m.rotation.y = lerp(Math.sin(i * 5) * .5 + 2.4, g, k); eyes(m, k > .95 ? 1 : 0); }); cam(c, 0, lerp(8.6, 7.4, ease(u)), lerp(8.4, 6.8, ease(u)), 0, .4, -1.6); }]);
    S.push([a(8) - .1, s, (t, u, c) => { P.forEach(p => p.visible = false); h.visible = true; h.idle(t); h.face('wide'); B.forEach(q => q.at(-1)); s.sun.intensity = 3.1 - 2.3 * ease(u * 3); SH.forEach((m, i) => { m.visible = i < 12; const x = lerp(pos[i].x, ((i % 6) - 2.5) * .95, ease(u * 1.6)), z = lerp(pos[i].z + .95, i < 6 ? -1.2 : .6, ease(u * 1.6)); m.position.set(x, .02 + i * .002, z); m.rotation.y = Math.atan2(-(h.position.x - x), -(h.position.z - z)); eyes(m, 1); }); cam(c, Math.sin(t * 40) * .01, lerp(5, 3.4, ease(u)), lerp(3.6, .4, ease(u)), 0, 1.3, -5); }]);
  }
  { // night town
    const s = town(1), h = at(person(HERO), 0, 2, 0); s.add(h); const k = new T.PointLight(0xbfd0ff, 14, 9, 1.6); k.position.set(1.4, 3.6, 5.2); s.add(k);
    S.push([a(10) - .15, s, (t, u, c) => { h.idle(t); h.face('wide'); s.houses.forEach(x => x.scale.set(1, 1, 1)); c.position.set(lerp(.9, .2, ease(u)), 2.3, lerp(8.6, 6.4, ease(u))); c.lookAt(0, 2.15, 1); }]);
    S.push([a(11) - .1, s, (t, u, c) => { h.idle(t); h.rotation.y = Math.PI; const t0 = f(11, .5), n = s.houses.length; s.houses.forEach((x, i) => { const q = Math.max(.001, 1 - ease((t - t0 - (n - 1 - i) * .032) / .22)); x.scale.set(q, q, q); x.visible = q > .01; }); c.position.set(0, lerp(4.4, 6.4, u), lerp(9.5, 12.5, u)); c.lookAt(0, 2.8, -7); }]);
    S.push([a(12) - .1, s, (t, u, c) => { h.idle(t); h.rotation.y = 0; s.houses.forEach(x => { x.visible = true; x.scale.set(1, 1, 1); }); const w = t > b(12) + .12; h.face(w ? 'blink' : Math.sin(t * 19) > .6 ? 'open' : 'wide'); h.part.head.rotation.z = Math.sin(t * 45) * .015; c.position.set(0, 2.5, lerp(5.4, 3.75, ease(u))); c.lookAt(0, 2.42, 2); }]);
  }
  return S;
}
function box0() { return new T.Group(); }
