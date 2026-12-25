"""Original music for one video, played by sampled instruments (FluidSynth + FluidR3 GM, MIT licence).
score(parts, end, T, seed) -> float array (N, 2) at 44100 Hz. parts = [(start second, mood)]: the first beat of every part falls exactly on its start.
Every seed (video name) gets its own key, chords, tune and instruments. Moods: see MOODS; 'stop' is silence."""
import os, random, re, struct, subprocess, tempfile
import numpy as np
SR = 44100; FONT = next((p for p in ('/usr/share/sounds/sf2/FluidR3_GM.sf2', '/usr/share/soundfonts/FluidR3_GM.sf2') if os.path.exists(p)), None)
MAJ, MIN = [0, 2, 4, 5, 7, 9, 11], [0, 2, 3, 5, 7, 8, 10]
Q = {'': (0, 4, 7), 'm': (0, 3, 7), '7': (0, 4, 7, 10), 'm7': (0, 3, 7, 10), 'M7': (0, 4, 7, 11), '9': (0, 4, 7, 14), '6': (0, 4, 7, 9), 'm6': (0, 3, 7, 9), 'd': (0, 3, 6, 9), 's': (0, 5, 7), '5': (0, 7, 12)}
def ch(s):  # "0 5m 9m7 7:7 10" -> [(root, notes)]
    return [(int(r), Q[q]) for r, q in (re.fullmatch(r'(\d+):?(.*)', c).groups() for c in s.split())]
