"""DINOSPEAR scene maker — vehicles, two places and small things (V01, V2.44): assets/models/scenes/{v_,b_,t_}*.glb.   2D first: assets/img/scenes/
Run:  python tools/blender/scenes_things.py [name …]
Nodes: body · wheel* (turn) · rotor, rotor2 (spin) · siren (blinks). Front = -Y (becomes +Z in three.js)."""
import bpy, os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import break_models as B
from break_models import M, box, cyl, lathe, PI
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'models', 'scenes'); os.makedirs(OUT, exist_ok=True)
def lin(h): c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]; return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c)
def m(n, h, r=.6, mt=0, glow=0):
    a = M(n, lin(h), r, mt)
    if glow: q = a.node_tree.nodes['Principled BSDF']; q.inputs['Emission Color'].default_value = (*lin(h), 1); q.inputs['Emission Strength'].default_value = glow
    return a
def hull(sections, mat, name=None):
    """a car body: cross sections along Y [(y, half width bottom, half width top, z bottom, z top, corner)] joined and smoothed"""
    v, f = [], []; n = 16
    for y, wb, wt, z0, z1, c in sections:
        pts = [(wb - c * .5, z0), (wb, z0 + c * .5), (wb, z0 + (z1 - z0) * .5), (wt, z1 - c), (wt - c * .35, z1 - c * .3), (wt - c, z1), (wt * .45, z1 + .008), (0, z1 + .012)]
        ring = pts + [(-x, z) for x, z in reversed(pts)]
        v += [(x, y, z) for x, z in ring]
    k = len(sections)
    for i in range(k - 1):
        for j in range(n): a, b = i * n + j, i * n + (j + 1) % n; f.append((a, b, b + n, a + n))
    f.append(tuple(range(n))[::-1]); f.append(tuple((k - 1) * n + j for j in range(n)))
    me = bpy.data.meshes.new(name or 'hull'); me.from_pydata(v, [], f); me.materials.append(mat); o = bpy.data.objects.new(name or 'hull', me); bpy.context.scene.collection.objects.link(o)
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT'); bpy.ops.object.shade_smooth_by_angle(angle=.7); return o
KEEP = []
def part(name, fn, at=(0, 0, 0)):
    """builds something on its own around the origin, as one named node placed at `at` (wheels, rotors, sirens)"""
    before = set(bpy.data.objects); fn(); new = [o for o in bpy.data.objects if o not in before]; bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in new]; bpy.context.view_layer.objects.active = new[0]
    if len(new) > 1: bpy.ops.object.join()
    o = bpy.context.object; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); o.name = o.data.name = name; o.location = at; KEEP.append(o); return o
def wheels(ys, x, r, w=.2):
    rub, rim = m('rubber', '17181b', .9), m('rim', 'c4c9d2', .3, .8)
    def one(): cyl(r, w, (0, 0, 0), rub, rot=(0, PI / 2, 0), v=20, bevel=r * .1); cyl(r * .62, w * 1.04, (0, 0, 0), rim, rot=(0, PI / 2, 0), v=14); cyl(r * .2, w * 1.12, (0, 0, 0), rub, rot=(0, PI / 2, 0), v=8); [box((w * 1.07, r * .13, r * 1.1), (0, 0, 0), rub, rot=(k * PI / 5, 0, 0), bevel=0) for k in range(5)]
    for i, y in enumerate(ys):
        for s in (1, -1): part('wheel%d%s' % (i, 'L' if s > 0 else 'R'), one, (s * x, y, r))
def lights(y, z, x, back):
    for s in (1, -1): cyl(.085, .05, (s * x, y, z), m('headlight', 'fff6d8', .15, 0, 1.2), rot=(PI / 2, 0, 0), v=12); box((.2, .05, .1), (s * x, back, z), m('tail', 'c8161d', .3, 0, .5), bevel=.015)
