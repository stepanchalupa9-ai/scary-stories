// The light and lens of every video: sky reflections on plastic, soft contact shadows, glow, a slightly soft background, colour grading.
import * as T from './node_modules/three/build/three.module.js';
// Every standard material reflects the sky and the ground of its scene (taken from the hemisphere light), so plastic shines and edges catch light.
T.ShaderChunk.lights_fragment_maps += `
#if defined( RE_IndirectSpecular ) && ( NUM_HEMI_LIGHTS > 0 )
{ vec3 rd = reflect( - geometryViewDir, geometryNormal ); float up = dot( rd, hemisphereLights[ 0 ].direction ), rg = material.roughness, w = .1 + rg * .8;
  vec3 c = mix( hemisphereLights[ 0 ].groundColor, hemisphereLights[ 0 ].skyColor, smoothstep( - w, w, up ) ) * RECIPROCAL_PI;
  c *= 1. + .9 * exp( - up * up * 9. ) * ( 1. - rg ); radiance += c * 1.5; }
#endif
`;
// Soft shadows: five probes first; only where they disagree (the edge of a shadow) the full round filter is used. Softer than three's own and several times cheaper.
{ const k = 'shadowmap_pars_fragment', c = T.ShaderChunk[k], i = c.indexOf('float getShadow('), j = c.indexOf('vec2 cubeToUV('); if (i < 0 || j < 0) throw new Error('three changed: shadows');
  T.ShaderChunk[k] = c.slice(0, i) + `float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
    vec3 q = shadowCoord.xyz / shadowCoord.w; q.z += shadowBias; if ( q.x <= 0. || q.x >= 1. || q.y <= 0. || q.y >= 1. || q.z > 1. ) return 1.;
    vec2 t = 1. / shadowMapSize, e = t * 2.6; float a = texture2DCompare( shadowMap, q.xy, q.z ) + texture2DCompare( shadowMap, q.xy + e * vec2( .9, .4 ), q.z ) + texture2DCompare( shadowMap, q.xy + e * vec2( -.4, .9 ), q.z ) + texture2DCompare( shadowMap, q.xy + e * vec2( -.9, -.4 ), q.z ) + texture2DCompare( shadowMap, q.xy + e * vec2( .4, -.9 ), q.z );
    float r = 1.; if ( a < .5 ) r = 0.; else if ( a < 4.5 ) { vec2 b = floor( q.xy * shadowMapSize - .5 ), f = q.xy * shadowMapSize - .5 - b; float s = 0., w = 0.; for ( int y = -2; y <= 3; y ++ ) for ( int x = -2; x <= 3; x ++ ) { vec2 d = vec2( x, y ) - f; float k = max( 0., 1. - dot( d, d ) / 8.2 ); if ( k <= 0. ) continue; k *= k; w += k; s += k * texture2DCompare( shadowMap, ( b + vec2( x, y ) + .5 ) * t, q.z ); } r = s / w; }
    return mix( 1., r, shadowIntensity ); }
  ` + c.slice(j); }
const VS = 'in vec3 position; out vec2 uv; void main() { uv = position.xy * .5 + .5; gl_Position = vec4( position, 1. ); }';
const HEAD = 'precision highp float; precision highp sampler2D; in vec2 uv; out vec4 o;\n';
const DEPTH = `uniform sampler2D D; uniform mat4 P; float lin( float d ) { return P[3][2] / ( d * 2. - 1. + P[2][2] ); }
`;
const AO = HEAD + DEPTH + `uniform vec2 res; const float R0 = .62; const int N = 11;
vec3 pos( ivec2 c ) { c = clamp( c, ivec2( 0 ), ivec2( res ) - 1 ); float z = lin( texelFetch( D, c, 0 ).r ); vec2 q = ( vec2( c ) + .5 ) / res * 2. - 1.; return vec3( ( q + vec2( P[2][0], P[2][1] ) ) / vec2( P[0][0], P[1][1] ) * z, - z ); }
void main() { ivec2 h = ivec2( gl_FragCoord.xy ), c = h * 2; vec3 p = pos( c ); if ( - p.z > 60. ) { o = vec4( 1., - p.z, 0., 1. ); return; }
  vec3 a = pos( c + ivec2( 2, 0 ) ) - p, b = p - pos( c - ivec2( 2, 0 ) ), e = pos( c + ivec2( 0, 2 ) ) - p, f = p - pos( c - ivec2( 0, 2 ) );
  vec3 n = normalize( cross( abs( a.z ) < abs( b.z ) ? a : b, abs( e.z ) < abs( f.z ) ? e : f ) ); float rp = min( R0 * P[1][1] * .5 * res.y / - p.z, 150. ), s = 0.;
  float a0 = 6.2832 * fract( float( ( h.x & 3 ) * 5 + ( h.y & 3 ) * 11 ) / 16. + float( ( h.x + h.y ) & 1 ) * .5 );
  for ( int i = 0; i < N; i ++ ) { float k = ( float( i ) + .6 ) / float( N ), t = a0 + float( i ) * 2.39996; vec3 v = pos( c + ivec2( rp * k * vec2( cos( t ), sin( t ) ) ) ) - p; float vv = dot( v, v ), g = max( 1. - vv / ( R0 * R0 ), 0. ); s += g * g * g * max( ( dot( v, n ) - .012 - .0016 * - p.z ) / ( .012 + vv ), 0. ); }
  o = vec4( max( 0., 1. - s * 1.05 / float( N ) ), - p.z, 0., 1. ); }`;
