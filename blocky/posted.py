"""Marks a video as posted in LOG.md. python posted.py NAME VIDEO_ID HH:MM   (prints the sheet row and the values for its E:F cells)"""
import os, sys, json
H = os.path.dirname(os.path.abspath(__file__)); n, vid, t = sys.argv[1:4]; url = 'https://youtube.com/shorts/' + vid; L = H + '/../LOG.md'; s = open(L).read().split('\n')
i = [k for k, l in enumerate(s) if l.rstrip().endswith(f'({n}) |')]; assert len(i) == 1, (n, i)
c = [x.strip() for x in s[i[0]].split('|')[1:-1]]; assert c[5] == '-' and not c[6].startswith('posted'), 'already posted: ' + s[i[0]]
assert vid not in '\n'.join(s); c[5], c[6] = url, f'posted {t} ({n})'; s[i[0]] = '| ' + ' | '.join(c) + ' |'; open(L, 'w').write('\n'.join(s))
r = open(H + '/order.txt').read().split().index(n) + 2; print(json.dumps({'range': f'E{r}:F{r}', 'values': [[url, 'posted']]}))