def siren(z, y, w=.9):
    def s(): box((w, .2, .05), (0, 0, .02), m('dark', '1b1d22', .5), bevel=.01); box((w * .42, .17, .11), (w * .26, 0, .1), m('sirenred', 'e01b24', .2, 0, 1.6), bevel=.03); box((w * .42, .17, .11), (-w * .26, 0, .1), m('sirenblue', '1f5fff', .2, 0, 1.6), bevel=.03)
    part('siren', s, (0, y, z))
def carbody(col, col2, glass):
    hull([(-2.12, .7, .62, .32, .62, .1), (-2.02, .84, .76, .24, .74, .12), (-1.5, .88, .82, .22, .82, .1), (-.95, .89, .84, .22, .9, .08), (0, .9, .86, .22, .92, .07), (1.2, .89, .84, .22, .94, .08), (1.75, .87, .8, .24, .93, .1), (2.05, .82, .72, .3, .86, .12), (2.12, .7, .62, .36, .74, .1)], col)
    hull([(-.98, .8, .74, .86, .93, .03), (-.35, .8, .62, .86, 1.38, .05), (.1, .8, .62, .86, 1.44, .06), (.75, .8, .62, .86, 1.4, .06), (1.5, .78, .7, .86, .96, .03)], glass); hull([(-.3, .63, .6, 1.37, 1.425, .03), (.1, .64, .6, 1.4, 1.475, .03), (.72, .63, .6, 1.37, 1.44, .03)], col)
    for s in (1, -1): box((.03, .06, .5), (s * .715, .2, 1.13), col, rot=(0, -s * .32, 0), bevel=.005)
def police():
    w, n, g, d = m('white', 'f3f5f8', .28), m('cloth', '1b2f6b', .3), m('glass', '18242e', .08, .3), m('dark', '1b1d22', .5); carbody(w, n, g)
    for s in (1, -1): box((.02, 1.6, .46), (s * .893, .1, .62), n, bevel=.005); box((.022, .5, .07), (s * .9, -.2, .7), w, bevel=0); box((.16, .1, .1), (s * .95, -.72, .98), n, bevel=.02); lathe([(0, 0), (.13, .005), (.13, .02), (0, .024)], m('gold', 'e8b93a', .3, .7), 6, (s * .9, .35, .62), (0, s * PI / 2, 0))
    box((1.5, .1, .16), (0, -2.12, .36), d, bevel=.03); box((1.5, .1, .16), (0, 2.12, .38), d, bevel=.03); box((.9, .04, .14), (0, -2.1, .56), d, bevel=.01); lights(-2.06, .62, .62, 2.1); wheels((-1.32, 1.32), .82, .34); siren(1.47, .15)
def van(col, stripe, name):
    g, d, w = m('glass', '18242e', .08, .3), m('dark', '1b1d22', .5), m('white', 'f3f5f8', .35)
    hull([(-2.75, .88, .82, .4, .95, .1), (-2.6, .98, .92, .32, 1.12, .12), (-2.1, 1.0, .95, .3, 1.28, .1), (-1.35, 1.02, .93, .3, 2.02, .12), (-.95, 1.02, .95, .3, 2.1, .1)], col); hull([(-2.18, .9, .86, 1.2, 1.29, .03), (-1.42, .94, .87, 1.2, 1.98, .06), (-1.3, .94, .87, 1.2, 2.0, .06)], g)
    for s in (1, -1): box((.02, .62, .52), (s * 1.005, -1.42, 1.5), g, rot=(0, -s * .07, 0), bevel=.01); box((.14, .08, .26), (s * 1.14, -1.95, 1.4), d, bevel=.03)
    box((1.9, .1, .18), (0, -2.76, .42), d, bevel=.03); lights(-2.72, .78, .72, 2.62); return g, d, w