const AOB = HEAD + `uniform sampler2D A; uniform ivec2 dir; void main() { ivec2 c = ivec2( gl_FragCoord.xy ), m = textureSize( A, 0 ) - 1; vec2 q = texelFetch( A, c, 0 ).rg; float s = q.r * 1.2, w = 1.2; for ( int i = - 3; i <= 3; i ++ ) { if ( i == 0 ) continue; vec2 r = texelFetch( A, clamp( c + dir * i, ivec2( 0 ), m ), 0 ).rg; float k = max( 0., 1. - abs( r.g - q.g ) * 5. ) * ( 1. - abs( float( i ) ) * .16 ); s += r.r * k; w += k; } o = vec4( s / w, q.g, 0., 1. ); }`;
const COC = `uniform float foc; float coc( float z ) { return clamp( ( z - foc - 3.5 ) / ( z + 14. ) * 1.25, 0., 1. ); }
`;
const DOWN = HEAD + DEPTH + COC + `uniform sampler2D C; uniform vec2 px; void main() { vec4 s = vec4( 0. ); for ( int i = 0; i < 4; i ++ ) { vec2 q = uv + ( vec2( i & 1, i >> 1 ) - .5 ) * px; float k = coc( lin( texture( D, q ).r ) ); s += vec4( min( texture( C, q ).rgb, 6. ) * k, k ); } o = s * .25; }`;
const FAR = HEAD + `uniform sampler2D C; uniform vec2 px; void main() { vec4 c = texture( C, uv ); if ( c.a < .02 ) { o = c; return; } vec4 s = c; for ( int i = 0; i < 14; i ++ ) { float r = sqrt( ( float( i ) + .5 ) / 14. ) * 5.2 * c.a, a = float( i ) * 2.39996; s += texture( C, uv + r * vec2( cos( a ), sin( a ) ) * px ); } o = s / 15.; }`;
const BRIGHT = HEAD + `uniform sampler2D C; uniform vec2 px; void main() { vec3 s = vec3( 0. ); for ( int i = 0; i < 4; i ++ ) s += min( texture( C, uv + ( vec2( i & 1, i >> 1 ) - .5 ) * 2. * px ).rgb, 8. ); s *= .25; float l = max( s.r, max( s.g, s.b ) ), k = clamp( ( l - 1.5 ) / 1.2, 0., 1. ); o = vec4( s * k * k, 1. ); }`;
const BLUR = HEAD + `uniform sampler2D C; uniform vec2 px; void main() { vec3 s = texture( C, uv ).rgb * .227; s += ( texture( C, uv + px * 1.385 ).rgb + texture( C, uv - px * 1.385 ).rgb ) * .316; s += ( texture( C, uv + px * 3.23 ).rgb + texture( C, uv - px * 3.23 ).rgb ) * .0703; o = vec4( s, 1. ); }`;
const LAST = HEAD + DEPTH + COC + `uniform sampler2D C, A, F, B1, B2; uniform float expo, glow, soft, sat, vig, warm; uniform vec2 res;
vec3 neutral( vec3 c ) { float x = min( c.r, min( c.g, c.b ) ), q = x < .08 ? x - 6.25 * x * x : .04; c -= q; float p = max( c.r, max( c.g, c.b ) ); if ( p < .76 ) return c; float d = .24, n = 1. - d * d / ( p + d - .76 ); c *= n / p; return mix( c, vec3( n ), 1. - 1. / ( .15 * ( p - n ) + 1. ) ); }
void main() { vec3 c = texture( C, uv ).rgb; float z = lin( texture( D, uv ).r ), a = texture( A, uv ).r, k = coc( z ) * soft; a = mix( 1., a, .92 ); c *= mix( vec3( a ), vec3( 1. ), vec3( .16, .1, .12 ) * ( 1. - a ) );
  if ( k > .01 ) { vec4 f = texture( F, uv ); c = mix( c, f.rgb / max( f.a, .001 ), min( 1., k * 2.2 ) ); }
  c += ( texture( B1, uv ).rgb * .55 + texture( B2, uv ).rgb * .75 ) * glow; c = neutral( c * expo );
  float l = dot( c, vec3( .2126, .7152, .0722 ) ); c = mix( vec3( l ), c, sat ); c = mix( c, c * c * ( 3. - 2. * c ), .16 ); c *= mix( vec3( .985, 1., 1.03 ), vec3( 1.025, 1.004, .97 ), clamp( l * 1.3, 0., 1. ) * warm + ( 1. - warm ) * .5 );
  vec2 q = ( uv - vec2( .5, .52 ) ) * vec2( .8, 1. ); c *= 1. - vig * smoothstep( .1, .52, dot( q, q ) * 1.7 );
  c = clamp( c, 0., 1. ); c = mix( c * 12.92, 1.055 * pow( c, vec3( .41667 ) ) - .055, step( .0031308, c ) ); float n = fract( sin( dot( gl_FragCoord.xy, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ); o = vec4( c + ( n - .5 ) / 255., 1. ); }`;
