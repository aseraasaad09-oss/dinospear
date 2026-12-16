"""ASER WORLD web — farm + mining models (V01, 16/12).
Run:  python -m pip install bpy==5.3.1 ; python tools/blender/farm_models.py
Writes games/models/<name>.glb. Every animal is a root empty 'Animal' with child meshes
Body / Head / LegFL LegFR LegBL LegBR (origin at the hip so the game can swing them).
Blender -Y = forward (becomes +Z in three.js, the way the player faces)."""
import bpy, math, os, sys
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'games', 'models')
MATS = {}
def M(name, rgb, rough=0.6, metal=0.0, emit=None):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*rgb, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = 0.6
    MATS[name] = m; return m
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); MATS.clear()
def fin(o, name, mat, parent, smooth=False, bevel=0.0):
    o.name = name; o.data.materials.append(mat)
    if bevel:
        md = o.modifiers.new('b', 'BEVEL'); md.width = bevel; md.segments = 2
        bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier='b')
    if smooth: bpy.ops.object.shade_smooth()
    if parent: o.parent = parent
    return o
def box(name, s, loc, mat, parent=None, bevel=0.04):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc); o = bpy.context.object; o.scale = s
    bpy.ops.object.transform_apply(scale=True); return fin(o, name, mat, parent, False, bevel)
def ball(name, r, loc, mat, parent=None, sc=(1, 1, 1), seg=16):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=seg, ring_count=seg // 2); o = bpy.context.object; o.scale = sc
    bpy.ops.object.transform_apply(scale=True); return fin(o, name, mat, parent, True)
def cyl(name, r, d, loc, mat, parent=None, rot=(0, 0, 0), v=12, r2=None):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d, location=loc, rotation=rot, vertices=v)
    else: bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=r2, depth=d, location=loc, rotation=rot, vertices=v)
    o = bpy.context.object; return fin(o, name, mat, parent, v > 8)
def root(name='Animal'):
    bpy.ops.object.empty_add(location=(0, 0, 0)); e = bpy.context.object; e.name = name; return e
def pivot(o, z):   # put the object's origin at height z (hip) so the leg swings from the top
    bpy.context.scene.cursor.location = (o.location.x if False else o.matrix_world.translation.x, o.matrix_world.translation.y, z)
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
def legs(R, w, d, h, r, mat, hoof=None, thick=None):
    out = []
    for nm, x, y in (('LegFL', -w, -d), ('LegFR', w, -d), ('LegBL', -w, d), ('LegBR', w, d)):
        o = box(nm, (thick or r * 2, thick or r * 2, h), (x, y, h / 2), mat, R, 0.03)
        if hoof: box(nm + 'Hoof', ((thick or r * 2) * 1.05, (thick or r * 2) * 1.05, h * 0.18), (x, y, h * 0.09), hoof, o, 0.02)
        pivot(o, h); out.append(o)
    return out
def eyes(head_parent, x, y, z, r=0.05):
    W = M('EyeWhite', (0.95, 0.95, 0.95), 0.3); E = M('Eye', (0.02, 0.02, 0.03), 0.2)
    for s in (-1, 1):
        ball('EyeW', r * 1.5, (s * x, y, z), W, head_parent, seg=10); ball('Eye', r, (s * x, y - r * 0.9, z), E, head_parent, seg=8)
def save(name):
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, name + '.glb'), export_format='GLB', use_selection=True, export_apply=True, export_yup=True)
    print('wrote', name)

# ---------------- animals ----------------
def cow():
    reset(); R = root(); H = M('Hide', (0.95, 0.94, 0.9)); S = M('Spot', (0.1, 0.09, 0.09)); P = M('Pink', (0.95, 0.62, 0.62)); K = M('Hoof', (0.2, 0.15, 0.12)); HN = M('Horn', (0.92, 0.86, 0.7))
    b = box('Body', (0.9, 1.5, 0.75), (0, 0, 1.05), H, R, 0.12)
    for x, y, z in ((0.46, 0.2, 1.15), (-0.46, -0.3, 1.0), (0.2, 0.5, 1.43)): box('Spot', (0.04 if abs(x) > .4 else 0.4, 0.4, 0.35 if abs(x) > .4 else 0.04), (x, y, z), S, b, 0.02)
    h = box('Head', (0.55, 0.55, 0.5), (0, -0.95, 1.35), H, R, 0.1); box('Snout', (0.5, 0.22, 0.28), (0, -1.28, 1.25), P, h, 0.06)
    for s in (-1, 1): cyl('Horn', 0.05, 0.3, (s * 0.24, -0.92, 1.68), HN, h, (0, s * 0.5, 0), 8, 0.01); box('Ear', (0.22, 0.06, 0.12), (s * 0.36, -0.85, 1.48), H, h, 0.02)
    eyes(h, 0.15, -1.22, 1.46); ball('Udder', 0.18, (0, 0.35, 0.68), P, b, (1.2, 1.2, 0.7))
    cyl('Tail', 0.03, 0.6, (0, 0.78, 1.05), H, b, (0.3, 0, 0), 6)
    legs(R, 0.3, 0.55, 0.7, 0.1, H, K, 0.22); pivot(h, 1.3); save('cow')