def ambulance():
    w, r = m('white', 'f3f5f8', .35), m('cloth', 'd3202c', .4); g, d, _ = van(w, r, ''); box((2.1, 3.5, 2.05), (0, .85, 1.43), w, bevel=.07); wheels((-1.85, 1.65), .93, .42)
    for s in (1, -1):
        box((.02, 3.4, .22), (s * 1.056, .85, .95), r, bevel=0); box((.02, 1.1, .5), (s * 1.056, .1, 1.95), g, bevel=.01); box((.022, .7, .22), (s * 1.056, 1.65, 1.75), r, bevel=0); box((.022, .22, .7), (s * 1.056, 1.65, 1.75), r, bevel=0)
    for s in (1, -1): box((.9, .03, 1.5), (s * .5, 2.61, 1.4), m('grey', 'd8dce3', .4), bevel=.01); box((.6, .035, .5), (s * .5, 2.62, 1.85), g, bevel=.01)
    box((1.6, .03, .2), (0, -.92, 2.3), r, bevel=0); box((2.0, .12, .16), (0, 2.65, .4), d, bevel=.03); siren(2.47, -.7, 1.4)
def firetruck():
    r, y, ch = m('cloth', 'c41a20', .3), m('yellow', 'f4d03a', .4), m('chrome', 'c4c9d2', .25, .9); g, d, w = m('glass', '18242e', .08, .3), m('dark', '1b1d22', .5), m('white', 'f3f5f8', .35)
    hull([(-3.3, 1.08, 1.02, .4, 2.2, .14), (-3.15, 1.16, 1.1, .36, 2.42, .16), (-1.6, 1.18, 1.12, .36, 2.46, .12), (-1.45, 1.16, 1.1, .36, 2.4, .1)], r); box((2.0, .04, .82), (0, -3.24, 1.78), g, rot=(-.07, 0, 0), bevel=.03)
    for s in (1, -1): box((.03, .6, .66), (s * 1.165, -2.75, 1.78), g, bevel=.02); box((.03, .5, .66), (s * 1.165, -2.0, 1.78), g, bevel=.02); box((.14, .08, .34), (s * 1.3, -3.1, 1.75), d, bevel=.03)
    box((2.3, 4.6, 1.75), (0, .95, 1.4), r, bevel=.05); box((2.36, 6.5, .14), (0, -.02, .98), y, bevel=.01); box((2.3, .14, .2), (0, -3.34, .5), ch, bevel=.04)
    for s in (1, -1):
        for i, yy in enumerate((-.7, .45, 1.6, 2.7)): box((.03, 1.0 if i < 3 else .8, .95), (s * 1.16, yy, 1.62), m('shutter', 'aab1bd', .35, .7), bevel=.01); [box((.035, .98 if i < 3 else .78, .012), (s * 1.165, yy, 1.24 + q * .13), d, bevel=0) for q in range(7)]
        box((.07, 4.9, .1), (s * .42, .6, 2.62), ch, bevel=.01)
    for i in range(13): cyl(.028, .84, (0, -1.7 + i * .385, 2.62), ch, rot=(0, PI / 2, 0), v=6)
    cyl(.34, .3, (0, 2.5, 2.4), d, v=16); lights(-3.33, .72, .82, 3.26); wheels((-2.35, 1.2, 2.25), 1.02, .5, .28); siren(2.47, -2.5, 1.7)
