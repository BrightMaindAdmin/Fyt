#!/usr/bin/env python3
"""Fetch CC0 assets from Poly Haven into remotion/public/ph/.

  python3 tools/ph_fetch.py tex clay_plaster dark_planks ...   # diff, nor_gl, rough (1k jpg)
  python3 tools/ph_fetch.py hdri kloppenheim_06_puresky        # 1k .hdr
  python3 tools/ph_fetch.py model wooden_crate_01 ...          # 1k glTF + textures

Res defaults to 1k; set PH_RES=2k to change. Skips files already present.
"""
import json, os, sys, urllib.request

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'remotion', 'public', 'ph')
RES = os.environ.get('PH_RES', '1k')


def get(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'fyt-asset-fetch/1.0'})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


def save(url, path):
    if os.path.exists(path):
        return
    os.makedirs(os.path.dirname(path), exist_ok=True)
    data = get(url)
    with open(path, 'wb') as f:
        f.write(data)
    print(f'  {os.path.relpath(path, ROOT)}  {len(data)//1024} KB')


def files(asset):
    return json.loads(get(f'https://api.polyhaven.com/files/{asset}'))


def tex(asset):
    d = files(asset)
    for key, name in (('Diffuse', 'diff'), ('nor_gl', 'nor'), ('Rough', 'rough')):
        if key in d:
            save(d[key][RES]['jpg']['url'], os.path.join(ROOT, 'tex', asset, f'{name}.jpg'))


def hdri(asset):
    d = files(asset)
    save(d['hdri'][RES]['hdr']['url'], os.path.join(ROOT, 'hdri', f'{asset}.hdr'))


def model(asset):
    g = files(asset)['gltf'][RES]['gltf']
    base = os.path.join(ROOT, 'models', asset)
    save(g['url'], os.path.join(base, f'{asset}.gltf'))
    for rel, f in g.get('include', {}).items():
        save(f['url'], os.path.join(base, rel))


if __name__ == '__main__':
    kind, *assets = sys.argv[1:]
    fn = {'tex': tex, 'hdri': hdri, 'model': model}[kind]
    for a in assets:
        print(a)
        fn(a)
