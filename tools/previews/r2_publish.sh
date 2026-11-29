#!/usr/bin/env bash
# Put the sample films on Cloudflare R2 (the Stylist account's "stylist" cf profile only) and print the public base.
#   bash tools/previews/r2_publish.sh <publish dir>      (the folder manifest.py filled)
# Creates the bucket if missing (Eastern Europe), opens its r2.dev address, allows cross-origin GET (the subtitles
# are fetched by <track crossorigin>), then uploads every file with its MIME type; files already there are re-put.
set -eu
DIR=$1; B=stylist-previews; P=(--profile stylist)
cf r2 buckets create --name "$B" --location-hint eeur "${P[@]}" >/dev/null 2>&1 || echo "bucket exists (or create failed; the next step tells)"
cf r2 buckets domains managed update "$B" --enabled true --force "${P[@]}" >/dev/null
cf r2 buckets cors update "$B" --force --rules '[{"allowed":{"origins":["*"],"methods":["GET","HEAD"],"headers":["*"]},"maxAgeSeconds":86400}]' "${P[@]}" >/dev/null
domain=$(cf r2 buckets domains managed list --bucket-name "$B" "${P[@]}" 2>/dev/null | grep -o '"domain": *"[^"]*"' | head -1 | cut -d'"' -f4)
n=0
for f in "$DIR"/*; do
  case "$f" in *.mp4) t=video/mp4;; *.webp) t=image/webp;; *.vtt) t="text/vtt; charset=utf-8";; *) continue;; esac
  cf r2 objects put "$(basename "$f")" --bucket-name "$B" --file "$f" --content-type "$t" "${P[@]}" >/dev/null && n=$((n+1)) || echo "FAILED $(basename "$f")"
done
echo "uploaded $n files; public base: https://$domain/"