// smooth edges (after the idea of FXAA): finds edges by brightness, follows them to both ends, moves the pixel a little across the edge
const EDGE = HEAD + `uniform sampler2D C; uniform vec2 px; float L( vec2 q ) { return dot( texture( C, q ).rgb, vec3( .299, .587, .114 ) ); }
void main() { vec3 c = texture( C, uv ).rgb; float m = dot( c, vec3( .299, .587, .114 ) ), n = L( uv + vec2( 0., px.y ) ), s = L( uv - vec2( 0., px.y ) ), e = L( uv + vec2( px.x, 0. ) ), w = L( uv - vec2( px.x, 0. ) ), hi = max( m, max( max( n, s ), max( e, w ) ) ), lo = min( m, min( min( n, s ), min( e, w ) ) ), r = hi - lo;
  if ( r < max( .028, hi * .1 ) ) { o = vec4( c, 1. ); return; }
  float ne = L( uv + px ), nw = L( uv + vec2( - px.x, px.y ) ), se = L( uv + vec2( px.x, - px.y ) ), sw = L( uv - px ), eh = abs( nw + sw - 2. * w ) + 2. * abs( n + s - 2. * m ) + abs( ne + se - 2. * e ), ev = abs( nw + ne - 2. * n ) + 2. * abs( w + e - 2. * m ) + abs( sw + se - 2. * s ); bool hz = eh >= ev;
  float l1 = hz ? s : w, l2 = hz ? n : e, g1 = l1 - m, g2 = l2 - m, st = hz ? px.y : px.x; bool one = abs( g1 ) >= abs( g2 ); float gs = .25 * max( abs( g1 ), abs( g2 ) ), la = .5 * ( ( one ? l1 : l2 ) + m ); if ( one ) st = - st;
  vec2 p = uv; if ( hz ) p.y += st * .5; else p.x += st * .5; vec2 d = hz ? vec2( px.x, 0. ) : vec2( 0., px.y ), a = p - d, b = p + d; float ea = L( a ) - la, eb = L( b ) - la; bool ra = abs( ea ) >= gs, rb = abs( eb ) >= gs; float q = 1.;
  for ( int i = 0; i < 10 && ! ( ra && rb ); i ++ ) { q = i < 4 ? 1. : i < 7 ? 2. : 4.; if ( ! ra ) { a -= d * q; ea = L( a ) - la; ra = abs( ea ) >= gs; } if ( ! rb ) { b += d * q; eb = L( b ) - la; rb = abs( eb ) >= gs; } }
  float da = hz ? uv.x - a.x : uv.y - a.y, db = hz ? b.x - uv.x : b.y - uv.y, dm = min( da, db ), of = .5 - dm / ( da + db ); if ( ( ( da < db ? ea : eb ) < 0. ) == ( m - la < 0. ) ) of = 0.;
  float av = ( 2. * ( n + s + e + w ) + ne + nw + se + sw ) / 12., k = clamp( abs( av - m ) / r, 0., 1. ); k = k * k * ( 3. - 2. * k ); of = max( of, k * k * .75 ); vec2 f = uv; if ( hz ) f.y += of * st; else f.x += of * st; o = vec4( texture( C, f ).rgb, 1. ); }`;
