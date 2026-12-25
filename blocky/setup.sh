#!/bin/bash
# Prepares a machine for the blocky videos: ./setup.sh WORK   (safe to run again; produce.py calls it)
set -e; W=$(realpath -m "${1:?work folder}"); cd "$(dirname "$0")"; mkdir -p "$W"; P=()
# Mesa draws the picture about three times faster than Chromium's own driver; FluidSynth and its free GM sounds play the music
for p in libegl1 libegl-mesa0 mesa-vulkan-drivers fluidsynth fluid-soundfont-gm; do dpkg -s $p >/dev/null 2>&1 || P+=($p); done
[ ${#P[@]} = 0 ] || { apt-get update -qq || true; DEBIAN_FRONTEND=noninteractive apt-get install -y -qq --no-install-recommends "${P[@]}" >/dev/null; }
[ -x "$W/venv/bin/python" ] || python3 -m venv "$W/venv"
"$W/venv/bin/python" -c 'import numpy, scipy, faster_whisper, kokoro_onnx' 2>/dev/null || "$W/venv/bin/python" -m pip install -q numpy scipy faster-whisper kokoro-onnx
[ -d node_modules/three ] || npm ci --silent
# the free narrator (Kokoro, Apache 2.0), used by freevoice.py
mkdir -p "$W/kokoro"; for f in kokoro-v1.0.onnx voices-v1.0.bin; do [ -s "$W/kokoro/$f" ] || { curl -sSfL -m 600 -o "$W/kokoro/$f.part" "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/$f"; mv "$W/kokoro/$f.part" "$W/kokoro/$f"; }; done