def tuktuk():
    y, k, g, d = m('cloth', 'f2b90f', .35), m('black', '15161a', .55), m('glass', '6f8fa0', .08, .2), m('dark', '26282e', .6)
    hull([(-1.28, .16, .14, .42, .78, .06), (-1.2, .34, .28, .34, .98, .1), (-.9, .5, .42, .3, 1.06, .08), (-.62, .58, .52, .3, 1.02, .06), (-.6, .58, .56, .3, .42, .03), (.1, .64, .62, .3, .42, .03), (.14, .64, .62, .3, .86, .05), (1.05, .64, .6, .3, .9, .08), (1.22, .56, .5, .36, .84, .1)], y)
    hull([(-.98, .44, .36, 1.62, 1.68, .02), (-.6, .58, .5, 1.6, 1.76, .05), (.4, .64, .55, 1.6, 1.8, .06), (1.05, .62, .52, 1.56, 1.76, .06), (1.24, .56, .46, 1.0, 1.6, .1)], k); box((.84, .02, .6), (0, -.96, 1.34), g, rot=(-.2, 0, 0), bevel=.01)
    for s in (1, -1): [cyl(.022, z1 - z0, (s * x, yy, (z0 + z1) / 2), k, v=8) for x, yy, z0, z1 in ((.47, -.78, 1.0, 1.66), (.61, .16, .85, 1.66))]; box((.02, .8, .3), (s * .62, .68, 1.32), k, bevel=.02)
    box((.44, .42, .12), (0, -.18, .72), d, bevel=.04); box((1.1, .46, .14), (0, .62, .7), m('seat', '8f1f24', .7), bevel=.05); box((1.1, .14, .5), (0, .94, 1.0), m('seat', '8f1f24', .7), bevel=.05); cyl(.018, .62, (0, -.72, 1.12), d, rot=(0, PI / 2, 0), v=8); cyl(.09, .06, (0, -1.29, .74), m('headlight', 'fff6d8', .15, 0, 1.2), rot=(PI / 2, 0, 0), v=12)
    rub, rim = m('rubber', '17181b', .9), m('rim', 'c4c9d2', .3, .8)
    def one(): cyl(.22, .12, (0, 0, 0), rub, rot=(0, PI / 2, 0), v=18, bevel=.03); cyl(.13, .13, (0, 0, 0), rim, rot=(0, PI / 2, 0), v=12)
    part('wheel0', one, (0, -1.0, .22)); [part('wheel1' + n, one, (s * .56, .72, .22)) for s, n in ((1, 'L'), (-1, 'R'))]; box((.24, .4, .05), (0, -1.0, .47), y, bevel=.02)
def train():
    r, c, g, d, ch = m('cloth', 'b81f28', .3), m('cream', 'f2e2b8', .4), m('glass', '18242e', .08, .3), m('dark', '1f2126', .6), m('chrome', 'c4c9d2', .25, .9)
    hull([(-4.6, .9, .6, .55, 1.6, .2), (-4.45, 1.2, .88, .5, 2.2, .24), (-4.0, 1.38, 1.05, .48, 2.85, .24), (-3.4, 1.42, 1.14, .48, 3.1, .22), (4.5, 1.42, 1.14, .48, 3.1, .22), (4.6, 1.38, 1.1, .5, 3.05, .22)], r); box((1.75, .07, .86), (0, -4.27, 2.42), g, rot=(-.62, 0, 0), bevel=.02); [box((.03, .5, .5), (s * 1.24, -3.75, 2.35), g, rot=(0, -s * .2, 0), bevel=.02) for s in (1, -1)]
    for s in (1, -1):
        box((.03, 8.3, .22), (s * 1.43, .3, 1.3), c, bevel=.01); [box((.05, .86, .8), (s * 1.335, y, 2.1), g, rot=(0, -s * .19, 0), bevel=.03) for y in (-2.6, -.6, .5, 1.6, 3.6)]; [box((.04, .7, 1.75), (s * 1.41, y, 1.6), c, rot=(0, -s * .06, 0), bevel=.02) for y in (-1.6, 2.6)]
        cyl(.13, .08, (s * .74, -4.5, 1.32), m('headlight', 'fff6d8', .15, 0, 1.6), rot=(PI / 2, 0, 0), v=14); cyl(.12, .3, (s * .8, -4.62, .75), ch, rot=(PI / 2, 0, 0), v=10)
    box((2.3, .3, .34), (0, -4.5, .4), d, bevel=.05); box((2.2, 8.6, .3), (0, 0, .5), d, bevel=.02); [box((1.3, 1.4, .14), (0, y, 3.16), m('grey', '9aa1ad', .5), bevel=.03) for y in (-1.5, 1.2)]
    def one(): cyl(.4, .14, (0, 0, 0), ch, rot=(0, PI / 2, 0), v=18, bevel=.02); cyl(.12, .2, (0, 0, 0), d, rot=(0, PI / 2, 0), v=8); [box((.16, .07, .66), (0, 0, 0), d, rot=(k * PI / 3, 0, 0), bevel=0) for k in range(3)]
    for i, y in enumerate((-3.3, -2.3, 2.3, 3.3)): [part('wheel%d%s' % (i, n), one, (s * .82, y, .4)) for s, n in ((1, 'L'), (-1, 'R'))]