# bass/comp/arp: (instruments, 16 step pattern per bar, lowest note, loudness, length in steps); pattern: X loud, x normal, o soft, 5 = the fifth, 8 = the octave
MOODS = {
 'play': dict(bpm=116, prog=['0 9:7 2:7 7:7', '0 0 5 7:7', '0 4:7 9m 2:7', '0 5 0 7:7', '0 9m 2m 7:7'], bass=([58, 32, 45], ['X.......5.......', 'X.....x.5...x...'], 36, 84, 2.2), comp=([45, 24, 12], ['....x.......x...', '..x...x...x...x.', '....x..x....x...'], 60, 62, 1.5),
  mel=([13, 71, 78, 12], 72, 70), drums={36: ['X.......x.......', 'X.....x.x.......'], 37: ['....x.......x...'], 39: ['....o.......o...', '................'], 70: ['o.x.o.x.o.x.o.x.'], 76: ['..............x.', '......x.........']}, swing=.12),
 'sneaky': dict(bpm=102, minor=1, prog=['0m 0m 5m 7:7', '0m 8 7:7 0m', '0m 1 7:7 0m', '0m 10 8 7:7'], bass=([45, 32], ['X...x...5...x...', 'X...8...5...x...'], 36, 82, 1.6), comp=([45, 11], ['......x.......x.', '....x.......x...'], 58, 54, 1.2),
  mel=([70, 71, 8, 11], 62, 66), drums={37: ['....x.......x..o'], 42: ['x..ox..ox..ox..o', '....x..o....x..o'], 81: ['X...............'], 77: ['..........x.....', '..............xx']}, swing=.22),
 'tense': dict(bpm=126, minor=1, prog=['0:5 0:5 8 7', '0:5 1 0:5 1', '0m 0m 8 8', '0:5 3 5m 7'], bass=([43, 42], ['X.xxX.xxX.xxX.xx', 'X.x.X.x.X.x.X.xx'], 36, 76, .9), pad=([44], 60, 58), arp=([45], ['x.x.x.x.x.x.x.x.'], 60, 48, .8), drums={76: ['x.o.x.o.x.o.x.o.'], 41: ['X.......X.....x.', 'X.....x.X.......']}, taiko='X.....x.........', rise=1),
 'epic': dict(bpm=124, prog=['9m 5 0 7', '0 7 9m 5', '9m 7 5 7', '0 10 5 0'], bass=([43], ['X..x..x.X..x..x.'], 36, 88, 1.2), pad=([61, 60], 55, 74), arp=([48], ['X.xxx.xxX.xxx.xx'], 60, 74, .9), mel=([56, 60], 67, 76), drums={36: ['X.......X.......'], 38: ['....X..o....X.oo'], 49: ['................']}, taiko='X..x..x.X...x.x.', crash=1),
 'warm': dict(bpm=84, prog=['0:9 7 9m7 5:M7', '5 7 4m 9m', '0 4m 5 5m', '5:M7 0 2m7 7:s'], bass=([32], ['X...............', 'X.......5.......'], 36, 62, 9), pad=([49], 60, 46), arp=([0, 0, 24], ['x.x.x.x.x.x.x.x.', 'x...x.x.x...x.x.'], 60, 60, 5), mel=([9, 40, 73], 76, 54), drums={}),
 'sad': dict(bpm=70, prog=['9m 5 0 7', '9m 2m 5 4', '5 4m 2m 4'], bass=([32], ['X...............'], 36, 52, 14), pad=([49], 57, 42), arp=([0], ['x...x...x...x...', 'x...x...x.......'], 60, 54, 6), mel=([42, 68], 64, 56), drums={}),
 'magic': dict(bpm=100, prog=['0:M7 2 0:M7 2', '0 8 10 0', '0:9 4 5:M7 5m'], bass=([32], ['X.......x.......'], 36, 56, 7), pad=([52, 49], 60, 50), arp=([8, 46], ['xxxxxxxxxxxxxxxx', 'x.xxx.xxx.xxx.xx'], 72, 52, 3), mel=([9], 84, 54), drums={81: ['X...............']}),
 'fun': dict(bpm=122, prog=['0 5 7 5', '0 7 9m 5', '0 0 5 7', '0 9m 5 7'], bass=([33, 32], ['X.....x.5...x...', 'X..x..x.X..x..x.'], 36, 84, 2), comp=([24, 25], ['X..xx.x.X..xx.x.', 'x.x..xx.x.x..xx.'], 64, 60, 2), mel=([78, 79, 13], 76, 64), drums={36: ['X.......X.......', 'X.....x.X.......'], 39: ['....X.......X...'], 54: ['x.o.x.o.x.o.x.o.'], 42: ['..x...x...x...x.']}),
 'party': dict(bpm=128, prog=['0 7 9m 5', '9m 5 0 7', '0 5 9m 7'], bass=([38, 33], ['x.x8x.x8x.x8x.x8', '..x...x...x...x.'], 36, 86, 1.4), comp=([61, 0], ['X..X..X...X.X...', 'X..x..x.X..x..x.'], 60, 74, 1.6), arp=([13], ['x.x.x.x.x.x.x.x.'], 72, 50, 1), mel=([56, 80], 72, 66), drums={36: ['X...X...X...X...'], 39: ['....X.......X...'], 46: ['..x...x...x...x.'], 42: ['x.x.x.x.x.x.x.x.']}, crash=1),
 'march': dict(bpm=116, prog=['0 0 7 7', '0 5 7 0', '0 7 5 7'], bass=([58], ['X...5...X...5...'], 34, 92, 2), comp=([61], ['..x...x...x...x.'], 58, 60, 1.2), mel=([72, 56], 79, 72), drums={38: ['X.xxx.xxX.xxxxxx', 'X...x.xxX...x.xx'], 36: ['X...X...X...X...'], 49: ['................']}, crash=1),
 'space': dict(bpm=96, minor=1, prog=['0m 8 3 10', '0m 5 0m 5', '0m 2 8 7'], bass=([38, 39], ['X.....x.X.......'], 33, 72, 4), pad=([89, 91], 60, 60), arp=([88, 11], ['x.xx.xx.x.xx.xx.', 'x..x..x.x..x..x.'], 72, 50, 2), mel=([80], 76, 44), drums={36: ['X.........x.....'], 42: ['..x...x...x...x.']}),
 'island': dict(bpm=112, prog=['0 5 7 0', '0 9m 5 7', '0 5 0 7'], bass=([32], ['X.....5.x..x....'], 36, 80, 2.4), comp=([24], ['..x...x...x...x.', '..xx..xx..xx..xx'], 64, 56, 1.2), mel=([114, 12], 72, 76), drums={36: ['X.......X.......'], 37: ['x..x..x...x.x...'], 70: ['x.xxx.xxx.xxx.xx'], 62: ['......x.......xx']}),
 'west': dict(bpm=108, minor=1, prog=['0m 0m 3 10', '0m 5m 0m 7'], bass=([32], ['X.......5.......'], 36, 82, 3), comp=([105, 25], ['..x.x...x.x.x...', 'x.xx..x.x.xx..x.'], 60, 60, 1.2), mel=([78], 79, 62), drums={76: ['x..xx..xx..xx..x'], 37: ['....x.......x...']}),
 'spooky': dict(bpm=98, minor=1, prog=['0m 0m 1 0m', '0m 6:d 0m 7:7', '0m 8 1 7:7'], bass=([45, 58], ['X.......5.......', 'X...5...X...5...'], 36, 80, 2), comp=([11], ['....x.......x...'], 60, 50, 3), arp=([8], ['x..x..x.x..x..x.'], 72, 44, 2), mel=([70, 53], 60, 62), drums={37: ['....x.......x...'], 58: ['................']}),
 'lullaby': dict(bpm=76, prog=['0 5 0 7:7', '0 9m 5 7'], bass=([32], ['X.......x.......'], 36, 44, 7), arp=([10, 46], ['x...x...x...x...', 'x.x.x.x.x.x.x.x.'], 72, 56, 4), mel=([10], 84, 60), drums={}),
 'song': dict(bpm=80, prog=['0 5 9m 7', '0 4m 5 7:s', '9m 5 0 7'], bass=([32], ['X.......5.......'], 36, 56, 9), pad=([49], 57, 40), arp=([0, 46], ['x.x.x.x.x.x.x.x.'], 60, 54, 5), mel=([53], 74, 96), drums={}),  # a girl sings
 'dance': dict(bpm=104, prog=['0:6 9:7 2m7 7:7', '0:6 0:6 5:6 7:7', '0:6 4:7 9:7 2:7'], bass=([32], ['X.......5.......', 'X...3...5...6...'.replace('3', 'x').replace('6', 'x')], 36, 80, 3.4), comp=([0], ['....x.......x...', '....x..x....x...'], 60, 62, 1.4), mel=([71, 66], 72, 82), drums={42: ['x...x.ox..x.x.ox'], 38: ['....o.......o...'], 36: ['o.......o.......']}, swing=.3),  # an old record
}
RHY = ['x...x...x.x.x...', 'x.x.x...x...x...', '..x.x.x.x...x.x.', 'x..x..x.x.......', 'x...x.x.x.......', 'x.xx..x.x...x...', '....x.x.x.x.x...', 'x.......x.x.x...']; SLOW = ['x.......x...x...', 'x...........x...', 'x.......x.......', '....x...x.......']
VEL = {'X': 1.18, 'x': 1., 'o': .62, '5': 1., '8': 1.}
def tune(parts, end, T, seed):
    R = random.Random(seed); ev = []; key = R.choice([0, 2, 3, 5, 7, -2, -3]); used = {}
    now = [0, 0.]; seen = {}
    def chan(p, pan=64):  # one channel per instrument; the one that has been silent for longest makes room
        if p not in used:
            t = 0
            if len(used) < 15: c = len(used); c += c >= 9
            else: q = min(used, key=lambda k: seen[k]); assert seen[q] < now[0] - 1, 'too many instruments'; c = used.pop(q); t = max(0, now[1] - .005)
            used[p] = c; ev.append((t, 0, bytes([0xC0 | c, p]))); ev.append((t, 0, bytes([0xB0 | c, 10, pan])))
        seen[p] = now[0]; return used[p]
    def note(c, t, d, n, v, lim):
        if t < 0 or t >= lim - .04: return
        t2 = min(t + d, lim); n = int(n); v = int(max(8, min(122, v * R.uniform(.93, 1.06)))); t += R.uniform(-.004, .006) if c != 9 else 0; t = max(0, t); ev.append((t, 2, bytes([0x90 | c, n, v]))); ev.append((max(t + .03, t2), 1, bytes([0x80 | c, n, 0])))
    for i, (s, mood) in enumerate(parts):
        e = parts[i + 1][0] if i + 1 < len(parts) else end; now[:] = [i, s]
        if mood == 'stop' or e - s < .2: continue
        M = MOODS[mood]; k0 = key + (0 if not M.get('minor') else (-3 if key > 2 else 9 if key < 0 else -3)); st = 60 / M['bpm'] / 4; L = max(1, round((e - s) / (st * 16))); fit = (e - s) / (L * st * 16)
        if .93 < fit < 1.07: st *= fit  # whole bars when the part is nearly that long
        bar = st * 16; prog = ch(R.choice(M['prog'])); sw = M.get('swing', 0) * st; at = lambda b, q: s + b * bar + q * st + (sw * 2 if q % 4 == 2 else sw if q % 2 else 0); nb = int((e - s) / bar) + 1; pick = lambda o: R.choice(o) if isinstance(o, list) else o
        g = lambda u: 1 if not M.get('rise') else .55 + .55 * u
        def low(n, lo):
            n = n % 12
            while n < lo: n += 12
            return n
        def chord(b, lo): r, q = prog[b % len(prog)]; return sorted(low(k0 + r + x, lo) for x in q)
        if 'bass' in M:
            P, pat, lo, v, d = M['bass']; c = chan(pick(P)); pat = pick(pat)
            for b in range(nb):
                r, _ = prog[b % len(prog)]
                for q, x in enumerate(pat):
                    if x != '.': note(c, at(b, q), d * st, low(k0 + r, lo) + {'5': -5 if low(k0 + r, lo) - 5 >= lo - 3 else 7, '8': 12}.get(x, 0), v * VEL[x] * g((at(b, q) - s) / (e - s)), e)
        if 'comp' in M:
            P, pat, lo, v, d = M['comp']; c = chan(pick(P), 84); pat = pick(pat)
            for b in range(nb):
                for q, x in enumerate(pat):
                    if x != '.':
                        for j, n in enumerate(chord(b, lo)[:4]): note(c, at(b, q) + j * .006, d * st, n, v * VEL[x] * (1 if j else .9), e)
        if 'pad' in M:
            P, lo, v = M['pad']; c = chan(pick(P), 50)
            for b in range(nb):
                for n in chord(b, lo)[:3]: note(c, at(b, 0), bar * .98, n, v * g(b / nb), e)
        if 'arp' in M:
            P, pat, lo, v, d = M['arp']; c = chan(pick(P), 76); pat = pick(pat); up = R.choice([(0, 1, 2, 3, 4, 3, 2, 1), (0, 2, 1, 3, 2, 4, 3, 5), (0, 1, 2, 4, 3, 2, 1, 2)]); j = 0
            for b in range(nb):
                C = chord(b, lo)[:3]; C = C + [n + 12 for n in C]
                for q, x in enumerate(pat):
                    if x != '.': note(c, at(b, q), d * st, C[up[j % 8] % 6], v * VEL[x] * g((at(b, q) - s) / (e - s)), e); j += 1
        if 'mel' in M:
            P, mid, v = M['mel']; c = chan(pick(P), 58); slow = M['bpm'] < 90; rh = [R.choice(SLOW if slow else RHY) for _ in range(2)]; con = [[R.choice([-2, -1, -1, 1, 1, 2]) for _ in range(8)] for _ in range(2)]; sc = [low(k0 + x, 0) % 12 for x in (MIN if M.get('minor') else MAJ)]
            deg = [n for n in range(mid - 9, mid + 12) if n % 12 in sc]
            for b in range(nb):
                if b % 4 == 3 and nb > 4: continue  # breathe
                C = [n % 12 for n in chord(b, 60)]; near = min(range(len(deg)), key=lambda z: (deg[z] % 12 not in C, abs(deg[z] - mid))); z = near; m = rh[b % 2]; h = con[b % 2]; on = [q for q, x in enumerate(m) if x != '.']
                for j, q in enumerate(on):
                    n = deg[max(0, min(len(deg) - 1, z))]; dd = ((on[j + 1] if j + 1 < len(on) else 16) - q)
                    if q % 8 == 0 and n % 12 not in C: n = min((y for y in deg if y % 12 in C), key=lambda y: abs(y - n))
                    note(c, at(b, q), min(dd, 6) * st * (.95 if slow else .7), n, v * (1.08 if q % 4 == 0 else .95), e); z += h[j % 8]
        for n, pat in M.get('drums', {}).items():
            pat = pick(pat)
            for b in range(nb):
                for q, x in enumerate(pat):
                    if x != '.': note(9, at(b, q), .1, n, 66 * VEL[x] * g((at(b, q) - s) / (e - s)), e)
        if 'taiko' in M:
            c = chan(116)
            for b in range(nb):
                for q, x in enumerate(M['taiko']):
                    if x != '.': note(c, at(b, q), .5, 45, 88 * VEL[x] * g((at(b, q) - s) / (e - s)), e)
        if M.get('crash') and i: note(9, s, 1, 49, 74, e + 2)
        if mood == 'spooky': note(9, s, 1, 58, 70, e)
        if e - s > 2.2 * bar and i + 1 < len(parts) and parts[i + 1][1] not in ('stop',) and not M.get('rise'):  # a run into the next part
            sc = [low(k0 + x, 0) % 12 for x in (MIN if M.get('minor') else MAJ)]; run = [n for n in range(67, 90) if n % 12 in sc][:6]; c = chan(46, 70)
            for j, n in enumerate(run): note(c, e - (6 - j) * .07, .3, n, 50 + j * 4, e + .3)
    last = next((MOODS[m] for s, m in reversed(parts) if m != 'stop'), None)
    if last and T - end > .3:  # the last word is followed by a short final chord
        now[:] = [len(parts) + 1, end]; k0 = key; lim = T; soft = last['bpm'] < 90; P = [(0, 60, 62)] if soft else [(45, 60, 92), (9, 72, 66)]
        for p, lo, v in P:
            for x in (0, 4, 7, 12): note(chan(p), end + .02, .5 if soft else .16, lo + (k0 + x) % 12 + (12 if x == 12 else 0), v, lim)
        note(chan(32), end + .02, .3, 36 + k0 % 12, 88 if not soft else 60, lim)
        if not soft: note(9, end + .02, .1, 36, 70, lim); note(9, end + .02, .1, 76, 52, lim)
    return ev
