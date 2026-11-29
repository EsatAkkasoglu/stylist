#!/usr/bin/env bash
# Whisper-check every dubbed line; regenerate the ones that do not match with a new seed; up to 3 rounds.
#   bash tools/previews/redo_loop.sh .previews-work     -> <work>/redo_final.json: lines still failing (rewrite them)
W=$1
# machine paths come from the environment (see README.md): PREVIEW_TTS_PY (python with chatterbox + torch CUDA),
# PREVIEW_WHISPER_PY (python with faster-whisper), PREVIEW_REFS (folder with the voice reference esat.wav)
C=${PREVIEW_TTS_PY:?set PREVIEW_TTS_PY}
Q=${PREVIEW_WHISPER_PY:?set PREVIEW_WHISPER_PY}
D=$(python -I -c "
import json,glob,os
print(' '.join(os.path.dirname(f) for f in sorted(glob.glob('$W/src/*/script.json')) if json.load(open(f,encoding='utf-8')).get('mode','dub')=='dub'))")
$Q tools/previews/listen.py tts --redo "$W/redo.json" $D 2>&1 | grep -v -i warn > "$W/listen_r0.log"; tail -1 "$W/listen_r0.log"
for round in 1 2 3; do
  n=$(python -I -c "import json;print(sum(map(len,json.load(open('$W/redo.json')).values())))")
  [ "$n" = "0" ] && break
  only=$(python -I -c "import json;print(' '.join('$W/src/'+k for k in json.load(open('$W/redo.json'))))")
  $C tools/previews/tts.py --redo "$W/redo.json" --seed $((100 * round + 7)) $only 2>&1 | grep -E "slot" > "$W/tts_r$round.log"
  $Q tools/previews/listen.py tts --redo "$W/redo.json" $only 2>&1 | grep -v -i warn > "$W/listen_r$round.log"
  echo "round $round: $(tail -1 "$W/listen_r$round.log")"
done
cp "$W/redo.json" "$W/redo_final.json"
