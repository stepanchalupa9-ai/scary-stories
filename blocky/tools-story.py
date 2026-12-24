"""Writes an episode JSON from a plain text story. Usage: python tools-story.py stories.txt
Blocks: `# NAME | Title | first description line | Dan or Mike`, then one spoken line per row. *word* = highlighted caption word.
Row suffixes after ` ~ `: gap=0.6 hit quiet radio and sfx such as knock@0.5"""
import json, re, sys
from plan import CREDIT
out = None
def save():
    if out: json.dump(out[1], open(f'episodes/{out[0]}.json', 'w'), indent=1); print(out[0], len(out[1]['lines']))
for r in open(sys.argv[1]):
    r = r.strip()
    if r.startswith('# '):
        save(); n, t, d, v = [x.strip() for x in r[2:].split('|')]; assert v in ('Dan', 'Mike'), v
        out = (n, dict(title=t + ' #shorts' + CREDIT, mood='blocky', description=d + f'\n\nAn original animated short story in a blocky game style. Narrated with a synthetic voice ({v} from ElevenLabs, elevenlabs.io). Fan-style animation, not affiliated with Roblox.\n\n#roblox #robloxstories #shorts', tags=['roblox', 'roblox stories', 'roblox story', 'blocky animation', 'storytime', 'shorts'], lines=[]))
    elif r:
        x, _, o = r.partition(' ~ '); L = dict(t=x.replace('*', ''), shot='-', gap=.35); fx = []
        if '*' in x: L['cap'] = re.sub(r'\*(.+?)\*', lambda m: m[1].upper(), x)
        for k in o.split():
            if k.startswith('gap='): L['gap'] = float(k[4:])
            elif k == 'radio': L['fx'] = 'radio'
            elif '@' in k: s, a = k.split('@'); fx.append([s, float(a)])
            else: L[k] = 1
        if fx: L['sfx'] = fx
        out[1]['lines'].append(L)
save()
