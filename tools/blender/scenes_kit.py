"""Shared builder for the scene maker's cast (scenes_people.py, scenes_animals.py): one soft skinned mesh a model, coloured by vertex colours
(no textures to download), 2-3 materials, and a plain skeleton whose bones all keep the world's axes, so studio/scenes_engine.js can act
every model with the same code (no baked clips). Blender -Y = front (becomes +Z in three.js), +X = the model's left."""
import bpy, bmesh, math, os
from mathutils import Vector as V, Color
PI = math.pi
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
OUT = os.path.join(ROOT, 'assets', 'models', 'scenes')
def lin(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c)
def mix(a, b, t): return tuple(x + (y - x) * t for x, y in zip(a, b))
def mul(a, k): return tuple(min(1, x * k) for x in a)
class Body:
    def __init__(s): s.v, s.f, s.c, s.w, s.m, s.mats, s.bones = [], [], [], [], [], [], {}
    def mat(s, name, col=(1, 1, 1), rough=.75, metal=0): s.mats.append((name, col, rough, metal)); return len(s.mats) - 1
    def bone(s, name, at, parent=None): s.bones[name] = (V(at), parent)
    def add(s, p, c, w): s.v.append(tuple(p)); s.c.append(c); s.w.append(w if isinstance(w, dict) else {w: 1}); return len(s.v) - 1
    def loft(s, rings, col, w, mat=0, seg=12, u=(1, 0, 0), v=(0, 1, 0), pw=1, cap=(1, 1), shade=None):
        """rings: (centre, ru, rv[, colour, weights, u, v, squareness]) joined into a tube"""
        ids = []
        for r in rings:
            c, ru, rv = V(r[0]), r[1], r[2]; rc = (r[3] if len(r) > 3 and r[3] else col); rw = (r[4] if len(r) > 4 and r[4] else w); uu = V(r[5] if len(r) > 5 and r[5] else u); vv = V(r[6] if len(r) > 6 and r[6] else v); q = r[7] if len(r) > 7 and r[7] else pw
            row = []
            for i in range(seg):
                a = 2 * PI * i / seg; ca, sa = math.cos(a), math.sin(a)
                x = math.copysign(abs(ca) ** q, ca) * ru; y = math.copysign(abs(sa) ** q, sa) * rv; p = c + uu * x + vv * y
                row.append(s.add(p, shade(p, rc) if shade else rc, rw))
            ids.append((row, c, rc, rw))
        for (a, *_), (b, *_) in zip(ids, ids[1:]):
            for i in range(seg): j = (i + 1) % seg; s.f.append((a[i], a[j], b[j], b[i])); s.m.append(mat)
        for k, e in ((0, ids[0]), (1, ids[-1])):
            if cap[k]:
                m = s.add(e[1], e[2], e[3])
                for i in range(seg): s.f.append((e[0][i], e[0][(i + 1) % seg], m)); s.m.append(mat)
    def ball(s, c, r, col, w, mat=0, seg=10, rings=6, u=(1, 0, 0), v=(0, 1, 0), n=(0, 0, 1), top=1, bottom=-1, shade=None):
        """an ellipsoid (or a slice of it: bottom..top, -1..1)"""
        r = (r, r, r) if not isinstance(r, tuple) else r; L = []
        for k in range(rings + 1):
            a = math.asin(max(-1, min(1, bottom + (top - bottom) * (.5 - .5 * math.cos(PI * k / rings))))); L.append((V(c) + V(n) * math.sin(a) * r[2], max(.0004, math.cos(a) * r[0]), max(.0004, math.cos(a) * r[1])))
        s.loft(L, col, w, mat, seg, u, v, cap=(bottom > -1, top < 1), shade=shade)
    def grid(s, fn, nu, nv, col, w, mat=0, wrap=True, shade=None):
        """a free surface: fn(i/nu, j/nv) -> point"""
        g = [[None] * (nv + 1) for _ in range(nu if wrap else nu + 1)]
        for i in range(len(g)):
            for j in range(nv + 1): p = V(fn(i / nu, j / nv)); g[i][j] = s.add(p, shade(p, col) if shade else col, w(p) if callable(w) else w)
        for i in range(nu):
            for j in range(nv): k = (i + 1) % len(g); s.f.append((g[i][j], g[k][j], g[k][j + 1], g[i][j + 1])); s.m.append(mat)
    def save(s, name, scale=1.0, flat=()):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        me = bpy.data.meshes.new(name); me.from_pydata(s.v, [], s.f); 
        for n, c, r, mt in s.mats:
            m = bpy.data.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = r; b.inputs['Metallic'].default_value = mt; m.use_backface_culling = False; me.materials.append(m)
        for p, m in zip(me.polygons, s.m): p.material_index = m; p.use_smooth = True
        ca = me.color_attributes.new('Col', 'BYTE_COLOR', 'POINT')
        for i, c in enumerate(s.c): ca.data[i].color = (*c, 1)
        o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
        for b in s.bones: o.vertex_groups.new(name=b)
        for i, w in enumerate(s.w):
            t = sum(w.values())
            for b, x in w.items():
                if x > 0: o.vertex_groups[b].add([i], x / t, 'REPLACE')
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.dissolve_degenerate(bm, dist=.00005, edges=bm.edges); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
        arm = bpy.data.armatures.new('rig'); ao = bpy.data.objects.new('rig', arm); bpy.context.scene.collection.objects.link(ao); bpy.context.view_layer.objects.active = ao; bpy.ops.object.mode_set(mode='EDIT')
        for n, (at, par) in s.bones.items():
            e = arm.edit_bones.new(n); e.head = at; e.tail = at + V((0, 0, .08)); e.roll = 0
            if par: e.parent = arm.edit_bones[par]
        bpy.ops.object.mode_set(mode='OBJECT'); o.parent = ao; md = o.modifiers.new('rig', 'ARMATURE'); md.object = ao; ao.scale = (scale,) * 3
        bpy.context.view_layer.update(); tris = sum(len(p.vertices) - 2 for p in me.polygons); os.makedirs(OUT, exist_ok=True); f = os.path.join(OUT, name + '.glb')
        bpy.ops.object.select_all(action='SELECT')
        bpy.ops.export_scene.gltf(filepath=f, export_format='GLB', export_yup=True, export_animations=False, export_skins=True, export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_texcoords=False, export_apply=False)
        print(name, tris, 'tris', os.path.getsize(f) // 1024, 'KB')
