"""Composite the final Short. python comp.py RENDERDIR SOUNDDIR FONTDIR out.mp4 [stills t1 t2 ...]"""
import sys, json, subprocess, functools, numpy as np, cv2
from multiprocessing import Pool
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import exr
R, SD, FD, OUT = sys.argv[1:5]; W, H, FPS = 1080, 1920, 30; cv2.setNumThreads(1)
J = json.load(open(f'{SD}/timing.json')); T, LN, WD, HITS = J['T'], J['lines'], J['words'], J['hits']; A = [l['a'] for l in LN]; B = [l['b'] for l in LN]
# start, image, LED mode, zoom from->to, focus point (x,y 0-1), sideways drift, exposure, caption y, fog, label
N1, N2, N3 = 'NIGHT 1   3:00 AM', 'NIGHT 2   3:00 AM', 'YEARS LATER   3:00 AM'
C = [(0, 'mon', 'hook', 1.05, 1.16, (.47, .6), 10, 2.6, 560, .0, N1), (A[1]-.12, 'mon', 'aud', 1.42, 1.52, (.5, .55), -8, 2.6, 470, 0, N1),
 (A[2]-.1, 'hall', None, 1.02, 1.3, (.55, .5), 6, 2.9, 1370, .25, N1), (A[3]-.05, 'sleep', None, 1.16, 1.06, (.5, .55), 26, 1.6, 1330, .2, N1),
 (A[4]-.15, 'crib_full', None, 1.04, 1.12, (.5, .5), -22, 1.65, 1390, .3, N2), (A[5]-.15, 'mon', 'aud', 1.25, 1.4, (.5, .56), 10, 2.6, 520, 0, N2),
 (A[6]-.2, 'mon', 'low', 1.55, 1.8, (.5, .66), 0, 2.6, 1480, 0, N2), (A[7]-.03, 'monf', 'full', 1.3, 1.42, (.5, .52), 0, 3.2, 300, 0, None),
 (A[8]-.12, 'mon', 'full', 1.2, 1.36, (.5, .55), 0, 2.6, 520, 0, N2), (A[9]-.08, 'hall_red', None, 1.03, 1.14, (.5, .5), 0, 3.4, 1420, .15, N2),
 (B[10]-.25, 'hall', None, 1.35, 1.75, (.58, .5), 0, 2.9, 1370, .25, N2), (A[11]-.03, 'crib_empty', None, 1.12, 1.3, (.55, .56), -14, 1.65, 1390, .3, N2),
 (A[12]-.1, 'nohandle', None, 1.15, 1.05, (.5, .5), 14, .75, 1390, .15, N2), (A[13]-.1, 'scratch', None, 1.06, 1.24, (.52, .56), -16, .7, 1390, .05, N2),
 (A[14]-.25, 'bear', None, 1.04, 1.15, (.5, .4), 24, 1.8, 1360, .1, N3), (A[15]-.15, 'fig', None, 1.03, 1.14, (.5, .5), 5, 3.0, 1410, .25, N3),
 (A[16]-.03, 'fig', None, 1.75, 1.95, (.515, .47), 0, 3.2, 1410, .2, N3), (A[17]-.15, 'monf', 'end', 1.05, 1.3, (.5, .5), 6, 3.2, 300, 0, None)]
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); vig = np.clip(1.12 - .75 * (((xx/W-.5)*1.25)**2 + ((yy/H-.5)*1.15)**2) * 1.7, .12, 1)[..., None]
rg = np.random.default_rng(1); grain = [cv2.GaussianBlur(rg.normal(0, 1, (H, W)).astype(np.float32), (0, 0), .7)[..., None] for _ in range(6)]
fogt = sum(cv2.resize(rg.random((5*2**k, 6*2**k)).astype(np.float32), (W*2, H), interpolation=cv2.INTER_CUBIC) / 2**k for k in range(4)); fogt = (fogt - fogt.min()) / np.ptp(fogt)
dust = rg.random((70, 5))
@functools.lru_cache(4)
def load(n):
    a, z = exr.load(f'{R}/{n}.exr')
    if a.shape[0] != H: a, z = cv2.resize(a, (W, H), interpolation=cv2.INTER_CUBIC), cv2.resize(z, (W, H))
    return a.astype(np.float32), z
