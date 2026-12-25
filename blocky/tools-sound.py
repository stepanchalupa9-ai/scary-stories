"""Puts music and effects from a text file into episodes that exist already: python3 tools-sound.py stories/sound-060.txt
"# NAME" starts a story, then one row per spoken line: MOOD (music.py) or -, effects "name@place*loudness" (sfx/list.json), amb=NAME. Text, captions, gaps, hit and quiet stay as they are."""
import json, os, sys
H = os.path.dirname(os.path.abspath(__file__)); LIB = json.load(open(H + '/sfx/list.json')); ALIAS = {'night', 'birds', 'crowd', 'party'}; sys.path.insert(0, H); import music
S, cur = {}, None
for r in open(sys.argv[1]).read().split('\n'):
    if r.startswith('# ') and os.path.exists(f'{H}/episodes/{r[2:].strip()}.json'): cur = S.setdefault(r[2:].strip(), []); continue
    if r.strip() and not r.startswith('#'): cur.append(r.split())
for n, R in S.items():
    f = f'{H}/episodes/{n}.json'; J = json.load(open(f)); assert len(R) == len(J['lines']), (n, len(R), len(J['lines']))
    for i, (r, L) in enumerate(zip(R, J['lines'])):
        for k in ('mus', 'sfx', 'amb'): L.pop(k, None)
        if r[0] != '-': assert r[0] == 'stop' or r[0] in music.MOODS, (n, i, r[0]); L['mus'] = r[0]
        X = []
        for w in r[1:]:
            if w.startswith('amb='): assert w[4:] in LIB or w[4:] in ALIAS, (n, i, w); L['amb'] = w[4:]; continue
            a, p = w.split('@'); assert a in LIB or a in ALIAS, (n, i, a); q = p.split('*'); X.append([a, float(q[0])] + ([float(q[1])] if len(q) > 1 else []))
        if X: L['sfx'] = X
    json.dump(J, open(f, 'w'), ensure_ascii=False, indent=1)
print(len(S), 'stories changed')
