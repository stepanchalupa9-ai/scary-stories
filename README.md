# Scary story Shorts

Vertical 1080x1920 Shorts: 3D scenes (Blender Cycles), synthetic narration (Piper) and generated sound.

Needs `ffmpeg` and `pip install bpy piper-tts numpy scipy opencv-python-headless pillow OpenEXR` (Python 3.13).
Voice: `en_US-ljspeech-high` from huggingface.co/rhasspy/piper-voices (public-domain dataset).
Fonts: Anton and Special Elite from github.com/google/fonts.

Run inside `short/` (WORK, FONTS and VOICE are your own paths):

    python scene.py WORK/final 100 24 all
    python sound.py episodes/001-baby-monitor.json VOICE.onnx WORK
    python comp.py WORK/final WORK FONTS out.mp4

`render.py` and `stories/` are the earlier widescreen version.

## Stories made
1. My Baby Monitor Whispered In MY Voice

Daily steps are in `DAILY.md`; past episodes are in `LOG.md`. The blocky engine is in `blocky/`.
