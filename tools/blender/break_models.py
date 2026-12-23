"""DINOSPEAR town — things on the sidewalk that really break (V01, V2.44).
Run:  python -m pip install bpy==5.3.1 ; python tools/blender/break_models.py
Writes assets/models/break/<name>.glb  (2D drawings of the same things: assets/img/break/<name>.svg).
Each file holds:
  whole      the thing as you see it on the sidewalk
  p0 … pN    the same thing cut into real shards (Voronoi cells, the cut faces are filled), origin in the middle of the shard
  f0 … fN    loose things that fall out (fruit), only in the fruit crate
Blender -Y = front (becomes +Z in three.js). town/breakables.js turns the materials into vertex colours, so a type is 1–2 draws."""
import bpy, bmesh, math, os, random
from mathutils import Vector
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'models', 'break')
os.makedirs(OUT, exist_ok=True)
PI = math.pi
MATS = {}

def M(name, rgb, rough=.6, metal=0.0):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; m.use_backface_culling = False
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*rgb, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    MATS[name] = m; return m
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); MATS.clear()
def fin(mat, smooth=False, bevel=0.0, seg=1):
    o = bpy.context.object; o.data.materials.append(mat)
    if bevel:
        md = o.modifiers.new('b', 'BEVEL'); md.width = bevel; md.segments = seg; md.limit_method = 'ANGLE'
        bpy.ops.object.modifier_apply(modifier='b')
    if smooth: bpy.ops.object.shade_auto_smooth(angle=.7)
    return o
def box(s, loc, mat, rot=(0, 0, 0), bevel=.012):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.object; o.scale = s
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); return fin(mat, False, bevel)
def cyl(r, d, loc, mat, rot=(0, 0, 0), v=16, r2=None, bevel=0):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d, location=loc, rotation=rot, vertices=v)
    else: bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=r2, depth=d, location=loc, rotation=rot, vertices=v)
    return fin(mat, True, bevel)
def ball(r, loc, mat, sc=(1, 1, 1), seg=10):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=seg, ring_count=max(4, seg // 2 + 1)); o = bpy.context.object; o.scale = sc
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); return fin(mat, True)
def lathe(prof, mat, v=20, loc=(0, 0, 0), rot=(0, 0, 0)):
    """a turned shape: prof = [(radius, z), …] from the bottom up"""
    me = bpy.data.meshes.new('l'); bm = bmesh.new(); rings = []
    for r, z in prof:
        if r < 1e-4: rings.append([bm.verts.new((0, 0, z))])
        else: rings.append([bm.verts.new((r * math.cos(2 * PI * i / v), r * math.sin(2 * PI * i / v), z)) for i in range(v)])
    for a, b in zip(rings, rings[1:]):
        for i in range(v):
            j = (i + 1) % v
            q = [a[i % len(a)], a[j % len(a)], b[j % len(b)], b[i % len(b)]]; q = list(dict.fromkeys(q))
            if len(q) > 2: bm.faces.new(q)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('l', me); bpy.context.collection.objects.link(o); o.location = loc; o.rotation_euler = rot
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    return fin(mat, True)

def join(name):
    bpy.ops.object.select_all(action='DESELECT')
    obs = [o for o in bpy.context.scene.objects if o.type == 'MESH' and not o.name.startswith('f_')]
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    if len(obs) > 1: bpy.ops.object.join()
    o = bpy.context.object; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); o.name = o.data.name = name; return o

