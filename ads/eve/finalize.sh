#!/usr/bin/env bash
# Render an Eve ad composition and encode the delivery file at -14 LUFS / -1.5 dBTP (two-pass loudnorm).
# usage: ads/eve/finalize.sh <composition-id> <version-tag>   e.g. ads/eve/finalize.sh eve-ad-916 v1
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
COMP="$1"; TAG="$2"
cd "$ROOT/remotion"
npx tsc -p . || { echo "Type errors: fix before rendering"; exit 1; }
npx remotion render src/index.ts "$COMP" "out/$COMP.mp4" --codec=h264 --crf=16 --browser-executable=/opt/pw-browsers/chromium_headless_shell
mkdir -p "$ROOT/ads/eve/final"
OUT="$ROOT/ads/eve/final/$COMP-$TAG.mp4"
M=$(ffmpeg -hide_banner -i "out/$COMP.mp4" -af loudnorm=I=-14:TP=-1.9:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
get() { echo "$M" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -loglevel error -y -i "out/$COMP.mp4" -c:v libx264 -crf 19 -preset slow -pix_fmt yuv420p -movflags +faststart \
  -af "loudnorm=I=-14:TP=-1.9:LRA=11:measured_I=$(get input_i):measured_TP=$(get input_tp):measured_LRA=$(get input_lra):measured_thresh=$(get input_thresh):offset=$(get target_offset):linear=true" \
  -c:a aac -b:a 192k -ar 48000 "$OUT"
ffmpeg -i "$OUT" -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+I:|^\s+Peak:" | tail -2
echo "$OUT"