export function studio(R, w, h, MS = 4) {
  const rt = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples: MS }); rt.depthTexture = new T.DepthTexture(w, h, T.UnsignedIntType);
  const mk = (a, b, o = {}) => new T.WebGLRenderTarget(Math.max(1, a | 0), Math.max(1, b | 0), { type: T.HalfFloatType, depthBuffer: false, ...o }), ao = [0, 1].map(() => mk(w / 2, h / 2, { format: T.RGFormat, minFilter: T.LinearFilter })), dn = mk(w / 2, h / 2), fr = mk(w / 2, h / 2), b1 = [0, 1].map(() => mk(w / 4, h / 4)), b2 = [0, 1].map(() => mk(w / 12, h / 12)), fl = MS ? null : mk(w, h, { type: T.UnsignedByteType });
  const tri = new T.BufferGeometry(); tri.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); const q = new T.Mesh(tri), sc = new T.Scene(), oc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); q.frustumCulled = false; sc.add(q);
  const P = new T.Matrix4(), V = (a, b) => new T.Vector2(a, b), pass = (f, U) => new T.RawShaderMaterial({ glslVersion: T.GLSL3, depthTest: false, depthWrite: false, vertexShader: VS, fragmentShader: f, uniforms: Object.fromEntries(Object.entries(U).map(([k, v]) => [k, { value: v }])) });
  const D = rt.depthTexture, C = rt.texture, res = V(w, h), foc = { value: 9 }, m = { ao: pass(AO, { D, P, res }), ax: pass(AOB, { A: ao[0].texture, dir: V(1, 0) }), ay: pass(AOB, { A: ao[1].texture, dir: V(0, 1) }), dn: pass(DOWN, { D, P, C, px: V(1 / w, 1 / h), foc: 9 }), fr: pass(FAR, { C: dn.texture, px: V(2 / w, 2 / h).multiplyScalar(w / 1080) }), br: pass(BRIGHT, { C, px: V(1 / w, 1 / h) }), h1: pass(BLUR, { C: b1[0].texture, px: V(4 / w, 0) }), v1: pass(BLUR, { C: b1[1].texture, px: V(0, 4 / h) }), h2: pass(BLUR, { C: b1[0].texture, px: V(12 / w, 0) }), v2: pass(BLUR, { C: b2[0].texture, px: V(0, 12 / h) }), last: pass(LAST, { D, P, C, A: ao[0].texture, F: fr.texture, B1: b1[0].texture, B2: b2[1].texture, res, foc: 9, expo: 1.04, glow: .55, soft: 1, sat: 1.07, vig: .3, warm: 1 }), ...(fl && { edge: pass(EDGE, { C: fl.texture, px: V(1 / w, 1 / h) }) }) };
  void foc; const run = (k, t) => { q.material = m[k]; R.setRenderTarget(t); R.render(sc, oc); }, v = new T.Vector3(), u = new T.Vector3();
  return (scene, cam) => { const L = scene.lens || {}; if (scene.dome) { scene.dome.visible = scene.background === scene.bg0; scene.dome.position.copy(cam.position); }
    R.toneMapping = T.NoToneMapping; R.setRenderTarget(rt); R.render(scene, cam); P.copy(cam.projectionMatrix);
    let f = cam.userData.at ? cam.position.distanceTo(cam.userData.at) : 9, best = 9; cam.getWorldDirection(u); scene.traverseVisible(o => { if (!o.part) return; v.set(0, 2.2, 0).applyMatrix4(o.matrixWorld).sub(cam.position); const d = v.length(); if (d < 1.5 || d > 30) return; const a = 1 - v.dot(u) / d + d * .002; if (a < best) { best = a; if (a < .12) f = Math.max(f, d); } });
    m.dn.uniforms.foc.value = m.last.uniforms.foc.value = L.foc ?? f; const U = m.last.uniforms; U.glow.value = L.glow ?? .55; U.soft.value = L.soft ?? 1; U.expo.value = 1.04 * (L.expo ?? 1); U.sat.value = L.sat ?? 1.07; U.vig.value = L.vig ?? .3; U.warm.value = L.warm ?? 1;
    run('ao', ao[0]); run('ax', ao[1]); run('ay', ao[0]); run('dn', dn); run('fr', fr); run('br', b1[0]); run('h1', b1[1]); run('v1', b1[0]); run('h2', b2[0]); run('v2', b2[1]); run('last', fl); if (fl) run('edge', null); };
}
