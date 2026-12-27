"""Prints the next videos to upload to YouTube AHEAD of time. python ahead.py [COUNT, default 5]
Each line: NAME, then the parameters for Zapier youtube_upload_video: private with publish_at = its slot, YouTube makes it public by itself.
A video whose slot is over or less than 5 minutes away is printed as public, without publish_at. After an upload: scheduled.py NAME=VIDEO_ID (or posted.py for a public one)."""
import datetime as d, json, os, re, sys
from zoneinfo import ZoneInfo
from plan import plan, slot, voiced
H = os.path.dirname(os.path.abspath(__file__)); used = set(re.findall(r'\| (?:posted|scheduled) [^|]*\((\d{3}-\w+)\) \|$', open(H + '/../LOG.md').read(), re.M))
todo = [n for n in plan if n in voiced and n not in used]; now = d.datetime.now(d.timezone.utc)
for n in todo[:int((sys.argv + ['5'])[1])]:
    e = json.load(open(f'{H}/episodes/{n}.json')); t = d.datetime.fromisoformat('T'.join(slot[n])).replace(tzinfo=ZoneInfo('Europe/Prague')).astimezone(d.timezone.utc); later = t > now + d.timedelta(minutes=5)
    print(n, json.dumps({'title': e['title'], 'description': e['description'], 'video': f'https://raw.githubusercontent.com/stepanchalupa9-ai/scary-stories/media/rbx-{n}.mp4', 'tags': e['tags'], 'privacy_status': 'private' if later else 'public', **({'publish_at': t.strftime('%Y-%m-%dT%H:%M:%SZ')} if later else {}), 'made_for_kids': False, 'category_id': '1', 'default_language': 'en', 'default_audio_language': 'en'}, ensure_ascii=False))
print(len(todo), 'not on YouTube yet, the first one is due', ' '.join(slot[todo[0]]) if todo else '-')
