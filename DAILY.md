# Daily production guide

Channel: Cartoon_miniMovies. Times are Europe/Prague. On 22 Dec 2026 the owner approved posting **all new-voice videos automatically, three a day**. Skip a row only if its "OK?" cell says no / ne, it is marked not planned, or it is still waiting for the new voice.

| Post time | Kind | Engine |
|---|---|---|
| 10:00 | Roblox-style "In this town / in this world" story | `blocky/` (three.js, about 5 minutes to render) |
| 13:00 | Another Roblox-style story | `blocky/` |
| 17:00 | Another Roblox-style story | `blocky/` |

The owner wants ONLY Roblox-style videos (22 Dec 2026). Do not make or post `short/` (Blender) stories.

## Uploading ahead of time (since 27 Dec 2026, wish of the owner)
Videos go to YouTube early as private with a publishing time, and YouTube makes them public by itself, so posting goes on without Claude.
At each daily job (10:00, 13:00, 17:00):
1. Check the video of this slot without Zapier: `curl -s -o /dev/null -w '%{http_code}' 'https://www.youtube.com/oembed?url=https://youtube.com/shorts/ID'` is 200 when it is public, 403 while it is private. If it is "scheduled on YouTube" in `LOG.md` and still private 5 minutes after its time, make it public (`videos?part=status`, PUT). NEVER upload a video again that is posted or scheduled in `LOG.md`.
2. `python3 blocky/ahead.py 5` prints the next uploads. Read column H of their sheet rows first and skip "no" / "ne". Upload them with Zapier one after another, never in parallel, and stop at the first "throttled": trial and free Zapier accounts may upload about 5 videos a day.
3. `python3 blocky/scheduled.py NAME=ID ...` after each round, commit and push at once, then write all changed E:F cells in one sheet request.
From 5 Jan 2027 every Zapier call costs a task, and the free plan has 100 a month: then spend them on uploads first (from then on at most 3 uploads a day, one sheet read and write a week).

## Make an episode
1. If the work folder is missing: `blocky/setup.sh WORK`. Read `LOG.md` and never repeat a premise, twist or title.
2. Write an ORIGINAL story: hook in the first 2 seconds, 25-45 seconds, short spoken sentences, one twist, last line leads back to the first. No gore, no sexual content, no real people, no copied stories, no Roblox logos or assets.
3. Vary the look. Build new scenes, camera moves, props or characters for each story; do not just reuse the last episode's shots.
4. Narration, timing, sound: `WORK/venv/bin/python blocky/sound.py blocky/episodes/NAME.json blocky/voices/NAME.json OUTDIR` (`-` instead of the voice file: guessed times, only effects and music). Every line may set a music mood (`mus=`, list in `blocky/music.py`) and effects (`blocky/sfx/list.json`). The voices are recorded with ElevenLabs (connector, model `eleven_flash_v2_5`, one take, lines joined by a blank line): Dan `XA3P1cj7XJexe6Zq0ATX` and Mike `cBTYF7NiJbR8Bvmdeuse`, alternating in posting order. `python3 blocky/clips.py` then saves `NAME.mp3` and `NAME.json` (voice, words, dur, prompt) in `blocky/voices/`. The owner wants NO echo on the voice. Level to -14 LUFS with peaks under -1.5 dBFS.
5. Picture:
   - Blocky: `cd blocky && node render.mjs NAME OUTDIR out.mp4` (add `stills t1 t2 ...` for a contact sheet).
   - Scary: `scene.py` renders sets, `comp.py RENDERS OUTDIR FONTS out.mp4` assembles. The shot list `C` in `comp.py` belongs to episode 001: write a new list (and new sets in `scene.py`) per story. Do low-resolution previews first.
6. LOOK at a contact sheet of the finished video. Fix hidden faces, clipped text, dark frames, empty shots. Check 1080x1920, audio present, under 60 seconds.

## From recordings to planned videos (blocky)
Works on a fresh machine with only python3, node and ffmpeg. WORK is any empty folder outside the repository.
1. Check the ElevenLabs credits first (0.5 credit per character). `python3 blocky/say.py` prints the text and the voice for every planned video that has no recording yet. Record in small batches (about four at a time), never repeat a paid call as a retry, then `python3 blocky/clips.py`.
   Since 25 Dec 2026 the owner wants the free narrators for all new videos (057 and later): `WORK/venv/bin/python blocky/freevoice.py WORK NAME...` (Kokoro, Apache 2.0, runs here without credits; `am_michael` and `am_fenrir` alternate in posting order). These titles carry no ElevenLabs credit and the description says "synthetic voice (Kokoro)". Step 1 with ElevenLabs is only needed if the owner asks for it again.
