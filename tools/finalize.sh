#!/usr/bin/env bash
# Render an episode's main composition and encode the delivery file at YouTube loudness (-14 LUFS, -1.5 dBTP).
# usage: [GL=swangle] [CONCURRENCY=4] tools/finalize.sh <episode-slug> [version-tag]
#   GL: needed for three.js episodes (ep06+) on the cloud box: swangle or angle
#   -> episodes/<slug>/final/whyre-<id>-<tag>.mp4, then prints integrated loudness and true peak
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SLUG="$1"; TAG="${2:-$(date +%Y%m%d-%H%M)}"
CFG="$ROOT/episodes/$SLUG/episode.json"
ID=$(python3 -c "import json,sys;print(json.load(open(sys.argv[1]))['id'])" "$CFG")
COMP=$(python3 -c "import json,sys;print(json.load(open(sys.argv[1]))['composition'])" "$CFG")
cd "$ROOT/remotion"
npx tsc -p . || { echo "Type errors: fix them before rendering (they can render silently wrong, e.g. a missing colour)"; exit 1; }
npx remotion render src/index.ts "$COMP" "out/$COMP.mp4" --codec=h264 --crf=17 --browser-executable=/opt/pw-browsers/chromium_headless_shell ${GL:+--gl=$GL} ${CONCURRENCY:+--concurrency=$CONCURRENCY}
mkdir -p "$ROOT/episodes/$SLUG/final"
OUT="$ROOT/episodes/$SLUG/final/whyre-$ID-$TAG.mp4"
ffmpeg -loglevel error -y -i "out/$COMP.mp4" -c:v libx264 -crf 22 -preset slow -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:a aac -b:a 192k -ar 48000 "$OUT"
ffmpeg -i "$OUT" -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+I:|^\s+Peak:" | tail -2
echo "$OUT"