def sheep():
    reset(); R = root(); W = M('Wool', (0.97, 0.96, 0.92), 0.95); F = M('Face', (0.18, 0.16, 0.15)); K = M('Hoof', (0.12, 0.1, 0.1))
    b = root('Body'); b.parent = R
    for x, y, z in ((0, 0, 0.85), (0.22, 0.3, 0.9), (-0.22, 0.3, 0.9), (0.22, -0.3, 0.9), (-0.22, -0.3, 0.9), (0, 0.45, 1.0), (0, -0.4, 1.05)): ball('Wool', 0.38, (x, y, z), W, b)
    h = box('Head', (0.34, 0.42, 0.38), (0, -0.72, 1.1), F, R, 0.08); ball('WoolTop', 0.2, (0, -0.68, 1.33), W, h)
    for s in (-1, 1): box('Ear', (0.18, 0.06, 0.08), (s * 0.24, -0.65, 1.18), F, h, 0.02)
    eyes(h, 0.1, -0.93, 1.16, 0.04); legs(R, 0.22, 0.32, 0.55, 0.07, F, K); pivot(h, 1.05); save('sheep')
def pig():
    reset(); R = root(); P = M('Pig', (0.98, 0.68, 0.7)); D = M('PigDark', (0.85, 0.48, 0.52)); K = M('Hoof', (0.3, 0.2, 0.2))
    b = box('Body', (0.75, 1.1, 0.65), (0, 0, 0.7), P, R, 0.18)
    h = box('Head', (0.55, 0.45, 0.5), (0, -0.7, 0.8), P, R, 0.12); cyl('Snout', 0.14, 0.14, (0, -0.97, 0.75), D, h, (math.pi / 2, 0, 0), 12)
    for s in (-1, 1): box('Ear', (0.16, 0.05, 0.16), (s * 0.18, -0.62, 1.08), D, h, 0.02)
    eyes(h, 0.14, -0.93, 0.92, 0.04); cyl('Tail', 0.03, 0.25, (0, 0.58, 0.85), D, b, (0.6, 0, 0), 6)
    legs(R, 0.22, 0.35, 0.38, 0.09, P, K, 0.18); pivot(h, 0.8); save('pig')
def goat():
    reset(); R = root(); G = M('Goat', (0.78, 0.68, 0.55)); D = M('GoatDark', (0.45, 0.36, 0.28)); K = M('Hoof', (0.15, 0.12, 0.1)); HN = M('Horn', (0.6, 0.55, 0.48))
    b = box('Body', (0.55, 1.05, 0.55), (0, 0, 0.9), G, R, 0.1)
    h = box('Head', (0.32, 0.5, 0.36), (0, -0.7, 1.22), G, R, 0.08); box('Beard', (0.1, 0.08, 0.2), (0, -0.92, 1.0), D, h, 0.02)
    for s in (-1, 1): cyl('Horn', 0.045, 0.35, (s * 0.1, -0.6, 1.5), HN, h, (0.7, 0, 0), 8, 0.01); box('Ear', (0.2, 0.05, 0.07), (s * 0.22, -0.62, 1.3), G, h, 0.02)
    eyes(h, 0.11, -0.95, 1.3, 0.04); legs(R, 0.18, 0.38, 0.62, 0.06, D, K); pivot(h, 1.15); save('goat')
