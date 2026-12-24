"""Pictures for the viewing page, for videos that still wait for a voice: python3 blocky/posters.py OUT_DIR NAME...   writes OUT_DIR/NAME.jpg (540x960, from the first line, three at a time)."""
import json, os, subprocess as sp, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
from preview import guess
H = os.path.dirname(os.path.abspath(__file__)); O = os.path.abspath(sys.argv[1]); os.makedirs(O, exist_ok=True)
def one(n):
    with tempfile.TemporaryDirectory() as d:
        J = guess(n); l = J['lines'][0]; json.dump(J, open(d + '/timing.json', 'w'))
        p = sp.run(['node', 'render.mjs', n, d, d + '/p.jpg', 'stills', f"{l['a'] + (l['b'] - l['a']) * .72:.2f}"], cwd=H, capture_output=True, text=True, stdin=sp.DEVNULL, env={**os.environ, 'SCALE': '.5'})
        assert not p.returncode and 'ERR' not in p.stdout, (n, p.stdout + p.stderr); im = Image.open(d + '/p.jpg').convert('RGB').crop((0, 0, 540, 960)); im.save(f'{O}/{n}.jpg', quality=74, optimize=True, progressive=True); return n
with ThreadPoolExecutor(3) as x: print(len(list(x.map(one, sys.argv[2:]))), 'pictures in', O)
