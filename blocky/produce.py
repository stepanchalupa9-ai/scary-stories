"""Turns recorded voices into finished videos. Needs voices/NAME.mp3 + NAME.json (see clips.py).
python3 blocky/produce.py make WORK NAME...   sound (-14 LUFS), word check, render (about 5 minutes each), technical check, small copy; finished parts are not made again
python3 blocky/produce.py host WORK NAME...   after LOOKING at WORK/c-NAME.jpg: puts WORK/rbx-NAME.mp4 on the media branch, checks it, updates voiced.txt and the plan
A fresh machine needs only python3, node and ffmpeg: setup.sh installs the rest, the Python packages go into WORK/venv."""
import json, os, re, subprocess as sp, sys
from concurrent.futures import ThreadPoolExecutor
H = os.path.dirname(os.path.abspath(__file__)); mode, W, names = sys.argv[1], os.path.abspath(sys.argv[2]), sys.argv[3:]; PY = W + '/venv/bin/python'
HEAR = '''import os,json,sys,re,difflib,subprocess,numpy as np
os.environ['HF_HUB_DISABLE_XET']='1'  # the plain download host is the one this environment allows
from faster_whisper import WhisperModel
def model(**k): return WhisperModel('base.en',device='cpu',compute_type='int8',cpu_threads=4,**k)
try: m=model(local_files_only=True)
except Exception: m=model()
U='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(); Z='x x twenty thirty forty fifty sixty seventy eighty ninety'.split()
def num(k): return U[k] if k<20 else Z[k//10]+(' '+U[k%10] if k%10 else '') if k<100 else num(k//100)+' hundred'+(' '+num(k%100) if k%100 else '') if k<1000 else num(k//1000)+' thousand'+(' '+num(k%1000) if k%1000 else '')
n=lambda s:re.sub(r"[^a-z0-9 ]",'',re.sub(r'\\d+',lambda x:num(int(x[0])) if int(x[0])<10**6 else x[0],re.sub(r'(?<=\\d) ?,(?=\\d)','',s.lower().replace('-',' ')))).split()
for e,f,o in [a.split('|') for a in sys.argv[1:]]:
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True,check=True).stdout,'float32'); a=n(' '.join(l['t'] for l in json.load(open(e))['lines'])); b=n(' '.join(s.text for s in m.transcribe(x,beam_size=5)[0])); q=difflib.SequenceMatcher(None,a,b,False)
    open(o,'w').write(f"{q.ratio():.2f} "+' | '.join(f"{' '.join(a[i:j])} -> {' '.join(b[k:l])}" for t,i,j,k,l in q.get_opcodes() if t!='equal'))'''
def run(*a, **k): return sp.run(a, check=True, capture_output=True, text=True, stdin=sp.DEVNULL, cwd=H, **k).stdout
def loud(f, *k): t = sp.run(['ffmpeg', '-hide_banner', '-nostats', '-i', f, '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True, stdin=sp.DEVNULL).stderr; return [float(re.findall(r'^ +%s: +(-?[\d.]+)' % x, t, re.M)[-1]) for x in k]
def sound(n):
    o = f'{W}/v2/{n}'
    if os.path.exists(o + '/ready'): return
    os.makedirs(o, exist_ok=True); run(PY, 'sound.py', f'episodes/{n}.json', f'voices/{n}.json', o); m = o + '/mix.wav'
    run('ffmpeg', '-y', '-v', 'error', '-i', m, '-af', f"volume={-14 - loud(m, 'I')[0]}dB,alimiter=limit=0.8:attack=2:release=60:level=false", '-ar', '44100', o + '/m2.wav'); os.replace(o + '/m2.wav', m); open(o + '/ready', 'w').close()
def check(n):
    o, f = f'{W}/v2/{n}', f'{W}/rbx-{n}.mp4'; run('./check.sh', f, o, f'{W}/c-{n}.jpg'); p = run('ffprobe', '-v', 'error', '-show_entries', 'stream=codec_name,width,height:format=duration', '-of', 'csv=p=0', f).split(); i, k = loud(f, 'I', 'Peak'); h = open(o + '/heard').read()
    bad = [x for x, y in (('size', 'h264,1080,1920' in p and 'aac' in p), ('length', 17 < float(p[-1]) < 60), ('loudness', -16 < i < -12.5 and k < 0), ('words', float(h[:4]) >= .93)) if not y]
    if not os.path.exists(f'{W}/small/{n}.mp4'): run('ffmpeg', '-y', '-v', 'error', '-i', f, '-vf', 'scale=608:1080', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '26', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', f'{W}/small/{n}.mp4')
    print(n, 'OK' if not bad else 'NOT OK: ' + ', '.join(bad), f'{p[-1]} s, {i} LUFS, peak {k}, words {h}', flush=True); return not bad
for n in names: assert all(os.path.exists(f'{H}/voices/{n}.{x}') for x in ('mp3', 'json')) and os.path.exists(f'{H}/episodes/{n}.js'), n + ': voice or episode is missing'
if mode == 'make':
    os.makedirs(W + '/small', exist_ok=True)
    run('./setup.sh', W)
    with ThreadPoolExecutor(3) as x: list(x.map(sound, names))
    todo = [f'episodes/{n}.json|{W}/v2/{n}/mix.wav|{W}/v2/{n}/heard' for n in names if not os.path.exists(f'{W}/v2/{n}/heard')]
    if todo: run(PY, '-c', HEAR, *todo)
    print('sound ready:', ', '.join(f"{n} {open(f'{W}/v2/{n}/heard').read()[:4]}" for n in names), flush=True)
    for n in names:
        f = f'{W}/rbx-{n}.mp4'
        if not os.path.exists(f): run('node', 'render.mjs', n, f'{W}/v2/{n}', f'{W}/v2/{n}.mp4'); os.replace(f'{W}/v2/{n}.mp4', f); print(n, 'rendered', flush=True)
    with ThreadPoolExecutor(2) as x: ok = list(x.map(check, names))
    print(sum(ok), 'of', len(names), 'passed; now look at', W + '/c-NAME.jpg'); sys.exit(not all(ok))
if mode == 'host':
    F = [f'{W}/rbx-{n}.mp4' for n in names]; run('../publish-file.sh', *F); run('git', 'fetch', '-q', 'origin', 'media'); done = open(H + '/voiced.txt').read().split()
    for n, f in zip(names, F):
        assert run('git', 'rev-parse', f'FETCH_HEAD:rbx-{n}.mp4') == run('git', 'hash-object', f), n + ' was not hosted'
        if n not in done: open(H + '/voiced.txt', 'a').write(n + '\n')
    open(W + '/plan.json', 'w').write(run('python3', 'plan.py')); print('hosted:', ', '.join(names), '| sheet columns AB and F are in', W + '/plan.json', '| commit and push main next')