def midi(ev, T):
    ev = sorted(ev, key=lambda x: (round(x[0], 4), x[1])); o = b'\0\xff\x51\x03\x07\xa1\x20'; last = 0
    for t, _, b in ev + [(T + .5, 3, None)]:
        d = max(0, round(t * 1920) - last); last += d; v = [d & 127]; d >>= 7
        while d: v.append(d & 127 | 128); d >>= 7
        o += bytes(reversed(v)) + (b if b else b'\xff\x2f\0')
    return b'MThd' + struct.pack('>IHHH', 6, 0, 1, 960) + b'MTrk' + struct.pack('>I', len(o)) + o
def score(parts, end, T, seed):
    assert FONT, 'instruments are missing: apt-get install fluidsynth fluid-soundfont-gm'
    with tempfile.TemporaryDirectory() as d:
        open(d + '/a.mid', 'wb').write(midi(tune(parts, end, T, seed), T)); subprocess.run(['fluidsynth', '-ni', '-q', '-R', '0', '-C', '0', '-g', '.7', '-r', str(SR), '-O', 'float', '-T', 'raw', '-F', d + '/a.raw', FONT, d + '/a.mid'], check=True, capture_output=True)
        x = np.fromfile(d + '/a.raw', '<f4').reshape(-1, 2).astype(float)
    N = int(T * SR); x = x[:N]; return np.pad(x, ((0, N - len(x)), (0, 0)))
