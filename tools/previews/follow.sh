#!/usr/bin/env bash
# Mix and encode each dubbed film as soon as all its Turkish lines exist, while tts.py is still working on the rest
# (the TTS keeps the GPU busy, the CPU is free).   bash tools/previews/follow.sh .previews-work
W=$1; C=${PREVIEW_TTS_PY:?set PREVIEW_TTS_PY}
export ENCODE_THREADS=6
while :; do
  left=0
  for d in "$W"/src/*/; do
    s=$(basename "$d"); [ -f "$d/script.json" ] || continue
    [ -s "$W/out/$s.mp4" ] && [ "$d/dub.wav" -ot "$W/out/$s.mp4" ] && continue
    n=$(python -I -c "import json,sys;d=json.load(open(sys.argv[1],encoding='utf-8'));print(len(d['lines']) if d.get('mode','dub')=='dub' else -1)" "$d/script.json")
    [ "$n" = "-1" ] && continue
    have=$(ls "$d/tts/"*.wav 2>/dev/null | wc -l)
    if [ "$have" -ge "$n" ]; then
      $C tools/previews/dub.py "$d" && python -I tools/previews/encode.py "$d" "$W/out" | tail -1
    else left=$((left+1)); fi
  done
  [ $left -eq 0 ] && { echo "all dubbed films encoded"; break; }
  sleep 60
done