@functools.lru_cache(4)
def geo(n):
    z = np.clip(load(n)[1], .05, 30); iz = 1 / z; iz = cv2.dilate(iz, np.ones((9, 9))); iz = cv2.GaussianBlur(iz, (0, 0), 7); lo, hi = np.percentile(iz, [2, 98]); return np.clip((iz - lo) / (hi - lo + 1e-6), 0, 1), np.clip(z / 6, 0, 1)
@functools.lru_cache(4)
def led(n):
    d = (load(n + '_on')[0] - load(n + '_off')[0]).max(2); m = (d > 1.2).astype(np.uint8); m[int(H*.75):] = 0
    k, _, st, _ = cv2.connectedComponentsWithStats(m); st = st[1:][st[1:, 4] > 60]; x0, x1, y0, y1 = st[:, 0].min(), (st[:, 0]+st[:, 2]).max(), st[:, 1].min(), (st[:, 1]+st[:, 3]).max()
    idx = np.clip((xx - x0) / (x1 - x0) * 7, 0, 6.99).astype(int); return idx, (yy > y0 - 8) & (yy < y1 + 8) & (xx > x0 - 8) & (xx < x1 + 8)
def base(n, mode, t, u):
    if mode:
        i = min(int(t * 30), len(J['level']) - 1); lv = max(J['level'][max(0, i-2):i+1]) * 5
        q = int(t * 14); r = np.random.default_rng(q).random()
        v = {'hook': min(1, t * 1.6) * (.45 + .5 * r), 'aud': .1 + lv, 'low': .14 + .16 * r, 'full': .88 + .2 * r, 'end': .2 + .5 * r * u}[mode]
        off, on = load(n + '_off')[0], load(n + '_on')[0]; idx, m = led(n); lit = (idx < round(min(v, 1) * 7)) & m; k = np.where(m, lit, min(1, v)).astype(np.float32)[..., None]; return off + (on - off) * k, n + '_off'
    if n == 'fig':
        if u < .3 and t < A[16] - .1: on = np.random.default_rng(int(t * 15)).random() > .62
        else: on = np.random.default_rng(int(t * 12) + 5).random() > .1
        return (load('hall_fig')[0], 'hall_fig') if on else (load('hall_dark')[0], 'hall_dark')
    a = load(n)[0]
    if n == 'hall': a = a * (.82 + .18 * np.sin(t * 23) * np.sin(t * 9.1))
    if n == 'hall_red': a = a * (.85 + .3 * np.sin(t * 5))
    return a, n
F = lambda s, f='Anton-Regular': ImageFont.truetype(f'{FD}/{f}.ttf', s)
def chunks():
    out = []; cur = []
    for w in WD:
        if cur and (w['line'] != cur[0]['line'] or w['s'] != cur[0]['s'] or len(cur) >= 3 or len(' '.join(x['w'] for x in cur + [w])) > 15): out.append(cur); cur = []
        cur.append(w)
    return out + [cur]