def shards(o, n, inside, stretch=(1, 1, 1), seed=1):
    """cut a copy of the mesh by the planes half way between random seeds: every cell is one shard"""
    rnd = random.Random(seed); lo = Vector((1e9,) * 3); hi = -lo
    for v in o.data.vertices:
        for k in range(3): lo[k] = min(lo[k], v.co[k]); hi[k] = max(hi[k], v.co[k])
    st = Vector(stretch); pts = []; vs = [v.co.copy() for v in o.data.vertices]
    while len(pts) < n:                                   # seeds near the surface, far from each other
        best = max((vs[rnd.randrange(len(vs))] + Vector([rnd.uniform(-.04, .04) for _ in range(3)]) for _ in range(12)),
                   key=lambda p: min([((p - q) * st).length for q in pts] or [rnd.random()]))
        pts.append(best)
    if inside.name not in [m.name for m in o.data.materials]: o.data.materials.append(inside)
    mi = [m.name for m in o.data.materials].index(inside.name); k = 0
    for i, p in enumerate(pts):
        bm = bmesh.new(); bm.from_mesh(o.data)
        for j, q in enumerate(pts):
            if i == j or not bm.verts: continue
            d = Vector(((q - p)[a] * st[a] ** 2 for a in range(3)))
            r = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], dist=1e-5, plane_co=(p + q) / 2, plane_no=d.normalized(), clear_outer=True)
            cut = [e for e in r['geom_cut'] if isinstance(e, bmesh.types.BMEdge) and e.is_boundary]
            if cut:
                f = bmesh.ops.holes_fill(bm, edges=cut, sides=0)
                for x in f['faces']: x.material_index = mi; x.smooth = False
        bmesh.ops.dissolve_degenerate(bm, dist=1e-4, edges=bm.edges[:])
        if len(bm.faces) < 4: bm.free(); continue
        me = bpy.data.meshes.new('p%d' % k); bm.to_mesh(me); bm.free()
        for m in o.data.materials: me.materials.append(m)
        s = bpy.data.objects.new('p%d' % k, me); bpy.context.collection.objects.link(s); k += 1
        bpy.ops.object.select_all(action='DESELECT'); s.select_set(True); bpy.context.view_layer.objects.active = s
        bpy.ops.object.origin_set(type='ORIGIN_GEOMETRY', center='BOUNDS')
        bpy.ops.object.material_slot_remove_unused()
    return k

