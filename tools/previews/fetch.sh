#!/usr/bin/env bash
# Download each style's demo film and the files the pipeline reads (cue times, metadata, credits, voice cast).
#   bash tools/previews/fetch.sh .previews-work   (needs gh; reads <work>/slugs.txt and <work>/lemo_tree.txt)
set -u
W=$1; REPO=lemomo-ai/lemo-opuscar
one() {
  s=$1; d="$W/src/$s"; mkdir -p "$d"
  [ -s "$d/$s.mp4" ] || gh release download films --repo $REPO -p "$s.mp4" -D "$d" --clobber >/dev/null 2>&1 || echo "NO FILM $s"
  for f in $(grep -E "^styles/$s/([^/]+\.srt|style\.json|demo/CREDITS|demo/lines\.json)$" "$W/lemo_tree.txt"); do
    out="$d/$(basename "$f")"; [ -s "$out" ] || gh api "repos/$REPO/contents/$f" --jq .content 2>/dev/null | base64 -d > "$out"
  done
  echo "ok $s"
}
export -f one; export W REPO
xargs -P 4 -I{} bash -c 'one {}' < "$W/slugs.txt"