def chicken():
    reset(); R = root(); W = M('Feather', (0.98, 0.97, 0.94), 0.8); Rd = M('Comb', (0.9, 0.1, 0.1)); Y = M('Beak', (1, 0.7, 0.1))
    b = ball('Body', 0.28, (0, 0.05, 0.45), W, R, (1, 1.15, 0.95)); box('Tail', (0.08, 0.18, 0.25), (0, 0.32, 0.62), W, b, 0.04)
    for s in (-1, 1): ball('Wing', 0.15, (s * 0.25, 0.05, 0.45), W, b, (0.4, 1.1, 0.8), 10)
    h = ball('Head', 0.16, (0, -0.25, 0.75), W, R); cyl('Beak', 0.06, 0.14, (0, -0.42, 0.74), Y, h, (math.pi / 2, 0, 0), 8, 0.0)
    box('Comb', (0.04, 0.14, 0.1), (0, -0.25, 0.93), Rd, h, 0.02); ball('Wattle', 0.04, (0, -0.38, 0.66), Rd, h, seg=8); eyes(h, 0.09, -0.36, 0.8, 0.025)
    for nm, x in (('LegFL', -0.1), ('LegFR', 0.1)): o = box(nm, (0.04, 0.04, 0.22), (x, 0.05, 0.11), Y, R, 0); box('Foot', (0.1, 0.14, 0.03), (x, 0.0, 0.015), Y, o, 0); pivot(o, 0.22)
    pivot(h, 0.65); save('chicken')
def duck():
    reset(); R = root(); W = M('Feather', (0.98, 0.97, 0.94), 0.8); G = M('DuckHead', (0.1, 0.45, 0.25), 0.4); Y = M('Beak', (1, 0.62, 0.1))
    b = ball('Body', 0.3, (0, 0.05, 0.38), W, R, (0.95, 1.35, 0.8)); box('Tail', (0.12, 0.14, 0.1), (0, 0.42, 0.5), W, b, 0.04)
    for s in (-1, 1): ball('Wing', 0.15, (s * 0.25, 0.08, 0.42), W, b, (0.35, 1.3, 0.6), 10)
    h = ball('Head', 0.15, (0, -0.33, 0.72), G, R); box('Beak', (0.14, 0.2, 0.05), (0, -0.5, 0.68), Y, h, 0.02); eyes(h, 0.09, -0.44, 0.77, 0.025)
    ball('Neck', 0.09, (0, -0.28, 0.55), W, h, (1, 1, 1.6), 10)
    for nm, x in (('LegFL', -0.1), ('LegFR', 0.1)): o = box(nm, (0.04, 0.04, 0.16), (x, 0.05, 0.08), Y, R, 0); box('Foot', (0.13, 0.16, 0.02), (x, -0.02, 0.01), Y, o, 0); pivot(o, 0.16)
    pivot(h, 0.6); save('duck')
def monkey():
    reset(); R = root(); B = M('Fur', (0.42, 0.27, 0.15), 0.9); F = M('MonkeyFace', (0.93, 0.78, 0.6))
    b = ball('Body', 0.3, (0, 0, 0.75), B, R, (1, 0.9, 1.25)); ball('Belly', 0.2, (0, -0.15, 0.72), F, b, (1, 0.6, 1.2), 12)
    h = ball('Head', 0.26, (0, -0.05, 1.27), B, R); ball('Face', 0.18, (0, -0.2, 1.24), F, h, (1.1, 0.6, 0.9), 12)
    for s in (-1, 1): ball('Ear', 0.09, (s * 0.27, -0.02, 1.3), F, h, (0.5, 1, 1), 10)
    eyes(h, 0.08, -0.31, 1.33, 0.03)
    for nm, x in (('LegFL', -0.34), ('LegFR', 0.34)): o = box(nm, (0.1, 0.1, 0.55), (x, 0, 0.75), B, R, 0.04); pivot(o, 1.0)
    for nm, x in (('LegBL', -0.14), ('LegBR', 0.14)): o = box(nm, (0.13, 0.13, 0.45), (x, 0, 0.22), B, R, 0.04); pivot(o, 0.45)
    cyl('Tail', 0.035, 0.8, (0, 0.38, 0.75), B, b, (-0.9, 0, 0), 6); pivot(h, 1.05); save('monkey')
def beehive():
    reset(); R = root('Hive'); Y = M('Hive', (0.98, 0.78, 0.25), 0.7); D = M('HiveDark', (0.7, 0.48, 0.12)); E = M('Eye', (0.02, 0.02, 0.03), 0.2)
    for i, (r, z) in enumerate(((0.45, 0.2), (0.5, 0.48), (0.45, 0.76), (0.36, 1.0), (0.22, 1.18))): cyl('Ring', r, 0.3, (0, 0, z), Y if i % 2 == 0 else D, R, (0, 0, 0), 16)
    ball('Hole', 0.1, (0, -0.47, 0.42), E, R, (1, 0.4, 1), 10)
    box('Stand', (1.0, 1.0, 0.1), (0, 0, 0.03), M('Wood', (0.55, 0.38, 0.22)), R, 0.02); save('beehive')

