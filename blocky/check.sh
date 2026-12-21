#!/bin/bash
# Checks a finished video: size, length, audio, loudness and one frame per spoken line. check.sh VIDEO WORKDIR OUT.jpg
F=$1; ffprobe -v error -show_entries stream=codec_name,width,height:format=duration,size -of csv=p=0 "$F" | tr '\n' ' '; ffmpeg -hide_banner -i "$F" -af ebur128=peak=true -vn -f null - 2>&1 | grep -E "^ +(I|Peak):" | tail -2 | tr '\n' ' '; echo
T=$(node -e 'const j=JSON.parse(require("fs").readFileSync(process.argv[1]+"/timing.json"));console.log(j.lines.map(l=>"lt(prev_t\\,"+(l.a+(l.b-l.a)*.5).toFixed(2)+")*gte(t\\,"+(l.a+(l.b-l.a)*.5).toFixed(2)+")").join("+"))' "$2")
ffmpeg -y -v error -i "$F" -vf "select='$T',scale=216:-1,tile=7x2" -frames:v 1 "$3"
