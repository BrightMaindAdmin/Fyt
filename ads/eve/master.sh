#!/usr/bin/env bash
# High-resolution master of an Eve ad composition. The ad is vector, so --scale renders real extra resolution
# (scale 2: 1080x1920 -> 2160x3840). Picture is rendered near-lossless, then encoded once more at visually lossless
# CRF 12 converting Remotion's full-range (yuvj420p) output to standard-range yuv420p, which players and Meta expect.
# Colour: Remotion encodes with the BT.601 matrix, so keep it and tag bt470bg (re-tagging/converting to BT.709 shifted the
# brand olive by ~6 levels in testing); this matches the 1080 delivery from finalize.sh.
# audio is two-pass loudnormed to -14 LUFS / -1.5 dBTP, AAC 320k 48 kHz.
# usage: ads/eve/master.sh <composition-id> <version-tag> [scale=2]   -> ads/eve/final/master/<comp>-<tag>-<WxH>.mp4
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
COMP="$1"; TAG="$2"; SCALE="${3:-2}"
cd "$ROOT/remotion"
npx tsc -p . || { echo "Type errors: fix before rendering"; exit 1; }
npx remotion render src/index.ts "$COMP" "out/$COMP-x$SCALE.mp4" --scale="$SCALE" --codec=h264 --crf=10 --concurrency=4 --browser-executable=/opt/pw-browsers/chromium_headless_shell
SRC="out/$COMP-x$SCALE.mp4"
WH=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of json "$SRC" | python3 -c "import json,sys;s=json.load(sys.stdin)['streams'][0];print(f"{s['width']}x{s['height']}")")
mkdir -p "$ROOT/ads/eve/final/master"
OUT="$ROOT/ads/eve/final/master/$COMP-$TAG-$WH.mp4"
M=$(ffmpeg -hide_banner -i "$SRC" -af loudnorm=I=-14:TP=-1.9:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
get() { echo "$M" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -loglevel error -y -i "$SRC" -vf "scale=in_range=full:out_range=tv,format=yuv420p" -c:v libx264 -crf 12 -preset slow -profile:v high -level 5.2 \
  -colorspace bt470bg -color_range tv -movflags +faststart \
  -af "loudnorm=I=-14:TP=-1.9:LRA=11:measured_I=$(get input_i):measured_TP=$(get input_tp):measured_LRA=$(get input_lra):measured_thresh=$(get input_thresh):offset=$(get target_offset):linear=true" \
  -c:a aac -b:a 320k -ar 48000 "$OUT"
ffmpeg -i "$OUT" -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+I:|^\s+Peak:" | tail -2
echo "$OUT"
