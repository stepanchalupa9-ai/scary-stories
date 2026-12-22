"""Narration, word timing, sound design. python sound.py story.json voice.onnx OUTDIR
With a recorded voice: python sound.py story.json CLIP.json OUTDIR (CLIP.json: ElevenLabs words with start and end, next to CLIP.mp3)"""
import sys, json, numpy as np, re
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly, stft, istft
from scipy.io import wavfile
story = json.load(open(sys.argv[1])); out = sys.argv[3]; __import__("os").makedirs(out, exist_ok=True); SR = 44100; rng = np.random.default_rng(3)
CL = json.load(open(sys.argv[2])) if sys.argv[2].endswith('.json') else None
if CL:
    import subprocess; W = [w for w in CL['words'] if w['type'] == 'word']; wi = 0; SP = round(min(1.15, max(1, CL['dur'] / 24)), 3)  # slow readings are sped up a little
    for w in W: w['start'] /= SP; w['end'] /= SP
    CX = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[2][:-4] + 'mp3', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-af', f'atempo={SP}', '-'], capture_output=True, check=True).stdout, 'float32').astype(float); CX = CX / np.percentile(np.abs(CX), 99.95)
else: from piper_tts import PiperVoice, SynthesisConfig; V = PiperVoice.load(sys.argv[2])
norm = lambda s: re.sub(r"[^a-z0-9]", '', s.lower())
def cut(p):  # next sentence of the recorded voice: samples and word times
    global wi; ws = p.split(); q = W[wi:wi + len(ws)]; assert [norm(w['text']) for w in q] == [norm(w) for w in ws], (p, [w['text'] for w in q])
    a, b = q[0]['start'], q[-1]['end']; pa = W[wi - 1]['end'] if wi else 0; wi += len(ws); nb = W[wi]['start'] if wi < len(W) else len(CX) / SR
    a0 = max(a - .07, (a + pa) / 2, 0); b0 = min(b + .16, b + (nb - b) * .6); x = CX[int(a0 * SR):int(b0 * SR)].copy(); f = 260; x[:f] *= np.linspace(0, 1, f); x[-f * 3:] *= np.linspace(1, 0, f * 3); return np.clip(x, -1, 1), [(w['start'] - a0, w['end'] - a0) for w in q]
def bp(x, lo, hi, o=2):
    return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, fs=SR, output='sos'), x)
def say(t, slow):
    x = np.concatenate([c.audio_int16_array for c in V.synthesize(t, SynthesisConfig(length_scale=slow, noise_scale=.6))]).astype(float) / 32768
    x = resample_poly(x, SR, V.config.sample_rate); e = np.convolve(np.abs(x), np.ones(400) / 400, 'same'); k = np.where(e > .012)[0]
    x = x[max(0, k[0] - 500):k[-1] + 1800]; f = 300; x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f); return x / np.abs(x).max()
def whisper(x):  # keep the spectral envelope, replace pitch with noise
    f, t, Z = stft(x, SR, nperseg=1024, noverlap=768); m = np.abs(Z); k = np.ones(9) / 9
    env = np.apply_along_axis(lambda c: np.convolve(c, k, 'same'), 0, m) * (1 + f[:, None] / 1500)
    y = istft(env * np.exp(2j * np.pi * rng.random(Z.shape)), SR, nperseg=1024, noverlap=768)[1]; y = np.pad(y, (0, max(0, len(x) - len(y))))[:len(x)]
    y = y / np.abs(y).max() + .22 * x; y = np.tanh(3 * bp(y, 420, 3600)) ; return y / np.abs(y).max()
