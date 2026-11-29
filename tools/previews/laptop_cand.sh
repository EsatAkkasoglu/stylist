#!/usr/bin/env bash
# Candidate takes for the long lines (<work>/long.json) on the laptop: one tts.py run per seed into tts_cand_<seed>/,
# copied back next to each film's tts/. Then: python tighten.py pick <work> <seeds...>
#   bash tools/previews/laptop_cand.sh .previews-work 11 23 37 51
set -eu
W=$1; shift
H=$(cat "$W/laptop.txt"); R=stylist-tts   # in the laptop user's home (ssh starts there)
slugs=$(python -I -c "import json,sys;print(' '.join(json.load(open(sys.argv[1]))))" "$W/long.json")
tmp=$(mktemp -d); mkdir -p "$tmp/work/src"
cp tools/previews/tts.py "$tmp/"; cp "$W/long.json" "$tmp/work/"
for s in $slugs; do mkdir -p "$tmp/work/src/$s"; cp "$W/src/$s/script.json" "$tmp/work/src/$s/"; done
tar -C "$tmp" -czf - . | ssh -o BatchMode=yes "$H" "tar -xzf - -C $R"
dirs=$(for s in $slugs; do printf 'work/src/%s ' "$s"; done)
for seed in "$@"; do
  ssh -n -o BatchMode=yes -o ServerAliveInterval=30 "$H" "cd stylist-tts && set TTS_REFS=refs&& venv\\Scripts\\python tts.py --redo work/long.json --seed $seed --out tts_cand_$seed $dirs" 2>&1 | grep -c slot
done
for s in $slugs; do ssh -n -o BatchMode=yes "$H" "tar -C $R/work/src/$s -cf - $(printf 'tts_cand_%s ' "$@")" | tar -C "$W/src/$s" -xf -; done
rm -rf "$tmp"; echo "candidates back for $(echo $slugs | wc -w) films"
