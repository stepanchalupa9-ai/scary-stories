"""Marks videos uploaded to YouTube ahead of time (private, with publishAt) in LOG.md. python scheduled.py NAME=VIDEO_ID ...   Prints the sheet ranges with E:F values."""
import os, re, sys, json
H = os.path.dirname(os.path.abspath(__file__)); L = H + '/../LOG.md'; s = open(L).read().split('\n'); order = open(H + '/order.txt').read().split(); out = []
for a in sys.argv[1:]:
    n, vid = a.split('=', 1); assert re.fullmatch(r'[\w-]{11}', vid), a; i = [k for k, l in enumerate(s) if l.rstrip().endswith(f'({n}) |')]; assert len(i) == 1, (n, i)
    c = [x.strip() for x in s[i[0]].split('|')[1:-1]]; assert c[5] == '-' and vid not in '\n'.join(s), 'already used: ' + a
    c[5], c[6] = 'https://youtube.com/shorts/' + vid, f'scheduled on YouTube ({n})'; s[i[0]] = '| ' + ' | '.join(c) + ' |'; r = order.index(n) + 2; out.append({'range': f'E{r}:F{r}', 'values': [[c[5], 'waits on YouTube, goes public by itself']]})
open(L, 'w').write('\n'.join(s)); print(json.dumps({'valueInputOption': 'RAW', 'data': out}, separators=(',', ':')))
