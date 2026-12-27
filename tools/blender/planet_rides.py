# The planet's boat and plane: python3 tools/blender/planet_rides.py [preview.png]  → assets/models/planet/rides.glb (nodes: boat, plane with child plane_prop). Forward = +Y here = -Z in three.js, metres.
import bpy, sys, math, os
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True); COL = bpy.context.scene.collection
def mat(n, c, m, r, a=1):
    x = bpy.data.materials.new(n); x.use_nodes = True; b = x.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Metallic'].default_value = m; b.inputs['Roughness'].default_value = r; b.inputs['Alpha'].default_value = a; return x
WHT = mat('white', (.82, .83, .84), .1, .3); PNT = mat('Paint', (.62, .03, .05), .1, .3); WOD = mat('deck', (.38, .2, .08), 0, .55); BLK = mat('black', (.025, .027, .03), .2, .5); STL = mat('steel', (.5, .52, .55), .9, .25); GLS = mat('glass', (.25, .45, .55), .1, .05, .35); SEAT = mat('seat', (.55, .5, .42), 0, .7)
parts = []
def loft(secs, m, cap=True, lid=True):                          # rings of points → skin
    v = [p for s in secs for p in s]; n = len(secs[0]); f = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(len(secs) - 1) for j in range(n if lid else n - 1)]
    if cap: f += [tuple(range(n)), tuple(range(len(v) - 1, len(v) - n - 1, -1))]
    me = bpy.data.meshes.new('l'); me.from_pydata(v, [], f); me.update(); o = bpy.data.objects.new('l', me); COL.objects.link(o); o.data.materials.append(m); parts.append(o)
    bpy.context.view_layer.objects.active = o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT'); bpy.ops.object.shade_smooth_by_angle(angle=.7); return o
def box(x, y, z, w, l, h, m, b=.02):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z)); o = bpy.context.object; o.scale = (w, l, h); bpy.ops.object.transform_apply(location=False, scale=True); o.data.materials.append(m); k = o.modifiers.new('b', 'BEVEL'); k.width = b; k.segments = 2; parts.append(o); return o
def cyl(a, b, r, m, r2=None, n=14):
    a, b = Vector(a), Vector(b); d = b - a; bpy.ops.mesh.primitive_cone_add(vertices=n, radius1=r, radius2=r if r2 is None else r2, depth=d.length, location=(a + b) / 2); o = bpy.context.object; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = d.to_track_quat('Z', 'Y'); o.data.materials.append(m); bpy.ops.object.shade_smooth_by_angle(angle=.7); parts.append(o); return o
