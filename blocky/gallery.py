"""Builds the "Shorts to check" page from order.txt (posting order, three a day).
Usage: gallery.py OUT_DIR [VIDEO_DIR NAME...]   (NAMEs = checked and hosted videos, all of voiced.txt when left out; the rest are listed as waiting for the voices)
Writes OUT_DIR/index.html and OUT_DIR/rows.json. Every video needs posters/NAME.jpg on the page and every ready one videos/NAME.mp4: the page keeps the files it already has,
so only new ones are uploaded. A missing poster is made from VIDEO_DIR/rbx-NAME.mp4 when that exists; posters.py makes them for videos that wait for a voice."""
import sys, json, html, os, re, subprocess, datetime as d; from plan import row, SKIP, voiced, CREDIT
POSTED = {n: u for u, n in re.findall(r'\| (https://\S+) \| posted [^|]*\((\d{3}-\w+)\) \|$', open(os.path.dirname(os.path.abspath(__file__)) + '/../LOG.md').read(), re.M)}  # videos already on the channel: listed with their link, no player, so their files can be removed from the page
out, vid, ready = sys.argv[1], (sys.argv + [""])[2], set(sys.argv[3:]) or voiced; here = os.path.dirname(os.path.abspath(__file__))
RAW = 'https://raw.githubusercontent.com/stepanchalupa9-ai/scary-stories/media/rbx-%s.mp4'
SHEET = 'https://docs.google.com/spreadsheets/d/1FJ7PxV8v9dUJZk0cmFq3gZdlJvAlvd1X-fgxMXMStI8/edit'
os.makedirs(out + '/posters', exist_ok=True); rows, cards, wait, done, more, text = [], [], [], [], [], []; ROOM = 90  # the page may hold 256 files and 256 MiB: only the next ROOM videos have a player, later ones show their picture until there is room
for i, n in enumerate(open(here + '/order.txt').read().split()):
    t = json.load(open(f'{here}/episodes/{n}.json'))['title'].replace(CREDIT, '').replace(' #shorts', ''); A, hr = row(n); ok = n in ready and n not in SKIP; day = d.date.fromisoformat(A) if A != '-' else None
    if n in SKIP: continue
    rows.append([A, hr, 'Roblox-style', t, '', 'new voice ready' if n in voiced else 'waiting for the new voice', RAW % n if ok else '', ''])
    if n in POSTED: done.append(f'<li><a class="t" href="{POSTED[n]}" target="_blank" rel="noopener">{html.escape(t)}</a><span>{day.day} {day:%b}, {hr}</span></li>'); continue
    p = f'{out}/posters/{n}.jpg'
    if not ok: wait.append(f'<li><img loading="lazy" src="posters/{n}.jpg" width="540" height="960" alt=""><h2>{html.escape(t)}</h2><p>{day.day} {day:%b}, {hr}</p></li>'); continue
    if len(cards) >= ROOM and n >= '167': text.append(f'<li><a class="t" href="{RAW % n}" target="_blank" rel="noopener">{html.escape(t)}</a><span>{day.day} {day:%b}, {hr}</span></li>'); continue  # no room for their pictures yet
    if len(cards) >= ROOM: more.append(f'<li><img loading="lazy" src="posters/{n}.jpg" width="540" height="960" alt=""><h2>{html.escape(t)}</h2><p>{day.day} {day:%b}, {hr}</p></li>'); continue
    if not os.path.exists(p) and os.path.exists(f'{vid}/rbx-{n}.mp4'): subprocess.run(['ffmpeg', '-y', '-v', 'error', '-ss', '1.2', '-i', f'{vid}/rbx-{n}.mp4', '-frames:v', '1', '-vf', 'scale=540:-1', '-q:v', '5', p], check=True)
    cards.append(f'<li><video controls playsinline preload="none" poster="posters/{n}.jpg" src="videos/{n}.mp4" aria-label="{html.escape(t)}"></video><h2>{html.escape(t)}</h2><p>{day.day} {day:%b}, {hr}</p></li>')
