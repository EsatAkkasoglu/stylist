#!/usr/bin/env bash
# Render one film with N Chromium workers in parallel (frame ranges), then let render.mjs assemble the master.
#   bash tools/films/render_par.sh <film dir> <out dir> <workers> [render.mjs options, e.g. --gpu --w 1920 --h 1080]
# One Chromium draws a frame on one core; 2D canvas films are CPU-bound, so workers ~ cores/2 is the sweet spot.
set -eu
F=$1; O=$2; N=$3; shift 3
n=${FRAMES:-$(node tools/films/render.mjs "$F" "$O" --count "$@" | grep -o -E "^frames [0-9]+" | grep -o -E "[0-9]+")}
[ -z "$n" ] && { echo "set FRAMES=<count> (could not read window.frames)"; exit 2; }
step=$(( (n + N - 1) / N )); pids=()
for ((i=0; i<N; i++)); do a=$((i*step)); b=$(( a+step-1 < n-1 ? a+step-1 : n-1 )); [ $a -gt $((n-1)) ] && break
  node tools/films/render.mjs "$F" "$O" --frames $a-$b --resume "$@" > "$O.w$i.log" 2>&1 & pids+=($!); done
for p in "${pids[@]}"; do wait $p; done
node tools/films/render.mjs "$F" "$O" --resume "$@" | tail -2   # every frame exists: only assembles the master
