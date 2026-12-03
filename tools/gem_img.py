#!/usr/bin/env python3
"""Gemini image generation (Nano Banana) for Whyre/VN art.

The API key is injected by the environment's network proxy (network secret on
generativelanguage.googleapis.com, header x-goog-api-key), so it never lives in
this repo or in the shell. A dummy header value is sent and replaced in transit.

  python3 tools/gem_img.py out.png "prompt" [--ar 3:4] [--ref a.png --ref b.png] [--model M]

--ref images are sent before the prompt (character consistency / edits).
"""
import argparse, base64, json, sys, urllib.request, urllib.error

API = "https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent"
DEFAULT_MODEL = "gemini-3.1-flash-image"


def generate(prompt, refs=(), ar="3:4", model=DEFAULT_MODEL, size=None):
    parts = []
    for r in refs:
        mime = "image/png" if r.lower().endswith(".png") else "image/jpeg"
        parts.append({"inline_data": {"mime_type": mime, "data": base64.b64encode(open(r, "rb").read()).decode()}})
    parts.append({"text": prompt})
    img_cfg = {"aspectRatio": ar}
    if size:
        img_cfg["imageSize"] = size
    body = {"contents": [{"role": "user", "parts": parts}],
            "generationConfig": {"responseModalities": ["IMAGE"], "imageConfig": img_cfg}}
    req = urllib.request.Request(API.format(m=model), data=json.dumps(body).encode(),
                                 headers={"Content-Type": "application/json", "x-goog-api-key": "dummy"})
    try:
        with urllib.request.urlopen(req, timeout=300) as r:
            d = json.load(r)
    except urllib.error.HTTPError as e:
        sys.exit(f"HTTP {e.code}: {e.read().decode()[:800]}")
    for c in d.get("candidates", []):
        for p in c.get("content", {}).get("parts", []):
            blob = p.get("inline_data") or p.get("inlineData")
            if blob:
                return base64.b64decode(blob["data"]), d.get("usageMetadata", {})
    sys.exit("No image returned: " + json.dumps(d)[:800])


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("out")
    ap.add_argument("prompt")
    ap.add_argument("--ar", default="3:4")
    ap.add_argument("--ref", action="append", default=[])
    ap.add_argument("--model", default=DEFAULT_MODEL)
    ap.add_argument("--size")
    a = ap.parse_args()
    data, usage = generate(a.prompt, a.ref, a.ar, a.model, a.size)
    open(a.out, "wb").write(data)
    print(a.out, len(data), "bytes", usage.get("totalTokenCount", ""))