t = .12; words = []; lines = []; clips = []
for L in story['lines']:
    parts = re.findall(r"[^.!?]+[.!?]+", L['t'].replace('A M', 'A_M')) ; parts = [p.replace('A_M', 'A M').strip() for p in parts]
    caps = [p.replace('\0', 'A.M.').strip() for p in re.findall(r"[^.!?]+[.!?]+", L.get('cap', L['t']).replace('A.M.', '\0'))]
    start = t; r = L.get('fx') == 'radio'
    for i, (p, c) in enumerate(zip(parts, caps, strict=True)):
        if CL: x, wt = cut(p); d = len(x) / SR; y = .85 * bp(x, 220, 5200) + .15 * x; clips.append((t, y * np.sqrt((x ** 2).mean() / (y ** 2).mean()) if r else x, r))
        else: x = say(p, 1.16 if r else .98); d = len(x) / SR; clips.append((t, whisper(x) if r else x, r))
        if CL:
            cw = c.split(); assert len(cw) == len(wt), (c, p)
            for k, w in enumerate(cw): words.append(dict(w=w, a=t + wt[k][0], b=t + (wt[k + 1][0] if k + 1 < len(cw) else wt[k][1]), line=len(lines), s=i, r=r))
            t += d + (.12 if i < len(parts) - 1 else 0); continue
        ws = c.split(); wt = [len(re.sub(r'\W', '', w)) + 1.6 + (1.5 if w[-1] in ',' else 0) for w in ws]; a = t
        for w, k in zip(ws, wt): b = a + (d - .06) * k / sum(wt); words.append(dict(w=w, a=a, b=b, line=len(lines), s=i, r=r)); a = b
        t += d + (.2 if i < len(parts) - 1 else 0)
    lines.append(dict(L, a=start, b=t)); t += L['gap']
T = t + .25; N = int(T * SR); tt = np.arange(N) / SR; vo = np.zeros(N); rad = np.zeros(N); fx = np.zeros(N); wet = np.zeros(N)
def add(buf, at, x, g=1):
    i = max(0, int(at * SR)); x = x[:max(0, N - i)]; buf[i:i + len(x)] += g * x
