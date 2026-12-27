"""DINOSPEAR horror furniture and items (Blender 5.x: pip install bpy). Every prop is one bevelled, vertex-coloured mesh;
all of them go into one file, props.glb, one node per prop (origin on the floor, front to -y).  Usage: python make_props.py OUTDIR"""
import bpy, bmesh, math, sys, os, random
from mathutils import Matrix, Vector
OUT = os.path.abspath(sys.argv[1])
for c in (bpy.data.objects, bpy.data.meshes, bpy.data.materials):
    for x in list(c): c.remove(x)
random.seed(4)
W1, W2, W3 = (.17, .085, .04), (.27, .15, .075), (.09, .045, .025)   # woods
MET, DK, WH, RED, BR = (.32, .33, .34), (.03, .03, .035), (.7, .68, .62), (.4, .03, .025), (.55, .36, .1)
P = {}
class Prop:
    def __init__(s, name): s.bm = bmesh.new(); s.col = s.bm.loops.layers.float_color.new('Col'); P[name] = s
    def _end(s, verts, col, M, bev, seg=2, smooth=False):
        bmesh.ops.transform(s.bm, matrix=M, verts=verts); fs = {f for v in verts for f in v.link_faces}
        k = 1 + random.uniform(-.07, .07)
        def paint(q):
            for f in q:
                f.smooth = smooth; j = k * random.uniform(.95, 1.05)
                for l in f.loops: l[s.col] = (*[min(1, c * j) for c in col], 1)
        paint(fs)   # before the bevel, so the big faces keep their colour
        if bev:
            es = {e for f in fs for e in f.edges}
            paint(bmesh.ops.bevel(s.bm, geom=list(es), offset=bev, segments=seg, profile=.6, affect='EDGES', clamp_overlap=True)['faces'])
    def box(s, x, y, z, w, d, h, col, bev=.008, rz=0, rx=0, ry=0):   # centre x,y ; z = bottom
        v = bmesh.ops.create_cube(s.bm, size=1)['verts']; bev = min(bev, w * .3, d * .3, h * .3)
        s._end(v, col, Matrix.Translation((x, y, z + h / 2)) @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Rotation(ry, 4, 'Y') @ Matrix.Diagonal((w, d, h, 1)), bev); return s
    def cyl(s, x, y, z, r, h, col, r2=None, n=14, axis='z', bev=0, rx=0, ry=0):
        v = bmesh.ops.create_cone(s.bm, cap_ends=True, segments=n, radius1=r, radius2=r if r2 is None else r2, depth=h)['verts']
        R = {'z': Matrix(), 'x': Matrix.Rotation(math.pi / 2, 4, 'Y'), 'y': Matrix.Rotation(math.pi / 2, 4, 'X')}[axis]
        s._end(v, col, Matrix.Translation((x, y, z + (h / 2 if axis == 'z' else 0))) @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Rotation(ry, 4, 'Y') @ R, bev, smooth=True); return s
    def sph(s, x, y, z, r, col, sc=(1, 1, 1), n=12):
        v = bmesh.ops.create_uvsphere(s.bm, u_segments=n, v_segments=max(6, n * 2 // 3), radius=r)['verts']; s._end(v, col, Matrix.Translation((x, y, z)) @ Matrix.Diagonal((*sc, 1)), 0, smooth=True); return s
    def bar(s, a, b, r, col, n=8):
        a, b = Vector(a), Vector(b); d = b - a; v = bmesh.ops.create_cone(s.bm, cap_ends=True, segments=n, radius1=r, radius2=r, depth=d.length)['verts']
        s._end(v, col, Matrix.Translation((a + b) / 2) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4(), 0, smooth=True); return s
    def legs(s, w, d, h, t, col):
        for x in (-1, 1):
            for y in (-1, 1): s.box(x * (w / 2 - t), y * (d / 2 - t), 0, t, t, h, col, .004)
        return s

p = Prop('door'); p.box(.45, 0, 0, .9, .045, 2.08, W2); [p.box(x, y, z, .3, .02, h, W1, .01) for y in (-.022, .022) for x in (.25, .65) for z, h in ((.16, .75), (1.05, .85))]; [p.sph(.82, y, 1.0, .03, BR) for y in (-.06, .06)]
p = Prop('exit'); p.box(0, .06, 0, 1.5, .16, 2.35, (.16, .17, .18)); p.box(-.33, -.03, .02, .64, .05, 2.08, MET); p.box(.33, -.03, .02, .64, .05, 2.08, MET); p.box(0, -.05, 2.14, .5, .05, .16, DK); p.box(.68, -.05, 1.0, .1, .04, .22, DK); p.sph(.68, -.075, 1.14, .017, (.9, .1, .05)); p.sph(.68, -.075, 1.07, .017, (.1, .8, .2))
p = Prop('chair'); p.legs(.44, .44, .45, .04, W1); p.box(0, 0, .44, .46, .46, .05, W2, .015); [p.box(x, .2, .47, .04, .04, .5, W1) for x in (-.18, .18)]; [p.box(0, .205, z, .34, .025, .09, W2) for z in (.62, .82)]
p = Prop('office'); p.cyl(0, 0, .1, .03, .35, DK); [p.box(math.cos(a) * .15, math.sin(a) * .15, .05, .3, .04, .035, DK, rz=a) for a in (0, 1.26, 2.51, 3.77, 5.03)]; [p.sph(math.cos(a) * .29, math.sin(a) * .29, .03, .03, DK) for a in (0, 1.26, 2.51, 3.77, 5.03)]; p.box(0, 0, .44, .5, .5, .09, (.09, .1, .13), .035); p.box(0, .23, .58, .46, .07, .55, (.09, .1, .13), .035, rx=-.12)
p = Prop('desk'); p.box(0, 0, .71, 1.4, .7, .045, (.36, .3, .22)); p.box(-.5, 0, 0, .36, .62, .7, (.3, .29, .27)); p.box(.66, 0, 0, .04, .62, .7, (.3, .29, .27)); [p.box(-.5, -.315, .06 + i * .21, .31, .02, .18, (.36, .35, .32)) or p.box(-.5, -.335, .14 + i * .21, .12, .02, .02, MET, .003) for i in range(3)]; p.box(.2, .1, .755, .4, .34, .31, (.5, .47, .38), .03); p.box(.2, -.075, .79, .32, .02, .23, (.02, .035, .035), .01); p.box(.2, -.2, .755, .42, .14, .025, (.45, .42, .35))
p = Prop('table'); p.legs(1.1, .75, .71, .06, W3); p.box(0, 0, .7, 1.2, .82, .045, W2, .014)
p = Prop('couch'); c = (.16, .12, .055); p.box(0, 0, .08, 1.9, .82, .3, c, .05); p.box(0, .32, .3, 1.9, .24, .55, c, .08); [p.box(x, -.02, .1, .22, .84, .5, c, .08) for x in (-.88, .88)]; [p.box(x, -.08, .36, .76, .62, .15, (.2, .15, .07), .05) for x in (-.39, .39)]
p = Prop('bed'); p.box(0, 0, .12, 1.4, 2, .2, W1); p.box(0, 0, .3, 1.36, 1.94, .22, (.45, .42, .36), .06); p.box(0, -.3, .44, 1.42, 1.35, .1, (.2, .06, .07), .045); [p.box(x, .76, .5, .56, .34, .13, (.55, .52, .45), .06) for x in (-.33, .33)]; p.box(0, 1.02, 0, 1.5, .07, 1.1, W3, .03); p.legs(1.4, 2, .14, .07, W3)
p = Prop('hbed'); [p.bar((x, y, 0), (x, y, .85), .017, MET) for x in (-.42, .42) for y in (-.95, .95)]; [p.bar((-.42, y, z), (.42, y, z), .015, MET) for y in (-.95, .95) for z in (.4, .62, .85)]; [p.bar((x, -.95, .4), (x, .95, .4), .02, MET) for x in (-.42, .42)]; p.box(0, 0, .42, .84, 1.86, .13, (.5, .5, .45), .045); p.box(0, .7, .54, .5, .32, .09, (.6, .6, .55), .04); p.box(.04, -.3, .53, .88, 1.1, .035, (.35, .42, .4), .015, rz=.04); p.box(.08, .1, .55, .34, .3, .02, (.2, .025, .02), .005, rz=.5)
p = Prop('wardrobe'); p.box(0, 0, 0, 1.2, .6, 2.1, W1, .015); [p.box(x, -.31, .1, .55, .03, 1.86, W2, .012) for x in (-.29, .29)]; [p.box(x, -.33, z, .4, .02, .75, W1, .012) for x in (-.29, .29) for z in (.2, 1.08)]; [p.sph(x, -.35, 1.02, .022, BR) for x in (-.05, .05)]; p.box(0, 0, 2.08, 1.3, .68, .07, W3, .02)
p = Prop('locker'); p.box(0, 0, 0, .8, .5, 1.95, (.13, .2, .2), .012); [p.box(x, -.255, .05, .37, .02, 1.85, (.17, .26, .26), .008) for x in (-.195, .195)]; [p.box(x, -.268, 1.6 + i * .045, .22, .012, .016, DK, .002) for x in (-.195, .195) for i in range(4)]; [p.box(x, -.275, .95, .025, .03, .13, MET, .004) for x in (-.05, .33)]
p = Prop('tv'); p.box(0, 0, 0, 1, .45, .5, W1, .015); p.box(0, .02, .5, .72, .44, .56, (.1, .07, .05), .04); p.box(-.07, -.205, .57, .5, .03, .42, (.03, .045, .05), .03); [p.cyl(.27, -.21, z, .025, .03, MET, axis='y') for z in (.9, .8)]; p.bar((-.05, .05, 1.05), (-.3, .05, 1.42), .006, MET); p.bar((.05, .05, 1.05), (.28, .05, 1.4), .006, MET)
p = Prop('fridge'); p.box(0, 0, .04, .7, .66, 1.7, (.58, .56, .48), .05); p.box(0, -.34, 1.2, .67, .05, .52, (.62, .6, .52), .03); p.box(0, -.34, .08, .67, .05, 1.08, (.62, .6, .52), .03); [p.box(-.27, -.39, z, .03, .04, h, MET, .01) for z, h in ((1.28, .22), (.75, .3))]; p.legs(.64, .6, .06, .05, DK)
p = Prop('stove'); p.box(0, 0, 0, .8, .62, .86, (.6, .58, .52), .02); p.box(0, -.315, .2, .62, .02, .42, DK, .01); p.box(0, -.35, .64, .5, .025, .025, MET, .005); [p.cyl(x, y, .86, .085, .02, DK) for x in (-.2, .2) for y in (-.14, .14)]; [p.cyl(x, -.33, .76, .022, .035, DK, axis='y') for x in (-.27, -.09, .09, .27)]
p = Prop('sink'); p.box(0, 0, 0, 1.1, .56, .84, (.25, .3, .26), .012); p.box(0, 0, .84, 1.14, .6, .045, (.5, .48, .44), .01); p.box(0, -.02, .86, .5, .38, .035, (.2, .21, .21), .01); p.bar((0, .2, .88), (0, .2, 1.14), .014, MET); p.bar((0, .2, 1.14), (0, .02, 1.12), .012, MET)
p = Prop('shelf'); [p.box(x, 0, 0, .04, .32, 1.9, W1) for x in (-.5, .5)]; [p.box(0, 0, .05 + i * .45, 1, .3, .03, W1) for i in range(5)]
for i in range(4):
    x = -.45
    while x < .42:
        w = random.uniform(.025, .06); h = random.uniform(.2, .33)
        if random.random() < .8: p.box(x + w / 2, .02, .08 + i * .45, w, .2, h, random.choice([(.2, .04, .03), (.05, .09, .12), (.12, .1, .05), (.06, .1, .05), (.3, .25, .17)]), .003, ry=random.uniform(-.05, .05))
        x += w + .004
p = Prop('panel'); p.box(0, 0, -.03, 1.12, .56, .05, (.85, .85, .8), .008); p.box(0, 0, -.045, 1.2, .64, .03, (.4, .4, .38), .006)
p = Prop('bulb'); p.bar((0, 0, 0), (0, 0, -.45), .005, DK); p.cyl(0, 0, -.52, .022, .07, DK); p.sph(0, 0, -.56, .05, (1, .85, .55))
p = Prop('fuse'); p.cyl(0, 0, .06, .035, .2, (.55, .5, .42), axis='z', bev=.004); p.cyl(0, 0, .02, .045, .06, BR); p.cyl(0, 0, .24, .045, .06, BR); p.cyl(0, 0, .1, .037, .06, (.7, .1, .05))
p = Prop('fusebox'); p.box(0, .05, 1.0, .6, .16, .85, (.2, .23, .22), .015); p.box(0, -.035, 1.05, .5, .02, .74, (.1, .11, .11), .006); [p.cyl(x, -.06, z, .035, .05, (.05, .05, .05), axis='y') for x in (-.14, 0, .14) for z in (1.55, 1.4)]; p.box(0, -.08, 1.16, .1, .08, .16, RED, .02)
p = Prop('bottle'); p.cyl(0, 0, 0, .045, .17, (.55, .7, .72), bev=.008); p.cyl(0, 0, .17, .045, .045, (.55, .7, .72), r2=.018); p.cyl(0, 0, .215, .02, .03, (.1, .2, .5)); p.cyl(0, 0, .06, .046, .07, (.85, .8, .6))
p = Prop('key'); p.cyl(0, 0, .2, .05, .018, BR, axis='y'); p.cyl(0, 0, .2, .025, .022, DK, axis='y'); p.box(0, 0, .02, .018, .016, .14, BR, .003); [p.box(.02, 0, z, .035, .014, .016, BR, .002) for z in (.025, .055)]
p = Prop('file'); p.box(0, 0, 0, .24, .32, .025, (.5, .36, .15), .004); p.box(.02, 0, .022, .21, .29, .008, (.75, .72, .62), .002); p.box(0, 0, .028, .24, .32, .005, (.55, .4, .18), .002, rz=.08); p.box(0, -.05, .034, .12, .05, .002, RED, .0005)
p = Prop('trolley'); [p.bar((x, y, .06), (x, y, .85), .012, MET) for x in (-.36, .36) for y in (-.2, .2)]; [p.box(0, 0, z, .76, .44, .025, MET, .006) for z in (.25, .78)]; [p.sph(x, y, .035, .035, DK) for x in (-.36, .36) for y in (-.2, .2)]; [p.cyl(random.uniform(-.28, .28), random.uniform(-.12, .12), .805, .025, random.uniform(.08, .16), c) for c in ((.35, .15, .05), (.5, .5, .45), (.12, .25, .15), (.5, .5, .5))]; p.box(.1, 0, .805, .22, .14, .03, WH, .008)
p = Prop('wheelchair'); [p.cyl(x, .08, .3, .3, .03, DK, axis='x', n=22) or p.cyl(x, .08, .3, .26, .035, (.14, .14, .15), axis='x', n=22) for x in (-.3, .3)]; [p.cyl(x, -.32, .08, .08, .03, DK, axis='x') for x in (-.22, .22)]; p.box(0, -.04, .48, .5, .46, .05, (.08, .06, .05), .015); p.box(0, .2, .5, .5, .05, .48, (.08, .06, .05), .015, rx=-.1); [p.bar((x, .2, .95), (x, .36, .98), .014, MET) for x in (-.24, .24)]; [p.bar((x, .22, .5), (x, -.24, .72), .013, MET) for x in (-.26, .26)]; [p.box(x, -.42, .1, .16, .2, .02, MET) for x in (-.12, .12)]
p = Prop('pedestal'); p.box(0, 0, 0, .8, .8, .12, (.35, .34, .32), .02); p.box(0, 0, .1, .66, .66, .1, (.4, .39, .36), .02); p.box(0, -.35, .13, .26, .03, .07, BR, .004)
p = Prop('rope'); [p.cyl(x, 0, 0, .13, .03, BR) or p.cyl(x, 0, .02, .022, .9, BR) or p.sph(x, 0, .94, .04, BR) for x in (-.65, .65)]; a = [(x / 6 * 1.3 - .65, 0, .84 - .16 * (1 - (x / 3 - 1) ** 2)) for x in range(7)]; [p.bar(a[i], a[i + 1], .024, RED) for i in range(6)]
p = Prop('frame'); p.box(0, 0, -.35, .56, .035, .7, BR, .012); p.box(0, -.015, -.29, .45, .03, .58, (.09, .075, .055), .004); p.sph(0, -.028, .06, .085, (.42, .34, .26), (1, .15, 1.25)); p.sph(0, -.026, -.17, .16, (.05, .05, .06), (1, .1, .8))
p = Prop('lantern'); p.cyl(0, 0, 0, .13, .05, BR, n=6); p.cyl(0, 0, .05, .075, .2, (.95, .55, .14), r2=.115, n=6); p.cyl(0, 0, .25, .14, .04, BR, n=6); p.cyl(0, 0, .29, .12, .13, BR, r2=.02, n=6); p.cyl(0, 0, .43, .05, .012, BR, axis='y'); [p.bar((math.cos(a) * .1, math.sin(a) * .1, .05), (math.cos(a) * .128, math.sin(a) * .128, .26), .009, BR) for a in [i * math.tau / 6 for i in range(6)]]
p = Prop('post'); p.cyl(0, 0, 0, .05, 1.3, W3, r2=.035, n=8); p.box(0, -.12, 1.24, .04, .32, .04, W3); 
p = Prop('boat'); 
for i in range(9):
    t = (i - 4) / 4; w = .5 * (1 - t * t) ** .6 + .05; p.box(0, t * 1.5, .1 + .22 * t * t, w * 2, .36, .06, W1, .01); [p.box(x * w, t * 1.5, .1 + .22 * t * t, .05, .37, .36, W2, .01, ry=x * .25) for x in (-1, 1)]
p.box(0, .5, .34, .9, .25, .04, W2)
p = Prop('palm'); q = [(math.sin(i * .16) * .55, 0, i * .72) for i in range(9)]; [p.bar(q[i], q[i + 1], .15 - i * .007, (.16, .12, .08) if i % 2 else (.13, .095, .06), 9) for i in range(8)]
for k in range(13):
    a = k * math.tau / 13 * 1.0; e = .5 if k % 2 else .1; o = Vector(q[8]); pr = o
    for j in range(1, 7):
        t = j / 6; n = o + Vector((math.cos(a) * 2.5 * t, math.sin(a) * 2.5 * t, e * 1.6 * t - 2.1 * t * t)); m = (pr + n) / 2; d = n - pr
        v = bmesh.ops.create_cube(p.bm, size=1)['verts']; p._end(v, (.05, .1, .04), Matrix.Translation(m) @ d.to_track_quat('X', 'Z').to_matrix().to_4x4() @ Matrix.Diagonal((d.length * 1.08, .42 * (1.15 - t), .012, 1)), 0); pr = n
p = Prop('reed'); 
for i in range(26):
    x, y = random.uniform(-.5, .5), random.uniform(-.5, .5); h = random.uniform(1.7, 2.7); lx, ly = random.uniform(-.25, .25), random.uniform(-.25, .25); c = (random.uniform(.07, .13), random.uniform(.11, .17), .05)
    p.bar((x, y, 0), (x + lx * .4, y + ly * .4, h * .55), .014, c, 4); p.bar((x + lx * .4, y + ly * .4, h * .55), (x + lx, y + ly, h), .009, c, 4)
    if i % 3 == 0: p.cyl(x + lx, y + ly, h - .1, .03, .24, (.2, .12, .06), n=6)
p = Prop('kosha'); p.box(0, .1, 0, 2.6, 1.3, .2, (.45, .4, .36), .02); p.box(0, .62, .2, 2.4, .08, 2.1, (.5, .36, .38), .04); [p.box(x, .2, .2, .75, .7, .34, BR, .05) or p.box(x, .5, .5, .75, .12, .95, (.6, .5, .45), .06) or p.box(x, .15, .52, .62, .55, .12, (.6, .5, .45), .05) for x in (-.5, .5)]
for i in range(26): a = i / 25 * math.pi; p.sph(math.cos(a) * 1.28, .55, .9 + math.sin(a) * 1.5, random.uniform(.07, .12), random.choice([(.65, .6, .55), (.45, .12, .16), (.5, .3, .3)]), n=7)
p = Prop('rtable'); p.cyl(0, 0, .0, .3, .03, MET); p.cyl(0, 0, .03, .04, .7, MET); p.cyl(0, 0, .08, .78, .66, (.55, .5, .46), r2=.74, n=20); p.cyl(0, 0, .74, .75, .02, (.62, .58, .53), n=20); p.cyl(0, 0, .76, .09, .02, WH); p.cyl(.3, .1, .76, .03, .13, (.4, .45, .45)); p.cyl(-.3, -.2, .76, .1, .015, WH); p.cyl(0, 0, .77, .05, .2, (.3, .05, .1), r2=.07)
p = Prop('balloons'); 
for i, c in enumerate([(.6, .06, .05), (.65, .45, .05), (.08, .2, .5), (.1, .4, .15), (.5, .1, .4)]): a = i * 1.26; x, y, z = math.cos(a) * .22, math.sin(a) * .22, 1.75 + .16 * (i % 3); p.sph(x, y, z, .16, c, (1, 1, 1.2)); p.bar((x, y, z - .19), (0, 0, .1), .003, WH, 4)
p.sph(0, 0, .06, .08, DK)
p = Prop('cake'); p.cyl(0, 0, 0, .3, .72, (.5, .16, .2), r2=.3, n=16); p.cyl(0, 0, .72, .55, .04, (.65, .6, .5), n=20); p.cyl(0, 0, .76, .2, .14, (.6, .5, .42), bev=.02, n=18); p.cyl(0, 0, .9, .13, .1, (.55, .25, .28), bev=.015, n=16); [p.cyl(math.cos(a) * .08, math.sin(a) * .08, 1.0, .008, .08, WH, n=6) for a in (0, 1.57, 3.14, 4.71)]
p = Prop('sugar'); p.cyl(0, 0, 0, .26, .55, (.75, .25, .38), r2=.09, n=18); p.cyl(0, 0, .5, .09, .2, (.78, .6, .5), r2=.1); p.sph(0, 0, .82, .1, (.82, .66, .55)); p.sph(0, .02, .86, .108, DK); [p.sph(x * .035, -.095, .84, .014, DK) for x in (-1, 1)]; p.box(0, -.1, .775, .04, .01, .012, RED, .002); [p.bar((x * .1, 0, .66), (x * .2, -.06, .42), .025, (.78, .6, .5)) for x in (-1, 1)]
for i in range(15): a = i / 14 * math.pi; p.cyl(math.cos(a) * .3, .09, .82 + math.sin(a) * .32, .06, .012, random.choice([(.75, .2, .35), (.8, .7, .2), (.2, .5, .6), (.75, .75, .7)]), axis='y', n=10)
p = Prop('window'); p.box(0, .02, -.6, 1.2, .06, 1.2, W1, .01); p.box(0, -.01, -.52, 1.04, .02, 1.04, (.02, .035, .07), .003); p.box(0, -.03, -.55, .04, .03, 1.1, W1, .004); p.box(0, -.03, -.02, 1.1, .03, .04, W1, .004)
p = Prop('radio'); p.box(0, 0, 0, .42, .18, .26, W2, .03); p.box(-.07, -.09, .05, .22, .015, .16, (.4, .33, .2), .01); [p.cyl(.13, -.095, z, .025, .03, BR, axis='y') for z in (.18, .08)]
p = Prop('bowl'); p.cyl(0, 0, 0, .09, .06, (.2, .3, .5), r2=.12); p.cyl(0, 0, .045, .1, .015, (.3, .16, .08))
p = Prop('cat'); c = (.03, .028, .03); p.sph(0, .05, .17, .13, c, (.8, 1.25, 1.05)); p.sph(0, -.12, .33, .085, c); [p.cyl(x * .045, -.11, .38, .03, .07, c, r2=.002, n=6) for x in (-1, 1)]; [p.sph(x * .032, -.195, .345, .014, (.75, .85, .15)) for x in (-1, 1)]; [p.bar((x * .05, -.1, .16), (x * .05, -.13, .01), .024, c) for x in (-1, 1)]; [p.bar((math.sin(i * .5) * .1, .2 + i * .05, .05 + i * .02), (math.sin(i * .5 + .5) * .1, .25 + i * .05, .07 + i * .02), .02, c) for i in range(5)]
p = Prop('pipe'); p.cyl(0, 0, 0, .07, 1, (.3, .2, .13), axis='x', n=12); [p.cyl(x, 0, 0, .09, .05, (.22, .15, .1), axis='x', n=12) for x in (-.42, .42)]
p = Prop('glass'); [p.box(random.uniform(-.35, .35), random.uniform(-.35, .35), 0, random.uniform(.05, .13), random.uniform(.03, .08), .008, (.5, .62, .6), .001, rz=random.random() * 3, rx=random.uniform(-.15, .15)) for _ in range(22)]
p = Prop('bin'); p.cyl(0, 0, 0, .15, .42, (.2, .2, .21), r2=.19, n=16); p.cyl(0, 0, .4, .2, .03, MET, n=16); p.sph(.03, 0, .42, .1, WH, n=7)
p = Prop('slide'); [p.box(0, .9 - i * .3, .95 - i * .16, .7, .36, .04, (.6, .35, .04), .01, rx=.49) for i in range(6)]; [p.box(x, .9 - i * .3, .95 - i * .16, .05, .36, .2, (.55, .05, .04), .01, rx=.49) for x in (-.36, .36) for i in range(6)]; [p.box(x, 1.15, 0, .06, .06, 1.7, (.05, .15, .45)) for x in (-.36, .36)]; p.box(0, 1.35, .98, .74, .5, .05, (.05, .15, .45)); [p.box(0, 1.62, .2 + i * .22, .6, .05, .05, (.05, .15, .45)) for i in range(4)]
p = Prop('extinguisher'); p.cyl(0, 0, .7, .075, .4, (.5, .03, .02), bev=.02, n=14); p.cyl(0, 0, 1.1, .03, .06, DK); p.box(0, -.03, 1.14, .03, .14, .02, DK); p.bar((.03, 0, 1.12), (.1, -.03, .85), .01, DK)
p = Prop('poster'); p.box(0, 0, -.42, .6, .012, .84, (.5, .42, .3), .002); p.box(0, -.006, -.36, .52, .01, .5, (.35, .05, .04), .002); [p.box(0, -.007, .2 + i * .06, .44 - i * .06, .01, .03, DK, .001) for i in range(3)]; p.sph(0, -.01, -.1, .14, (.65, .55, .4), (1, .06, 1.1))

mt = bpy.data.materials.new('props'); mt.use_nodes = True; nt = mt.node_tree; a = nt.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Col'; nt.links.new(a.outputs[0], nt.nodes['Principled BSDF'].inputs['Base Color'])
tot = 0
for n, s in P.items():
    zs = [v.co.z for v in s.bm.verts]; z0, z1 = min(zs), max(zs)
    for f in s.bm.faces:   # a little grime near the floor
        for l in f.loops: k = .72 + .28 * min(1, (l.vert.co.z - z0) / .35); c = l[s.col]; l[s.col] = (c[0] * k, c[1] * k, c[2] * k, 1)
    me = bpy.data.meshes.new(n); s.bm.to_mesh(me); me.materials.append(mt); o = bpy.data.objects.new(n, me); bpy.context.collection.objects.link(o); tot += sum(len(q.vertices) - 2 for q in me.polygons)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'props.glb'), export_format='GLB', use_selection=True, export_animations=False, export_vertex_color='MATERIAL', export_yup=True)
print(len(P), 'props', tot, 'tris', os.path.getsize(os.path.join(OUT, 'props.glb')) // 1024, 'KB')
