#!/bin/bash
# Hosts one MP4 on the `media` branch so YouTube upload can fetch it. Usage: ./publish-file.sh FILE.mp4
# Prints the public link. Each file stays in the branch; nothing is overwritten.
set -e; F=$(realpath "$1"); N=$(basename "$F"); U=https://github.com/stepanchalupa9-ai/scary-stories; D=$(mktemp -d)
git clone -q --depth 1 --branch media --filter=blob:none --no-checkout "$U" "$D"; cd "$D"; git reset -q; H=$(git hash-object -w "$F")
git update-index --add --cacheinfo 100644,"$H","$N"; git commit -qm "Host $N"; git push -q origin media
echo "https://raw.githubusercontent.com/stepanchalupa9-ai/scary-stories/media/$N"