CH = chunks()
KEY = {'WHISPERING', 'WHISPER', 'RECOGNIZED', 'MINE', 'SCREAMING', 'SILENT', 'EMPTY', 'NO', 'HANDLE', 'FOOTSTEPS'}
@functools.lru_cache(400)
def sprite(ci, act):
    c = CH[ci]; rad = c[0]['r']; ws = [w['w'] if rad else w['w'].upper().strip(',.') if w['w'] != 'A.M.,' else 'A.M.' for w in c]; big = any(w.strip('.,') in KEY and w.isupper() for w in [x['w'] for x in c])
    f = F(92, 'SpecialElite-Regular') if rad else F(150 if big else 124); sp = 30; Ls = [f.getlength(w) for w in ws]; tw = sum(Ls) + sp * (len(ws) - 1)
    if tw > 900: f = F(int(f.size * 900 / tw), 'SpecialElite-Regular' if rad else 'Anton-Regular'); Ls = [f.getlength(w) for w in ws]; tw = sum(Ls) + sp * (len(ws) - 1)
    im = Image.new('RGBA', (W, 320)); g = Image.new('RGBA', (W, 320)); d = ImageDraw.Draw(im); gd = ImageDraw.Draw(g); x = (W - tw) / 2
    for i, (w, L) in enumerate(zip(ws, Ls)):
        key = c[i]['w'].strip('.,') in KEY; col = (150, 255, 165) if rad else (255, 42, 36) if key and i <= act else (255, 255, 255) if i <= act else (150, 150, 155)
        d.text((x, 160), w, font=f, fill=col + (255 if i <= act or not (rad or key) else 0,), anchor='lm', stroke_width=0 if rad else 7, stroke_fill=(0, 0, 0, 0 if key and i > act else 255))
        if rad and i <= act or key and i <= act: gd.text((x, 160), w, font=f, fill=col + (255,), anchor='lm', stroke_width=6, stroke_fill=col + (255,))
        x += L + sp
    sh = Image.new('RGBA', (W, 320)); sh.putalpha(im.getchannel('A').filter(ImageFilter.GaussianBlur(16)).point(lambda v: min(255, int(v * 1.3))))
    r = Image.alpha_composite(Image.alpha_composite(sh, g.filter(ImageFilter.GaussianBlur(20))), im); return np.asarray(r, np.float32) / 255
@functools.lru_cache(8)
def label(s, dot):
    im = Image.new('RGBA', (W, 90)); d = ImageDraw.Draw(im); f = ImageFont.truetype(f'{FD}/SpecialElite-Regular.ttf', 44); L = f.getlength(s); x = (W - L) / 2
    d.text((x + 20, 45), s, font=f, fill=(235, 235, 225, 215), anchor='lm'); d.ellipse((x - 22, 32, x, 54), fill=(255, 40, 35, 235 if dot else 60)); return np.asarray(im, np.float32) / 255
def paste(im, s, y, k=1, dx=0):
    if k != 1: M = cv2.getRotationMatrix2D((W/2, s.shape[0]/2), 0, k); s = cv2.warpAffine(s, M, (W, s.shape[0]))
    if dx: s = np.roll(s, dx, 1)
    y = int(y); h = s.shape[0]; a = s[..., 3:]; im[y:y+h] = im[y:y+h] * (1 - a) + s[..., :3] * a