# ---------------- farm buildings + props ----------------
def barn():
    reset(); R = root('Barn'); Rd = M('BarnRed', (0.7, 0.12, 0.1), 0.7); W = M('Trim', (0.96, 0.94, 0.9)); Rf = M('Roof', (0.3, 0.28, 0.3), 0.6)
    box('Walls', (6, 5, 3.4), (0, 0, 1.7), Rd, R, 0.05)
    for s in (-1, 1):
        bpy.ops.mesh.primitive_cube_add(size=1, location=(s * 1.6, 0, 4.1), rotation=(0, s * 0.62, 0)); o = bpy.context.object; o.scale = (3.8, 5.4, 0.15); bpy.ops.object.transform_apply(scale=True); fin(o, 'Roof', Rf, R)
    bpy.ops.mesh.primitive_cone_add(vertices=3, radius1=3.45, depth=5, location=(0, 0, 3.4), rotation=(math.pi / 2, 0, 0)); o = bpy.context.object; o.scale = (1, 0.5, 1); fin(o, 'Gable', Rd, R)
    box('Door', (2.2, 0.08, 2.6), (0, -2.52, 1.3), W, R, 0.02)
    for a in (0.78, -0.78): bpy.ops.mesh.primitive_cube_add(size=1, location=(0, -2.57, 1.3), rotation=(0, a, 0)); o = bpy.context.object; o.scale = (0.15, 0.05, 3.2); fin(o, 'X', Rd, R)
    box('Loft', (1.2, 0.08, 1.0), (0, -2.52, 3.9), W, R, 0.02); save('barn')
def trough():
    reset(); R = root('Trough'); W = M('Wood', (0.55, 0.38, 0.22)); H = M('Hay', (0.92, 0.8, 0.35), 0.95)
    box('Box', (1.8, 0.6, 0.45), (0, 0, 0.3), W, R, 0.03); box('Hay', (1.6, 0.45, 0.16), (0, 0, 0.6), H, R, 0.05); save('trough')
def haybale():
    reset(); R = root('Hay'); H = M('Hay', (0.92, 0.8, 0.35), 0.95); S = M('String', (0.5, 0.35, 0.2))
    cyl('Bale', 0.55, 1.1, (0, 0, 0.55), H, R, (0, math.pi / 2, 0), 16)
    for x in (-0.3, 0.3): cyl('Band', 0.56, 0.05, (x, 0, 0.55), S, R, (0, math.pi / 2, 0), 16)
    save('haybale')
def pickaxe():   # held in the right hand: handle along -Z (down the arm), head at the far end
    reset(); R = root('Pickaxe'); W = M('Handle', (0.5, 0.33, 0.18)); Hd = M('Head', (0.7, 0.72, 0.78), 0.35, 0.8)
    cyl('Stick', 0.04, 0.95, (0, 0, -0.45), W, R, (0, 0, 0), 8)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.1, depth=0.7, vertices=6, location=(0, 0, -0.92), rotation=(math.pi / 2, 0, 0)); o = bpy.context.object
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.object.mode_set(mode='OBJECT')
    fin(o, 'Head', Hd, R)
    for s in (-1, 1): cyl('Tip', 0.1, 0.26, (0, s * 0.48, -0.92), Hd, R, (s * math.pi / 2 * -1, 0, 0), 6, 0.0)
    save('pickaxe')
def ore():   # one rock with crystals; the game recolours 'Ore' per rock type
    reset(); R = root('Ore'); S = M('Rock', (0.5, 0.49, 0.48), 0.9); O = M('Ore', (1, 0.8, 0.2), 0.3, 0.4)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.8, location=(0, 0, 0.5)); o = bpy.context.object; o.scale = (1.15, 1, 0.8)
    bpy.ops.object.transform_apply(scale=True); fin(o, 'Rock', S, R)
    import random; random.seed(7)
    for i in range(6):
        a = i / 6 * 6.28 + random.random() * 0.5; r = 0.55
        cyl('Gem', 0.24, 0.7, (math.cos(a) * r, math.sin(a) * r, 0.55 + random.random() * 0.3), O, R, (math.sin(a) * 0.8, -math.cos(a) * 0.8 * -1, 0), 5, 0.02)
    save('ore')

for f in (cow, sheep, pig, goat, chicken, duck, monkey, beehive, barn, trough, haybale, pickaxe, ore): f()
