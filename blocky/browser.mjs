// The browser of every tool. Mesa's CPU driver draws the same picture about three times faster than Chromium's own; without Mesa (libegl1 libegl-mesa0) the slower one is used.
import { createRequire } from 'module';
const { chromium } = createRequire('/')('playwright'), COMMON = ['--ignore-gpu-blocklist', '--disable-accelerated-2d-canvas'];
export async function launch() {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=gl-egl', ...COMMON], env: { ...process.env, LIBGL_ALWAYS_SOFTWARE: '1', GALLIUM_DRIVER: 'llvmpipe' } }), p = await b.newPage();
  const ok = await p.evaluate(() => { const g = document.createElement('canvas').getContext('webgl2'); return !!g && /llvmpipe/.test(g.getParameter(g.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL ?? 7937)); }).catch(() => false); await p.close(); if (ok) return b;
  await b.close(); console.log('Mesa is missing: slow drawing'); return chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', ...COMMON] });
}
