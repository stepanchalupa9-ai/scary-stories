"""Prints the next video to post, checked and ready for the Zapier upload. python next.py [HH:MM]   (slot; default: earliest unposted)
Takes today's video for that slot, or else the earliest planned video that is not posted yet. Videos already waiting on YouTube ("scheduled on YouTube") are left out. Checks: not posted in LOG.md, new voice, public link = file on the media branch, 1080x1920 with sound."""
import json, os, re, subprocess as sp, sys, tempfile, datetime as d
from plan import plan, slot, voiced, CREDIT, order, SKIP
from zoneinfo import ZoneInfo
H = os.path.dirname(os.path.abspath(__file__)); log = open(H + '/../LOG.md').read(); posted = set(re.findall(r'\| (?:posted|scheduled) [^|]*\((\d{3}-\w+)\) \|$', log, re.M)); left = [n for n in plan if n not in posted]
today = d.datetime.now(ZoneInfo('Europe/Prague')).date().isoformat(); due = [n for n in left if n in voiced]; pick = [n for n in due if len(sys.argv) > 1 and slot[n] == (today, sys.argv[1])] or due[:1]
assert pick, 'nothing left to upload: every ready video is posted or waits on YouTube with its publishing time'; n = pick[0]; assert n not in SKIP and re.search(r'new voice ready[^|]*\(' + n + r'\)', log); e = json.load(open(f'{H}/episodes/{n}.json')); free = json.load(open(f'{H}/voices/{n}.json'))['voice'].startswith('kokoro:'); assert e['title'].endswith('#shorts' if free else CREDIT) and len(e['title']) <= 100
url = f'https://raw.githubusercontent.com/stepanchalupa9-ai/scary-stories/media/rbx-{n}.mp4'; run = lambda *a: sp.run(a, check=True, capture_output=True, text=True, cwd=H).stdout.strip()
with tempfile.TemporaryDirectory() as t:
    f = t + '/v.mp4'; run('curl', '-sSf', '-m', '60', '-o', f, url); run('git', 'fetch', '-q', 'origin', 'media'); assert run('git', 'hash-object', f) == run('git', 'rev-parse', f'FETCH_HEAD:rbx-{n}.mp4'), 'public link differs from the media branch'
    p = run('ffprobe', '-v', 'error', '-show_entries', 'stream=codec_name,width,height:format=duration', '-of', 'csv=p=0', f).split(); assert 'h264,1080,1920' in p and 'aac' in p and 17 < float(p[-1]) < 60, p
print(f'{n}: planned {slot[n][0]} {slot[n][1]}, sheet row {order.index(n) + 2}, {p[-1]} s, file checked; {len(due)} ready videos left with this one, {len(left) - len(due)} more wait for their voices\n')
print(json.dumps({'title': e['title'], 'description': e['description'], 'video': url, 'tags': e['tags'], 'privacy_status': 'public', 'made_for_kids': False, 'category_id': '1', 'default_language': 'en', 'default_audio_language': 'en'}, ensure_ascii=False))