def done(name, parent=None):
    for o in parts: bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.convert(target='MESH')
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in parts]; bpy.context.view_layer.objects.active = parts[0]; bpy.ops.object.join(); o = bpy.context.object; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); o.name = name; o.parent = parent; parts.clear(); return o
# speed boat, 6.4 m; z = 0 is the water
def hull(y, w, d, t): return [(-w, y, t), (-w * .93, y, t - .28), (-w * .72, y, d * .35), (0, y, d), (w * .72, y, d * .35), (w * .93, y, t - .28), (w, y, t)]
def inner(y, w, t): return [(-w + .09, y, t), (-w * .86, y, .12), (w * .86, y, .12), (w - .09, y, t)]
S = [(-3.0, 1.1, -.42, .62), (-1.5, 1.18, -.48, .64), (0, 1.16, -.5, .7), (1.4, .96, -.44, .8), (2.4, .58, -.26, .92), (3.05, .2, .1, 1.02), (3.35, .004, .6, 1.08)]
loft([hull(*s) for s in S], WHT, False, False); loft([[(-w - .015, y, t - .2), (-w - .02, y, t - .06), (w + .02, y, t - .06), (w + .015, y, t - .2)] for y, w, d, t in S], PNT, False)
loft([hull(-3.0, 1.1, -.42, .62), hull(-3.06, 1.08, -.4, .6)], WHT); loft([[(-w * .84, y, .16), (w * .84, y, .16), (w * .84, y, .2), (-w * .84, y, .2)] for y, w in ((-2.95, 1.1), (0, 1.14), (1.3, .96))], WOD)
loft([[(-w * .97, y, t - .03), (w * .97, y, t - .03), (w * .97, y, t + .01), (-w * .97, y, t + .01)] for y, w, d, t in S[3:]], WOD)
for s in (-1, 1): loft([[(s * w, y, t - .02), (s * (w - .16), y, t - .02), (s * (w - .16), y, t + .05), (s * w, y, t + .05)] for y, w, d, t in S[:4]], WHT)
box(0, 1.15, .52, 1.5, .5, .7, WHT, .06); o = box(0, 1.1, 1.08, 1.5, .03, .5, GLS, .005); o.rotation_euler = (-.5, 0, 0)
for x in (-.45, .45): box(x, -.1, .38, .56, .6, .36, SEAT, .08); box(x, -.4, .75, .56, .14, .62, SEAT, .06)
box(0, -2.1, .4, 1.7, .55, .4, SEAT, .08); box(0, -3.2, .55, .5, .45, .75, BLK, .1); cyl((0, -3.25, .3), (0, -3.25, -.7), .07, BLK); cyl((.45, .82, .8), (.45, .72, .84), .17, BLK)
for s in (-1, 1): cyl((s * .85, 1.6, .85), (s * .8, 2.0, 1.15), .016, STL); cyl((s * .8, 2.0, 1.15), (s * .2, 3.0, 1.32), .016, STL)
boat = done('boat')
# light plane, 8 m long, 11 m wing; z = 0 is the ground under the wheels
def ring(y, w, h, z, n=14): return [(math.cos(i / n * 2 * math.pi) * w, y, z + math.sin(i / n * 2 * math.pi) * h * (1.0 if math.sin(i / n * 2 * math.pi) > 0 else .9)) for i in range(n)]
loft([ring(-4.2, .06, .1, 1.62), ring(-3.2, .2, .27, 1.55), ring(-1.6, .46, .52, 1.42), ring(-.4, .6, .66, 1.38), ring(1.0, .6, .62, 1.33), ring(2.0, .52, .5, 1.3), ring(2.55, .36, .36, 1.3), ring(2.7, .2, .2, 1.3)], WHT)
loft([ring(-3.6, .142, .19, 1.585), ring(-1.6, .472, .2, 1.42), ring(1.0, .612, .2, 1.33), ring(2.4, .43, .16, 1.3)], PNT, False)
loft([ring(-1.35, .4, .1, 1.86), ring(-.7, .5, .5, 1.88), ring(.4, .5, .56, 1.86), ring(1.05, .42, .1, 1.82)], GLS)
def foil(x, y, c, z, th): return [(x, y + c * .5, z), (x, y + c * .3, z + th * .55), (x, y, z + th * .6), (x, y - c * .5, z + .01), (x, y, z - th * .3), (x, y + c * .3, z - th * .35)]
for s in (-1, 1):
    loft([foil(s * .3, .45, 1.6, 1.1, .2), foil(s * 3.6, .45, 1.4, 1.3, .17), foil(s * 5.2, .4, 1.05, 1.4, .12), foil(s * 5.5, .3, .6, 1.43, .05)], WHT); loft([foil(s * 4.6, .42, 1.22, 1.362, .152), foil(s * 5.1, .4, 1.12, 1.392, .135)], PNT); loft([foil(s * .05, -3.75, .95, 1.66, .09), foil(s * 1.8, -3.85, .6, 1.7, .05)], WHT)
    cyl((s * .5, .2, 1.05), (s * 1.15, .15, .34), .045, STL); cyl((s * 1.08, .15, .3), (s * 1.24, .15, .3), .3, BLK, n=20); cyl((s * 1.06, .15, .3), (s * 1.26, .15, .3), .13, STL)
fin = [foil(0, -3.55, 1.25, 0, .1), foil(1.3, -3.95, .7, 0, .06)]; loft([[(z, y, 1.6 + x) for x, y, z in s] for s in fin], PNT)
cyl((0, 1.75, .95), (0, 1.95, .28), .04, STL); cyl((-.07, 1.95, .25), (.07, 1.95, .25), .25, BLK, n=20); plane = done('plane')
cyl((0, 2.68, 1.3), (0, 3.0, 1.3), .17, PNT, .03)
for i in range(3): a = i * 2 * math.pi / 3; o = box(math.cos(a) * .55, 2.8, 1.3 + math.sin(a) * .55, .9, .03, .13, BLK, .01); o.rotation_euler = (0, -a, 0)
p = done('plane_prop'); bpy.context.scene.cursor.location = (0, 2.8, 1.3); bpy.ops.object.origin_set(type='ORIGIN_CURSOR'); p.parent = plane
out = os.path.join(os.path.dirname(__file__), '../../assets/models/planet/rides.glb'); bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_apply=True, export_texcoords=False)
if len(sys.argv) > 1:
    plane.location = (9, 0, 0); s = bpy.context.scene; c = bpy.data.objects.new('c', bpy.data.cameras.new('c')); COL.objects.link(c); s.camera = c; c.location = (-1, 15, 7); c.data.lens = 38; c.rotation_euler = (Vector((5.3, 0, .8)) - c.location).to_track_quat('-Z', 'Y').to_euler()
    l = bpy.data.lights.new('l', 'SUN'); l.energy = 3; o = bpy.data.objects.new('l', l); COL.objects.link(o); o.rotation_euler = (.7, .3, 2.6); w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.5, .62, .75, 1); s.render.engine = 'CYCLES'; s.cycles.samples = 24; s.cycles.use_denoising = False; s.render.resolution_x = 1200; s.render.resolution_y = 600; s.view_settings.view_transform = 'Standard'; s.render.filepath = sys.argv[1]; bpy.ops.render.render(write_still=True)
