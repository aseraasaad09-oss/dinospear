# planet/coast.png: how far every point of the Earth is from the coast (+ land, - sea), from Natural Earth 1:50m (public domain).
#   npm i world-atlas@2 topojson-client && node land.js && python3 sdf.py
# pixel = 128 + sign * sqrt(km / 1000) * 127, 2048 x 1024, equirectangular
import json, numpy as np
from PIL import Image, ImageDraw
from scipy.spatial import cKDTree
P = json.load(open('land.json')); W, H = 8192, 4096
im = Image.new('L', (W, H), 0); d = ImageDraw.Draw(im)
def rings(r):                      # unwrap the date line, close around the pole, and draw it on all three copies of the map
    out = [list(r[0])]
    for x, y in r[1:]:
        px = out[-1][0]
        while x - px > 180: x -= 360
        while x - px < -180: x += 360
        out.append([x, y])
    if abs(out[-1][0] - out[0][0]) > 180: out += [[out[-1][0], -90], [out[0][0], -90]]
    return [[((x + o + 180) / 360 * W, (90 - y) / 180 * H) for x, y in out] for o in (-360, 0, 360)]
for p in P:
    for q in rings(p[0]): d.polygon(q, fill=255)
for p in P:
    for h in p[1:]:
        for q in rings(h): d.polygon(q, fill=0)
a = np.asarray(im) > 127
def vec(r, c, w, h):
    la = np.radians(90 - (r + .5) / h * 180); lo = np.radians((c + .5) / w * 360 - 180)
    return np.stack([np.cos(la) * np.cos(lo), np.sin(la), np.cos(la) * np.sin(lo)], -1)
e = (a != np.roll(a, 1, 1)); e[1:] |= a[1:] != a[:-1]
t = cKDTree(vec(*np.nonzero(e), W, H))
r, c = np.mgrid[0:1024, 0:2048]
dist = t.query(vec(r.ravel(), c.ravel(), 2048, 1024), workers=-1)[0].reshape(1024, 2048) * 6371
s = a.reshape(1024, 4, 2048, 4).mean((1, 3))
v = np.where(s > .5, 1, -1) * np.sqrt(np.minimum(dist / 1000, 1)) * 127 + 128
Image.fromarray(np.clip(np.round(v), 1, 255).astype(np.uint8)).save('coast.png')