def helicopter():
    o, w, g, d = m('cloth', 'e06a12', .3), m('white', 'f3f5f8', .35), m('glass', '16222c', .06, .3), m('dark', '1f2126', .5)
    hull([(-1.9, .12, .1, 1.0, 1.25, .05), (-1.75, .42, .34, .8, 1.5, .14), (-1.3, .7, .55, .68, 1.85, .2), (-.6, .82, .62, .62, 2.15, .24), (.3, .82, .6, .62, 2.2, .24), (1.0, .6, .42, .82, 2.1, .2), (1.5, .26, .2, 1.35, 1.95, .1), (3.6, .1, .09, 1.7, 1.92, .04), (3.8, .05, .05, 1.76, 1.88, .02)], o); hull([(-1.86, .3, .26, 1.06, 1.42, .1), (-1.42, .665, .52, 1.06, 1.84, .16), (-.85, .8, .62, 1.1, 2.08, .16)], g)
    for s in (1, -1): box((.03, .72, .7), (s * .775, -.1, 1.55), g, rot=(0, -s * .12, 0), bevel=.03); box((.02, 1.9, .1), (s * .83, .05, 1.02), w, bevel=0); cyl(.04, 2.5, (s * .78, -.2, .12), d, rot=(PI / 2, 0, 0), v=8); [cyl(.03, .72, (s * .68, y, .42), d, rot=(0, -s * .3, 0), v=6) for y in (-.8, .5)]; box((.42, .3, .04), (s * .3, 3.3, 1.82), o, bevel=.01)
    box((.05, .42, .8), (0, 3.72, 2.2), o, rot=(-.35, 0, 0), bevel=.02); cyl(.09, .34, (0, 0, 2.34), d, v=10); box((.5, 1.1, .16), (0, .25, 2.24), o, bevel=.06)
    def ro(): cyl(.12, .1, (0, 0, 0), d, v=10); [box((3.1, .2, .025), (math.cos(k * PI / 2) * 1.55, math.sin(k * PI / 2) * 1.55, .02), d, rot=(0, 0, k * PI / 2), bevel=0) for k in range(4)]
    def r2(): [box((.03, .1, .95), (0, 0, 0), d, rot=(k * PI / 2, 0, 0), bevel=0) for k in range(2)]; cyl(.05, .08, (0, 0, 0), d, rot=(0, PI / 2, 0), v=8)
    part('rotor', ro, (0, 0, 2.54)); part('rotor2', r2, (.09, 3.85, 2.45))
