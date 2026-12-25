"""Posting plan: new-voice videos in order.txt order, three a day from START. python plan.py [LOG.md path]
voiced.txt lists the videos whose hosted file already has the new voice. Prints the sheet columns A:B and F, updates LOG.md."""
import os, re, sys, json, datetime as d
H = os.path.dirname(os.path.abspath(__file__)); START = d.date(2026, 12, 23); HOURS = ('10:00', '13:00', '17:00')
LATE = {'057-gravity': d.date(2027, 1, 12), '117-true': d.date(2027, 2, 12)}  # first video of a batch that cannot start earlier: its voices need the ElevenLabs credits that come back on 12 Jan 2027 at 05:02 Prague time, and the next ones about 12 Feb 2027. Voices recorded sooner? Remove the entry and the batch follows the one before without a gap.
SKIP = {'007-mirror', '008-grass', '011-floor', '014-stairs'}; OLD = {'002-stone'}  # not planned (scary); posted before the plan
CREDIT = ' (voice: elevenlabs.io)'  # ElevenLabs free plan: the title of every published video must name elevenlabs.io or 11.ai
order = open(H + '/order.txt').read().split(); voiced = set(open(H + '/voiced.txt').read().split()); plan = [n for n in order if n not in SKIP | OLD]
slot, day, k = {}, START, 0
for n in plan:
    if n in LATE: day, k = LATE[n], 0
    slot[n] = ((day + d.timedelta(k // 3)).isoformat(), HOURS[k % 3]); k += 1
def row(n): return ('2026-12-22', '18:03') if n in OLD else ('-', '-') if n in SKIP else slot[n]
if __name__ == '__main__':
    L = H + '/../LOG.md'; s = open(L).read().split('\n'); idx = [i for i, l in enumerate(s) if 'Roblox-style |' in l]; st = []
    assert len(idx) == len(order)
    for n, i in zip(order, idx):
        c = [x.strip() for x in s[i].split('|')[1:-1]]; assert f'({n})' in c[-1], (n, c[-1]); c[0], c[1] = row(n)
        if not c[-1].startswith('posted'): c[-1] = (f'not planned, scary and old voice ({n})' if n in SKIP else f'new voice ready, posts automatically ({n})' if n in voiced else f'waiting for the new voice ({n})')
        s[i] = '| ' + ' | '.join(c) + ' |'; st.append('posted' if c[-1].startswith('posted') else c[-1].rsplit(' (', 1)[0])
    open(L, 'w').write('\n'.join(s)); print(json.dumps({'AB': [list(row(n)) for n in order], 'F': [[x] for x in st]}, separators=(',', ':')))
