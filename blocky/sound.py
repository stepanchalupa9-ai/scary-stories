"""Sound of one video: recorded voice, real sound effects (sfx/), original music (music.py), word times. No echo anywhere.
python3 sound.py EPISODE.json CLIP.json OUTDIR   CLIP.json = ElevenLabs words with start and end, next to CLIP.mp3
python3 sound.py EPISODE.json - OUTDIR           no voice yet: times guessed from the text, only effects and music
A line may have: gap, cap, fx "radio" (a character speaks), pitch (semitones, for characters), sfx [[name, place 0..1 in the line, loudness]], hit (boom on its start), quiet (music fades under its end),
mus (music mood from this line on, see music.py; 'stop' = silence), amb (background sound of this line: rain wind night crowd waves fire birds)
Effect names: sfx/list.json, sources: sfx/SOURCES.md."""
import json, os, re, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfilt, sosfiltfilt
from scipy.io import wavfile
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H); import music
story = json.load(open(sys.argv[1])); out = sys.argv[3]; os.makedirs(out, exist_ok=True); SR = 44100; NAME = os.path.basename(sys.argv[1])[:-5]; rng = np.random.default_rng(sum(map(ord, NAME))); S = r'[^.!?]+[.!?]+'
def ff(p, ch=1, *a): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', str(ch), '-ar', str(SR), *a, '-'], capture_output=True, check=True).stdout, 'float32').astype(float).reshape(-1, ch).squeeze()
def flt(x, k, f, o=2): return sosfilt(butter(o, f, k, fs=SR, output='sos'), x, axis=0)
CL = json.load(open(sys.argv[2])) if sys.argv[2] != '-' else None; norm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())
if CL:
    W = [w for w in CL['words'] if w['type'] == 'word']; wi = 0; SP = round(min(1.15, max(1, CL['dur'] / 24)), 3)  # slow readings are sped up a little
    for w in W: w['start'] /= SP; w['end'] /= SP
    CX = ff(sys.argv[2][:-4] + 'mp3', 1, '-af', f'atempo={SP}'); CX = CX / np.percentile(np.abs(CX), 99.95)
    b = flt(CX, 'highpass', 75); b = b + .22 * flt(b, 'bandpass', [2600, 6500], 1) - .12 * flt(b, 'bandpass', [240, 420], 1)  # cleaner lows, clearer words
    e = np.sqrt(np.convolve(b ** 2, np.ones(900) / 900, 'same')) + 1e-4; th = np.percentile(e, 80); CX = b * np.where(e > th, (e / th) ** -.45, 1); CX = np.tanh(CX / np.percentile(np.abs(CX), 99.9) * 1.1) * .86  # even loudness
def cut(p):  # next sentence of the recorded voice: samples and word times
    global wi; ws = p.split(); q = W[wi:wi + len(ws)]; assert [norm(w['text']) for w in q] == [norm(w) for w in ws], (p, [w['text'] for w in q])
    a, b = q[0]['start'], q[-1]['end']; pa = W[wi - 1]['end'] if wi else 0; wi += len(ws); nb = W[wi]['start'] if wi < len(W) else len(CX) / SR
    a0 = max(a - .07, (a + pa) / 2, 0); b0 = min(b + .16, b + (nb - b) * .6); x = CX[int(a0 * SR):int(b0 * SR)].copy(); f = 260; x[:f] *= np.linspace(0, 1, f); x[-f * 3:] *= np.linspace(1, 0, f * 3); return np.clip(x, -1, 1), [(w['start'] - a0, w['end'] - a0) for w in q]
def shift(x, k):  # a character's voice: higher or lower, same length
    r = 2 ** (k / 12); p = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'asetrate={int(SR * r)},aresample={SR},atempo={1 / r:.5f}', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], input=x.astype('float32').tobytes(), capture_output=True, check=True).stdout; y = np.frombuffer(p, 'float32').astype(float); return np.pad(y, (0, max(0, len(x) - len(y))))[:len(x)]
t = .12; words = []; lines = []; clips = []
for L in story['lines']:
    P = [p.strip() for p in re.findall(S, L['t'])]; C = [p.strip() for p in re.findall(S, L.get('cap', L['t']))]; a = t; r = L.get('fx') == 'radio'
    for i, (p, c) in enumerate(zip(P, C, strict=True)):
        cw = c.split()
        if CL:
            x, wt = cut(p); assert len(cw) == len(wt), (c, p)
            if L.get('pitch'): x = shift(x, L['pitch'])
            clips.append((t, x))
            for k, w in enumerate(cw): words.append(dict(w=w, a=t + wt[k][0], b=t + (wt[k + 1][0] if k + 1 < len(cw) else wt[k][1]), line=len(lines), s=i, r=r))
            t += len(x) / SR
        else:
            for w in cw: d = (len(re.sub(r'\W', '', w)) + 1.6) / 17; words.append(dict(w=w, a=t, b=t + d, line=len(lines), s=i, r=r)); t += d
        t += .12 if i < len(P) - 1 else 0
    lines.append(dict(L, a=a, b=t)); t += L['gap']
