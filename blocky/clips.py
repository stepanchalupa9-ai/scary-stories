"""Saves finished ElevenLabs recordings into voices/. python3 blocky/clips.py [TRANSCRIPT_DIR]
Reads the results of creative_get_flow_run_status from this session's own transcript (default ~/.claude/projects), matches each clip to its story by text,
downloads the mp3 and writes voices/NAME.mp3 and voices/NAME.json (voice, words with times, dur, prompt). Files that exist are kept."""
import glob, json, os, re, subprocess, sys
H = os.path.dirname(os.path.abspath(__file__)); R = sys.argv[1] if len(sys.argv) > 1 else os.path.expanduser('~/.claude/projects'); D = {}
def walk(o):
    if isinstance(o, str):
        if '"generation_links"' in o or '"media"' in o:
            try: walk(json.loads(o))
            except ValueError: pass
    elif isinstance(o, dict):
        for m in o.get('media') or []:
            if isinstance(m, dict) and m.get('words'): D.setdefault(m['generation_id'], {}).update(prompt=m['prompt'], voice=m['voice']['voice_id'], words=m['words'], dur=m.get('duration_secs'))
        for g in o.get('generation_links') or []:
            if isinstance(g, dict): D.setdefault(g['generation_id'], {}).update(url=g.get('fallback_download_url') or g['download_url'])
        for v in o.values(): walk(v)
    elif isinstance(o, list): [walk(v) for v in o]
for f in sorted(glob.glob(R + '/**/*.jsonl', recursive=True), key=os.path.getmtime)[-3:]:
    for l in open(f):
        if 'generation_id' in l: walk(json.loads(l))
for f in glob.glob(R + '/**/tool-results/*get_flow_run_status*', recursive=True):
    try: walk(json.load(open(f)))
    except ValueError: print('unreadable', f[-40:])
flat = lambda s: re.sub(r'\s+', ' ', s).strip(); names = {flat(' '.join(x['t'] for x in json.load(open(f))['lines'])): os.path.basename(f)[:-5] for f in glob.glob(H + '/episodes/*.json')}
for k, g in D.items():
    n = names.get(flat(g.get('prompt', ''))); p = f'{H}/voices/{n}'
    if not n or 'url' not in g or 'words' not in g or os.path.exists(p + '.json'): continue
    r = subprocess.run(['curl', '-sSf', '-m', '60', '-o', p + '.mp3', g['url']], capture_output=True, text=True)
    if r.returncode: print(n, 'download failed', r.stderr[-160:]); continue
    json.dump({q: g[q] for q in ('voice', 'words', 'dur', 'prompt')}, open(p + '.json', 'w')); print(n, 'saved', g['dur'], 's')
