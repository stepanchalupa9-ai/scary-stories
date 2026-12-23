# Daily production guide

Channel: Cartoon_miniMovies. Times are Europe/Prague. On 22 Dec 2026 the owner approved posting **all new-voice videos automatically, three a day**. Skip a row only if its "OK?" cell says no / ne, it is marked not planned, or it is still waiting for the new voice.

| Post time | Kind | Engine |
|---|---|---|
| 10:00 | Roblox-style "In this town / in this world" story | `blocky/` (three.js, about 5 minutes to render) |
| 13:00 | Another Roblox-style story | `blocky/` |
| 17:00 | Another Roblox-style story | `blocky/` |

The owner wants ONLY Roblox-style videos (22 Dec 2026). Do not make or post `short/` (Blender) stories.

## Make an episode
1. If the work folder is missing: `./setup.sh WORK`. Read `LOG.md` and never repeat a premise, twist or title.
2. Write an ORIGINAL story: hook in the first 2 seconds, 25-45 seconds, short spoken sentences, one twist, last line leads back to the first. No gore, no sexual content, no real people, no copied stories, no Roblox logos or assets.
3. Vary the look. Build new scenes, camera moves, props or characters for each story; do not just reuse the last episode's shots.
4. Narration, timing, sound: `WORK/venv/bin/python short/sound.py EPISODE.json blocky/voices/NAME.json OUTDIR`. The voices are recorded with ElevenLabs (connector, model `eleven_flash_v2_5`, one take, lines joined by a blank line): Dan `XA3P1cj7XJexe6Zq0ATX` and Mike `cBTYF7NiJbR8Bvmdeuse`, alternating in posting order. Save `NAME.mp3` and `NAME.json` (voice, words, dur, prompt) in `blocky/voices/`. The owner wants NO echo on the voice. Then level to -14 LUFS with peaks under -1.5 dBFS.
5. Picture:
   - Blocky: `cd blocky && node render.mjs NAME OUTDIR out.mp4` (add `stills t1 t2 ...` for a contact sheet).
   - Scary: `scene.py` renders sets, `comp.py RENDERS OUTDIR FONTS out.mp4` assembles. The shot list `C` in `comp.py` belongs to episode 001: write a new list (and new sets in `scene.py`) per story. Do low-resolution previews first.
6. LOOK at a contact sheet of the finished video. Fix hidden faces, clipped text, dark frames, empty shots. Check 1080x1920, audio present, under 60 seconds.

## Blocky look (the owner wants it to look recorded inside the game)
- Classic figures with printed faces, smooth roads, clean bright light. NO overlay: no player list, chat, buttons, joystick, name tags or bubbles; the owner rejected them. Only the captions are on screen. All art is self-drawn: no Roblox logo, files or claim of being official.
- An episode is `blocky/episodes/NAME.json` (lines, title, description) plus `NAME.js`, which exports `KEY` (yellow caption words), `UI` (unused now) and a default function returning shots `[startTime, scene, (t,u,camera)=>{...}, {y}]`. Parts render in parallel, so each shot must set all visibility, poses and faces itself.
- Sets: `town(night)`, `classroom({desks,rule})`, `park()`, `hallway()`, `room()`. Hero: `HERO`; others: `LOOKS`. Keep the camera 5+ units away when two figures share a frame, or they are cropped. Captions cover small figures: move them with `{y}`.
- More sets and props: `kit.js` (film/at/rest/crowd helpers, bath, yard, kitchen, lava, lift), `kit2.js` (note, chair, camera, photo, stairs), `kit3.js` (rain/snow, umbrella, snowyard, snowman, gift, Christmas room, map edge), `kit4.js` (coin, jar, button, bedroom, robot, giant tabletop, crossing). Put new sets in a new file while a render is running: pages load these files at the start of each part.
- `tools-story.py stories.txt` turns plain text stories into episode JSON files. `st.sh NAME OUTDIR out.jpg LINE...` previews chosen lines. `check.sh VIDEO OUTDIR out.jpg` checks size, length, loudness and frames of a finished video.
- `order.txt` is the posting order, `voiced.txt` lists videos hosted with the new voice, `plan.py` sets dates and statuses in `LOG.md` and prints the sheet columns. `gallery.py OUT VIDEO_DIR NAME...` builds the owner's viewing page (artifact "Shorts to check") and the sheet rows.
- `blocky/sheet.sh NAME OUTDIR sheet.jpg` shows one frame per spoken line. Check it before the full render.

## Google Sheet log
Sheet "Shorts log", id `1FJ7PxV8v9dUJZk0cmFq3gZdlJvAlvd1X-fgxMXMStI8`, columns Date | Time (Prague) | Kind | Title | YouTube link | Status | Video file | OK? (write no to skip). Use the Zapier Google Sheets connection (list connections and pass its id). After posting, update that video's row; add one only if it is missing.

## Post
1. `./publish-file.sh FILE.mp4` prints the link. Use a new, unique file name. Keep files under 45 MB.
2. `python3 blocky/next.py HH:MM` picks the video for that slot, checks its hosted file and prints the exact upload values. Look at its "OK?" cell in the sheet (column H, same row) and at the channel's newest videos first.
   At the post time, use Zapier YouTube `upload_video`: public, made_for_kids false, language en. The description says it is original, narrated with a synthetic voice and, for blocky episodes, not affiliated with Roblox.
   ElevenLabs credit: the voices were made on the free plan, so every title must end with `(voice: elevenlabs.io)` (already in the episode JSON; the sheet shows titles without it) and the videos may not be used commercially. Upgrading later does not change that for these recordings: they would have to be recorded again on the paid plan.
3. Confirm `uploadStatus` and `privacyStatus` in the result. Never upload the same file twice: check `LOG.md` first.
4. `python3 blocky/posted.py NAME VIDEO_ID HH:MM` writes the link and "posted" into `LOG.md` (it refuses a second post of the same video) and prints the range and values for the video's row in the Google Sheet "Shorts log". Commit and push `main`.
5. If a video is not good enough or a step fails, do not post it. Tell the owner what happened.

`kit5.js`: fade (make a figure see-through), doorway, dog, crown, castle, moonTop. `kit6.js`: white room, bus, pencil, cat, brick wall, slide, book. `kit7.js`: string, market stall, soup pot, letter, mail cap and bag. `kit8.js`: cast (many figures in one scene), hold, lie, thought bubble, mask, sandwich, cookie, ice cream, river. `kit9.js`: race track, light over the head, dinosaur, rock, key, shop front with a door, sun with a face, shovel. `kit10.js`: hill, big soup, cape, horns, toy garden, lantern, TV.