T = t + .25; N = int(T * SR); vo = np.zeros(N); fx = np.zeros((N, 2)); amb = np.zeros((N, 2)); LIB = json.load(open(H + '/sfx/list.json')); HAVE = {}; TURN = {}
for a, x in clips: i = int(a * SR); vo[i:i + len(x)] += x[:N - i]
ALIAS = dict(night='crickets', birds='bird', crowd='chatter', party='toyhorn')
def play(name, at, g=1., buf=fx):
    K = LIB[ALIAS.get(name, name)]; f = K['files'][TURN.get(name, 0) % len(K['files'])]; TURN[name] = TURN.get(name, 0) + 1
    if f['f'] not in HAVE: HAVE[f['f']] = ff(f'{H}/sfx/{f["f"]}', 2)
    x = HAVE[f['f']] * K.get('g', .5) * g; i = int((at - f.get('at', 0)) * SR)
    if i < 0: x = x[-i:]; i = 0
    x = x[:max(0, N - i)]; p = rng.uniform(-.22, .22); buf[i:i + len(x)] += x * [1 - max(0, p), 1 + min(0, p)]
hits = []; end = lines[-1]['b']; parts = []; duck = np.ones(N)
for i, L in enumerate(lines):
    a, b = L['a'], L['b']; nxt = lines[i + 1]['a'] if i + 1 < len(lines) else T
    if L.get('hit'): hits.append(a); play('hit', a); play('riser', a, .7) if a > 1.2 else 0
    if L.get('quiet'): duck[int((b - .9) * SR):int((nxt - .05) * SR)] = .1
    for s in L.get('sfx', []): play(s[0], a + (b - a) * s[1], s[2] if len(s) > 2 else 1.)
    if L.get('mus') and (not parts or parts[-1][1] != L['mus']): parts.append((max(0, a - .04) if i else 0., L['mus']))
i = 0
while i < len(lines):  # background sounds run through neighbouring lines without a gap
    k = lines[i].get('amb'); j = i; k = ALIAS.get(k, k)
    while j + 1 < len(lines) and lines[j + 1].get('amb') == lines[i].get('amb'): j += 1
    if k:
        a, b = lines[i]['a'] - .05 if i else 0, lines[j + 1]['a'] if j + 1 < len(lines) else T; K = LIB[k]; x = ff(f'{H}/sfx/{K["files"][0]["f"]}', 2) * K.get('g', .25); n = int((b - a) * SR); y = np.zeros((n, 2)); F = min(len(x) // 3, SR // 2); q = 0; w = np.linspace(0, 1, F)[:, None]; z = x.copy(); z[:F] *= w; z[-F:] *= w[::-1]
        while q < n: m = min(len(z), n - q); y[q:q + m] += z[:m]; q += len(z) - F
        f = min(n // 2, int(.12 * SR)); y[:f] *= np.linspace(0, 1, f)[:, None]; y[-f:] *= np.linspace(1, 0, f)[:, None]; s = int(a * SR); amb[s:s + n] += y[:N - s]
    i = j + 1
if not parts or parts[0][0] > .3: parts.insert(0, (0., 'play'))
mu = music.score(parts, end, T, NAME)
for (a, m), b in zip(parts, [p[0] for p in parts[1:]] + [T]):  # every part equally loud, gentle ones a little softer
    s = slice(int(a * SR), int(b * SR)); r = np.sqrt((mu[s] ** 2).mean() + 1e-12); g = 0 if m == 'stop' else .092 * {'warm': .8, 'sad': .75, 'lullaby': .75, 'magic': .8, 'space': .8, 'epic': 1.08, 'party': 1.08}.get(m, 1) / max(r, 1e-4); mu[s] *= min(g, 40)
duck = np.convolve(np.pad(duck, 3000, 'edge'), np.ones(6001) / 6001, 'valid')[:N]; mu *= duck[:, None]
env = np.sqrt(np.convolve(vo ** 2, np.ones(3000) / 3000, 'same')); env = np.convolve(np.pad(env, (0, 5000), 'edge'), np.ones(5001) / 5001, 'valid')[:N]; talk = np.clip(env / .07, 0, 1)[:, None]
mu = flt(mu, 'highpass', 45); mid = flt(mu, 'bandpass', [900, 4200], 1); bed = mu * (1 - .42 * talk) - mid * .35 * talk  # the music makes room for the words
mix = vo[:, None] * 1. + bed * 1.05 + fx * (1 - .28 * talk) + amb * (1 - .3 * talk)
f = int(.012 * SR); mix[:f] *= np.linspace(0, 1, f)[:, None]; f = int(.05 * SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]
pk = np.abs(mix).max(); mix = np.where(np.abs(mix) > .8, np.sign(mix) * (.8 + .2 * np.tanh((np.abs(mix) - .8) / .2)), mix); wavfile.write(f'{out}/mix.wav', SR, (mix * .93 * 32767).astype('int16'))
hop = SR // 30; q = vo if CL else 0 * vo; lv = [float(np.sqrt((q[i * hop:(i + 1) * hop] ** 2).mean() or 0)) for i in range(int(T * 30))]; m = np.percentile([v for v in lv if v > .02] or [1], 90); lv = [round(min(1, v / m), 3) for v in lv]
json.dump(dict(T=T, words=words, lines=lines, hits=hits, level=lv), open(f'{out}/timing.json', 'w')); rms = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9); sp = np.abs(vo) > .02 if CL else np.ones(N, bool)
print(NAME, 'T', round(T, 2), '| voice', round(rms(vo[sp]), 1), 'music under it', round(rms(bed[sp]), 1), 'music alone', round(rms(bed[~sp]), 1) if CL else '', 'effects', round(rms(fx[np.abs(fx).max(1) > .01]), 1) if np.abs(fx).max() > .01 else '-', 'peak', round(pk, 2), '|', ' '.join(f'{a:.1f}:{m}' for a, m in parts))
