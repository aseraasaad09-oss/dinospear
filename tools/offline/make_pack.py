#!/usr/bin/env python3
"""Builds offline/pack.json: every file the site needs with no internet (V2.28.0 offline mode).
Run from the repo root before a release:  python3 tools/offline/make_pack.py [path/to/node_modules/three]
Left out on purpose: old versions (versions/), promo videos, tools, sql, notes — and version.json (always asks the internet).
ASER WORLD (aserworld/build) is listed apart: its parts go into its own 'aserworld-<v>' cache, the one play.js reads."""
import json, os, re, subprocess, sys

SKIP = re.compile(r'^(versions/|promo/|tools/|sql/|src_live/|\.github/|aserworld/build/|offline/pack\.json$|version\.json$|CNAME$|\.gitignore$|.*\.(py|md|tsv|sql)$|.*\.dec9-done$)')
out = subprocess.run(['git', 'ls-files', '-s'], capture_output=True, text=True, check=True).stdout
files, total = [], 0
for line in out.splitlines():
    meta, path = line.split('\t', 1)
    if SKIP.match(path) or not os.path.isfile(path):
        continue
    size = os.path.getsize(path)
    files.append([path, meta.split()[1][:10], size]); total += size

# libraries from the CDN: every URL written in a page, plus every three.js addon a page imports and what those import
src = ''.join(open(p, encoding='utf-8', errors='ignore').read() for p, _, _ in files if p.endswith(('.html', '.js', '.mjs')))
BASE = 'https://cdn.jsdelivr.net/npm/three@0.169.0/'
cdn = set(u for u in re.findall(r'https://(?:cdn\.jsdelivr\.net|unpkg\.com)/npm/[^"\'\s)`]+\.(?:js|json)', src) if '/gh/' not in u)
cdn |= set(BASE + 'examples/jsm/' + a for a in re.findall(r'three/addons/([A-Za-z0-9_/.-]+\.js)', src))
three = sys.argv[1] if len(sys.argv) > 1 else os.path.expanduser('~/tests/node_modules/three')
todo = [u for u in cdn if u.startswith(BASE + 'examples/jsm/')]
while todo and os.path.isdir(three):
    u = todo.pop(); rel = u[len(BASE):]
    p = os.path.join(three, rel)
    if not os.path.isfile(p): continue
    for imp in re.findall(r'from\s+[\'"](\.{1,2}/[^\'"]+)[\'"]', open(p, encoding='utf-8').read()):
        n = os.path.normpath(os.path.join(os.path.dirname(rel), imp)).replace(os.sep, '/')
        full = BASE + n
        if full not in cdn: cdn.add(full); todo.append(full)

aw = None
if os.path.isfile('aserworld/build/game.json'):
    m = json.load(open('aserworld/build/game.json'))
    parts = [p for f in m['files'] for p in f['parts']]
    aw = {'v': m['v'], 'parts': parts, 'size': sum(os.path.getsize('aserworld/build/' + p) for p in parts),
          'more': [p for p in os.listdir('aserworld/build') if p not in parts]}

ver = json.load(open('version.json')).get('v', '')
json.dump({'v': ver, 'total': total, 'files': files, 'cdn': sorted(cdn), 'aserworld': aw}, open('offline/pack.json', 'w'), separators=(',', ':'))
print(len(files), 'files', round(total / 1048576, 1), 'MB ·', len(cdn), 'CDN files · ASER WORLD', aw and round(aw['size'] / 1048576), 'MB')
