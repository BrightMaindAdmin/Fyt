#!/usr/bin/env python3
"""Generate a painted background plate with Gemini image models.

  python3 tools/gen_plate.py <out.png> "<prompt>" [--ref in.png ...] [--model gemini-3-pro-image] [--aspect 16:9] [--size 2K]

The API key is injected by the network proxy (header x-goog-api-key); this script sends a placeholder.
--ref images are sent before the prompt (for edits or to keep a scene consistent).
"""
import argparse, base64, json, os, sys, urllib.request

p = argparse.ArgumentParser()
p.add_argument('out')
p.add_argument('prompt')
p.add_argument('--ref', action='append', default=[])
p.add_argument('--model', default='gemini-3-pro-image')
p.add_argument('--aspect', default='16:9')
p.add_argument('--size', default='2K')
a = p.parse_args()

parts = []
for r in a.ref:
    mime = 'image/png' if r.endswith('.png') else 'image/jpeg'
    parts.append({'inline_data': {'mime_type': mime, 'data': base64.b64encode(open(r, 'rb').read()).decode()}})
parts.append({'text': a.prompt})
body = {
    'contents': [{'parts': parts}],
    'generationConfig': {'responseModalities': ['IMAGE'], 'imageConfig': {'aspectRatio': a.aspect, 'imageSize': a.size}},
}
req = urllib.request.Request(
    f'https://generativelanguage.googleapis.com/v1beta/models/{a.model}:generateContent',
    data=json.dumps(body).encode(),
    headers={'Content-Type': 'application/json', 'x-goog-api-key': 'proxy-injected'},
)
try:
    res = json.loads(urllib.request.urlopen(req, timeout=300).read())
except urllib.error.HTTPError as e:
    sys.exit(f'HTTP {e.code}: {e.read().decode()[:800]}')
for c in res.get('candidates', []):
    for part in c.get('content', {}).get('parts', []):
        d = part.get('inlineData') or part.get('inline_data')
        if d:
            os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
            open(a.out, 'wb').write(base64.b64decode(d['data']))
            print(a.out)
            sys.exit(0)
sys.exit('no image returned: ' + json.dumps(res)[:800])
