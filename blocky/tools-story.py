"""Writes an episode JSON from a plain text story. Usage: python tools-story.py stories.txt
Blocks: `# NAME | Title | first description line | free` (Dan or Mike = ElevenLabs), then one spoken line per row. *word* = highlighted caption word.
Row suffixes after ` ~ `: gap=0.6 hit quiet radio, pitch=-3 (semitones, a character speaks), mus=play (music from this line on, see music.py), amb=rain (background sound of this line)
and effects such as knock@0.5 (place in the line, 0..1) or knock@0.5*0.6 (with its loudness)"""
import json, re, sys
from plan import CREDIT
out = None
def save():
    if out: json.dump(out[1], open(f'episodes/{out[0]}.json', 'w'), indent=1); print(out[0], len(out[1]['lines']))
for r in open(sys.argv[1]):
    r = re.sub(r'\s*~$', '', r.strip())
    if r.startswith('# '):
        save(); n, t, d, v = [x.strip() for x in r[2:].split('|')]; assert v in ('Dan', 'Mike', 'free'), v
        out = (n, dict(title=t + ' #shorts' + (CREDIT if v != 'free' else ''), mood='blocky', description=d + f'\n\nAn original animated short story in a blocky game style. Narrated with a synthetic voice ({v + " from ElevenLabs, elevenlabs.io" if v != "free" else "Kokoro"}). Fan-style animation, not affiliated with Roblox.\n\n#roblox #robloxstories #shorts', tags=['roblox', 'roblox stories', 'roblox story', 'blocky animation', 'storytime', 'shorts'], lines=[]))
    elif r:
        x, _, o = r.partition(' ~ '); L = dict(t=x.replace('*', ''), shot='-', gap=.35); fx = []
        if '*' in x: L['cap'] = re.sub(r'\*(.+?)\*', lambda m: m[1].upper(), x)
        for k in o.split():
            if '=' in k: a, b = k.split('='); assert a in ('gap', 'pitch', 'mus', 'amb'), k; L[a] = b if a in ('mus', 'amb') else float(b)
            elif k == 'radio': L['fx'] = 'radio'
            elif '@' in k: s, a = k.split('@'); a, _, g = a.partition('*'); fx.append([s, float(a)] + ([float(g)] if g else []))
            else: assert k in ('hit', 'quiet'), k; L[k] = 1
        if fx: L['sfx'] = fx
        out[1]['lines'].append(L)
save()