for at, x, r in clips: add(rad if r else vo, at, x, .8 if CL or not r else .5)
E = lambda d, k: np.exp(-np.arange(int(d * SR)) / SR * k)
def tone(f, d): return np.sin(2 * np.pi * np.cumsum(np.broadcast_to(f, int(d * SR))) / SR)
def boom(): d = 1.8; return tone(34 + 60 * E(d, 9), d) * E(d, 2.6) + .5 * lp(rng.normal(size=int(d * SR)), 220) * E(d, 7)
def step(): d = .3; return tone(70 + 50 * E(d, 30), d) * E(d, 20) + .8 * lp(rng.normal(size=int(d * SR)), 500) * E(d, 40)
def stat(d): return bp(rng.normal(size=int(d * SR)), 900, 5200) * (.5 + .5 * (np.repeat(rng.random(int(d * 40) + 2), SR // 40)[:int(d * SR)] > .35))
def creak(d=.9):
    n = int(d * SR); f = 90 + 70 * np.sin(np.linspace(0, 3.2, n)) + 14 * np.interp(np.arange(n), np.linspace(0, n, 30), rng.normal(size=30))
    s = (np.cumsum(f) / SR % 1 < .06) * 1.; y = sum(bp(s, c * .94, c * 1.06) for c in (640, 1130, 1870)); return y / np.abs(y).max() * np.sin(np.linspace(0, np.pi, n))
def riser(d): n = int(d * SR); u = np.linspace(0, 1, n); return (bp(rng.normal(size=n), 500, 3000) * .5 + tone(180 + 500 * u ** 2, d) * .15 + tone(191 + 540 * u ** 2, d) * .15) * u ** 3
def scream(d=1.0):  # distant, broken up by the speaker: synthetic wail
    n = int(d * SR); u = np.linspace(0, 1, n); f = 820 + 260 * np.sin(np.pi * u) + 25 * np.sin(2 * np.pi * 7 * u * d) + 30 * np.interp(np.arange(n), np.linspace(0, n, 60), rng.normal(size=60))
    y = sum(tone(f * k, d) / k for k in (1, 2, 3)) ; return np.tanh(3 * bp(y + .5 * rng.normal(size=n), 700, 3600)) * np.sin(np.pi * u) ** .5
def pop(): d = .28; return (tone(260 + 900 * np.linspace(0, 1, int(d * SR)) ** .5, d) * E(d, 16) + .5 * bp(rng.normal(size=int(d * SR)), 1500, 7000) * E(d, 34)) * .8
def sneeze(): d = .42; e = np.sin(np.linspace(0, np.pi, int(d * SR))) ** .6; return (bp(rng.normal(size=int(d * SR)), 900, 6500) * 1.4 + .25 * tone(420 - 200 * np.linspace(0, 1, int(d * SR)), d)) * e * E(d, 5)
def knock(): d = .22; return (tone(150 + 60 * E(d, 40), d) * E(d, 26) + .9 * bp(rng.normal(size=int(d * SR)), 250, 1600) * E(d, 60)) * 1.3
def whoosh(): d = .9; u = np.linspace(0, 1, int(d * SR)); return bp(rng.normal(size=int(d * SR)), 300, 2600) * np.sin(np.pi * u) ** 2 * .9
def grow(): d = .7; u = np.linspace(0, 1, int(d * SR)); return tone(120 + 380 * u ** 1.5 + 14 * np.sin(2 * np.pi * 13 * u), d) * np.sin(np.pi * u) ** .5 * .5
def stone(): d = .8; return bp(rng.normal(size=int(d * SR)), 90, 900) * (np.repeat(rng.random(int(d * 30) + 2), SR // 30)[:int(d * SR)] > .4) * E(d, 2.5) * 1.6
MOOD = story.get('mood', 'horror')
# music box: Brahms' lullaby (public domain), slow and slightly flat
beat = .62; tune = [(64,.5),(64,.5),(67,2),(64,.5),(64,.5),(67,2),(64,.5),(67,.5),(72,1),(71,1),(69,1),(69,.5),(67,1.5),(62,.5),(64,.5),(65,1),(62,1),(62,.5),(64,.5),(65,2)]; m = 0
while m < T and MOOD == 'horror':
    for n, d in tune:
        f = 440 * 2 ** ((n + 12 - 69) / 12) * (1 + rng.normal() * .0025) * .985; k = 1.6; y = (tone(f, k) + .35 * tone(f * 2.76, k) * E(k, 9) + .15 * tone(f * 5.4, k) * E(k, 18)) * E(k, 3.2); add(wet, m + rng.normal() * .012, y, .07); m += d * beat
drone = (np.sin(2*np.pi*41*tt) + .8*np.sin(2*np.pi*43.3*tt) + .45*np.sin(2*np.pi*82.6*tt)*(1+np.sin(.9*tt)) + .25*np.sin(2*np.pi*116*tt)*(1+np.sin(.53*tt))) * .05 * (.7 + .5 * tt / T)
if MOOD == 'blocky':  # original plucked loop, A minor, 104 bpm
    drone *= .12; bt = 60 / 104; hz = lambda n: 440 * 2 ** ((n - 69) / 12)
    ch = [(57, 60, 64), (53, 57, 60), (60, 64, 67), (52, 56, 59)]; pat = [0, 1, 2, 1, 0, 2, 1, 2]
    for k in range(int(T / (bt / 2)) + 1):
        c = ch[(k // 8) % 4]; a0 = k * bt / 2; f = hz(c[pat[k % 8]] + 12); d = .55
        add(wet, a0, (tone(f, d) + .3 * tone(f * 3.93, d) * E(d, 22)) * E(d, 8), .13)
        if k % 4 in (0, 3): d = .5; f = hz(c[0] - 12); add(fx, a0, np.tanh(2 * tone(f, d)) * E(d, 6), .08)
        if k % 4 == 0: add(fx, a0, step(), .16)
        if k % 2: add(fx, a0, bp(rng.normal(size=int(.05 * SR)), 6000, 14000) * E(.05, 90), .05)
room = lp(rng.normal(size=N), 260) * .05; duck = np.ones(N); hits = []
for i, L in enumerate(lines):
    a, b = L['a'], L['b']; nxt = lines[i + 1]['a'] if i + 1 < len(lines) else T
    if L.get('fx') == 'radio' and not CL: add(fx, a - .2, stat(b - a + .4), .055); add(fx, a - .2, stat(.09), .25); add(fx, b + .08, stat(.07), .2)
    if L.get('hit'): add(fx, a - .03, boom(), .55); hits.append(a); add(fx, a - 1.0, riser(.97), .3)
    if L['t'].startswith('Then') and MOOD == 'horror': add(fx, b - .45, scream(1.15), .17); add(fx, b - .45, stat(1.15), .07)
    if L.get('quiet'): s = b - .1; duck[int((s - 1.6) * SR):int((s + .6) * SR)] = .12
    if L.get('creak'): add(wet, b - .1, creak(.75), .3)
    if L.get('slam'): add(wet, b - .5, step(), 1.); add(fx, b - .5, boom(), .4); hits.append(b - .5)
    for k, at in L.get('sfx', []): add(fx if k == 'sneeze' else wet, a + (b - a) * at, {'pop': pop, 'sneeze': sneeze, 'step': step, 'boom': boom, 'creak': creak, 'knock': knock, 'whoosh': whoosh, 'grow': grow, 'stone': stone, 'riser': lambda: riser(1.2)}[k](), {'sneeze': .5}.get(k, .55))
    if L.get('steps'): [add(wet, a + .3 + k * .46, step(), .28 + .07 * k) for k in range(6)]
for k in np.arange(0, T if MOOD == 'horror' else 0, .92): add(fx, k, step(), .10 * (.4 + k / T)); add(fx, k + .24, step(), .07 * (.4 + k / T))
duck = np.convolve(duck, np.ones(6000) / 6000, 'same')
ir = rng.normal(size=int(1.9 * SR)) * E(1.9, 3.4); ir = lp(ir, 3800); ir /= np.sqrt((ir ** 2).sum()); rv = lambda x: fftconvolve(x, ir)[:N]
dry = MOOD == 'blocky'; voice = vo + rad if dry else vo + .10 * rv(vo) + rad + .16 * rv(rad);  # no echo on the voice or effects in the blocky videos
env = np.convolve(np.abs(vo + rad), np.ones(5000) / 5000, 'same'); side = 1 - .45 * np.clip(env / .08, 0, 1)
bed = ((.8 * wet if dry else .55 * wet + .75 * rv(wet)) + drone + room) * duck * side + fx * (.4 + .6 * duck)
def st(x, s):
    if dry: return 0 * x
    ir2 = lp(np.random.default_rng(s).normal(size=8000) * E(8000 / SR, 30), 5000); return fftconvolve(x, ir2 / np.sqrt((ir2 ** 2).sum()))[:N]
mix = np.stack([voice + .6 * bed + .25 * st(bed, 1), voice + .6 * bed + .25 * st(bed, 2)], 1); f = int(.03 * SR); mix[:f] *= np.linspace(0, 1, f)[:, None]; mix[-f:] *= np.linspace(1, 0, f)[:, None]
mix = np.tanh(mix * 1.25); wavfile.write(f'{out}/mix.wav', SR, (mix / np.abs(mix).max() * .93 * 32767).astype('int16'))
hop = SR // 30; r2 = np.abs(rad) + .5 * np.abs(sum([np.zeros(N)])); lv = [float(np.sqrt((r2[i*hop:(i+1)*hop] ** 2).mean() or 0)) for i in range(int(T * 30))]
json.dump(dict(T=T, words=words, lines=lines, hits=hits, level=lv), open(f'{out}/timing.json', 'w'))
rms = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9); sp = np.abs(vo) > .02
print('T', round(T, 2), '| voice', round(rms(voice[sp]), 1), 'bed under voice', round(rms(bed[sp]), 1), 'radio', round(rms(rad[np.abs(rad) > .01]), 1)); [print(round(l['a'], 2), round(l['b'], 2), l['shot'], l['t']) for l in lines]