2. `python3 blocky/produce.py make WORK NAME...` makes the sound, compares the spoken words with the script, renders (5 to 6 minutes per video on 4 cores), checks size, length and loudness, and makes a small copy for the viewing page. Run it in the background; finished parts are skipped when it is started again.
3. LOOK at every `WORK/c-NAME.jpg`. Lines get longer or shorter with a real voice, so check that moves timed in seconds still fit (first shots of 062, 064 and 065). `python3 blocky/preview.py WORK NAME...` makes two pictures of every line in a few seconds, without a full render, also before a voice exists.
4. `python3 blocky/produce.py host WORK NAME...` puts the videos on the media branch, marks them as voiced and updates the plan. Commit and push `main`, then copy the AB and F columns from `WORK/plan.json` to the sheet (video link in G, never touch H) and rebuild the viewing page.
5. The viewing page holds at most 256 files and 256 MiB (64 MiB per upload). Posted videos are only links on it, so remove their `videos/` and `posters/` files when new ones are added.
A batch that cannot start right after the one before gets its start date in `LATE` in `plan.py` (empty now).

## Blocky look (the owner wants it to look recorded inside the game)
- Classic figures with printed faces, smooth roads, clean bright light. NO overlay: no player list, chat, buttons, joystick, name tags or bubbles; the owner rejected them. Only the captions are on screen. All art is self-drawn: no Roblox logo, files or claim of being official.
- An episode is `blocky/episodes/NAME.json` (lines, title, description) plus `NAME.js`, which exports `KEY` (yellow caption words), `UI` (unused now) and a default function returning shots `[startTime, scene, (t,u,camera)=>{...}, {y}]`. The video is drawn in eight parts, each in a fresh page, so each shot must set all visibility, poses, sizes and faces itself. `troupe` in `kit13.js` puts its figures and props back to their natural state at every `base(t)`; anything else (doors, lights, objects added straight to the scene) needs its state in every shot. `node blocky/leak.mjs NAME...` finds shots that depend on an earlier one: run it for every new episode.
- Sets: `town(night)`, `classroom({desks,rule})`, `park()`, `hallway()`, `room()`. Hero: `HERO`; others: `LOOKS`. Keep the camera 5+ units away when two figures share a frame, or they are cropped. Captions cover small figures: move them with `{y}`.
- More sets and props: `kit.js` (film/at/rest/crowd helpers, bath, yard, kitchen, lava, lift), `kit2.js` (note, chair, camera, photo, stairs), `kit3.js` (rain/snow, umbrella, snowyard, snowman, gift, Christmas room, map edge), `kit4.js` (coin, jar, button, bedroom, robot, giant tabletop, crossing). Put new sets in a new file while a render is running: pages load these files at the start of each part.
- `tools-story.py stories.txt` turns plain text stories into episode JSON files. `st.sh NAME OUTDIR out.jpg LINE...` previews chosen lines. `check.sh VIDEO OUTDIR out.jpg` checks size, length, loudness and frames of a finished video.
- `order.txt` is the posting order, `voiced.txt` lists videos hosted with the new voice, `plan.py` sets dates and statuses in `LOG.md` and prints the sheet columns. `python3 blocky/gallery.py OUT` builds the owner's viewing page (`OUT/index.html`, artifact "Shorts to check", slug a547e761-c280-40fa-9774-8665d83433fe); after a post only this file has to be uploaded. New videos also need `posters/NAME.jpg` and `videos/NAME.mp4` (the small copy) on the page; `python3 blocky/posters.py OUT/posters NAME...` makes the pictures for videos that still wait for a voice.
- `blocky/sheet.sh NAME OUTDIR sheet.jpg` shows one frame per spoken line. Check it before the full render.

## Google Sheet log
Sheet "Shorts log", id `1FJ7PxV8v9dUJZk0cmFq3gZdlJvAlvd1X-fgxMXMStI8`, columns Date | Time (Prague) | Kind | Title | YouTube link | Status | Video file | OK? (write no to skip). Use the Zapier Google Sheets connection (list connections and pass its id). After posting, update that video's row; add one only if it is missing.

## Post
1. `./publish-file.sh FILE.mp4` prints the link. Use a new, unique file name. Keep files under 45 MB.
2. `python3 blocky/next.py HH:MM` picks the video for that slot, checks its hosted file and prints the exact upload values. Look at its "OK?" cell in the sheet (column H, same row) and at the channel's newest videos first.
   At the post time, use Zapier YouTube `upload_video`: public, made_for_kids false, language en. The description says it is original, narrated with a synthetic voice and, for blocky episodes, not affiliated with Roblox.
   ElevenLabs credit: the voices were made on the free plan, so the title of every video read by Mike or Dan (001 to 056) must end with `(voice: elevenlabs.io)` (already in the episode JSON; the sheet shows titles without it) and the videos may not be used commercially. Upgrading later does not change that for these recordings: they would have to be recorded again on the paid plan.
3. Confirm `uploadStatus` and `privacyStatus` in the result. Never upload the same file twice: check `LOG.md` first.
4. `python3 blocky/posted.py NAME VIDEO_ID HH:MM` writes the link and "posted" into `LOG.md` (it refuses a second post of the same video) and prints the range and values for the video's row in the Google Sheet "Shorts log". Commit and push `main`.
5. If a video is not good enough or a step fails, do not post it. Tell the owner what happened.

