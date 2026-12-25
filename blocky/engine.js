// Reusable blocky-world kit: characters, faces, town, school, captions.
import * as T from './node_modules/three/build/three.module.js';
import './look.js'; import { shirt as shirtMap, sleeve, leg, LONG } from './cloth.js';
export { T };
export const W = 1080, H = 1920;
export const ease = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
export const lerp = (a, b, k) => a + (b - a) * k;
export const rng = s => () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 | 0, ((s ^ s >>> 13) >>> 0) / 4294967296);
export const M = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .55, metalness: 0, ...o });
function rbox(w, h, d, r = .06) { // box with softened edges
  const s = new T.Shape(), x = w / 2 - r, y = h / 2 - r; s.moveTo(-x, -y - r); s.lineTo(x, -y - r); s.absarc(x, -y, r, -Math.PI / 2, 0); s.lineTo(x + r, y); s.absarc(x, y, r, 0, Math.PI / 2); s.lineTo(-x, y + r); s.absarc(-x, y, r, Math.PI / 2, Math.PI); s.lineTo(-x - r, -y); s.absarc(-x, -y, r, Math.PI, Math.PI * 1.5);
  const b = Math.min(.05, d / 4), g = new T.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelSize: 0, bevelThickness: b, bevelSegments: 2, curveSegments: 4 }); g.translate(0, 0, -d / 2 + b); g.computeVertexNormals(); return g;
}
// box with rounded edges and corners; each side keeps its own picture. atlas: front, back, side and plain picture in one texture (cloth.js)
export function soft(w, h, d, r, n = 1, atlas = 0) {
  const k = 2 * n + 1, g = new T.BoxGeometry(1, 1, 1, k, k, k), p = g.attributes.position.array, q = g.attributes.normal.array, uv = g.attributes.uv.array, S = [w, h, d], e = .5 / k;
  for (let i = 0, j = 0; i < p.length; i += 3, j += 2) { const ax = Math.abs(q[i]) > .5 ? 0 : Math.abs(q[i + 1]) > .5 ? 1 : 2, f = q[i + ax], y = [0, 0, 0]; let L = 0; for (let a = 0; a < 3; a++) { const v = Math.abs(p[i + a]) - e; y[a] = v < 1e-4 ? 0 : v; L += y[a] * y[a]; } L = Math.sqrt(L);
    for (let a = 0; a < 3; a++) { const c = p[i + a] < 0 ? -1 : 1; q[i + a] = c * y[a] / L; p[i + a] = c * (S[a] / 2 - r + y[a] / L * r); }
    const X = p[i] / w, Y = p[i + 1] / h, Z = p[i + 2] / d; let u = ax === 0 ? .5 - f * Z : ax === 1 ? .5 + X : .5 + f * X, v = ax === 1 ? .5 - f * Z : .5 + Y; if (atlas) { const c = ax === 1 ? 3 : ax === 0 ? 2 : f > 0 ? 0 : 1; if (ax === 1) u = (u + (f < 0)) / 2; u = ((c & 1) + .004 + u * .992) / 2; v = (1 - (c >> 1) + .004 + v * .992) / 2; } uv[j] = u; uv[j + 1] = v; }
  return g;
}
export const DETAIL = { on: 1 }; // 0: plain boxes for things far away (sets.js)
const shape = (w, h, d, r) => { if (!DETAIL.on) return new T.BoxGeometry(w, h, d); const a = [w, h, d].map(Math.abs).sort((p, q) => p - q); if (r) return r > a[0] / 2 + 1e-6 ? rbox(w, h, d, r) : soft(w, h, d, r, r > .09 ? 3 : 2); return a[0] > .03 && a[1] < 4.4 ? soft(w, h, d, Math.min(.034, a[0] * .2)) : new T.BoxGeometry(w, h, d); };
export function box(w, h, d, m, x = 0, y = 0, z = 0, round = 0) { const o = new T.Mesh(shape(w, h, d, round), typeof m === 'object' ? m : M(m)); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; }
export function tex(w, h, f, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 2; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...rep); } return t; }
import { MORE, MOREAWAKE } from './faces.js';
const FACES = {}; // open smile wide blink blinkflat scared sneeze evil; wow (round mouth) yawn talk laugh sad cry mad
// shut = the same face with closed eyes (blinking); every picture knows its own kind
export function face(kind, look = 0, shut = 0) {
  const k = kind + look + (shut ? 'x' : ''); if (FACES[k]) return FACES[k];
  return FACES[k] = Object.assign(tex(512, 512, (g) => {
    if (MORE[kind]) { g.lineCap = g.lineJoin = 'round'; return MORE[kind](g, look, shut); }
    g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = '#0b0b0d'; const big = kind === 'wide' || kind === 'scared' || kind === 'wow'; if (kind === 'evil') { g.lineWidth = 20; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(256 + s * 122, 122); g.lineTo(256 + s * 40, 164); g.stroke(); } }
    for (const s of [-1, 1]) { const x = 256 + s * 74, y = 200; g.lineWidth = 15;
      if ((kind === 'sad' || kind === 'cry' || kind === 'mad') && shut) { const m = kind === 'mad'; g.lineWidth = 14; g.beginPath(); g.moveTo(x + s * 36, y - (m ? 66 : 50)); g.lineTo(x - s * 30, y - (m ? 40 : 76)); g.stroke(); } if (shut && kind === 'scared') { g.lineWidth = 13; g.beginPath(); g.moveTo(x + s * 38, y - 58); g.lineTo(x - s * 28, y - 82); g.stroke(); }
      if (shut || kind.startsWith('blink') || kind === 'yawn') { g.lineWidth = 15; g.beginPath(); g.moveTo(x - 27, y + 6); g.quadraticCurveTo(x, y + 26, x + 27, y + 6); g.stroke(); continue; }
      if (kind === 'laugh') { g.lineWidth = 17; g.beginPath(); g.moveTo(x - 29, y + 14); g.quadraticCurveTo(x, y - 40, x + 29, y + 14); g.stroke(); continue; }
      if (kind === 'sad' || kind === 'cry' || kind === 'mad') { const m = kind === 'mad'; g.lineWidth = 14; g.beginPath(); g.moveTo(x + s * 36, y - (m ? 78 : 50)); g.lineTo(x - s * 30, y - (m ? 48 : 80)); g.stroke(); if (kind === 'cry') { g.fillStyle = '#4db8ff'; g.beginPath(); g.ellipse(x + s * 16, y + 78, 13, 24, 0, 0, 7); g.fill(); g.fillStyle = '#0b0b0d'; } }
      if (kind === 'sneeze') { g.beginPath(); g.moveTo(x + s * 26, y - 24); g.lineTo(x - s * 20, y); g.lineTo(x + s * 26, y + 24); g.stroke(); continue; }
      if (big) { const e = kind === 'scared' ? 1.12 : 1; g.beginPath(); g.ellipse(x + look * 15, y, 23 * e, 42 * e, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x + look * 15 + 7, y - 19, 8, 11, 0, 0, 7); g.fill(); g.fillStyle = '#0b0b0d'; g.lineWidth = 13; g.beginPath(); if (kind === 'scared') { g.moveTo(x + s * 38, y - 66); g.lineTo(x - s * 28, y - 92); } else { g.moveTo(x - 30, y - 74); g.quadraticCurveTo(x, y - 90, x + 30, y - 74); } g.stroke(); }
      else { g.beginPath(); g.ellipse(x + look * 13, y, 19, 37, 0, 0, 7); g.fill(); g.fillStyle = kind === 'evil' ? '#ff1f1f' : '#fff'; g.beginPath(); g.ellipse(x + look * 13 + (kind === 'evil' ? 0 : 6), y - (kind === 'evil' ? 0 : 16), kind === 'evil' ? 8 : 6, kind === 'evil' ? 13 : 9, 0, 0, 7); g.fill(); g.fillStyle = '#0b0b0d'; } }
    g.lineWidth = 15; g.beginPath();
    if (kind === 'scared') { g.ellipse(256, 350, 34, 26, 0, 0, 7); g.fillStyle = '#5d1016'; g.fill(); g.stroke(); }
    else if (kind === 'sneeze') { g.ellipse(256, 345, 40, 48, 0, 0, 7); g.fillStyle = '#5d1016'; g.fill(); g.stroke(); }
    else if (kind === 'yawn') { g.ellipse(256, 352, 50, 66, 0, 0, 7); g.fillStyle = '#5d1016'; g.fill(); g.save(); g.clip(); g.fillStyle = '#ff6b81'; g.beginPath(); g.ellipse(256, 404, 36, 30, 0, 0, 7); g.fill(); g.restore(); g.stroke(); }
    else if (kind === 'wow') { g.ellipse(256, 352, 32, 40, 0, 0, 7); g.fillStyle = '#5d1016'; g.fill(); g.stroke(); }
    else if (kind === 'say1' || kind === 'say3') { const o = kind === 'say3'; g.ellipse(256, o ? 344 : 334, o ? 40 : 44, o ? 46 : 20, 0, 0, 7); g.fillStyle = '#5d1016'; g.fill(); g.save(); g.clip(); g.fillStyle = '#ff6b81'; g.beginPath(); g.ellipse(256, o ? 382 : 356, 34, o ? 22 : 14, 0, 0, 7); g.fill(); if (!o) { g.fillStyle = '#fff'; g.fillRect(200, 312, 112, 9); } g.restore(); g.stroke(); }
    else if (kind === 'laugh' || kind === 'talk') { const w = kind === 'laugh' ? 86 : 62, h = kind === 'laugh' ? 92 : 66, y = kind === 'laugh' ? 290 : 306; g.moveTo(256 - w, y); g.lineTo(256 + w, y); g.bezierCurveTo(256 + w, y + h * 1.3, 256 - w, y + h * 1.3, 256 - w, y); g.closePath(); g.fillStyle = '#5d1016'; g.fill(); g.save(); g.clip(); g.fillStyle = '#ff6b81'; g.beginPath(); g.ellipse(256, y + h, w * .62, h * .42, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(256 - w, y, w * 2, h * .2); g.restore(); g.stroke(); }
    else if (kind === 'sad' || kind === 'cry' || kind === 'mad') { g.moveTo(200, 372); g.quadraticCurveTo(256, 306, 312, 372); g.stroke(); }
    else if (kind === 'wide' || kind === 'blinkflat') { g.moveTo(212, 345); g.lineTo(300, 345); g.stroke(); }
    else if (kind === 'evil') { g.moveTo(150, 300); g.quadraticCurveTo(256, 440, 362, 300); g.quadraticCurveTo(256, 356, 150, 300); g.fill(); g.stroke(); }
    else { g.moveTo(166, 306); g.quadraticCurveTo(256, 398, 346, 306); g.stroke(); g.lineWidth = 11; g.beginPath(); g.moveTo(152, 312); g.lineTo(176, 296); g.moveTo(360, 312); g.lineTo(336, 296); g.stroke(); }
  }), { kind, look });
}
// little signs of life, taken back after the frame: figures blink and breathe. p.still = 1 keeps a figure frozen
const AWAKE = new Set(['open', 'smile', 'wide', 'wow', 'scared', 'sad', 'cry', 'mad', 'evil', 'talk', 'say1', 'say3', ...MOREAWAKE]); let born = 0;
// the voice of this video, 0..1 at a second (set by the page); while previews have no voice yet, the words themselves open the mouth
export const VOICE = { J: null }; export const loud = t => { const J = VOICE.J; if (!J) return .5 + .5 * Math.sin(t * 19); if (J.sound ??= J.level.some(v => v > 0)) return Math.max(J.level[Math.floor(t * 30)] ?? 0, .8 * (J.level[Math.floor(t * 30) - 1] ?? 0)); const w = J.words.find(w => t >= w.a && t < w.b); return w ? .35 + .5 * Math.abs(Math.sin((t - w.a) / (w.b - w.a) * 3.14 * Math.max(1, Math.round(w.w.length / 4)))) : 0; };
export function life(scene, t) {
  const U = []; scene.traverseVisible(o => { if (!o.part || o.still) return; const n = o.born, T0 = 2.7 + n * .618 % 1 * 1.7, a = t + n * 1.37, k = a % T0, m = o.fm.material, q = m.map, y = Math.sin(t * 2.3 + n * 1.9), b = o.part.body, h = o.part.head;
    if (q?.kind && AWAKE.has(q.kind) && (k < .12 || (Math.floor(a / T0) % 3 === 1 && k > .24 && k < .35))) { m.map = face(q.kind, q.look, 1); U.push(() => { m.map = q; }); }
    const s = b.scale.clone(), hy = h.position.y; b.scale.x *= 1 + y * .006; b.scale.z *= 1 + y * .02; b.scale.y *= 1 + y * .004; h.position.y += y * .008; U.push(() => { b.scale.copy(s); h.position.y = hy; }); }); return () => U.forEach(f => f());
}
const headGeo = new T.LatheGeometry([[0, 0], [.2, 0], [.27, .03], [.305, .1], [.31, .16], [.31, .46], [.305, .52], [.27, .59], [.2, .62], [0, .62]].map(v => new T.Vector2(...v)), 40);
const faceGeo = new T.CylinderGeometry(.3135, .3135, .58, 24, 1, true, -.93, 1.86);
const torsoGeo = soft(1, 1, .5, .05, 2, 1), halfGeo = soft(.498, .5, .498, .045, 2, 1), armGeo = soft(.498, 1, .498, .045, 2), legGeo = soft(.498, 1, .498, .045, 2, 1);
export function person({ skin = 0xf5cd30, shirt = 0x0d69ac, pants = 0x287f47, hair = 0x4a2a17, style = 0, glasses = 0, pack = 0, s = 1, mood = 'open', art = 0, tag = '', num, tie, bib, shoe, jeans } = {}) {
  const g = new T.Group(), rig = new T.Group(); g.add(rig); const o = { roughness: .42 }, sk = M(skin, { roughness: .38 }), ha = M(hair, { roughness: .46 }), part = {}, xo = { num, tie, bib }, wear = m => M(0xffffff, { map: m, roughness: .62 });
  const piece = (q, m, x, y, z) => { const c = new T.Mesh(q, m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; return c; }, limb = (n, x, y, ...c) => { const p = new T.Group(); p.position.set(x, y, 0); p.add(...c); rig.add(p); part[n] = p; };
  const lm = wear(leg(pants, { shoe, jeans })), up = art === 3 ? null : wear(sleeve(shirt, art, skin, 0, xo)), lo = LONG.has(art) ? wear(sleeve(shirt, art, skin, 1, xo)) : sk;
  limb('legL', -.25, 1, piece(legGeo, lm, 0, -.5, 0)); limb('legR', .25, 1, piece(legGeo, lm, 0, -.5, 0)); for (const q of [-1, 1]) limb(q < 0 ? 'armL' : 'armR', q * .75, 2, ...(up ? [piece(halfGeo, up, 0, -.25, 0), piece(halfGeo, lo, 0, -.75, 0)] : [piece(armGeo, sk, 0, -.5, 0)]));
  part.body = piece(torsoGeo, wear(shirtMap(shirt, art, xo)), 0, 1.5, 0); rig.add(part.body);
  const head = new T.Group(); head.position.y = 2; rig.add(head); part.head = head; const hd = new T.Mesh(headGeo, sk); hd.castShadow = hd.receiveShadow = true; head.add(hd);
  const f = new T.Mesh(faceGeo, new T.MeshStandardMaterial({ transparent: true, roughness: .42, map: face(mood) })); f.position.y = .31; head.add(f);
  const h = (w, H, d, x, y, z, rx = 0, rz = 0, ry = 0) => { const q = box(w, H, d, ha, x, y, z, Math.min(w, H) * .28); q.rotation.set(rx, ry, rz); head.add(q); return q; };
  const ring = (n, r, y, w, H, a0, a1, tilt = 0) => { for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / (n - 1); h(w, H * (1 + .16 * Math.sin(i * 7)), .1, Math.sin(a) * r, y - (i % 2) * .03, Math.cos(a) * r, 0, 0, a).rotateX(tilt); } };
  if (style !== 3 && style !== 5) h(.56, .16, .56, 0, .64, -.01);
  if (style === 0) { ring(15, .32, .47, .15, .36, 1.05, 5.23, .08); for (let i = 0; i < 6; i++) h(.13, .2, .1, -.27 + i * .108, .61 - (i % 2) * .03, .3 - Math.abs(i - 2.5) * .035, -.3, .25 - i * .1); for (let i = 0; i < 5; i++) h(.13, .12, .5, -.22 + i * .11, .72, 0, .08, 0); }
  if (style === 1) { ring(17, .325, .22, .15, .92, 1.0, 5.28, .03); for (let i = 0; i < 5; i++) h(.15, .16, .1, -.25 + i * .125, .62, .29 - Math.abs(i - 2) * .03, -.25, .12 - i * .06); }
  if (style === 2) { ring(13, .315, .5, .15, .26, 1.1, 5.18, .1); for (let i = 0; i < 7; i++) for (let k = 0; k < 3; k++) h(.12, .3, .12, -.24 + i * .08, .76 + (k === 1) * .05, .2 - k * .2, .5 - k * .35, .5 - i * .17); }
  if (style === 3) { const c = new T.Mesh(new T.CylinderGeometry(.33, .345, .22, 32), ha); c.position.y = .62; c.castShadow = true; head.add(c); h(.46, .05, .36, 0, .54, .42, .1); }
  if (style === 4) { ring(15, .32, .47, .15, .34, 1.05, 5.23, .06); const b = new T.Mesh(new T.SphereGeometry(.19, 20, 16), ha); b.position.set(0, .84, -.12); b.castShadow = true; head.add(b); for (let i = 0; i < 4; i++) h(.16, .13, .1, -.22 + i * .145, .63, .28 - Math.abs(i - 1.5) * .03, -.3); }
  if (glasses) { const b = M(0x111111, { roughness: .3 }); for (const q of [-1, 1]) { const r = new T.Mesh(new T.TorusGeometry(.085, .016, 8, 24), b); r.position.set(q * .1, .39, .32); r.rotation.y = q * .28; head.add(r); } head.add(box(.05, .02, .02, b, 0, .4, .33)); }
  if (pack) { rig.add(box(.72, .78, .3, pack, 0, 1.52, -.4, .08)); rig.add(box(.5, .34, .12, new T.Color(pack).multiplyScalar(.7).getHex(), 0, 1.38, -.58, .05)); }
  g.scale.setScalar(s);
  const P = Object.assign(g, { part, rig, tag, fm: f, born: born++, face: (k, l = 0) => { const q = face(k, Math.sign(l)); if (f.material.map !== q) f.material.map = q; },
    walk(t, sp = 9, a = .85) { const q = Math.sin(t * sp) * a; part.legL.rotation.x = q; part.legR.rotation.x = -q; part.armL.rotation.x = -q; part.armR.rotation.x = q; part.armL.rotation.z = part.armR.rotation.z = 0; rig.position.y = 0; rig.rotation.x = 0; },
    jump() { part.armL.rotation.x = part.armR.rotation.x = -Math.PI * .97; part.legL.rotation.x = .25; part.legR.rotation.x = -.25; },
    idle(t, p = 0) { const q = Math.sin(t * 1.9 + p); part.head.rotation.z = q * .012; part.armL.rotation.z = -.02 - Math.abs(q) * .035; part.armR.rotation.z = .02 + Math.abs(q) * .035; part.armL.rotation.x = q * .04; part.armR.rotation.x = -q * .04; part.legL.rotation.x = part.legR.rotation.x = 0; rig.position.y = 0; },
    tint(c, k) { g.traverse(o => { if (!o.isMesh || o === f) return; for (const m of [].concat(o.material)) { m.c0 ??= m.color.clone(); if (m.m0 === undefined) m.m0 = m.map; m.color.copy(m.c0).lerp(new T.Color(c), k); const w = k > .55 ? null : m.m0; if (m.map !== w) { m.map = w; m.needsUpdate = true; } } }); } });
  return P;
}
export const LOOKS = [{ skin: 0xffcc99, shirt: 0xc4281c, pants: 0x1b2a35, hair: 0x2a1a12, style: 1, art: 1, tag: 'mika_plays' }, { skin: 0x7c5c46, shirt: 0xf5cd30, pants: 0x635f62, hair: 0x17110f, style: 2, art: 3, tag: 'turbo_zed44' }, { skin: 0xf5cd30, shirt: 0x0d69ac, pants: 0x4b974b, hair: 0x6b3d1e, style: 0, tag: 'noodle_king' }, { skin: 0xcc8e69, shirt: 0x6b327c, pants: 0x1b2a35, hair: 0x3b2314, style: 4, art: 2, tag: 'lunaberry09' }, { skin: 0xffcc99, shirt: 0x12eed4, pants: 0x27466f, hair: 0xc4281c, style: 3, art: 1, tag: 'CaptainWaffle' }, { skin: 0x694028, shirt: 0xff66cc, pants: 0x2b2b33, hair: 0x120d0b, style: 1, art: 3, tag: 'ivy_blox3' }, { skin: 0xf5cd30, shirt: 0xf2f3f3, pants: 0x0d69ac, hair: 0xd7a94b, style: 2, art: 2, tag: 'pixelpeet' }];
export const studTex = (c, rep, n = 4) => tex(256, 256, g => { g.fillStyle = c; g.fillRect(0, 0, 256, 256); const q = 256 / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = (i + .5) * q, y = (j + .5) * q, r = q * .29; g.fillStyle = 'rgba(0,0,0,.26)'; g.beginPath(); g.arc(x + q * .05, y + q * .07, r, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = q * .035; g.beginPath(); g.arc(x, y, r * .95, 2.6, 5.2); g.stroke(); } }, rep);
const studs = (c, d) => tex(128, 128, (g) => { g.fillStyle = c; g.fillRect(0, 0, 128, 128); g.fillStyle = d; g.fillRect(0, 0, 128, 3); g.fillRect(0, 0, 3, 128); });
import { house, tree, bake, grass, dome, skies, planks, siding, wallpaper, pane, interior, window3, view, picture, rug, pavers, asphalt, cobble, bush, facade, lawnpath, seatbench } from './sets.js';
export { house, tree, bake, grass, dome, skies, planks, siding, wallpaper, pane, interior, window3, view, picture, rug, pavers, asphalt, cobble, bush, facade, lawnpath, seatbench };
export function world({ night = 0 } = {}) {
  const s = new T.Scene(); const top = night ? 0x070b22 : 0x3f9bf0, bot = night ? 0x2a2a5c : 0xcdeeff;
  s.background = tex(16, 512, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#' + top.toString(16).padStart(6, 0)); q.addColorStop(.62, '#' + bot.toString(16).padStart(6, 0)); g.fillStyle = q; g.fillRect(0, 0, w, h); }); s.bg0 = s.background; s.dome = dome(night ? 'night' : 'day'); s.add(s.dome); s.fog = new T.Fog(night ? 0x2a3a7c : 0xc9e9fb, night ? 26 : 30, night ? 95 : 110);
  s.add(new T.HemisphereLight(night ? 0x5566cc : 0xc4e2ff, night ? 0x10122a : 0xa8a596, night ? 2.1 : 1.85));
  const sun = new T.DirectionalLight(night ? 0x90a4ff : 0xffeccb, night ? 1.3 : 3.05); sun.position.set(-11, 17, 13); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 70 }); sun.shadow.bias = -.0009; sun.shadow.normalBias = .055; sun.shadow.radius = 5; s.add(sun, sun.target); s.sun = sun; return s;
}
// another painted sky for a scene: day, evening, night, grey; tint colours it
export function setSky(s, kind, tint = 0xffffff) { if (s.dome) s.remove(s.dome); s.dome = dome(kind); s.dome.material.color.set(tint); s.add(s.dome); s.background = s.bg0; return s; }
export function ground(s, c = '#67bd5c', d = '#5cae52') { const m = new T.Mesh(new T.PlaneGeometry(200, 200), M(0xffffff, { map: studTex(c, [100, 100]), roughness: .95 })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; s.add(m); return m; }
export function town(night = 0) {
  const s = world({ night }); ground(s, night ? '#2c5a35' : '#4b974b', night ? '#29523f' : '#5cae52'); const r = rng(7);
  const rd = box(7, .06, 160, M(0xffffff, { map: asphalt(1, 22), roughness: .78 }), 0, .03, -40); s.add(rd); for (const q of [-1, 1]) s.add(box(1.96, .22, 160, M(0xffffff, { map: pavers('#c3beb4', 1, 60), roughness: .85 }), q * 4.72, .11, -40), box(.24, .25, 160, M(0xffffff, { map: pavers('#dcd8cf', .12, 40), roughness: .8 }), q * 3.62, .125, -40)); for (let z = 20; z > -110; z -= 5) s.add(box(.26, .02, 2.4, 0xfff3c4, 0, .075, z));
  const C = [0xffa69e, 0xfaf3dd, 0x8ecae6, 0xffd166, 0xb8e0d2, 0xcdb4db, 0xf4a261], R = [0xb23a48, 0x34507a, 0x7a3b69, 0x2d6a4f]; s.houses = [];
  for (let i = 0; i < 9; i++) for (const q of [-1, 1]) { const h = house(C[(i * 2 + (q > 0)) % 7], R[(i + (q > 0)) % 4], 6, i % 3 ? 5 : 4.2, 5, night, i > 2); h.position.set(q * 8.3, 0, 1 - i * 8); h.rotation.y = -q * Math.PI / 2; s.add(h); s.houses.push(h); const t = tree(.75 + r() * .4, r() > .5 ? 0x46a758 : 0x5dbb63, i > 2); t.position.set(q * (5.9 + r() * .5), 0, -3 - i * 8); s.add(t); s.houses.push(t); }
  for (let i = 0; i < 5; i++) for (const q of [-1, 1]) { const p = new T.Group(); p.add(box(.16, 4.2, .16, 0x2f3440, 0, 2.1, 0)); p.add(box(.9, .14, .3, 0x2f3440, -q * .35, 4.2, 0)); p.add(box(.5, .1, .24, M(0xfff1c0, { emissive: 0xffd98a, emissiveIntensity: night ? 5 : .4 }), -q * .5, 4.1, 0)); p.position.set(q * 3.8, .2, 1 - i * 12); s.add(p); if (night && i < 2) { const l = new T.PointLight(0xffc874, 26, 13, 1.7); l.position.set(q * 3.2, 3.8, 1 - i * 12); s.add(l); } }
  return s;
}
export function classroom({ desks = 1, rule = "DON'T BLINK" } = {}) {
  const s = world(); s.background = new T.Color(0xbfe3ff); s.fog = null; interior(s, 0xf4dfae, { l: -8, r: 7, z: -7, h: 8, d: 18, panel: 0, paper: 2, rugc: null, pics: 0, floor: '#c98f56' }); s.add(box(15, 1.3, .1, M(0x6fb7c9, { roughness: .6 }), -.5, .95, -6.8), box(15, .1, .2, 0xffffff, -.5, 1.64, -6.78));
  s.add(box(9, 4, .16, 0x8a5a34, 0, 4, -6.8)); s.add(box(8.6, 3.6, .1, M(0xffffff, { map: tex(1024, 430, (g, W, H) => { const q = g.createRadialGradient(W / 2, H / 2, 60, W / 2, H / 2, 620); q.addColorStop(0, '#2c7257'); q.addColorStop(1, '#1b5140'); g.fillStyle = q; g.fillRect(0, 0, W, H); const k = rng(4); for (let i = 0; i < 34; i++) { g.save(); g.translate(k() * W, k() * H); g.rotate(-.3 + k() * .5); g.fillStyle = `rgba(255,255,255,${.012 + k() * .028})`; g.fillRect(-120, -16, 240, 20 + k() * 26); g.restore(); } g.fillStyle = '#f5f7f0'; g.font = 'bold 104px Marker'; g.textAlign = 'center'; g.fillText('RULE #1', W / 2, 170); g.font = '86px Marker'; g.fillText(rule, W / 2, 315); }), roughness: .9 }), 0, 4, -6.7), box(8.8, .1, .34, 0x9c6a3f, 0, 2.06, -6.6)); for (let i = 0; i < 3; i++) s.add(box(.3, .07, .07, [0xffffff, 0xffe27a, 0xff9db0][i], -1.2 + i * .5, 2.14, -6.52)); s.add(box(.7, .16, .22, 0x3a3f4a, 1.4, 2.18, -6.54, .03));
  for (let i = 0; i < 9; i++) { const c = box(.82, .82, .04, M(0xffffff, { map: tex(128, 128, g => { g.fillStyle = ['#ff6b6b', '#ffb02e', '#ffe14d', '#3fcf73', '#3fa9ff', '#a46bff'][i % 6]; g.fillRect(0, 0, 128, 128); g.fillStyle = '#fff'; g.fillRect(9, 9, 110, 110); g.fillStyle = '#23252b'; g.font = '66px Cap'; g.textAlign = 'center'; g.textBaseline = 'middle'; const l = 'ABCDEFGHI'[i]; g.fillText(l + l.toLowerCase(), 64, 70); }) }), -3.8 + i * .95, 6.72, -6.8); s.add(c); } for (const [i, x] of [[0, -6.1], [3, 5.7]]) { const p = picture(i, 1.6, 2, 0x3a3f4a); p.position.set(x, 4.2, -6.78); s.add(p); }
  s.add(box(3.4, 1.3, 1.3, 0xa96b3c, 3.4, .65, -4.6, .05), box(3.6, .12, 1.5, 0xc98a52, 3.4, 1.32, -4.6, .04)); s.add(box(.42, .4, .42, 0xe63946, 2.6, 1.6, -4.6, .16), box(.05, .16, .05, 0x6b4024, 2.6, 1.84, -4.6)); for (let i = 0; i < 3; i++) { const b = box(1 - i * .08, .16, .7, [0x2f7fd6, 0xffb02e, 0x1f9d57][i], 4.2, 1.46 + i * .165, -4.6); b.rotation.y = [.1, -.12, .2][i]; s.add(b); }
  s.desks = []; if (desks) for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const d = new T.Group(); d.add(box(1.7, .12, 1, 0xe0a868, 0, 1.25, 0, .04), box(1.56, .2, .8, 0xc48a50, 0, 1.1, 0)); for (const x of [-.72, .72]) for (const z of [-.36, .36]) d.add(box(.1, 1.2, .1, 0x5c6370, x, .6, z)); d.position.set(-4.6 + c * 3, 0, -1.6 + r * 2.9); s.add(d); s.desks.push(d.position); }
  s.sun.position.set(-9, 13, 9); return s;
}
export const shadowMan = (op = .8) => { const g = new T.Shape(); const b = (x, y, w, h) => { const q = new T.Shape(); q.moveTo(x, y); q.lineTo(x + w, y); q.lineTo(x + w, y + h); q.lineTo(x, y + h); return q; }; const m = new T.MeshBasicMaterial({ color: 0x050510, transparent: true, opacity: op, depthWrite: false }); const o = new T.Mesh(new T.ShapeGeometry([b(-.5, 0, .47, 1), b(.03, 0, .47, 1), b(-.5, 1, 1, 1), b(-1, 1, .45, 1), b(.55, 1, .45, 1), b(-.42, 2.06, .84, .82)]), m); o.rotation.x = -Math.PI / 2; const e = new T.Group(); e.add(o); e.mat = m; for (const x of [-.18, .18]) { const w = new T.Mesh(new T.CircleGeometry(.085, 16), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true })); w.rotation.x = -Math.PI / 2; w.position.set(x, .012, -2.52); w.name = 'eye'; e.add(w); } return e; };
export function burst(s, p, n = 26, c = [0xffffff, 0xbfe9ff, 0xffe28a]) { const g = new T.Group(), r = rng(Math.round(p.x * 91 + p.z * 37) + 5); for (let i = 0; i < n; i++) { const b = box(.2, .2, .2, M(c[i % c.length], { emissive: c[i % c.length], emissiveIntensity: .5, transparent: true })); b.v = [(r() - .5) * 6, r() * 5 + 1, (r() - .5) * 6]; b.o = [(r() - .5) * .9, r() * 2.6, (r() - .5) * .5]; g.add(b); } g.position.copy(p); g.visible = false; s.add(g); g.at = a => { g.visible = a > 0 && a < .75; for (const b of g.children) { b.position.set(b.o[0] + b.v[0] * a, b.o[1] + b.v[1] * a - 5 * a * a, b.o[2] + b.v[2] * a); b.rotation.set(a * 7, a * 5, 0); b.scale.setScalar(Math.max(.01, 1 - a / .75)); } }; return g; }
export function vanish(p, b, a) { if (a < 0) { b.at(-1); p.visible = true; return; } const k = a / .1; p.visible = k < 1; p.scale.set(1 + k * .25, Math.max(.05, 1 - k), 1 + k * .25); b.at(a); }
// --- captions
export function captions(g, J, t, KEY, y0) {
  const ch = []; let cur = []; for (const w of J.words) { if (cur.length && (w.line !== cur[0].line || w.s !== cur[0].s || cur.length >= 3 || cur.concat(w).map(x => x.w).join(' ').length > 15)) { ch.push(cur); cur = []; } cur.push(w); } ch.push(cur);
  for (let i = 0; i < ch.length; i++) { const c = ch[i], nx = ch[i + 1] ? ch[i + 1][0].a - .03 : J.T + 1, end = Math.min(nx, c.at(-1).b + .3); if (t < c[0].a - .03 || t >= end) continue;
    const ws = c.map(w => w.r ? w.w : w.w.toUpperCase().replace(/[.,]$/, '')), key = c.map(w => !w.r && KEY.has(w.w.replace(/[.,]/g, ''))); let sz = c[0].r ? 88 : 108; const F = () => g.font = `${sz}px ${c[0].r ? 'Typew' : 'Cap'}`; F(); const sp = () => sz * .24; let tw = () => ws.reduce((a, w) => a + g.measureText(w).width, 0) + sp() * (ws.length - 1); while (tw() > 860) { sz -= 4; F(); }
    const q = Math.min(1, (t - c[0].a + .03) / .14), k = 1 + .22 * (1 - q) ** 2 * Math.cos(q * 5); g.save(); g.translate(540, y0); g.scale(k, k); g.rotate((i % 2 ? 1 : -1) * .012); let x = -tw() / 2; g.textBaseline = 'middle'; g.lineJoin = 'round';
    ws.forEach((w, j) => { const on = c[j].a - .04 <= t, L = g.measureText(w).width; if (on || !(key[j] || c[0].r)) { g.shadowColor = c[0].r ? '#5effa0' : 'rgba(0,0,0,.55)'; g.shadowBlur = 22; g.shadowOffsetY = c[0].r ? 0 : 8; g.lineWidth = sz * .17; g.strokeStyle = '#0c0d14'; g.strokeText(w, x, 0); g.shadowColor = 'transparent'; g.fillStyle = c[0].r ? '#a9ffc8' : key[j] ? '#ffd61f' : on ? '#fff' : '#a9adbb'; g.fillText(w, x, 0); } x += L + sp(); }); g.restore(); return; }
}

