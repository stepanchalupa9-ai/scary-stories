# Daily production guide

Channel: Cartoon_miniMovies. Times are Europe/Prague. Public posting was approved by the owner.

| Post time | Kind | Engine |
|---|---|---|
| 11:20 | Blocky "one deadly rule" story | `blocky/` (three.js, about 5 minutes to render) |
| 16:20 | Scary story | `short/` (Blender, about 20 minutes to render) |

## Make an episode
1. If the work folder is missing: `./setup.sh WORK`. Read `LOG.md` and never repeat a premise, twist or title.
2. Write an ORIGINAL story: hook in the first 2 seconds, 25-45 seconds, short spoken sentences, one twist, last line leads back to the first. No gore, no sexual content, no real people, no copied stories, no Roblox logos or assets.
3. Vary the look. Build new scenes, camera moves, props or characters for each story; do not just reuse the last episode's shots.
4. Narration, timing, sound: `WORK/venv/bin/python short/sound.py EPISODE.json WORK/voice/en_US-ljspeech-high.onnx OUTDIR`
5. Picture:
   - Blocky: `cd blocky && node render.mjs NAME OUTDIR out.mp4` (add `stills t1 t2 ...` for a contact sheet).
   - Scary: `scene.py` renders sets, `comp.py RENDERS OUTDIR FONTS out.mp4` assembles. The shot list `C` in `comp.py` belongs to episode 001: write a new list (and new sets in `scene.py`) per story. Do low-resolution previews first.
6. LOOK at a contact sheet of the finished video. Fix hidden faces, clipped text, dark frames, empty shots. Check 1080x1920, audio present, under 60 seconds.

## Post
1. `./publish-file.sh FILE.mp4` prints the link. Use a new, unique file name. Keep files under 45 MB.
2. At the post time, use Zapier YouTube `upload_video`: public, made_for_kids false, language en. The description says it is original, narrated with a synthetic voice and, for blocky episodes, not affiliated with Roblox.
3. Confirm `uploadStatus` and `privacyStatus` in the result. Never upload the same file twice: check `LOG.md` first.
4. Add a row to `LOG.md` (and the Google Sheet "Shorts log" if Sheets is connected), commit and push `main`.
5. If a video is not good enough or a step fails, do not post it. Tell the owner what happened.
