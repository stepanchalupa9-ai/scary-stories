"""Pictures of episodes before a full render: python3 blocky/preview.py WORK NAME...   writes WORK/pv/NAME.jpg, two moments of every line (a quarter in, and late), two episodes at a time.
Uses the real timing (WORK/v2/NAME/timing.json) when the sound is made, else one estimated from the text. ONE=0.6 in front of the command: a single moment instead of two."""
import json, os, re, subprocess as sp, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); WHEN = [float(os.environ['ONE'])] if 'ONE' in os.environ else [.25, .78]
def guess(n):  # speaking speed of the two narrators, about 15 characters a second
    t, words, lines, S = .12, [], [], r'[^.!?]+[.!?]+'
    for L in json.load(open(f'{H}/episodes/{n}.json'))['lines']:
        a = t; r = L.get('fx') == 'radio'; P = [c.strip() for c in re.findall(S, L.get('cap', L['t']))]
        for i, c in enumerate(P):
            for w in c.split(): d = (len(re.sub(r'\W', '', w)) + 1.6) / 17; words.append(dict(w=w, a=t, b=t + d, line=len(lines), s=i, r=r)); t += d
            t += .12 if i < len(P) - 1 else 0
        lines.append(dict(L, a=a, b=t)); t += L['gap']
    return dict(T=t + .25, words=words, lines=lines, hits=[l['a'] for l in lines if l.get('hit')], level=[0] * int((t + .25) * 30))
def still(n, J, k):
    d = f'{W}/pv/{n}/at{k}'; os.makedirs(d, exist_ok=True); json.dump(J, open(d + '/timing.json', 'w')); l = J['lines']
    ts = [f"{x['a'] + ((l[i + 1]['a'] if i + 1 < len(l) else J['T']) - x['a'] - .09) * k:.2f}" for i, x in enumerate(l)]
    p = sp.run(['node', 'render.mjs', n, d, d + '.jpg', 'stills', *ts], cwd=H, capture_output=True, text=True, stdin=sp.DEVNULL); e = [x for x in (p.stdout + p.stderr).split('\n') if 'rror' in x or x.startswith(('ERR', 'PAGE'))]; assert not p.returncode and not e, (n, e[:3]); return Image.open(d + '.jpg')
def sheet(n):
    r = f'{W}/v2/{n}/timing.json'; J = json.load(open(r)) if os.path.exists(r) else guess(n)
    with ThreadPoolExecutor(2) as x: im = list(x.map(lambda k: still(n, J, k), WHEN))
    N = len(J['lines']); c = 7 if N > 12 else 6; w, h, tw, th = 324, 576, 278, 495; o = Image.new('RGB', (c * tw, -(-N // c) * (th * len(im) + 6)))
    for i in range(N):
        for j, a in enumerate(im): o.paste(a.crop((i % 6 * w, i // 6 * h, i % 6 * w + w, i // 6 * h + h)).resize((tw, th)), (i % c * tw, i // c * (th * len(im) + 6) + j * th))
    o.save(f'{W}/pv/{n}.jpg', quality=86); return n
if __name__ == '__main__':
    W, names = os.path.abspath(sys.argv[1]), sys.argv[2:]
    with ThreadPoolExecutor(2) as x:
        for n in x.map(sheet, names): print(f'{W}/pv/{n}.jpg', flush=True)