band = lambda h, note, x: f'<section class="band"><h2 class="big">{h}</h2><p class="note">{note}</p><ul class="grid">{"".join(x)}</ul></section>' if x else ''
later = band('Finished, playable here soon', f'These {len(more)} videos are finished and planned. They get a player here as soon as earlier ones are on the channel.', more) + band('In production', f'The stories and pictures of these {len(wait)} are finished, the videos are being made.', wait)
if text: later += f'<section class="band late"><h2>Finished, posting later</h2><ul>{"".join(text)}</ul></section>'
if done: later += f'<section class="band late"><h2>Already on the channel</h2><ul>{"".join(done[::-1])}</ul></section>'
open(out + '/index.html', 'w').write(f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Shorts to check</title>
<meta name="claude:search" content="A viewing page for finished vertical block-figure story videos waiting for approval. Tap one to play it, see its planned posting time, then mark it OK in the linked Google Sheet. Bright blue page with a grid of tall video players. Also: Shorts gallery, video review, screening room.">
<link href="https://fonts.googleapis.com/css2?family=Rubik:wght@400;500;800&display=swap" rel="stylesheet">
<style>:root{{color-scheme:light dark;--bg:light-dark(#fff,#101624);--ink:light-dark(#14203a,#eef3ff);--sky:light-dark(#3fa0f5,#164a86);--on:light-dark(#0a1730,#fff)}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}*{{box-sizing:border-box;min-width:0}}
body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 Rubik,system-ui,sans-serif;overflow-x:clip}}
.band{{padding:28px max(5vw,16px)}}.band>*{{max-width:1240px;margin-inline:auto}}header{{background:var(--sky);color:var(--on)}}
h1{{font-size:clamp(32px,6vw,48px);line-height:1.05;font-weight:800;margin-block:0 8px}}header p{{margin-block:0 16px;font-size:17px}}
a{{display:inline-flex;align-items:center;min-height:44px;padding:0 20px;border-radius:8px;background:#ffd61f;color:#14203a;font-weight:500;text-decoration:none}}a:focus-visible,video:focus-visible{{outline:3px solid var(--ink);outline-offset:2px}}
ul{{list-style:none;padding:0;margin-block:0}}.grid{{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,230px),1fr));gap:28px 20px}}
img{{display:block;width:100%;height:auto;border-radius:10px;background:#14203a}}.big{{font-size:26px;font-weight:800;margin-block:0 4px}}.note{{margin-block:0 20px}}video{{display:block;width:100%;aspect-ratio:9/16;border-radius:10px;background:#14203a;object-fit:cover}}h2{{font-size:18px;line-height:1.25;margin:12px 0 2px;font-weight:500}}.grid p{{margin:0}}
.t,.t:visited{{display:block;min-height:0;padding:0;border-radius:0;background:none;color:inherit;font-weight:400;text-decoration:underline;text-underline-offset:3px}}.late{{padding-top:8px}}.late h2{{font-size:22px}}.late li{{max-width:640px;padding-block:8px;display:grid;gap:0 16px;border-bottom:1px solid color-mix(in srgb,var(--ink) 16%,transparent)}}@media(min-width:560px){{.late li{{grid-template-columns:1fr auto}}}}</style></head><body>
<header class="band"><h1>Shorts to check</h1><p>Tap a video to play it. Finished videos are posted by themselves at 10:00, 13:00 and 17:00. To stop one, write no in its “OK?” cell in the sheet.</p><p style="margin:0"><a href="{SHEET}" target="_blank" rel="noopener">Open the sheet</a></p></header>
<main class="band"><ul class="grid">{"".join(cards)}</ul></main>{later}
<script>{{const v=[...document.querySelectorAll('video')];v.forEach(a=>a.addEventListener('play',()=>v.forEach(b=>b!==a&&b.pause())))}}</script></body></html>''')
json.dump(rows, open(out + '/rows.json', 'w'), ensure_ascii=False); print(len(cards), 'with a player,', len(more), 'ready without one,', len(wait), 'waiting,', len(done), 'posted')
