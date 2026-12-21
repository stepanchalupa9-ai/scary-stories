#!/bin/bash
# Prepares a machine to make episodes. Usage: ./setup.sh WORKDIR
set -e; W=${1:?workdir}; mkdir -p "$W/voice"; R=$(cd "$(dirname "$0")" && pwd)
[ -d "$W/venv" ] || python3 -m venv "$W/venv"
"$W/venv/bin/pip" install -q piper-tts numpy scipy opencv-python-headless pillow OpenEXR bpy
B=https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US/ljspeech/high
for f in en_US-ljspeech-high.onnx.json en_US-ljspeech-high.onnx; do [ -s "$W/voice/$f" ] || curl -fsSL --retry 3 -o "$W/voice/$f" "$B/$f"; done
(cd "$R/blocky" && npm ci --silent)
