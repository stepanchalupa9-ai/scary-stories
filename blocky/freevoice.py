"""Free narrator (Kokoro 82M, Apache 2.0, runs here, no credits): WORK/venv/bin/python freevoice.py WORK NAME...
Writes voices/NAME.mp3 and voices/NAME.json in the same form as the ElevenLabs recordings (voice, words with times, dur, prompt). Existing files are kept. FORCE=1 makes them again.
The two voices alternate in posting order (chosen by the owner on 25 Dec 2026). Reads line by line, then Whisper gives the word times."""
import json, os, re, subprocess, sys
os.environ['HF_HUB_DISABLE_XET'] = '1'
import numpy as np
from kokoro_onnx import Kokoro
from faster_whisper import WhisperModel
from scipy.signal import resample_poly
from plan import plan
V = [('am_michael', 1.06), ('am_fenrir', .97)]; H = os.path.dirname(os.path.abspath(__file__)); W = sys.argv[1]; k = Kokoro(W + '/kokoro/kokoro-v1.0.onnx', W + '/kokoro/voices-v1.0.bin'); nz = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())
P = lambda **a: WhisperModel('base.en', device='cpu', compute_type='int8', cpu_threads=int(os.environ.get('THREADS', 4)), **a)
try: m = P(local_files_only=True)
except Exception: m = P()
SAY = json.load(open(H + '/say-as.json')) if os.path.exists(H + '/say-as.json') else {}  # text the model should read instead of a line it reads wrong: {"NAME": {"line number": "text"}}; the captions keep the original
for n in sys.argv[2:]:
    o = f'{H}/voices/{n}'
    if os.path.exists(o + '.json') and not os.environ.get('FORCE'): continue
    v, sp = V[plan.index(n) % 2]; parts, words, t, bad = [], [], 0, []; L = json.load(open(f'{H}/episodes/{n}.json'))['lines']
    for i, l in enumerate(L):
        a, sr = k.create(SAY.get(n, {}).get(str(i), l['t']), voice=v, speed=sp, lang='en-us'); a = np.asarray(a, 'float32'); e = np.convolve(np.abs(a), np.ones(240) / 240, 'same'); q = np.where(e > e.max() * .03)[0]; a = a[max(0, q[0] - 480):q[-1] + 1200]; d = len(a) / sr; T = l['t'].split()
        h = [w for s in m.transcribe(resample_poly(np.pad(a, 12000), 2, 3).astype('float32'), word_timestamps=True, beam_size=5)[0] for w in s.words]
        if [nz(w.word) for w in h] == [nz(w) for w in T]: q = [(max(0, w.start - .5), min(max(.05, w.end - .5), d)) for w in h]
        else:  # heard differently: word times from the word lengths; look at these lines
            bad.append(f"{i}: {l['t']} | {' '.join(w.word.strip() for w in h)}"); c = np.cumsum([0] + [len(nz(w)) + 1.5 + 3 * w.endswith(('.', ',', '!', '?')) for w in T]); q = [(c[j] / c[-1] * d, c[j + 1] / c[-1] * d - .02) for j in range(len(T))]
        words += [{'text': w, 'type': 'word', 'start': round(float(t + x), 3), 'end': round(float(t + y), 3)} for w, (x, y) in zip(T, q)]; parts += [a, np.zeros(int(sr * .4), 'float32')]; t += d + int(sr * .4) / sr
    x = np.concatenate(parts); subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-b:a', '192k', o + '.mp3'], input=(x / np.abs(x).max() * .9).astype('float32').tobytes(), check=True)
    json.dump({'voice': 'kokoro:' + v, 'words': words, 'dur': round(t, 2), 'prompt': '\n\n'.join(l['t'] for l in L)}, open(o + '.json', 'w')); print(n, v, round(t, 1), 's', *('\n   ' + b for b in bad), flush=True)
