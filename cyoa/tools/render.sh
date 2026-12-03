#!/usr/bin/env bash
# Render a CYOA episode and land it at -14 LUFS (measured gain + limiter, then re-measured).
#   cyoa/tools/render.sh <composition-id> <out.mp4>      (run from the repo root)
set -euo pipefail
comp=$1; out=$(realpath -m "$2")
cd "$(dirname "$0")/../../remotion"
npx remotion render src/index.ts "$comp" "$out.tmp.mp4" --codec=h264 --crf=20 --concurrency=4 --log=error \
  --browser-executable=/opt/pw-browsers/chromium_headless_shell
lufs() { ffmpeg -hide_banner -i "$1" -af loudnorm=print_format=json -f null - 2>&1 | grep '"input_i"' | grep -o '[-0-9.]*'; }
I=$(lufs "$out.tmp.mp4")
ffmpeg -v error -y -i "$out.tmp.mp4" -c:v copy -af "volume=$(python3 -c "print(round(-14-($I),2))")dB,alimiter=limit=0.89:level=false" \
  -c:a aac -b:a 192k "$out"
rm "$out.tmp.mp4"
echo "$out  loudness $(lufs "$out") LUFS (was $I)"