// --- game-style overlay: name tags, chat bubbles, player list, controls (own drawings)
export function overlay(g, scene, cam, t, U = {}) {
  const v = new T.Vector3(), rr = (x, y, w, h, r, f) => { g.fillStyle = f; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }; g.textBaseline = 'middle';
  scene.updateMatrixWorld(); scene.traverse(p => { if (!p.part || !p.visible || p.scale.y < .3) return; let q = p.parent, ok = 1; while (q) { if (!q.visible) ok = 0; q = q.parent; } if (!ok) return; v.set(0, 2.98, 0).applyMatrix4(p.matrixWorld); const d = v.distanceTo(cam.position); v.project(cam); if (v.z > 1 || d > 24 || d < 2.4) return; const x = (v.x + 1) * 540, y = (1 - v.y) * 960; g.textAlign = 'center';
    if (p.tag && !p.say) { g.font = `600 ${Math.max(20, Math.min(36, 230 / d + 8))}px Inter`; g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = 'rgba(0,0,0,.55)'; g.strokeText(p.tag, x, y); g.fillStyle = '#fff'; g.fillText(p.tag, x, y); }
    if (p.say) { g.font = '600 40px Inter'; const w = Math.min(640, g.measureText(p.say).width + 56), X = Math.max(20 + w / 2, Math.min(1060 - w / 2, x)); rr(X - w / 2, y - 92, w, 80, 24, 'rgba(250,250,252,.96)'); g.beginPath(); g.moveTo(x - 16, y - 13); g.lineTo(x + 16, y - 13); g.lineTo(x, y + 10); g.fill(); g.fillStyle = '#23252b'; g.fillText(p.say, X, y - 51); } });
  if (U.clean) return; g.textAlign = 'left'; const B = 'rgba(18,18,21,.62)';
  rr(36, 176, 84, 84, 42, B); g.fillStyle = '#fff'; for (let i = 0; i < 3; i++) g.fillRect(60, 201 + i * 15, 36, 5); rr(134, 176, 84, 84, 42, B); rr(154, 200, 44, 30, 9, '#fff'); g.beginPath(); g.moveTo(164, 228); g.lineTo(180, 228); g.lineTo(164, 242); g.fillStyle = '#fff'; g.fill();
  const P = U.players || [], y0 = 176; rr(716, y0, 330, 58 + P.length * 50, 16, B); g.font = '700 26px Inter'; g.fillStyle = '#fff'; g.fillText('Players', 738, y0 + 30); g.textAlign = 'right'; g.fillText(U.stat || 'Days', 1024, y0 + 30);
  P.forEach((p, i) => { const y = y0 + 82 + i * 50, off = p[2] && t > p[2]; g.globalAlpha = off ? .35 : 1; if (i === 0) rr(724, y - 23, 314, 46, 10, 'rgba(255,255,255,.14)'); g.font = '500 26px Inter'; g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText(p[0], 738, y); g.textAlign = 'right'; g.fillText(off ? '-' : p[1], 1024, y); g.globalAlpha = 1; });
  g.textAlign = 'left'; const C = (U.chat || []).filter(c => t >= c[0]).slice(-3); C.forEach((c, i) => { g.font = '600 27px Inter'; const n = c[1] + ': ', w = g.measureText(n + c[2]).width + 30, y = 300 + i * 48; rr(36, y - 21, Math.min(w, 660), 43, 9, 'rgba(18,18,21,.5)'); g.fillStyle = c[3] || '#7fd0ff'; g.fillText(n, 50, y); g.fillStyle = '#fff'; g.fillText(c[2], 50 + g.measureText(n).width, y); });
  g.lineWidth = 5; g.strokeStyle = 'rgba(255,255,255,.4)'; g.fillStyle = 'rgba(18,18,21,.25)'; g.beginPath(); g.arc(190, 1640, 112, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.arc(190 + Math.sin(t * 2.3) * 20, 1612 + Math.cos(t * 1.7) * 12, 46, 0, 7); g.fill(); g.textAlign = 'left';
}
// --- short helpers for episodes
export const V = (...a) => new T.Vector3(...a);
export const put = (s, o, x = 0, z = 0, r = 0, y = 0) => { o.position.set(x, y, z); o.rotation.y = r; s.add(o); return o; };
export const cam = (c, a, b, la, lb, k) => { k = ease(k); (c.userData.at ??= new T.Vector3()).set(...la.map((v, i) => lerp(v, lb[i], k))); c.position.set(...a.map((v, i) => lerp(v, b[i], k))); c.lookAt(...la.map((v, i) => lerp(v, lb[i], k))); };
export const face2 = (p, x, z) => { p.rotation.y = Math.atan2(x - p.position.x, z - p.position.z); };
export const HERO = { skin: 0xf5cd30, shirt: 0xc4281c, pants: 0x0d69ac, hair: 0x6b3d1e, style: 0, art: 2, tag: 'bacon_ben12' };

export function park(night = 0) {
  const s = world({ night }); ground(s, night ? '#2c5a35' : '#4b974b'); lawnpath(s, 5, 60, -18, night ? '#8f8a86' : '#d9c79a');
  for (let i = 0; i < 16; i++) { const t = tree(.9 + (i * 37 % 10) / 14, i % 3 ? 0x4b974b : 0x6fae3d, i > 6); put(s, t, (i % 2 ? 1 : -1) * (7 + (i * 53 % 40) / 10), 2 - i * 3.2); }
  for (let i = 0; i < 10; i++) { const b = bush([0x4d9b49, 0x5dab4e][i % 2], 1 + i % 3); b.scale.setScalar(1.1 + i % 3 * .3); put(s, b, (i % 2 ? 1 : -1) * (5.4 + i % 4 * .5), 3 - i * 4.4); } grass(s, -13, 13, -26, 9, 2600, (x, z) => Math.abs(x) > 2.8, night ? 0x3a7a48 : 0x5cb74c);
  for (const q of [-1, 1]) for (let i = 0; i < 3; i++) { const b = seatbench(); b.rotation.y = q < 0 ? Math.PI : 0; put(s, b, q * 3.4, -3.5 - i * 8); }
  for (const q of [-1, 1]) for (let i = 0; i < 2; i++) { const p = new T.Group(); p.add(box(.34, .3, .34, 0x2f3440, 0, .15, 0), box(.13, 3.4, .13, 0x2f3440, 0, 1.8, 0), box(.5, .08, .5, 0x2f3440, 0, 4.1, 0), box(.34, .5, .34, M(0xfff1c0, { emissive: 0xffd98a, emissiveIntensity: night ? 5 : .5 }), 0, 3.78, 0, .06)); put(s, p, q * 3, -7.6 - i * 9); if (night && !i) { const l = new T.PointLight(0xffc874, 24, 13, 1.7); l.position.set(q * 2.8, 3.8, -7.2); s.add(l); } }
  return s;
}
export const plinth = () => box(1.9, .8, 1.5, M(0xffffff, { map: studTex('#a3a2a5', [2, 1]), roughness: .8 }), 0, .4, 0);
export function hallway(sign = 'LINE STARTS HERE') {
  const s = world(); s.background = new T.Color(0xdfe9ee); s.fog = new T.Fog(0xdfe9ee, 22, 60); s.sun.position.set(-4, 16, 12); s.add(box(9, .1, 80, M(0xffffff, { map: tex(128, 128, g => { g.fillStyle = '#e9e4d8'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#c9d6dc'; g.fillRect(0, 0, 64, 64); g.fillRect(64, 64, 64, 64); }, [3, 26]), roughness: .35 }), 0, -.05, -24));
  for (const q of [-1, 1]) { const w = box(.3, 7, 80, M(0xf3ead2, { roughness: .9 }), q * 4.6, 3.5, -24); w.castShadow = false; s.add(w); for (let i = 0; i < 34; i++) { const l = box(.5, 3.6, 1.12, i % 5 === 4 ? 0xf2f3f3 : 0x0d69ac, q * 4.25, 1.85, 9 - i * 1.18); l.castShadow = false; s.add(l); s.add(box(.06, .5, .1, 0xc8ccd2, q * 3.97, 1.9, 8.7 - i * 1.18)); for (let k = 0; k < 3; k++) s.add(box(.04, .06, .6, 0x0a4c80, q * 3.98, 3 + k * .16, 9 - i * 1.18)); } }
  for (let i = 0; i < 7; i++) { const l = box(2.2, .1, .8, M(0xffffff, { emissive: 0xffffff, emissiveIntensity: 1.2 }), 0, 6.9, 4 - i * 7); l.castShadow = false; s.add(l); }
  s.add(box(9.4, 7, .3, 0xf3ead2, 0, 3.5, -30)); return s;
}
export function room() { // dark living room: door in the back wall, window on the left, closet on the right
  const s = world({ night: 1 }); s.background = new T.Color(0x0a0d22); s.fog = null; s.sun.intensity = .35; const w = M(0x8d9bb5, { roughness: .9 }), wd = 0x7a4a2b;
  s.add(box(12, .1, 14, M(0xffffff, { map: grain('#7c5c46', [12, 14]), roughness: .7 }), 0, -.05, 0)); s.add(box(.3, 7, 14, w, -6, 3.5, 0), box(.3, 7, 14, w, 6, 3.5, 0));
  s.add(box(1.1, 7, .3, w, -5.45, 3.5, -5), box(8.8, 7, .3, w, 1.65, 3.5, -5));
  s.add(box(2.2, 1.7, .3, w, -3.8, .85, -5), box(2.2, 2.4, .3, w, -3.8, 5.8, -5)); for (const x of [-4.85, -2.75]) s.add(box(.12, 2.9, .2, 0xf2f3f3, x, 3.15, -4.95)); for (const y of [1.7, 3.75, 4.6]) s.add(box(2.2, .12, .2, 0xf2f3f3, -3.8, y, -4.95));
  s.add(box(2.5, 4.2, .12, 0xf2f3f3, 0, 2.1, -4.84)); s.door = box(2, 3.9, .16, 0xa3341f, 0, 1.95, -4.78); s.add(s.door); for (const y of [1.05, 2.85]) s.add(box(1.4, 1.35, .06, 0x842816, 0, y, -4.69)); const k = new T.Mesh(new T.SphereGeometry(.11), M(0xffd45e, { metalness: .6, roughness: .3 })); k.position.set(.75, 1.9, -4.6); s.add(k);
  const c = new T.Group(); c.add(box(2.6, 4.6, 1.2, wd, 0, 2.3, 0)); s.cl = []; for (const q of [-1, 1]) { const h = new T.Group(); h.position.set(q * 1.2, 2.3, .62); h.add(box(1.18, 4.3, .1, 0x9a6238, -q * .6, 0, 0)); h.add(box(.08, .5, .1, 0xffd45e, -q * 1.08, 0, .08)); for (let i = 0; i < 5; i++) h.add(box(.9, .1, .04, 0x6b4122, -q * .6, 1.6 - i * .28, .07)); c.add(h); s.cl.push(h); } c.add(box(2.36, 4.3, .02, M(0x000000, { roughness: 1 }), 0, 2.3, .6)); put(s, c, 4.1, -4.1); 
  s.add(box(3.4, .5, 1.3, 0x2f6f8f, -3.6, .6, 1.2), box(3.4, 1.2, .4, 0x2f6f8f, -3.6, 1.2, 1.9)); s.add(box(4.6, .03, 3.4, 0xb23b3b, 0, .02, -1.6)); s.add(box(.12, 2.6, .12, 0x222222, 2, 1.3, -4.3)); s.add(box(.8, .7, .8, M(0xffe2a0, { emissive: 0xffb84d, emissiveIntensity: 1.3 }), 2, 2.8, -4.3));
  const l = new T.PointLight(0xffdcae, 24, 14, 1.5); l.position.set(1.9, 3.1, -3.2); l.castShadow = true; l.shadow.bias = -.004; s.add(l); s.lamp = l; const m = new T.PointLight(0xe3e8ff, 46, 18, 1.4); m.position.set(-1.6, 4.8, 5); s.add(m); return s;
}
export const balloon = (c = 0xff2d3a) => { const g = new T.Group(), b = new T.Mesh(new T.SphereGeometry(.46, 28, 20), M(c, { roughness: .2 })); b.scale.y = 1.18; b.position.y = 2; b.castShadow = true; g.add(b); g.add(box(.02, 1.6, .02, 0xffffff, 0, .7, 0)); return g; };
export const flat = o => { const g = new T.Group(); for (const c of [...o.children]) if (!c.isLight && !(c.isObject3D && c.type === 'Object3D')) g.add(c); return g; };

export function grain(c, rep) { return tex(256, 256, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); const r = rng(5); for (let i = 0; i < 5200; i++) { g.fillStyle = r() > .5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.09)'; g.fillRect(r() * w, r() * h, 2.4, 2.4); } }, rep); }
