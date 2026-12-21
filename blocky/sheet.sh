#!/bin/bash
# contact sheet with one frame from late in every spoken line: sheet.sh EPISODE WORKDIR OUT.jpg
T=$(node -e 'const j=JSON.parse(require("fs").readFileSync(process.argv[1]+"/timing.json"));console.log(j.lines.map(l=>(l.a+(l.b-l.a)*.8).toFixed(2)).join(" "))' "$2"); node render.mjs "$1" "$2" "$3" stills $T
