import { A } from '../all.js';
const { M, box, lerp, ease, act, orb, hop, wob, say, arm, arms, on, pop, quake, dolly, line, town, den, nightview, grp, lights, dust, hand, spot, c01, director, crew, fam, lamppost, hole, moth, bigbed, notes, sparkles, row } = A;
export const KEY = A.CAPS, UI = {};
const PI = Math.PI, W = fam({ h: { shirt: 0xffc21f, s: .86 } }, 'h');
export default L => {
  const { S, X, f, sh, ct } = director(L);
  const s = town(1), c = crew(s, W, { lp: lamppost(), ho: hole(), nt: notes(3), mo: row(7, i => moth([0xf0e0c0, 0xffd6a0, 0xe0e8ff][i % 3])) }), dd = dust(c, 10), sp = sparkles(c, 0xffd98a, 14), b0 = c.base;
  c.base = t => { b0(t); lights(s, 1.25, .95, 0x9fb0f0); c.lp.on(0); c.lp.eye.look(0, 0); c.lp.eye.lid(.1); c.lp.scarf.visible = false; c.mo.forEach(o => o.go(t)); };
  // the lamp post hops: y and a bend forward
  const lamp = (t, x, z, hp = 0, r = 0) => { c.show(c.lp, x, z, r, Math.abs(Math.sin(t * hp)) * (hp ? .45 : 0), 1); c.lp.rotation.z = hp ? Math.sin(t * hp) * .09 : 0; };
  sh(0, c, (t, u, m) => { const z = lerp(-.8, 1.5, u); lamp(t, .55, z - 3.0, 7); act(c.h, -.3, z, 0, 'smile', { t, w: 9, g: .7 }); c.lp.eye.look(-.2, -.35); line(m, u, [.6, 2.7, 9.6], [.3, 2.8, 9.4], [0, 2.4, 0], [0, 2.4, 0]); });
  sh(1, c, (t, u, m) => { const T = X(1, 0) + .12, k = t < T; lamp(t, .75, -1.7, k ? 7 : 0); act(c.h, -.5, 1.2, 0, k ? 'smile' : 'worry', k ? { t, w: 9, g: .7 } : {}); c.lp.eye.look(k ? -.2 : 0, k ? -.35 : 0); dd(.75, .1, -1.2, (t - T) / .5, .9); dolly(m, u, [0, 2.6, 0], 7.4, 6.4, .3, .1); });
  sh(2, c, (t, u, m) => { lamp(t, .75, -1.2); act(c.h, -.6, 1.1, PI - .75, 'think', {}); c.lp.eye.look(Math.sin(t * 1.6) > 0 ? .5 : .75, .35); c.lp.eye.lid(.25); const T = X(2, 0); c.nt.forEach((o, i) => { const v = (t - T + .1 - i * .22) / 1.1; if (v > 0 && v < 1) c.show(o, 1.0 + i * .3 + v * .3, -.5, 0, 4.2 + v * 1.0, .8 * Math.sin(v * PI) + .01); }); line(m, u, [.4, 2.5, 7.6], [.2, 2.9, 6.6], [0, 2.9, 0], [.1, 3.2, 0]); });
  sh(3, c, (t, u, m) => { const z = lerp(-1.6, 1.8, u); act(c.h, 0, z, 0, 'scared', { t, w: 17, g: 1.2, a: [2.6, .3], lean: .2 }); lamp(t, .6, z - 4.8, 11); dd(0, .1, z - .6, (t * 3) % 1, .8); line(m, u, [.4, 2.3, 9.4], [0, 2.3, 9.0], [0, 2.2, 0], [0, 2.2, 0]); });
  sh(4, c, (t, u, m) => { const z = lerp(-1.4, .4, u); act(c.h, -.55, z, 0, 'scared', { t, w: 19, g: 1.3, a: [2.7, .3], lean: .2 }); lamp(t, .75, lerp(-7, -.9, ease(u)), 14); c.lp.eye.look(-.2, -.4); dd(.75, .1, c.lp.position.z + .6, (t * 3) % 1, 1.1); line(m, u, [.5, 2.4, 9.0], [.2, 2.7, 8.0], [0, 2.5, 0], [0, 2.7, 0]); quake(m, t, .5); });
  sh(5, c, (t, u, m) => { act(c.h, -.65, .7, .75, 'shout', { a: [2.0, .6], y: .02 }); say(c.h, t, 5, 'scared'); lamp(t, .85, -.6); c.lp.rotation.z = .06; c.lp.eye.look(-.45, -.4); c.lp.eye.lid(.05); dolly(m, u, [0, 2.6, .1], 7.0, 5.8, .3, .1); });
  sh(6, c, (t, u, m) => { const k = c01((t - X(6, 0)) / .18), z = Math.sin(t * 40) > 0 || k >= 1 ? k : k * .4; lamp(t, .5, -.8); c.lp.on(z); c.lp.eye.lid(.3 * (1 - k)); act(c.h, -.9, .8, .7, 'wow', { a: k > 0 ? [2.2, -.2] : [.3, .3] }); sp(.5, 4.6, -1.4, 1.9, k, t); dolly(m, u, [.1, 3.0, 0], 7.6, 6.8, .3, .1); });
  sh(7, c, (t, u, m) => { c.show(c.ho, -.35, 1.1); lamp(t, 1.0, -.5); c.lp.on(1); c.lp.cone.visible = false; c.lp.eye.look(-.4, -.6); act(c.h, -.95, -.85, .55, 'gulp', { a: [.6, .7], lean: .22 }); line(m, u, [.4, 3.6, 7.6], [.1, 3.9, 6.4], [0, 1.9, .2], [-.1, 1.7, .3]); });
  sh(8, c, (t, u, m) => { lights(s, .8, .55, 0x8f9fe8); lamp(t, .8, -1.0); c.lp.on(1); c.lp.eye.look(0, 0); act(c.h, -.5, .3, .1, 'moved', {}); line(m, u, [.3, 2.8, 8.0], [.9, 4.0, 12.5], [0, 2.8, 0], [0, 2.6, 0]); });
  sh(9, c, (t, u, m) => { lamp(t, .55, -.2); c.lp.on(1); c.lp.eye.look(-.3, -.35); c.lp.eye.lid(.3); act(c.h, -.12, .35, .7, 'love', { a: [1.4, -.3] }); sp(.55, 4.7, -.9, 1.7, u, t); dolly(m, u, [.1, 2.8, .1], 6.8, 5.4, .3, .1); });
  // his room, lamp outside the window
  const R = den(0x9fb4d8, { cur: 0x4f6fc0, rugc: '#ffb84d', pics: 0 }); nightview(R); const r = crew(R, W, { bd: bigbed(0xffb84d), lp: lamppost(), mo: row(7, i => moth([0xf0e0c0, 0xffd6a0, 0xe0e8ff][i % 3])) }), rb = r.base;
  r.base = t => { rb(t); lights(R, 1.05, .8, 0xffcf98); r.lp.on(1); r.lp.cone.visible = false; r.lp.fl.visible = false; r.lp.l.intensity = 3; r.lp.eye.look(0, -.3); r.lp.eye.lid(.35); r.lp.scarf.visible = false; r.mo.forEach(o => o.go(t)); };
  const win = (t, x = 0) => r.show(r.lp, x, -4.62, 0, 1.55 + wob(t, 1.6, .05), .7);
  sh(10, r, (t, u, m) => { win(t); r.show(r.bd, 0, -1.6); act(r.h, 0, -2.2, 0, u > .4 ? 'sleep' : 'smile', { sit: 1, y: .42, a: [.9, .1] }); line(m, u, [.3, 3.0, 7.4], [0, 3.6, 6.0], [0, 2.8, -1], [0, 3.6, -3]); });
  sh(11, r, (t, u, m) => { win(t); const g = u > .45; r.lp.scarf.visible = g; r.lp.eye.lid(g ? .55 : .1); act(r.h, -.75, -2.6, PI - .4, 'smile', { y: .9, a: [g ? 1.5 : 2.2, .1] }); line(m, u, [.4, 3.4, 4.4], [.1, 3.8, 3.0], [0, 3.5, -4], [0, 4.0, -4.6]); });
  sh(12, r, (t, u, m) => { win(t); r.lp.scarf.visible = true; r.lp.eye.look(Math.sin(t * 2.2) * .5, Math.cos(t * 2.2) * .3); r.mo.forEach((o, i) => { const a = t * (1.4 + i * .13) + i * .9; r.show(o, Math.cos(a) * (.75 + (i % 3) * .16), -4.1 + Math.sin(a) * .25, -a, 4.75 + Math.sin(a * 1.3) * .75, 1.0); }); line(m, u, [.2, 4.4, 1.8], [0, 4.6, .6], [0, 4.5, -4.6], [0, 4.7, -4.6]); });
  void M; void box; void orb; void hop; void arms; void on; void pop; void spot; void ct; void hand; void arm; return S; };
