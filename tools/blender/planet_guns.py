# The planet's weapons, true to life in size (metres) and parts: python3 tools/blender/planet_guns.py [preview.png]  (pip install bpy)
# → assets/models/planet/guns.glb. One node per weapon (pistol, heavy, smg, rifle, battle, shotgun, sniper, lmg, rocket, knife, grenade), with children
#   <gun>_mag (comes out on reload), <gun>_bolt (moves back on every shot) and the empties <gun>_muzzle and <gun>_sight. Barrel = +Y here = -Z in three.js.
import bpy, sys, math, os
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True); COL = bpy.context.scene.collection
def mat(n, c, m, r):
    x = bpy.data.materials.new(n); x.use_nodes = True; b = x.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Metallic'].default_value = m; b.inputs['Roughness'].default_value = r; return x
BLK = mat('black', (.022, .024, .027), .55, .42); STL = mat('steel', (.32, .33, .35), .9, .32); POL = mat('polymer', (.035, .037, .04), 0, .72); WOOD = mat('wood', (.26, .105, .035), 0, .5); TAN = mat('tan', (.36, .27, .16), 0, .7); GRN = mat('green', (.10, .13, .06), .1, .65); BRS = mat('brass', (.72, .47, .14), .95, .3); GLS = mat('glass', (.05, .12, .2), .3, .08); RED = mat('red', (.6, .03, .02), 0, .5)
cur = {}
def add(o, m, part=None, bev=.0012):
    COL.objects.link(o) if o.name not in COL.objects else None
    o.data.materials.append(m)
    if bev:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 1; b.limit_method = 'ANGLE'
    cur.setdefault(part or 'body', []).append(o); return o
def prism(pts, w, m, x=0, part=None, bev=.0012):     # a side view (y, z) with thickness w across x
    me = bpy.data.meshes.new('p'); n = len(pts); v = [(x - w / 2, y, z) for y, z in pts] + [(x + w / 2, y, z) for y, z in pts]
    f = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)]
    me.from_pydata(v, [], f); me.update(); o = bpy.data.objects.new('p', me); add(o, m, part, bev)
    bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT'); o.select_set(False); return o
def box(y0, y1, z0, z1, w, m, x=0, part=None, bev=.0012): return prism([(y0, z0), (y1, z0), (y1, z1), (y0, z1)], w, m, x, part, bev)
def cyl(y0, y1, z, r, m, x=0, r2=None, part=None, n=20, bev=.0006):
    bpy.ops.mesh.primitive_cone_add(vertices=n, radius1=r, radius2=r if r2 is None else r2, depth=y1 - y0, location=(x, (y0 + y1) / 2, z), rotation=(-math.pi / 2, 0, 0)); o = bpy.context.object
    for c in o.users_collection: c.objects.unlink(o)
    bpy.ops.object.select_all(action='DESELECT'); COL.objects.link(o); o.select_set(True); bpy.ops.object.shade_smooth_by_angle(angle=.6); o.select_set(False); return add(o, m, part, bev)
def tube(y0, y1, z, r, r1, m, n=28):                  # an open tube you can look through (r outside, r1 inside)
    v = [(math.cos(i / n * 6.28319) * a, y, z + math.sin(i / n * 6.28319) * a) for y, a in ((y0, r), (y1, r), (y1, r1), (y0, r1)) for i in range(n)]
    f = [(k * n + i, k * n + (i + 1) % n, (k + 1) % 4 * n + (i + 1) % n, (k + 1) % 4 * n + i) for k in range(4) for i in range(n)]
    me = bpy.data.meshes.new('t'); me.from_pydata(v, [], f); me.update(); o = bpy.data.objects.new('t', me); return add(o, m, None, 0)
def ring(y, z, r, t, m):                              # trigger guard
    bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=t, major_segments=20, minor_segments=6, location=(0, y, z), rotation=(0, math.pi / 2, 0)); add(bpy.context.object, m, None, 0)
def slots(y0, y1, n, z, w, h, d, m=BLK):
    for i in range(n): y = y0 + (y1 - y0) * i / max(1, n - 1); box(y - d / 2, y + d / 2, z, z + h, w, m, bev=.0004)
