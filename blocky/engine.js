// Reusable blocky-world kit: characters, faces, town, school, captions.
import * as T from './node_modules/three/build/three.module.js';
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
export function box(w, h, d, m, x = 0, y = 0, z = 0, round = 0) { const o = new T.Mesh(round ? rbox(w, h, d, round) : new T.BoxGeometry(w, h, d), typeof m === 'object' ? m : M(m)); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; }
export function tex(w, h, f, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...rep); } return t; }
const FACES = {}; // open, wide, blink, scared, sneeze, smile
function face(kind, look = 0) {
  const k = kind + look; if (FACES[k]) return FACES[k];
  return FACES[k] = tex(512, 512, (g) => {
    g.clearRect(0, 0, 512, 512); g.lineCap = 'round'; g.strokeStyle = g.fillStyle = '#17171c';
    for (const s of [-1, 1]) {
      const x = 256 + s * 92, y = 215;
      if (kind.startsWith('blink') || kind === 'sneeze') { g.lineWidth = 17; g.beginPath(); if (kind === 'sneeze') { g.moveTo(x - s * 38, y - 26); g.lineTo(x + s * -(-26), y); g.moveTo(x + s * 26, y); g.lineTo(x - s * 38, y + 26); g.moveTo(x + s * 26, y); } else g.arc(x, y - 8, 38, .25, Math.PI - .25); g.stroke(); continue; }
      const R = kind === 'wide' || kind === 'scared' ? 62 : 46; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, y, R * .86, R * 1.1, 0, 0, 7); g.fill(); g.lineWidth = 9; g.stroke();
      g.fillStyle = '#17171c'; const p = kind === 'scared' ? 17 : kind === 'wide' ? 24 : 30; g.beginPath(); g.ellipse(x + look * 20, y + 2, p, p * 1.15, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + look * 20 + p * .35, y - p * .4, p * .32, 0, 7); g.fill();
      g.lineWidth = 15; g.beginPath(); const by = y - R * 1.1 - 26; kind === 'scared' ? (g.moveTo(x - s * 42, by - 20), g.lineTo(x + s * 38, by + 8)) : (g.moveTo(x - 36, by), g.quadraticCurveTo(x, by - 16, x + 36, by)); g.stroke();
    }
    g.lineWidth = 15; g.fillStyle = '#7a1f27'; g.beginPath();
    if (kind === 'scared') { for (let i = 0; i <= 6; i++) g[i ? 'lineTo' : 'moveTo'](196 + i * 20, 368 + (i % 2 ? -11 : 11)); g.stroke(); }
    else if (kind === 'sneeze') { g.ellipse(256, 372, 46, 58, 0, 0, 7); g.fill(); g.stroke(); }
    else if (kind === 'wide' || kind === 'blinkflat') { g.moveTo(216, 368); g.lineTo(296, 368); g.stroke(); }
    else { g.arc(256, 322, 66, .35, Math.PI - .35); g.stroke(); }
  });
}
export function person({ skin = 0xffcf9e, shirt = 0x2f7df6, pants = 0x2c3350, hair = 0x4a2a17, style = 0, glasses = 0, pack = 0, s = 1, mood = 'open' } = {}) {
  const g = new T.Group(), rig = new T.Group(); g.add(rig); const sk = M(skin), sh = M(shirt), pa = M(pants), ha = M(hair, { roughness: .8 }), part = {};
  const limb = (n, w, h, m, x, y, m2) => { const p = new T.Group(); p.position.set(x, y, 0); const u = box(w, h * (m2 ? .55 : 1), .48, m, 0, -h * (m2 ? .275 : .5), 0, .07); p.add(u); if (m2) p.add(box(w * .97, h * .47, .46, m2, 0, -h * .765, 0, .07)); rig.add(p); part[n] = p; };
  limb('legL', .49, 1, pa, -.25, 1, null); limb('legR', .49, 1, pa, .25, 1, null); part.legL.add(box(.5, .16, .56, 0x22232b, 0, -.92, .03)); part.legR.add(box(.5, .16, .56, 0x22232b, 0, -.92, .03));
  part.body = box(1, 1.02, .5, sh, 0, 1.5, 0, .08); rig.add(part.body); limb('armL', .46, 1, sh, -.74, 1.98, sk); limb('armR', .46, 1, sh, .74, 1.98, sk);
  const head = new T.Group(); head.position.y = 2.02; rig.add(head); part.head = head; head.add(box(.84, .78, .78, sk, 0, .42, 0, .2));
  const f = new T.Mesh(new T.PlaneGeometry(.74, .74), new T.MeshStandardMaterial({ transparent: true, roughness: .5, map: face(mood), polygonOffset: true, polygonOffsetFactor: -2 })); f.position.set(0, .4, .396); head.add(f);
  const h = (...a) => head.add(box(...a)); 
  if (style === 0) { h(.94, .24, .9, ha, 0, .84, -.02, .1); h(.94, .5, .24, ha, 0, .58, -.36, .08); for (let i = 0; i < 4; i++) h(.2, .16, .16, ha, -.33 + i * .22, .76 - (i % 2) * .04, .4, .05); }
  if (style === 1) { h(.98, .26, .92, ha, 0, .84, -.02, .1); h(.98, 1.1, .24, ha, 0, .3, -.38, .08); h(.14, .95, .5, ha, -.47, .36, -.12, .05); h(.14, .95, .5, ha, .47, .36, -.12, .05); h(.8, .14, .14, ha, 0, .78, .4, .05); }
  if (style === 2) { h(.96, .2, .9, ha, 0, .83, 0, .08); for (let i = 0; i < 5; i++) { const q = box(.2, .42, .5, ha, -.36 + i * .18, 1.02, 0, .06); q.rotation.z = .35 - i * .175; head.add(q); } }
  if (style === 3) { h(.98, .3, .94, ha, 0, .84, 0, .1); h(.7, .08, .46, ha, 0, .74, .56, .03); }
  if (style === 4) { h(.96, .22, .9, ha, 0, .83, -.02, .1); h(.96, .4, .2, ha, 0, .6, -.38, .08); const b = new T.Mesh(new T.SphereGeometry(.24, 20, 16), ha); b.position.set(0, 1.06, -.22); b.castShadow = true; head.add(b); }
  if (glasses) for (const q of [-1, 1]) { const r = new T.Mesh(new T.TorusGeometry(.118, .02, 8, 24), M(0x111111)); r.position.set(q * .135, .49, .43); head.add(r); }
  if (pack) rig.add(box(.78, .84, .34, pack, 0, 1.52, -.42, .1));
  g.scale.setScalar(s);
  return Object.assign(g, { part, rig, face: (k, l = 0) => { f.material.map = face(k, l); }, 
    walk(t, sp = 7, a = .7) { const q = Math.sin(t * sp) * a; part.legL.rotation.x = q; part.legR.rotation.x = -q; part.armL.rotation.x = -q; part.armR.rotation.x = q; rig.position.y = Math.abs(Math.cos(t * sp)) * .06; },
    idle(t, p = 0) { part.head.rotation.z = Math.sin(t * 1.7 + p) * .035; part.body.scale.y = 1 + Math.sin(t * 2.4 + p) * .008; part.armL.rotation.z = -.05 - Math.sin(t * 2 + p) * .03; part.armR.rotation.z = .05 + Math.sin(t * 2 + p) * .03; part.armL.rotation.x = part.armR.rotation.x = part.legL.rotation.x = part.legR.rotation.x = 0; } });
}
export const LOOKS = [{ skin: 0xf3c19a, shirt: 0xff5a5f, pants: 0x27406b, hair: 0x2a1a12, style: 1 }, { skin: 0x8d5a3a, shirt: 0xffb400, pants: 0x3a3a45, hair: 0x17110f, style: 2 }, { skin: 0xffd9b3, shirt: 0x22b573, pants: 0x5b4636, hair: 0xd98e32, style: 0 }, { skin: 0xc98a5e, shirt: 0x9b5de5, pants: 0x22304f, hair: 0x3b2314, style: 4 }, { skin: 0xf5cba7, shirt: 0x00b4d8, pants: 0x444b5e, hair: 0xc0392b, style: 3 }, { skin: 0x6f452c, shirt: 0xff7bac, pants: 0x2f3e46, hair: 0x120d0b, style: 1 }, { skin: 0xffd1a8, shirt: 0xf4f1de, pants: 0x3d5a80, hair: 0x7f5539, style: 2 }];
const studs = (c, d) => tex(128, 128, (g) => { g.fillStyle = c; g.fillRect(0, 0, 128, 128); g.fillStyle = d; g.fillRect(0, 0, 128, 3); g.fillRect(0, 0, 3, 128); });
export function house(c, roof, w = 6, h = 5, d = 5, lit = 0) {
  const g = new T.Group(); g.add(box(w, h, d, c, 0, h / 2, 0)); g.add(box(w + .3, .35, d + .3, 0xf5f0e6, 0, .17, 0));
  const s = new T.Shape(); s.moveTo(-w / 2 - .5, 0); s.lineTo(0, 2.6); s.lineTo(w / 2 + .5, 0); const r = new T.Mesh(new T.ExtrudeGeometry(s, { depth: d + .8, bevelEnabled: false }), M(roof, { roughness: .8 })); r.position.set(0, h, -d / 2 - .4); r.castShadow = r.receiveShadow = true; g.add(r);
  g.add(box(1.25, 2.3, .16, 0x6b3f26, 0, 1.3, d / 2 + .04, .05)); g.add(box(1.55, 2.6, .1, 0xffffff, 0, 1.35, d / 2)); const k = new T.Mesh(new T.SphereGeometry(.08), M(0xffd45e, { metalness: .6, roughness: .3 })); k.position.set(.42, 1.25, d / 2 + .17); g.add(k);
  const gl = M(lit ? 0xffd27a : 0x9fd8f5, { roughness: .12, emissive: lit ? 0xffa83a : 0, emissiveIntensity: lit ? 1.6 : 0 });
  for (const x of [-w / 3.1, w / 3.1]) for (const y of h > 4.5 ? [1.7, 3.9] : [1.9]) { g.add(box(1.3, 1.3, .1, 0xffffff, x, y, d / 2 + .02)); g.add(box(1.06, 1.06, .1, gl, x, y, d / 2 + .06)); g.add(box(.07, 1.06, .05, 0xffffff, x, y, d / 2 + .12)); g.add(box(1.06, .07, .05, 0xffffff, x, y, d / 2 + .12)); }
  g.add(box(.7, 1.8, .7, 0xa3543c, w / 4, h + 1.9, -.6)); return g;
}
export function tree(s = 1, c = 0x46a758) { const g = new T.Group(); g.add(box(.5, 2, .5, 0x7a4a2b, 0, 1, 0)); g.add(box(2.4, 1.3, 2.4, c, 0, 2.5, 0, .2)); g.add(box(1.8, 1.1, 1.8, c, .1, 3.5, 0, .2)); g.add(box(1, .8, 1, c, 0, 4.3, 0, .2)); g.scale.setScalar(s); return g; }
export function world({ night = 0 } = {}) {
  const s = new T.Scene(); const top = night ? 0x070b22 : 0x3f9bf0, bot = night ? 0x2a2a5c : 0xcdeeff;
  s.background = tex(16, 512, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#' + top.toString(16).padStart(6, 0)); q.addColorStop(.62, '#' + bot.toString(16).padStart(6, 0)); g.fillStyle = q; g.fillRect(0, 0, w, h); }); s.fog = new T.Fog(bot, night ? 26 : 34, night ? 95 : 95);
  s.add(new T.HemisphereLight(night ? 0x5566cc : 0xcfe8ff, night ? 0x10122a : 0x7fa86a, night ? 1.5 : 1.35));
  const sun = new T.DirectionalLight(night ? 0x90a4ff : 0xfff0d2, night ? 1.1 : 3.1); sun.position.set(-11, 17, 13); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 70 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 4; s.add(sun, sun.target); s.sun = sun; return s;
}
export function ground(s, c = '#67bd5c', d = '#5cae52') { const m = new T.Mesh(new T.PlaneGeometry(200, 200), M(0xffffff, { map: tex(128, 128, g => { g.fillStyle = c; g.fillRect(0, 0, 128, 128); g.fillStyle = d; g.fillRect(0, 0, 64, 64); g.fillRect(64, 64, 64, 64); }, [50, 50]), roughness: .95 })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; s.add(m); return m; }
export function town(night = 0) {
  const s = world({ night }); ground(s, night ? '#2e5a45' : '#67bd5c', night ? '#29523f' : '#5cae52'); const r = rng(7);
  const rd = box(7, .06, 160, M(0x4a4d57, { roughness: .95 }), 0, .03, -40); s.add(rd); for (const x of [-4.6, 4.6]) s.add(box(2.2, .22, 160, M(0xcfd2d6, { map: studs('#d5d8dc', '#b9bdc3'), roughness: .9 }), x, .11, -40)); for (let z = 20; z > -110; z -= 5) s.add(box(.26, .02, 2.4, 0xfff3c4, 0, .075, z));
  const C = [0xffa69e, 0xfaf3dd, 0x8ecae6, 0xffd166, 0xb8e0d2, 0xcdb4db, 0xf4a261], R = [0xb23a48, 0x34507a, 0x7a3b69, 0x2d6a4f]; s.houses = [];
  for (let i = 0; i < 9; i++) for (const q of [-1, 1]) { const h = house(C[(i * 2 + (q > 0)) % 7], R[(i + (q > 0)) % 4], 6, i % 3 ? 5 : 4.2, 5, night); h.position.set(q * 8.3, 0, 1 - i * 8); h.rotation.y = -q * Math.PI / 2; s.add(h); s.houses.push(h); const t = tree(.75 + r() * .4, r() > .5 ? 0x46a758 : 0x5dbb63); t.position.set(q * (5.9 + r() * .5), 0, -3 - i * 8); s.add(t); s.houses.push(t); }
  for (let i = 0; i < 5; i++) for (const q of [-1, 1]) { const p = new T.Group(); p.add(box(.16, 4.2, .16, 0x2f3440, 0, 2.1, 0)); p.add(box(.9, .14, .3, 0x2f3440, -q * .35, 4.2, 0)); p.add(box(.5, .1, .24, M(0xfff1c0, { emissive: 0xffd98a, emissiveIntensity: night ? 5 : .4 }), -q * .5, 4.1, 0)); p.position.set(q * 3.8, .2, 1 - i * 12); s.add(p); if (night && i < 2) { const l = new T.PointLight(0xffc874, 26, 13, 1.7); l.position.set(q * 3.2, 3.8, 1 - i * 12); s.add(l); } }
  if (!night) for (let i = 0; i < 9; i++) { const c = new T.Group(); for (let k = 0; k < 4; k++) c.add(box(3 + r() * 3, 1.3 + r(), 2, M(0xffffff, { emissive: 0xffffff, emissiveIntensity: .35, fog: false }), k * 2 - 3, r() * 1.2, 0, .3)); c.traverse(o => o.castShadow = false); c.position.set(-34 + r() * 68, 19 + r() * 17, -55 - r() * 20); s.add(c); }
  return s;
}
export function classroom({ desks = 1 } = {}) {
  const s = world(); s.background = new T.Color(0xbfe3ff); s.fog = null; const w = M(0xf6e7c1, { roughness: .9 }); const fl = box(16, .1, 18, M(0xffffff, { map: tex(256, 256, g => { for (let i = 0; i < 8; i++) { g.fillStyle = ['#c98f56', '#d29a61', '#c2864d'][i % 3]; g.fillRect(0, i * 32, 256, 31); } }, [3, 4]), roughness: .7 }), 0, -.05, 0); s.add(fl);
  s.add(box(16, 8, .3, w, 0, 4, -7)); s.add(box(.3, 8, 18, w, 7, 4, 0)); s.add(box(16, 1.3, .34, 0x6fb7c9, 0, .65, -6.98)); s.add(box(9, 4, .16, 0x8a5a34, 0, 4, -6.8)); s.add(box(8.6, 3.6, .1, M(0xffffff, { map: tex(1024, 430, (g, W, H) => { g.fillStyle = '#23624a'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 9; i++) g.fillRect(i * 130, 40 + i * 25, 200, 26); g.fillStyle = '#f5f7f0'; g.font = 'bold 104px Marker'; g.textAlign = 'center'; g.fillText('RULE #1', W / 2, 170); g.font = '86px Marker'; g.fillText("DON'T BLINK", W / 2, 315); }), roughness: .9 }), 0, 4, -6.7));
  s.add(box(3.4, 1.3, 1.3, 0xa96b3c, 3.4, .65, -4.6, .05)); s.add(box(.5, .5, .5, 0xe63946, 2.6, 1.55, -4.6, .2));
  s.desks = []; if (desks) for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const d = new T.Group(); d.add(box(1.7, .12, 1, 0xe0a868, 0, 1.25, 0, .04)); for (const x of [-.72, .72]) d.add(box(.1, 1.2, .8, 0x5c6370, x, .6, 0)); d.position.set(-4.6 + c * 3, 0, -1.6 + r * 2.9); s.add(d); s.desks.push(d.position); }
  s.sun.position.set(-9, 13, 9); return s;
}
export const shadowMan = (op = .8) => { const g = new T.Shape(); const b = (x, y, w, h) => { const q = new T.Shape(); q.moveTo(x, y); q.lineTo(x + w, y); q.lineTo(x + w, y + h); q.lineTo(x, y + h); return q; }; const m = new T.MeshBasicMaterial({ color: 0x050510, transparent: true, opacity: op, depthWrite: false }); const o = new T.Mesh(new T.ShapeGeometry([b(-.5, 0, .47, 1), b(.03, 0, .47, 1), b(-.5, 1, 1, 1), b(-1, 1, .45, 1), b(.55, 1, .45, 1), b(-.42, 2.06, .84, .82)]), m); o.rotation.x = -Math.PI / 2; const e = new T.Group(); e.add(o); e.mat = m; for (const x of [-.18, .18]) { const w = new T.Mesh(new T.CircleGeometry(.085, 16), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true })); w.rotation.x = -Math.PI / 2; w.position.set(x, .012, -2.52); w.name = 'eye'; e.add(w); } return e; };
export function burst(s, p, n = 26, c = [0xffffff, 0xbfe9ff, 0xffe28a]) { const g = new T.Group(), r = rng(Math.round(p.x * 91 + p.z * 37) + 5); for (let i = 0; i < n; i++) { const b = box(.2, .2, .2, M(c[i % c.length], { emissive: c[i % c.length], emissiveIntensity: .5, transparent: true })); b.v = [(r() - .5) * 6, r() * 5 + 1, (r() - .5) * 6]; b.o = [(r() - .5) * .9, r() * 2.6, (r() - .5) * .5]; g.add(b); } g.position.copy(p); g.visible = false; s.add(g); g.at = a => { g.visible = a > 0 && a < .75; for (const b of g.children) { b.position.set(b.o[0] + b.v[0] * a, b.o[1] + b.v[1] * a - 5 * a * a, b.o[2] + b.v[2] * a); b.rotation.set(a * 7, a * 5, 0); b.scale.setScalar(Math.max(.01, 1 - a / .75)); } }; return g; }
export function vanish(p, b, a) { if (a < 0) { b.at(-1); p.visible = true; return; } const k = a / .1; p.visible = k < 1; p.scale.set(1 + k * .25, Math.max(.05, 1 - k), 1 + k * .25); b.at(a); }
// --- captions
export function captions(g, J, t, KEY, y0) {
  const ch = []; let cur = []; for (const w of J.words) { if (cur.length && (w.line !== cur[0].line || w.s !== cur[0].s || cur.length >= 3 || cur.concat(w).map(x => x.w).join(' ').length > 15)) { ch.push(cur); cur = []; } cur.push(w); } ch.push(cur);
  for (let i = 0; i < ch.length; i++) { const c = ch[i], nx = ch[i + 1] ? ch[i + 1][0].a - .03 : J.T + 1, end = Math.min(nx, c.at(-1).b + .3); if (t < c[0].a - .03 || t >= end) continue;
    const ws = c.map(w => w.r ? w.w : w.w.toUpperCase().replace(/[.,]$/, '')), key = c.map(w => !w.r && KEY.has(w.w.replace(/[.,]/g, ''))); let sz = c[0].r ? 104 : key.some(Boolean) ? 158 : 136; const F = () => g.font = `${sz}px ${c[0].r ? 'Typew' : 'Cap'}`; F(); const sp = () => sz * .24; let tw = () => ws.reduce((a, w) => a + g.measureText(w).width, 0) + sp() * (ws.length - 1); while (tw() > 900) { sz -= 4; F(); }
    const q = Math.min(1, (t - c[0].a + .03) / .14), k = 1 + .22 * (1 - q) ** 2 * Math.cos(q * 5); g.save(); g.translate(540, y0); g.scale(k, k); g.rotate((i % 2 ? 1 : -1) * .012); let x = -tw() / 2; g.textBaseline = 'middle'; g.lineJoin = 'round';
    ws.forEach((w, j) => { const on = c[j].a - .04 <= t, L = g.measureText(w).width; if (on || !(key[j] || c[0].r)) { g.shadowColor = c[0].r ? '#5effa0' : 'rgba(0,0,0,.55)'; g.shadowBlur = 22; g.shadowOffsetY = c[0].r ? 0 : 8; g.lineWidth = sz * .17; g.strokeStyle = '#0c0d14'; g.strokeText(w, x, 0); g.shadowColor = 'transparent'; g.fillStyle = c[0].r ? '#a9ffc8' : key[j] ? '#ffd61f' : on ? '#fff' : '#a9adbb'; g.fillText(w, x, 0); } x += L + sp(); }); g.restore(); return; }
}