def frame(fi):
    t = fi / FPS; si = max(i for i, c in enumerate(C) if c[0] <= t); t0, n, mode, z0, z1, (fx, fy), drift, ex, cy, fog, lab = C[si]; t1 = C[si+1][0] if si + 1 < len(C) else T
    u = (t - t0) / (t1 - t0); e = u * u * (3 - 2 * u) * .5 + u * .5; a, gn = base(n, mode, t, u); near, far = geo(gn)
    hit = max([np.exp(-(t - h) * 7) for h in HITS if t >= h] + [0]); shake = 16 * hit + (7 if mode == 'full' and n == 'mon' else 0) + 1.6; r = np.random.default_rng(fi)
    hx, hy = np.sin(t * 2.1) * 3 + np.sin(t * 3.7) * 2 + r.normal() * shake * .5 * (shake > 2), np.cos(t * 1.7) * 3 + r.normal() * shake * .5 * (shake > 2)
    z = z0 + (z1 - z0) * e + .07 * hit; zz = z * (1 + .05 * e * (near - .3)); cx, cyy = fx * W, fy * H; cx0, cy0 = np.clip(cx, W/2/z, W - W/2/z), np.clip(cyy, H/2/z, H - H/2/z)
    mx = (xx - W/2) / zz + cx0 + hx + drift * (e - .5) * 2 * (near - .4); my = (yy - H/2) / zz + cy0 + hy
    im = cv2.remap(a, mx.astype(np.float32), my.astype(np.float32), cv2.INTER_LINEAR if z < 1.3 else cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
    if fog:
        fz = cv2.remap(far, mx.astype(np.float32), my.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT); o = int(t * 34) % W; amb = im.mean((0, 1)) * .9 + .004
        im += (fogt[:, o:o+W] * fz * fog * (yy / H * .9 + .35))[..., None] * amb
    im = im * ex; sm = cv2.resize(np.minimum(im, 6), (W//6, H//6), interpolation=cv2.INTER_AREA); im += cv2.resize(cv2.GaussianBlur(sm, (0, 0), 5) + .8 * cv2.GaussianBlur(sm, (0, 0), 20), (W, H)) * .11
    dl = np.zeros((H//4, W//4), np.float32)
    for px, py, s, v, p in dust: cv2.circle(dl, (int((px + .02 * np.sin(t * v + p * 9) + t * .006 * (v - .5)) % 1 * W/4), int((py - t * .012 * (v + .3)) % 1 * H/4)), 1 + int(s * 2.4), float(.25 + .75 * p) * (.6 + .4 * np.sin(t * 2 * v + p * 20)), -1)
    lum = cv2.GaussianBlur(cv2.resize(im.mean(2), (W//4, H//4)), (0, 0), 14); im += cv2.resize(cv2.GaussianBlur(dl, (0, 0), 1.6) * (lum * .35 + .003), (W, H))[..., None]
    im = exr.tone(im * vig).astype(np.float32); im = im * np.array([.985, 1, 1.02], np.float32)
    ca = int(2 + 12 * hit + (4 if mode == 'full' else 0)); im[..., 0] = np.roll(im[..., 0], ca, 1); im[..., 2] = np.roll(im[..., 2], -ca, 1)
    L = [l for l in LN if l['a'] - .1 <= t <= l['b'] + .1]; radio = bool(L and L[0].get('fx'))
    if radio or (t - t0 < .1 and si) or hit > .6:  # tape glitch
        for _ in range(5): y = r.integers(0, H - 90); h = r.integers(4, 90); im[y:y+h] = np.roll(im[y:y+h], int(r.normal() * (14 if radio else 46)), 1)
        if radio: im *= 1 - .07 * (yy % 4 < 2)[..., None]
    im += grain[fi % 6] * .021 * (1.25 - im.mean(2, keepdims=True))
    if lab: paste(im, label(lab, int(t * 1.6) % 2 == 0), 215)
    for ci, c in enumerate(CH):
        nx = CH[ci+1][0]['a'] if ci + 1 < len(CH) else T + 1; end = min(nx, c[-1]['b'] + .32)
        if c[0]['a'] - .03 <= t < end - (.03 if end == nx else 0):
            act = max([i for i, w in enumerate(c) if w['a'] - .04 <= t] + [0]); q = (t - c[0]['a'] + .03) / .13; k = 1 + (.16 * (1 - q) ** 2 if q < 1 else 0) + .05 * hit
            paste(im, sprite(ci, act), cy - 160, k, int(r.normal() * 5) if radio and r.random() < .3 else 0); break
    if hit > .8: im = im * .8 + .2 * np.array([1, .12, .1], np.float32) * im.max(2, keepdims=True) + .02
    return (np.clip(im, 0, 1) * 255).astype(np.uint8)
def part(a):
    k, f0, f1 = a; p = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-threads', '1', '-preset', 'veryfast', '-crf', '19', '-maxrate', '14M', '-bufsize', '20M', '-pix_fmt', 'yuv420p', f'{SD}/p{k}.mp4'], stdin=subprocess.PIPE)
    for f in range(f0, f1): p.stdin.write(frame(f).tobytes())
    p.stdin.close(); assert p.wait() == 0
if __name__ == '__main__':
    if len(sys.argv) > 5:
        ims = [cv2.resize(frame(int(float(x) * FPS)), (324, 576), interpolation=cv2.INTER_AREA) for x in sys.argv[6:]]
        while len(ims) % 6: ims.append(ims[0] * 0)
        cv2.imwrite(OUT, np.vstack([np.hstack(ims[i:i+6]) for i in range(0, len(ims), 6)])[..., ::-1]); sys.exit()
    n = int(T * FPS); K = 12; e = [n * i // K for i in range(K + 1)]
    with Pool(4) as p: p.map(part, [(i, e[i], e[i+1]) for i in range(K)], chunksize=1)
    open(f'{SD}/l.txt', 'w').write(''.join(f"file '{SD}/p{i}.mp4'\n" for i in range(K)))
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', f'{SD}/l.txt', '-i', f'{SD}/mix.wav', '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', OUT], check=True)