def grip(y, z, h, w, m, lean=.35, l=.042): prism([(y, z), (y + l, z), (y + l - lean * h, z - h), (y - .004 - lean * h, z - h)], w, m, bev=.004)
def trigger(y, z): prism([(y, z), (y + .006, z), (y + .011, z - .02), (y + .006, z - .021)], .006, STL, bev=.0005); ring(y + .008, z - .012, .021, .0022, BLK)
def finish(name, muzzle, sight):
    root = bpy.data.objects.new(name, None); COL.objects.link(root)
    for part, l in cur.items():
        bpy.ops.object.select_all(action='DESELECT')
        for o in l: o.select_set(True); bpy.context.view_layer.objects.active = o
        bpy.ops.object.convert(target='MESH'); bpy.ops.object.join(); o = bpy.context.object; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); o.name = name + '_' + part; o.parent = root
    for n, p in (('muzzle', muzzle), ('sight', sight)): e = bpy.data.objects.new(name + '_' + n, None); COL.objects.link(e); e.location = p; e.parent = root
    cur.clear(); ROOTS.append(root)
ROOTS = []
# origin of every weapon = the top of the grip, in the hand
# ---- service pistol 9 mm, 19 cm
box(-.045, .135, .016, .04, .026, BLK, part='bolt', bev=.003); slots(-.038, -.012, 6, .018, .0275, .02, .0022, POL); cyl(.13, .142, .029, .0072, STL); prism([(-.05, .0), (.128, .0), (.128, .015), (-.05, .015)], .025, POL, bev=.002); grip(-.045, .004, .105, .029, POL, .28, .05)
box(-.05, -.044, .04, .047, .016, BLK, part='bolt'); box(.122, .128, .04, .047, .004, STL, part='bolt'); trigger(.022, .0); prism([(-.04, -.01), (-.008, -.01), (-.038, -.112), (-.07, -.112)], .021, BLK, part='mag'); prism([(-.036, -.105), (-.075, -.105), (-.077, -.114), (-.036, -.114)], .028, POL, part='mag'); box(.07, .12, -.006, .001, .018, POL)
finish('pistol', (0, .142, .029), (0, -.05, .05))
# ---- heavy pistol .50, 27 cm
prism([(-.055, .018), (.20, .018), (.20, .036), (.18, .052), (-.055, .052)], .03, STL, part='bolt', bev=.003); slots(-.048, -.018, 7, .022, .0315, .024, .0022, BLK); cyl(.195, .206, .036, .0095, BLK); box(-.055, .19, 0, .018, .03, STL, bev=.002); grip(-.05, .004, .12, .034, POL, .25, .056)
box(-.055, -.048, .052, .06, .018, BLK, part='bolt'); box(.182, .192, .05, .06, .004, BLK, part='bolt'); trigger(.024, .0); prism([(-.044, -.01), (-.006, -.01), (-.036, -.128), (-.074, -.128)], .024, BLK, part='mag')
finish('heavy', (0, .206, .036), (0, -.055, .062))
# ---- submachine gun 9 mm, 68 cm
box(-.12, .22, .012, .062, .038, BLK, bev=.005); cyl(.22, .30, .042, .0085, STL); cyl(.29, .325, .042, .014, BLK); prism([(.10, .01), (.24, .01), (.235, -.03), (.12, -.036)], .044, POL, bev=.008); grip(-.035, .014, .1, .032, POL); trigger(.03, .012)
prism([(.066, .015), (.1, .015), (.125, -.1), (.16, -.2), (.128, -.21), (.088, -.105)], .022, BLK, part='mag'); box(-.02, .03, .046, .056, .044, STL, part='bolt'); cyl(-.36, -.12, .046, .006, STL, .012); cyl(-.36, -.12, .046, .006, STL, -.012); prism([(-.37, .062), (-.355, .062), (-.35, -.05), (-.372, -.05)], .034, POL, bev=.004)
ring(.20, .078, .013, .0025, BLK); box(.196, .204, .06, .08, .004, BLK); cyl(-.1, -.075, .078, .013, BLK); box(-.1, -.075, .06, .072, .012, BLK); finish('smg', (0, .325, .042), (0, -.1, .08))
# ---- 5.56 rifle, 84 cm, with a red dot
box(-.10, .13, .012, .062, .036, BLK, bev=.004); prism([(-.08, .013), (.115, .013), (.105, -.018), (.05, -.018), (.045, -.03), (-.03, -.012), (-.08, -.004)], .032, BLK, bev=.003); cyl(.13, .36, .042, .023, POL, n=8, bev=.002)
for a in range(4):
    for s in (-1, 1): box(.155 + a * .05, .185 + a * .05, .036, .048, .003, BLK, s * .0222)