`kit5.js`: fade (make a figure see-through), doorway, dog, crown, castle, moonTop. `kit6.js`: white room, bus, pencil, cat, brick wall, slide, book. `kit7.js`: string, market stall, soup pot, letter, mail cap and bag. `kit8.js`: cast (many figures in one scene), hold, lie, thought bubble, mask, sandwich, cookie, ice cream, river. `kit9.js`: race track, light over the head, dinosaur, rock, key, shop front with a door, sun with a face, shovel. `kit10.js`: hill, big soup, cape, horns, toy garden, lantern, TV. `kit11.js`: film (use this one, it sets the shoulders right), `reel` (film plus `cut(time, scene, fn, y)` for extra cuts inside one line; the owner's reference videos cut often), arm/arms/seat/spin helpers, wheelchair, clock, hydrant, bench, pizza, bed, rocket, statue base, flowers, wish jar, dragon, machine, phone, hammer. `kit12.js`: clipboard, cake, field, a flat furnished on the ceiling (`flat`, `flip`), stopped-time light, school steps, blossom park, sunset, street corner.
`kit13.js`: `act` (pose a figure in one call), `dolly`, `troupe` (a cast with props that hide by themselves), `words` and `signs` (big 3D captions), `say`, animals, food, tables, tools, calendar, confetti; new episodes use it. `kit14.js`: teddy, monsters, ghost, pet cloud, walking house, sea and boats, mirror, mountain with a face, zipper, places `stage`, `dig`, `candytown`, `slope`. `kit15.js`: giant, tower, night helpers (`night`, `nightlight`, `starsky`), eight hats, wind, snow heap, sofa, open book, drawings (`doodle`), sun lamp, toy town. Handwriting on boards uses the font `Marker` (`fonts/`, Apache licence).
Stories for `tools-story.py` start with `# NAME | Title | first description line | Dan or Mike`; the narrator is credited in the description.

## Episodes 117 and later
- `import { A } from '../all.js'` gives every set, prop and helper (engine, sets, kits 1 to 25). `reel16(L)` from `kit16.js` returns `at`, `cut`, `X(i,k)` (moment of the k-th sound effect of line i) and `f(i,q)`; a missing name is only `undefined`, so preview every episode.
- `kit16` time, camera, light, signs, shop, weather; `kit17` elephant, stairs, well, trophy; `kit18` letters, nest, toaster, square; `kit19` dungeon, lake, contract, office; `kit20` obby, family rooms, frames; `kit21` court, old toys, attic, quilt; `kit22` robot vacuum, school, wreck, cans; `kit23` head tree, taxi, treehouse, spirits; `kit24` talking dog, star, theatre, big puzzle; `kit25` sky whale, footprints, Pip, scooters. `faces.js` moods, `look.js` lens and colour, `cloth.js` shirts, `font3d.js` 3D letters.
- `kit26` jobs, food, aliens, plane cabin, beach things; `kit27` drawers, drone, goal, rainbow, painter, bathroom, `meadow` (open country); `kit28` popcorn, hats, big door, bus stop, mute button; `kit29` lamp post with eyes, dragon `drake`, armour, princess, shark, long coat; `kit30` parrot, magician, museum, burning cottage, checkout robots, glass town, hospital, eight arms, night train, big rocket. `director`, `crew`, `fam` and `row` (kit26) are the short way to write an episode: see `episodes/216-lastseat.js`. Use one crew per scene.
- `lights(scene, hemi, sun, colour)`: always give the colour, or it stays from an earlier shot. Reset it, and lamps or displays, in the wrapper of `base`.
- Keep faces and important props above the captions (they sit at three quarters of the height).
- Check a new batch: `preview.py`, then `leak.mjs`, then `sound.py` with `-`, then one full render.
- Review page: videos from 167 on are a plain list with links until they are among the next 90. When one enters the 90, upload its `posters/NAME.jpg` together with `videos/NAME.mp4`.
- Ideas that are not used yet: `blocky/stories/ideas.md`.

## Zapier uploads by itself (since 27 Dec 2026, replaces every upload step above)
The owner's Claude subscription ends on 27 Dec 2026, so the uploads run without Claude: Zapier workflow `01a2b71e-da4d-727a-97d8-915d0acbbebb` ("Cartoon_miniMovies: 3 Shorts a day", https://zapier.com/workflow/01a2b71e-da4d-727a-97d8-915d0acbbebb).
- It wakes every hour and does something only at 10, 13 and 17 Prague time: it uploads ONE video, private, with publish_at exactly one day later. The first run is 27 Dec 13:00 (022-coin), the last one 9 Mar 2027 10:00 (237-moonbutt, public 10 Mar 10:00).
- The list of the 216 videos (order, titles, voices) is inside the workflow. The video is chosen by the date alone, so plan.py, order.txt and the sheet no longer change what goes out.
- When Zapier says "throttled" it waits an hour and tries again, up to 20 times.
- NEVER upload a video by hand while the workflow is on, it would go out twice. Do not use ahead.py.
- "no" in the sheet is not read any more: to stop a video, delete it on YouTube during the day it waits there as private.
- The files `rbx-*.mp4` on the `media` branch must stay where they are, and the repository public.
