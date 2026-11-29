#!/usr/bin/env bash
# Voice some films on the second machine (the laptop's GPU) while this one voices the rest.
#   bash tools/previews/laptop_tts.sh .previews-work slug1 slug2 ...
# Sends only what tts.py needs (script.json per film, tts.py, the voice reference), runs it there with --skip-done,
# then brings each film's tts/*.wav back into <work>/src/<slug>/tts/. Host in <work>/laptop.txt (user@ip).
set -eu
W=$1; shift
H=$(cat "$W/laptop.txt"); R=stylist-tts   # in the laptop user's home (ssh starts there)
REFS=${PREVIEW_REFS:?set PREVIEW_REFS}
tmp=$(mktemp -d)
mkdir -p "$tmp/work/src" "$tmp/refs"
cp tools/previews/tts.py "$tmp/"; cp "$REFS/esat.wav" "$tmp/refs/"
for s in "$@"; do mkdir -p "$tmp/work/src/$s"; cp "$W/src/$s/script.json" "$tmp/work/src/$s/"; done
tar -C "$tmp" -czf - . | ssh -o BatchMode=yes "$H" "tar -xzf - -C $R"
dirs=$(for s in "$@"; do printf 'work/src/%s ' "$s"; done)
ssh -n -o BatchMode=yes -o ServerAliveInterval=30 "$H" "cd stylist-tts && set TTS_REFS=refs&& venv\\Scripts\\python tts.py --skip-done $dirs"
for s in "$@"; do
  mkdir -p "$W/src/$s/tts"
  ssh -n -o BatchMode=yes "$H" "tar -C $R/work/src/$s -cf - tts" | tar -C "$W/src/$s" -xf -
done
rm -rf "$tmp"
echo "laptop: $# films voiced and copied back"