cyl(.36, .46, .042, .008, BLK); cyl(.455, .505, .042, .0115, BLK, n=12); slots(-.09, .35, 40, .062, .021, .0065, .005); box(-.092, .352, .059, .0635, .016, BLK); cyl(-.17, -.10, .044, .0145, BLK)
prism([(-.33, .066), (-.15, .066), (-.15, .024), (-.24, .018), (-.31, -.065), (-.33, -.065)], .036, POL, bev=.006); box(-.336, -.329, -.065, .067, .036, POL); grip(-.055, -.005, .1, .03, POL, .4); trigger(.012, -.008)
prism([(.052, -.01), (.108, -.01), (.118, -.10), (.14, -.18), (.083, -.19), (.058, -.10)], .023, BLK, part='mag', bev=.003); box(-.02, .055, .034, .05, .0385, STL, part='bolt'); box(-.115, -.098, .058, .067, .03, BLK, part='bolt')
box(-.01, .05, .068, .078, .026, BLK); tube(-.015, .055, .098, .021, .0178, BLK); cyl(.05, .051, .098, .0178, GLS); finish('rifle', (0, .505, .042), (0, -.0165, .098))
# ---- 7.62 battle rifle, wood, 88 cm
prism([(-.13, .0), (.13, .0), (.13, .046), (-.11, .05), (-.13, .035)], .036, BLK, bev=.004); prism([(-.12, .046), (.115, .044), (.115, .058), (-.1, .066)], .034, BLK, bev=.006); prism([(.13, .0), (.31, .008), (.31, .036), (.13, .042)], .045, WOOD, bev=.009); prism([(.14, .044), (.29, .044), (.29, .068), (.14, .07)], .034, WOOD, bev=.008)
cyl(.29, .56, .026, .0085, BLK); cyl(.29, .42, .056, .0095, BLK); prism([(.40, .02), (.425, .02), (.415, .062), (.395, .062)], .02, BLK); cyl(.555, .60, .026, .0125, BLK); prism([(.52, .03), (.54, .03), (.534, .078), (.526, .078)], .008, BLK); prism([(.11, .058), (.16, .066), (.16, .074), (.11, .078)], .02, BLK)
prism([(-.14, .042), (-.14, .002), (-.37, -.082), (-.385, .012)], .038, WOOD, bev=.009); box(-.39, -.381, -.084, .014, .038, STL); grip(-.075, .002, .1, .032, WOOD, .35); trigger(-.005, .0)
m = [(.04, .002), (.10, .002)]; pts_a, pts_b = [], []
for i in range(9): t = i / 8; a = t * .95; pts_a.append((.04 + .26 * (1 - math.cos(a)) * .85, .002 - .215 * math.sin(a) * 1.05)); pts_b.append((.10 + .235 * (1 - math.cos(a)) * .85, .002 - .185 * math.sin(a) * 1.0))
prism(pts_a + pts_b[::-1], .025, BLK, part='mag', bev=.003); box(-.02, .07, .036, .052, .038, STL, part='bolt'); cyl(.045, .06, .044, .006, STL, .028, part='bolt'); finish('battle', (0, .60, .026), (0, .11, .082))
# ---- pump shotgun 12 gauge, 98 cm
box(-.10, .12, .0, .055, .04, BLK, bev=.007); cyl(.12, .60, .042, .0125, BLK); cyl(.12, .52, .014, .0125, BLK); cyl(.595, .602, .042, .0145, STL); box(.51, .53, .012, .048, .014, BLK); cyl(.24, .42, .014, .023, WOOD, n=16, part='bolt', bev=.003)
for i in range(9): cyl(.255 + i * .018, .262 + i * .018, .014, .0242, BLK, n=16, part='bolt', bev=0)
prism([(-.10, .05), (-.10, .0), (-.16, -.03), (-.40, -.075), (-.405, .03), (-.2, .032)], .04, WOOD, bev=.01); box(-.418, -.403, -.077, .032, .04, POL); trigger(-.02, .0); cyl(.588, .592, .058, .0035, BRS); box(.02, .08, .02, .042, .042, STL)
for i in range(4): cyl(-.06 + i * .024, -.04 + i * .024, .066, .009, RED, .026, part='mag')
finish('shotgun', (0, .602, .042), (0, -.09, .06))
# ---- bolt sniper .308, 112 cm, with an 8× scope and a bipod
prism([(-.14, -.002), (.30, .0), (.30, .032), (-.12, .036)], .046, GRN, bev=.007); cyl(-.10, .15, .046, .017, BLK); cyl(.15, .68, .046, .0115, BLK, r2=.0092); cyl(.675, .74, .046, .0165, BLK, n=12)
prism([(-.14, .034), (-.14, .0), (-.2, -.05), (-.24, -.03), (-.40, -.07), (-.405, .045), (-.2, .04)], .046, GRN, bev=.01); prism([(-.34, .044), (-.2, .038), (-.2, .058), (-.33, .062)], .034, GRN, bev=.006); box(-.42, -.403, -.072, .046, .044, POL); trigger(-.055, .0); grip(-.115, .0, .095, .034, GRN, .3)
cyl(-.115, -.02, .046, .010, STL, part='bolt'); cyl(-.03, -.022, .04, .0045, STL, .035, part='bolt')
bpy.ops.mesh.primitive_cylinder_add(radius=.0045, depth=.05, location=(.034, -.075, .036), rotation=(0, math.pi / 2 + .4, 0)); add(bpy.context.object, STL, 'bolt', 0); bpy.ops.mesh.primitive_uv_sphere_add(radius=.0095, segments=14, ring_count=8, location=(.058, -.075, .026)); add(bpy.context.object, BLK, 'bolt', 0)
box(.02, .09, -.055, .002, .026, BLK, part='mag', bev=.003); cyl(-.10, .16, .103, .0155, BLK); cyl(.14, .24, .103, .022, BLK, r2=.029); cyl(.24, .27, .103, .029, BLK); cyl(.2702, .2715, .103, .026, GLS); cyl(-.17, -.10, .103, .022, BLK); cyl(-.1715, -.1702, .103, .0185, GLS); box(.02, .045, .103, .13, .02, BLK); box(.02, .045, .092, .114, .05, BLK)
for y in (-.06, .11): box(y, y + .022, .058, .1, .024, BLK)
for s in (-1, 1): bpy.ops.mesh.primitive_cylinder_add(radius=.005, depth=.2, location=(s * .035, .29, -.09), rotation=(0, -s * .3, 0)); add(bpy.context.object, BLK, None, 0)
finish('sniper', (0, .74, .046), (0, -.1715, .103))
# ---- light machine gun, belt box of 100, 104 cm
box(-.16, .16, .0, .07, .05, BLK, bev=.006); prism([(-.12, .07), (.10, .07), (.09, .085), (-.10, .088)], .048, BLK, bev=.005); cyl(.16, .56, .05, .012, BLK); cyl(.555, .61, .05, .016, BLK, n=12); cyl(.16, .42, .02, .0095, BLK); prism([(.16, -.005), (.34, .0), (.34, .062), (.16, .066)], .05, TAN, bev=.009)
prism([(-.16, .06), (-.16, .012), (-.40, -.065), (-.41, .055)], .042, TAN, bev=.009); grip(-.075, .004, .1, .034, POL); trigger(-.01, .0); box(-.03, .10, -.13, -.004, .075, GRN, -.012, part='mag', bev=.006)
for i in range(7): cyl(.005 + 0, .06, .062 - i * .009, .0055, BRS, -.03 - i * .0035, part='mag')
box(-.02, .05, .03, .045, .056, STL, part='bolt'); prism([(.02, .088), (.2, .1), (.2, .108), (.02, .1)], .014, BLK); box(.52, .53, .05, .09, .005, BLK)
for s in (-1, 1): bpy.ops.mesh.primitive_cylinder_add(radius=.006, depth=.24, location=(s * .045, .45, -.08), rotation=(0, -s * .35, 0)); add(bpy.context.object, BLK, None, 0)
finish('lmg', (0, .61, .05), (0, -.12, .095))
# ---- shoulder rocket launcher, 95 cm
cyl(-.42, .36, .05, .024, GRN, n=24); cyl(-.52, -.42, .05, .048, GRN, r2=.024, n=24); cyl(-.16, .04, .05, .033, WOOD, n=24); grip(.02, .03, .1, .032, WOOD, .25); trigger(.07, .025); grip(-.14, .03, .09, .032, WOOD, .1); box(-.02, .06, .075, .11, .03, BLK, -.03); cyl(-.05, .08, .125, .017, BLK, -.03)
cyl(.36, .44, .05, .02, GRN, part='mag'); cyl(.44, .52, .05, .02, GRN, r2=.044, part='mag', n=24); cyl(.52, .66, .05, .044, GRN, r2=.012, part='mag', n=24); cyl(.655, .69, .05, .008, STL, part='mag'); finish('rocket', (0, .69, .05), (-.03, -.05, .125))
# ---- knife and grenade
prism([(.015, -.013), (.15, -.013), (.185, .012), (.15, .014), (.015, .014)], .0045, STL, bev=.0018); box(.008, .016, -.026, .026, .014, BLK); prism([(-.11, -.014), (.008, -.012), (.008, .014), (-.11, .015)], .021, POL, bev=.007); slots(-.09, -.01, 8, -.0135, .0225, .027, .003); finish('knife', (0, .18, 0), (0, 0, .03))
bpy.ops.mesh.primitive_uv_sphere_add(radius=.032, segments=20, ring_count=12, location=(0, 0, 0)); bpy.context.object.scale = (1, 1, 1.2); add(bpy.context.object, GRN, None, 0)
bpy.ops.mesh.primitive_cylinder_add(radius=.012, depth=.028, location=(0, 0, .048)); add(bpy.context.object, STL); prism([(-.01, .064), (.03, .062), (.038, .02), (.034, .02), (.024, .055), (-.01, .057)], .012, STL); bpy.ops.mesh.primitive_torus_add(major_radius=.013, minor_radius=.0015, major_segments=16, minor_segments=6, location=(.022, 0, .055)); add(bpy.context.object, BRS, None, 0); finish('grenade', (0, 0, .06), (0, 0, .06))
out = os.path.join(os.path.dirname(__file__), '../../assets/models/planet'); os.makedirs(out, exist_ok=True)
bpy.ops.export_scene.gltf(filepath=os.path.join(out, 'guns.glb'), export_format='GLB', export_apply=True, export_texcoords=False)
if len(sys.argv) > 1:                                 # a picture of all of them
    for i, r in enumerate(ROOTS): r.rotation_euler = (0, 0, -math.pi / 2); r.location = ((i % 3) * 1.15, 0, -(i // 3) * .42)
    s = bpy.context.scene; c = bpy.data.objects.new('c', bpy.data.cameras.new('c')); COL.objects.link(c); s.camera = c; c.data.type = 'ORTHO'; c.data.ortho_scale = 3.6; c.location = (1.2, -5, -.35 + .8); c.rotation_euler = (Vector((1.2, 0, -.6)) - c.location).to_track_quat('-Z', 'Y').to_euler()
    for e, p in ((500, (3, -4, 4)), (250, (-3, -3, 1))): l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.size = 3; o = bpy.data.objects.new('l', l); COL.objects.link(o); o.location = p; o.rotation_euler = (Vector((1.2, 0, -.5)) - o.location).to_track_quat('-Z', 'Y').to_euler()
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.55, .6, .68, 1); s.render.engine = 'CYCLES'; s.cycles.samples = 24; s.cycles.use_denoising = False; s.render.resolution_x = 1500; s.render.resolution_y = 800; s.view_settings.view_transform = 'Standard'; s.render.filepath = sys.argv[1]; bpy.ops.render.render(write_still=True)