def mosque():
    st, wh, gr, go, wd, g = m('stone', 'dccaa2', .85), m('white', 'f2ead8', .8), m('cloth', '2b8a7b', .4), m('gold', 'e2ae3a', .25, .95), m('wood', '56331a', .7), m('glass', '6fb7c9', .1, .2)
    box((7.4, 6.4, .3), (0, 0, .15), st, bevel=.04); box((6.6, 5.4, 3.6), (0, .2, 2.1), wh, bevel=.04); box((6.8, 5.6, .24), (0, .2, 3.95), st, bevel=.03)
    for s in (1, -1): [box((.34, .24, .42), (x, .2 + s * 2.7, 4.26), wh, bevel=.03) for x in [-3.1 + i * .62 for i in range(11)]]; [box((.24, .34, .42), (s * 3.3, y, 4.26), wh, bevel=.03) for y in [-2.2 + i * .62 for i in range(9)]]
    cyl(1.95, .75, (0, .3, 4.4), wh, v=24); [box((.28, .1, .44), (math.cos(a) * 1.93, .3 + math.sin(a) * 1.93, 4.42), g, rot=(0, 0, a + PI / 2), bevel=.02) for a in [i * PI / 6 for i in range(12)]]
    lathe([(1.98, 0), (2.08, .2), (2.1, .6), (1.98, 1.1), (1.68, 1.6), (1.2, 2.05), (.6, 2.4), (.16, 2.62), (0, 2.68)], gr, 28, (0, .3, 4.76)); lathe([(.07, 0), (.17, .14), (.07, .3), (.11, .4), (.03, .52), (.025, .85), (0, .86)], go, 10, (0, .3, 7.38))
    def arch(x, y, z, w, h, mt, rot=0, dp=.14): box((w, dp, h - w / 2), (x, y, z + (h - w / 2) / 2), mt, rot=(0, 0, rot), bevel=.01); cyl(w / 2, dp, (x, y, z + h - w / 2), mt, rot=(PI / 2, 0, rot), v=18)
    arch(0, -2.55, .3, 2.2, 3.1, st, dp=.3); arch(0, -2.68, .3, 1.7, 2.7, gr, dp=.12); arch(0, -2.74, .3, 1.3, 2.3, wd, dp=.08); [arch(s * 2.1, -2.5, 1.2, .9, 1.8, st) for s in (1, -1)]; [arch(s * 2.1, -2.56, 1.28, .68, 1.6, g, dp=.08) for s in (1, -1)]; [arch(s * 3.3, y, 1.2, .8, 1.8, g, PI / 2) for s in (1, -1) for y in (-1.4, .2, 1.8)]
    for x in (4.3,):
        box((1.3, 1.3, 2.6), (x, -1.6, 1.3), wh, bevel=.04); lathe([(.62, 0), (.52, .2), (.46, 3.4), (.82, 3.7), (.86, 3.9), (.86, 4.0), (.42, 4.02), (.4, 5.2), (.6, 5.45), (.62, 5.6), (.36, 5.62), (.4, 5.8), (.46, 6.05), (.34, 6.45), (.1, 6.9), (0, 7.0)], wh, 16, (x, -1.6, 2.6)); [cyl(.02, .3, (x + math.cos(a) * .8, -1.6 + math.sin(a) * .8, 6.72), go, v=5) for a in [i * PI / 7 for i in range(14)]]; lathe([(.47, 0), (.49, .15), (.4, .55), (.12, 1.0), (0, 1.1)], gr, 14, (x, -1.6, 8.6)); lathe([(.05, 0), (.11, .1), (.03, .25), (.02, .55), (0, .56)], go, 8, (x, -1.6, 9.62))
def pyramid():
    import random; random.seed(4); a, b, c, e = m('sand1', 'd9b26a', .95), m('sand2', 'cda257', .95), m('sand3', 'e3c17e', .95), m('dark', '2a1d10', .9); n = 15; W, H = 8.4, 10.6
    for i in range(n): w = W * (1 - i / n); box((w * 2, w * 2, H / n * 1.02), (0, 0, H / n * (i + .5)), (a, b, c)[i % 3], bevel=.05 if i % 2 else .03)
    for i in range(46):
        l = random.randrange(0, n - 3); w = W * (1 - l / n); s = random.randrange(4); t = random.uniform(-w * .9, w * .9); x, y = [(t, -w), (w, t), (t, w), (-w, t)][s]; q = random.uniform(.5, 1.1); box((q if s % 2 == 0 else .2, .2 if s % 2 == 0 else q, H / n * .8), (x, y, H / n * (l + .5)), (a, b, c)[i % 3], bevel=.02)
    lathe([(1.0, 0), (0, 1.1)], c, 4, (0, 0, H - .25), (0, 0, PI / 4)); box((1.5, .7, 1.9), (0, -W - .05, .95), b, bevel=.04); box((.9, .3, 1.5), (0, -W - .32, .75), e, bevel=.02); box((1.9, .8, .3), (0, -W - .1, 2.0), c, bevel=.04)
