#!/bin/bash
# Hosts MP4s on the `media` branch, all in one commit, so YouTube upload can fetch them. Usage: ./publish-file.sh FILE.mp4 [FILE.mp4 ...]
# Prints one public link per file. A hosted file with the same name is replaced. Nothing already hosted is downloaded.
set -e; R=stepanchalupa9-ai/scary-stories; D=$(mktemp -d); trap 'rm -rf "$D"' EXIT
git clone -q --bare --depth 1 --branch media --filter=blob:none "https://github.com/$R" "$D/r"; export GIT_DIR=$D/r GIT_INDEX_FILE=$D/index
git read-tree media; for f in "$@"; do git update-index --add --cacheinfo "100644,$(git hash-object -w "$f"),$(basename "$f")"; done
C=$(git commit-tree "$(git write-tree --missing-ok)" -p media -m "Host $(for f in "$@"; do basename "$f"; done | tr '\n' ' ')"); git push -q --no-thin origin "$C:refs/heads/media"
for f in "$@"; do echo "https://raw.githubusercontent.com/$R/media/$(basename "$f")"; done