def tris(o): return sum(len(p.vertices) - 2 for p in o.data.polygons)
def save(name, n, inside, stretch=(1, 1, 1), seed=1):
    o = join('whole'); k = shards(o, n, inside, stretch, seed)
    bpy.context.view_layer.objects.active = o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.object.material_slot_remove_unused()
    i = 0
    for f in [x for x in bpy.context.scene.objects if x.name.startswith('f_')]: f.name = 'f%d' % i; i += 1
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, name + '.glb'), export_format='GLB', use_selection=True, export_apply=True, export_yup=True, export_texcoords=False)
    allp = sum(tris(x) for x in bpy.context.scene.objects if x.type == 'MESH' and x is not o)
    print('wrote %-8s whole %5d tris, %2d shards + %d loose (%d tris), %d KB' % (name, tris(o), k, i, allp, os.path.getsize(os.path.join(OUT, name + '.glb')) // 1024))

# ---------------- the things ----------------
def trash():
    reset(); G = M('Green', (.03, .22, .13), .45); D = M('Dark', (.02, .05, .04), .6); S = M('Steel', (.55, .58, .6), .3, .9); B = M('Bag', (.02, .02, .025), .25); P = M('Paper', (.85, .82, .72), .8); W = M('White', (.9, .92, .9), .5)
    lathe([(0, .02), (.25, .02), (.27, .05), (.31, .72), (.29, .72), (.25, .1)], D, 18)
    for i in range(18):                                                   # steel-backed slats
        a = 2 * PI * i / 18; box((.075, .022, .62), (.315 * math.sin(a), -.315 * math.cos(a), .4), G, (.055, 0, a) if False else (0, 0, a), .008)
    for z, r in ((.12, .3), (.68, .335)): lathe([(r, z - .022), (r + .022, z - .015), (r + .022, z + .015), (r, z + .022)], S, 24)
    lathe([(.335, .74), (.35, .76), (.34, .79), (.3, .84), (.24, .87), (.17, .885), (.15, .86), (.16, .8)], G, 24)      # lid with a hole
    ball(.24, (0, 0, .69), B, (1, 1, .55), 12); ball(.07, (.06, -.04, .84), P, (1, 1, .8), 7); box((.12, .09, .02), (-.05, .05, .85), P, (.5, .3, .4), 0)
    cyl(.035, .012, (0, -.338, .46), W, (PI / 2, 0, 0), 3); box((.17, .008, .17), (0, -.33, .46), W, (0, 0, 0), .003)
    for a in (0, PI * 2 / 3, PI * 4 / 3): cyl(.03, .04, (.2 * math.cos(a), .2 * math.sin(a), .01), S, v=8)
    save('trash', 10, D, seed=3)
def cone():
    reset(); O = M('Orange', (.95, .16, .01), .5); W = M('Reflect', (.92, .93, .95), .25); K = M('Rubber', (.03, .03, .035), .85)
    box((.46, .46, .045), (0, 0, .03), K, bevel=.018)
    for x in (-.19, .19):
        for y in (-.19, .19): box((.05, .05, .02), (x, y, .008), K, bevel=.004)
    f = lambda z: .168 - .135 * (z - .05) / .66
    lathe([(.185, .05), (.175, .065), (f(.2), .2)], O, 24); lathe([(f(.2) + .003, .2), (f(.34) + .003, .34)], W, 24); lathe([(f(.34), .34), (f(.44), .44)], O, 24)
    lathe([(f(.44) + .003, .44), (f(.54) + .003, .54)], W, 24); lathe([(f(.54), .54), (f(.7), .7), (.026, .715), (.018, .7), (.02, .5)], O, 24)
    save('cone', 6, O, seed=5)
def fruit():
    reset(); W = M('Wood', (.62, .38, .17), .75); W2 = M('Wood2', (.5, .29, .12), .8); C = M('Cut', (.82, .6, .34), .85); O = M('Orange', (1, .33, .01), .5); R = M('Apple', (.72, .02, .03), .3); Y = M('Lemon', (.96, .72, .05), .45); L = M('Leaf', (.08, .34, .05), .6); S = M('Stem', (.15, .08, .03), .8)
    rnd = random.Random(2)
    def crate(z, w=.84, d=.56, h=.3, a=0):
        for i in range(3):
            for s in (-1, 1): box((w, .018, .078), (0, s * d / 2, z + .05 + i * .1), W if i % 2 else W2, bevel=.004)
        for i in range(3):
            for s in (-1, 1): box((.018, d - .02, .078), (s * (w / 2 - .01), 0, z + .05 + i * .1), W2 if i % 2 else W, bevel=.004)
        for sx in (-1, 1):
            for sy in (-1, 1): box((.045, .045, h + .03), (sx * (w / 2 - .04), sy * (d / 2 - .035), z + h / 2 + .01), W2, bevel=.005)
        for i in range(5): box((w - .02, .095, .014), (0, -d / 2 + .06 + i * .11, z + .01), W, bevel=0)
    crate(0); crate(.34)
    def fr(x, y, z, k, loose=None):
        r = {'o': .066, 'a': .062, 'l': .05}[k]; o = ball(r, (x, y, z), {'o': O, 'a': R, 'l': Y}[k], (1, 1, .94) if k != 'l' else (1.3, 1, 1), 9)
        if loose is None: cyl(.006, .035, (x, y, z + r), S, v=4)
        else: o.name = 'f_%d' % loose; bpy.ops.object.origin_set(type='ORIGIN_GEOMETRY', center='BOUNDS')
    for i in range(5):
        for j in range(3): fr(-.3 + i * .15, -.16 + j * .16, .64 + rnd.uniform(-.01, .02), 'oal'[min(2, i // 2)])
    for i in range(3): fr(-.18 + i * .17, rnd.uniform(-.06, .06), .73, 'oal'[i])
    for x, y in ((-.2, .1), (.12, -.12), (.3, .1)): box((.09, .04, .006), (x, y, .72), L, (.3, .4, x * 9), 0)
    for i in range(9): fr(-.28 + (i % 5) * .14, -.1 + (i // 5) * .18, .66, 'oal'[i % 3], i)
    save('fruit', 11, C, (1, 1.2, 1.4), 7)
def barrel():
    reset(); B = M('Blue', (.02, .12, .42), .38, .55); S = M('Steel', (.6, .62, .64), .32, .9); R = M('Rust', (.26, .1, .035), .85, .2); W = M('Label', (.95, .75, .06), .5); K = M('Black', (.02, .02, .02), .6)
    p = [(0, .03), (.29, .03), (.29, 0), (.315, 0), (.315, .03)]
    for z in (.31, .62): p += [(.305, z - .05), (.305, z - .025), (.325, z - .01), (.325, z + .01), (.305, z + .025)]
    p += [(.305, .9), (.315, .91), (.315, .94), (.29, .94), (.29, .91), (0, .91)]
    lathe(p, B, 28)
    lathe([(.316, .905), (.327, .915), (.327, .94), (.312, .95), (.29, .945)], S, 28); lathe([(.316, -.0), (.325, .006), (.325, .03), (.312, .036)], R, 28)
    cyl(.045, .025, (.16, 0, .92), S, v=10); cyl(.022, .02, (-.18, .05, .92), S, v=8)
    box((.2, .012, .2), (0, -.306, .465), W, (0, PI / 4, 0), .003); cyl(.014, .1, (0, -.316, .49), K, v=6); ball(.018, (0, -.314, .415), K, seg=6)
    for a, z in ((1, .1), (2.4, .2), (4, .78), (5.2, .12)): box((.1, .006, .07), (.306 * math.cos(a), .306 * math.sin(a), z), R, (0, 0, a + PI / 2), 0)
    save('barrel', 10, K, seed=4)
def hydrant():
    reset(); R = M('Red', (.7, .025, .02), .35, .15); Y = M('Yellow', (.95, .62, .04), .4, .2); S = M('Steel', (.5, .52, .54), .35, .9); I = M('Iron', (.12, .11, .11), .7, .6)
    lathe([(0, 0), (.2, 0), (.2, .045), (.15, .055), (.135, .08), (.125, .46), (.135, .49), (.18, .5), (.18, .535), (.15, .55)], R, 22)
    lathe([(.18, .535), (.178, .56), (.15, .565), (.145, .63), (.115, .7), (.06, .74), (.04, .745), (.04, .79), (0, .79)], Y, 22)
    for a in range(8): c = a * PI / 4; cyl(.016, .03, (.165 * math.cos(c), .165 * math.sin(c), .56), S, v=6); cyl(.016, .03, (.175 * math.cos(c), .175 * math.sin(c), .055), S, v=6)
    cyl(.03, .05, (0, 0, .81), I, v=5)
    for s in (-1, 1):
        cyl(.062, .1, (s * .155, 0, .38), R, (0, PI / 2, 0), 14); cyl(.078, .05, (s * .215, 0, .38), Y, (0, PI / 2, 0), 14, bevel=.008); cyl(.025, .04, (s * .255, 0, .38), I, (0, PI / 2, 0), 5)
    cyl(.082, .11, (0, -.155, .34), R, (PI / 2, 0, 0), 16); cyl(.1, .055, (0, -.22, .34), Y, (PI / 2, 0, 0), 16, bevel=.01); cyl(.03, .045, (0, -.265, .34), I, (PI / 2, 0, 0), 5)
    for i in range(5): ball(.012, (.13, -.09 + .0 * i, .31 - i * .03), S, seg=5)
    save('hydrant', 9, I, seed=6)
def mailbox():
    reset(); R = M('PostRed', (.66, .02, .025), .32, .1); D = M('DarkRed', (.32, .01, .015), .5); W = M('White', (.93, .93, .9), .5); K = M('Black', (.015, .015, .02), .5); G = M('Gold', (.9, .6, .12), .3, .8); P = M('Letter', (.93, .88, .75), .8)
    b = box((.5, .42, .74), (0, 0, .62), R, bevel=.03)
    cyl(.25, .42, (0, 0, .99), R, (PI / 2, 0, 0), 28, bevel=.02)
    for x in (-.19, .19):
        for y in (-.15, .15): box((.055, .055, .26), (x, y, .13), K, bevel=.008)
    box((.56, .48, .05), (0, 0, .26), D, bevel=.012)
    box((.36, .02, .06), (0, -.212, 1.0), K, bevel=.004); box((.4, .06, .02), (0, -.235, 1.045), G, (.35, 0, 0), .005)
    box((.36, .012, .4), (0, -.214, .56), D, bevel=.01); cyl(.018, .02, (.13, -.225, .56), G, (PI / 2, 0, 0), 10)
    box((.25, .012, .165), (0, -.222, .66), W, bevel=.004)                      # an envelope drawn with real parts
    for s in (-1, 1): box((.15, .008, .012), (s * .058, -.229, .675), R, (0, s * .62, 0), 0)
    box((.2, .012, .035), (0, -.222, .47), G, bevel=.003); box((.2, .15, .006), (.02, -.17, 1.0), P, (.2, 0, .1), 0)
    for i in range(4): box((.17, .11, .012), (-.05 + i * .03, .02, .36 + i * .03), P, (0, 0, i * .5), 0)
    save('mailbox', 10, D, seed=8)
def fence():
    reset(); W = M('Paint', (.9, .9, .86), .6); C = M('Cut', (.7, .48, .26), .85); N = M('Nail', (.4, .4, .42), .4, .9)
    for x in (-.93, .93): box((.1, .1, 1.02), (x, .03, .51), W, bevel=.012); cyl(.085, .07, (x, .03, 1.055), W, (0, 0, PI / 4), 4, 0)
    for z in (.3, .74): box((1.9, .035, .09), (0, .03, z), W, bevel=.006)
    for i in range(9):
        x = -.74 + i * .185; h = .84 + .05 * math.cos(i * PI / 4 - PI); box((.105, .024, h), (x, -.006, .06 + h / 2), W, bevel=.004)
        cyl(.0745, .1, (x, -.006, .06 + h + .05), W, (0, 0, PI / 4), 4, 0).scale = (1, .24, 1)
        for z in (.3, .74): cyl(.008, .008, (x, -.022, z), N, (PI / 2, 0, 0), 5)
    save('fence', 14, C, (1.5, .2, .8), 11)
def kiosk():
    reset(); G = M('Teal', (.02, .3, .32), .5); W = M('Cream', (.93, .87, .72), .6); R = M('Red', (.78, .05, .04), .55); O = M('Wood', (.45, .25, .1), .7); K = M('Dark', (.03, .035, .05), .6); S = M('Steel', (.6, .62, .65), .3, .9); L = M('Lamp', (1, .85, .45), .4)
    cs = [M('Can1', (.9, .08, .06), .3, .3), M('Can2', (.04, .3, .75), .3, .3), M('Can3', (.95, .65, .04), .3, .3), M('Can4', (.1, .55, .16), .3, .3)]
    w, d = 1.9, 1.35
    box((w, d, .1), (0, 0, .05), K, bevel=.02)
    box((w, .06, .82), (0, -d / 2 + .05, .5), G, bevel=.012); box((w, .06, 2.0), (0, d / 2 - .05, 1.1), G, bevel=.012)
    for s in (-1, 1): box((.06, d - .1, 2.0), (s * (w / 2 - .05), 0, 1.1), G, bevel=.012); box((.09, .09, 2.05), (s * (w / 2 - .045), -d / 2 + .06, 1.1), W, bevel=.015)
    for i in range(5): box((.3, .02, .6), (-.72 + i * .36, -d / 2 + .012, .5), W, bevel=.01)
    box((w + .1, .38, .05), (0, -d / 2 - .02, .94), O, bevel=.012)
    for z in (1.25, 1.6): box((w - .2, .24, .03), (0, d / 2 - .22, z), O, bevel=.004)
    for z in (1.27, 1.62):
        for i in range(8): cyl(.045, .15, (-.72 + i * .2, d / 2 - .25, z + .08), cs[(i + int(z * 3)) % 4], v=8)
    for i in range(4): box((.16, .12, .13), (-.65 + i * .2, -d / 2 + .02, 1.03), cs[i], bevel=.01)
    box((.2, .16, .16), (.65, -d / 2, 1.05), K, bevel=.02); box((.16, .01, .07), (.65, -d / 2 - .085, 1.07), L, bevel=0)
    box((w + .12, d + .12, .08), (0, 0, 2.14), W, bevel=.02)
    for i in range(8): x = -w / 2 + .12 + i * (w - .0) / 8; box((w / 8, .62, .03), (x, -d / 2 - .26, 1.98), R if i % 2 else W, (.42, 0, 0), .004); box((w / 8, .02, .1), (x, -d / 2 - .545, 1.8), R if i % 2 else W, bevel=.006)
    box((1.5, .07, .34), (0, -d / 2 - .02, 2.35), R, bevel=.03); box((1.4, .02, .25), (0, -d / 2 - .06, 2.35), W, bevel=.01)
    for i in range(5): cyl(.075, .02, (-.5 + i * .25, -d / 2 - .075, 2.35), [R, G][i % 2], (PI / 2, 0, 0), 10)
    for s in (-1, 1): cyl(.012, .66, (s * (w / 2 - .06), -d / 2 - .27, 1.84), S, (1.25, 0, 0), 6)
    ball(.06, (0, -.1, 2.02), L, seg=8)
    save('kiosk', 20, K, seed=9)

if __name__ == '__main__':
    for f in (trash, cone, fruit, barrel, hydrant, mailbox, fence, kiosk): f()