def ball():
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=.12); bpy.ops.object.delete(); w, k = m('white', 'f5f5f3', .45), m('black', '15161a', .5)
    import bmesh; bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=1, radius=1); bmesh.ops.bevel(bm, geom=bm.verts[:], offset=.3505, segments=1, affect='VERTICES', offset_type='OFFSET')
    me = bpy.data.meshes.new('ball'); bm.faces.ensure_lookup_table(); [setattr(f, 'material_index', 1 if len(f.verts) == 5 else 0) for f in bm.faces]; bmesh.ops.inset_individual(bm, faces=bm.faces[:], thickness=.018, depth=0); bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4]); bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=1, use_grid_fill=True)
    for v in bm.verts: v.co = v.co.normalized() * .12
    bm.to_mesh(me); bm.free(); me.materials.append(w); me.materials.append(k); o = bpy.data.objects.new('ball', me); o.location = (0, 0, .12); bpy.context.scene.collection.objects.link(o); [setattr(p, 'use_smooth', True) for p in me.polygons]
def phone():
    k, s = m('cloth', '1d2027', .25, .5), m('screen', '2f8fe8', .15, 0, .6); box((.15, .018, .31), (0, 0, .16), k, bevel=.008); box((.134, .004, .28), (0, -.0085, .16), s, bevel=0)
    for i, c in enumerate(('f43f5e', 'facc15', '22c55e', 'a855f7', 'ffffff', 'fb923c')): box((.026, .003, .026), (-.04 + (i % 3) * .04, -.0115, .25 - (i // 3) * .045), m('app%d' % i, c, .3, 0, .5), bevel=.004)
    box((.045, .006, .045), (.04, .011, .275), m('black', '0c0d10', .3), bevel=.006); [cyl(.008, .004, (.03 + i * .02, .015, .275), m('lens', '3a4a66', .05, .6), rot=(PI / 2, 0, 0), v=10) for i in range(2)]
def book():
    c, p, g = m('cloth', '1f4fb0', .55), m('paper', 'f6efdc', .9), m('gold', 'd8a83a', .3, .8)
    for s in (1, -1): box((.235, .31, .012), (s * .122, 0, .02), c, rot=(0, s * -.1, 0), bevel=.004); [box((.215 - i * .004, .285, .008), (s * (.112 - i * .003), 0, .036 + i * .008), p, rot=(0, s * -(.09 - i * .02), 0), bevel=.002) for i in range(4)]; [box((.15 if i % 3 else .1, .005, .002), (s * .115, .1 - i * .028, .0685), m('ink', '5b6270', .9), bevel=0) for i in range(8)]
    box((.03, .31, .014), (0, 0, .012), c, bevel=.004); box((.012, .34, .003), (.02, -.02, .07), m('ribbon', 'c81e2a', .6), bevel=0)
def bag():
    r, d, y = m('cloth', 'd6303a', .8), m('dark', '8f1b24', .8), m('gold', 'e2ae3a', .3, .8); hull([(-.13, .12, .1, .08, .34, .05), (-.115, .165, .15, .03, .42, .07), (.0, .175, .165, .015, .47, .08), (.09, .17, .155, .02, .45, .08), (.12, .14, .12, .05, .4, .06)], r); hull([(-.19, .1, .1, .07, .2, .03), (-.175, .125, .12, .05, .225, .04), (-.11, .13, .125, .045, .23, .03)], d)
    box((.25, .006, .012), (0, -.125, .3), y, bevel=0); box((.05, .012, .03), (0, -.192, .18), y, bevel=.004); [box((.04, .02, .3), (s * .09, .13, .24), d, rot=(.06, 0, 0), bevel=.008) for s in (1, -1)]; [cyl(.009, .09, (s * .035, .03, .49), d, rot=(0, s * -.4, 0), v=8) for s in (1, -1)]; box((.08, .02, .016), (0, .03, .53), d, bevel=.006)
def money():
    g, h, w = m('cloth', '3f8f56', .8), m('green2', '2b6a3e', .8), m('band', 'f1e6c4', .8)
    for i, (x, y, a, n) in enumerate(((-.12, .05, .2, 3), (.14, .07, -.3, 4), (.0, -.12, .05, 5))):
        for k in range(n): box((.24, .11, .034), (x, y, .019 + k * .037), g if k % 2 else m('green3', '58a86d', .8), rot=(0, 0, a + (k % 3) * .06), bevel=.003); 
        box((.05, .114, n * .037 + .004), (x, y, n * .0186), w, rot=(0, 0, a), bevel=.002); cyl(.03, .004, (x + .001, y, n * .037 + .004), h, v=14)
def laptop():
    s, k, sc = m('cloth', 'aeb5c0', .3, .75), m('black', '17191e', .5), m('screen', '3aa0f0', .2, 0, .7); box((.4, .28, .016), (0, 0, .01), s, bevel=.005); box((.36, .13, .003), (0, .04, .0195), k, bevel=0); [box((.02, .018, .004), (-.165 + i * .0254, .085 - r * .024, .0215), m('key', '3a3e47', .6), bevel=0) for i in range(14) for r in range(5)]; box((.11, .07, .002), (0, -.085, .0195), m('pad', '8c939f', .4, .5), bevel=0)
    box((.4, .012, .26), (0, .165, .145), s, rot=(-.22, 0, 0), bevel=.005); box((.375, .004, .23), (0, .1585, .1445), sc, rot=(-.22, 0, 0), bevel=0); [box((.11 - i * .02, .003, .014), (-.09 + i * .01, .155 + i * .0085, .19 - i * .035), m('ui', 'ffffff', .3, 0, .8), rot=(-.22, 0, 0), bevel=0) for i in range(3)]
def bread():
    b, d, w = m('crust', 'c98540', .75), m('crust2', '9c5a22', .8), m('basket', '8a5a2c', .85)
    for i, (x, y, a) in enumerate(((-.11, .02, .3), (.1, .05, -.2), (.0, -.09, .05))): lathe([(0, 0), (.09, .004), (.13, .025), (.125, .05), (.08, .072), (0, .08)], b, 20, (x, y, .05 + i * .012)); [lathe([(0, 0), (.018, .002), (.014, .007), (0, .009)], d, 7, (x + math.cos(q * 2.4 + a) * .02 * q ** .8, y + math.sin(q * 2.4 + a) * .02 * q ** .8, .126 + i * .012 - q * .0035)) for q in range(7)]
    lathe([(0, 0), (.2, 0), (.25, .06), (.265, .062), (.215, -.004), (0, -.004)], w, 24, (0, 0, .004)); [lathe([(.236 + j * .012, 0), (.25 + j * .012, .008), (.236 + j * .012, .016)], d, 24, (0, 0, .02 + j * .018)) for j in range(2)]
N = dict(v_police=police, v_ambulance=ambulance, v_firetruck=firetruck, v_tuktuk=tuktuk, v_train=train, v_helicopter=helicopter, b_mosque=mosque, b_pyramid=pyramid, t_ball=ball, t_phone=phone, t_book=book, t_bag=bag, t_money=money, t_laptop=laptop, t_bread=bread)
for k in (sys.argv[1:] or N):
    B.reset(); KEEP.clear(); N[k](); keep = set(KEEP); rest = [o for o in bpy.data.objects if o.type == 'MESH' and o not in keep]
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in rest]; bpy.context.view_layer.objects.active = rest[0]
    if len(rest) > 1: bpy.ops.object.join()
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); rest[0].name = 'body'
    tris = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in bpy.data.objects if o.type == 'MESH'); f = os.path.join(OUT, k + '.glb'); bpy.ops.object.select_all(action='SELECT')
    bpy.ops.export_scene.gltf(filepath=f, export_format='GLB', export_yup=True, export_apply=True, export_texcoords=False); print(k, tris, 'tris', os.path.getsize(f) // 1024, 'KB')
