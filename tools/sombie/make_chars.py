"""SOMBIE character builder (Blender 5.x, run headless with bpy).
Builds every savior, nightmare and the child from primitives, rigs each one with an
R16 (16 bones) or R32 (32 bones) armature, keys idle / walk / attack / hit actions and
exports one .glb per character.  Usage:  python -I make_chars.py -- OUTDIR [id ...]"""
import bpy, bmesh, math, sys, os
from mathutils import Matrix, Vector, Euler

OUT = sys.argv[sys.argv.index('--') + 1]
ONLY = sys.argv[sys.argv.index('--') + 2:]
os.makedirs(OUT, exist_ok=True)

def clear():
    for c in (bpy.data.objects, bpy.data.meshes, bpy.data.armatures, bpy.data.actions):
        for x in list(c):
            c.remove(x)

def mat(name, rgb, emit=0.0, rough=0.6, metal=0.0):
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = (*rgb, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if emit:
        b.inputs['Emission Color'].default_value = (*rgb, 1)
        b.inputs['Emission Strength'].default_value = emit
    return m

# ---------------- skeleton templates ----------------
def humanoid(h=1.8, hunch=0.0, arm=1.0, leg=1.0):
    """16 bones. Blender Z up, character faces -Y."""
    s = h / 1.8
    hip = 0.95 * s * leg
    B = [
        ('root', None, (0, 0, 0), (0, 0, 0.2 * s)),
        ('hips', 'root', (0, 0, hip), (0, 0, hip + 0.18 * s)),
        ('spine', 'hips', (0, 0, hip + 0.18 * s), (0, -hunch * 0.15, hip + 0.42 * s)),
        ('chest', 'spine', (0, -hunch * 0.15, hip + 0.42 * s), (0, -hunch * 0.3, hip + 0.62 * s)),
        ('neck', 'chest', (0, -hunch * 0.3, hip + 0.62 * s), (0, -hunch * 0.4, hip + 0.7 * s)),
        ('head', 'neck', (0, -hunch * 0.4, hip + 0.7 * s), (0, -hunch * 0.45, hip + 0.92 * s)),
    ]
    sh = hip + 0.6 * s
    for side, x in (('L', 1), ('R', -1)):
        ax = x * 0.24 * s
        B += [
            ('upperarm.' + side, 'chest', (ax, -hunch * 0.3, sh), (ax * 1.15, -hunch * 0.3, sh - 0.3 * s * arm)),
            ('forearm.' + side, 'upperarm.' + side, (ax * 1.15, -hunch * 0.3, sh - 0.3 * s * arm), (ax * 1.2, -hunch * 0.35, sh - 0.56 * s * arm)),
            ('hand.' + side, 'forearm.' + side, (ax * 1.2, -hunch * 0.35, sh - 0.56 * s * arm), (ax * 1.2, -hunch * 0.35, sh - 0.66 * s * arm)),
        ]
    for side, x in (('L', 1), ('R', -1)):
        lx = x * 0.11 * s
        B += [
            ('thigh.' + side, 'hips', (lx, 0, hip), (lx, 0, hip * 0.5)),
            ('shin.' + side, 'thigh.' + side, (lx, 0, hip * 0.5), (lx, 0, 0.04)),
        ]
    return B

def chain(prefix, parent, start, step, n):
    out, p, cur = [], parent, Vector(start)
    for i in range(n):
        nxt = cur + Vector(step)
        nm = '%s%d' % (prefix, i)
        out.append((nm, p, tuple(cur), tuple(nxt)))
        p, cur = nm, nxt
    return out

# ---------------- mesh parts ----------------
class Body:
    def __init__(self, bones):
        self.bm = bmesh.new()
        self.dl = self.bm.verts.layers.deform.verify()
        self.bones = [b[0] for b in bones]
        self.bmap = {b[0]: b for b in bones}
        self.mats = []

    def _mi(self, m):
        if m not in self.mats: self.mats.append(m)
        return self.mats.index(m)

    def add(self, kind, bone, loc, size, m, rot=(0, 0, 0), seg=10):
        before = set(self.bm.verts)
        M = Matrix.Translation(loc) @ Euler(rot).to_matrix().to_4x4() @ Matrix.Diagonal((*size, 1))
        if kind == 'box':
            bmesh.ops.create_cube(self.bm, size=1.0, matrix=M)
        elif kind == 'ball':
            bmesh.ops.create_uvsphere(self.bm, u_segments=seg, v_segments=max(6, seg // 2 + 1), radius=0.5, matrix=M)
        elif kind == 'cyl':
            bmesh.ops.create_cone(self.bm, cap_ends=True, segments=seg, radius1=0.5, radius2=0.5, depth=1.0, matrix=M)
        elif kind == 'cone':
            bmesh.ops.create_cone(self.bm, cap_ends=True, segments=seg, radius1=0.5, radius2=0.0, depth=1.0, matrix=M)
        new = [v for v in self.bm.verts if v not in before]
        gi = self.bones.index(bone)
        for v in new: v[self.dl][gi] = 1.0
        mi = self._mi(m)
        nv = set(new)
        for f in self.bm.faces:
            if f.verts[0] in nv: f.material_index = mi
        return self

    def seg(self, bone, m, r=0.08, kind='cyl', pad=0.0, scale=(1, 1)):
        """A limb piece that fills the bone from head to tail."""
        _, _, h, t = self.bmap[bone]
        h, t = Vector(h), Vector(t)
        d = t - h
        L = d.length
        if L < 1e-4: return self
        rot = Vector((0, 0, 1)).rotation_difference(d.normalized()).to_euler()
        self.add(kind, bone, (h + t) / 2, (r * 2 * scale[0], r * 2 * scale[1], L + pad), m, tuple(rot))
        return self

def build(cid, bones, dress, anims, tier):
    clear()
    assert len(bones) == tier, '%s has %d bones, expected R%d' % (cid, len(bones), tier)
    arm = bpy.data.armatures.new(cid + '_rig')
    ao = bpy.data.objects.new(cid + '_rig', arm)
    bpy.context.scene.collection.objects.link(ao)
    bpy.context.view_layer.objects.active = ao
    bpy.ops.object.mode_set(mode='EDIT')
    for nm, par, h, t in bones:
        eb = arm.edit_bones.new(nm)
        eb.head, eb.tail = h, t
        if (Vector(t) - Vector(h)).length < 1e-3: eb.tail = (h[0], h[1], h[2] + 0.05)
        if par: eb.parent = arm.edit_bones[par]
    bpy.ops.object.mode_set(mode='OBJECT')
    body = Body(bones)
    dress(body)
    me = bpy.data.meshes.new(cid)
    body.bm.to_mesh(me)
    body.bm.free()
    for m in body.mats: me.materials.append(m)
    for p in me.polygons: p.use_smooth = False
    mo = bpy.data.objects.new(cid, me)
    bpy.context.scene.collection.objects.link(mo)
    for b in body.bones: mo.vertex_groups.new(name=b)
    mo.parent = ao
    mod = mo.modifiers.new('rig', 'ARMATURE')
    mod.object = ao
    # actions
    ao.animation_data_create()
    for pb in ao.pose.bones: pb.rotation_mode = 'XYZ'
    for an, (frames, fn) in anims.items():
        act = bpy.data.actions.new(an)
        ao.animation_data.action = act
        for f in range(0, frames + 1, 2):
            ph = f / frames * 2 * math.pi
            for pb in ao.pose.bones:
                pb.rotation_euler = (0, 0, 0)
                pb.location = (0, 0, 0)
            fn(ao.pose.bones, ph, f / frames)
            for pb in ao.pose.bones:
                pb.keyframe_insert('rotation_euler', frame=f)
                if pb.name in ('root', 'hips', 'body', 'core'):
                    pb.keyframe_insert('location', frame=f)
        tr = ao.animation_data.nla_tracks.new()
        tr.name = an
        tr.strips.new(an, 0, act)
        ao.animation_data.action = None
    path = os.path.join(OUT, cid + '.glb')
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', export_animation_mode='NLA_TRACKS',
                              export_apply=False, export_yup=True, export_skins=True, export_def_bones=False,
                              export_optimize_animation_size=True)
    print('BUILT', cid, 'R%d' % tier, len(bones), 'bones', os.path.getsize(path) // 1024, 'KB')

# ---------------- animation helpers ----------------
def P(pbs, name):
    return pbs.get(name)

def rot(pbs, name, x=0, y=0, z=0):
    b = pbs.get(name)
    if b:
        e = b.rotation_euler
        b.rotation_euler = (e[0] + x, e[1] + y, e[2] + z)

def tag_anim(kind):
    """Generic animation driven by bone-name tags. kind: idle | walk | attack | hit"""
    def fn(pbs, ph, t):
        s = math.sin(ph); c = math.cos(ph)
        names = [b.name for b in pbs]
        if kind == 'idle':
            rot(pbs, 'spine', x=0.04 * s); rot(pbs, 'chest', x=0.03 * s); rot(pbs, 'head', z=0.12 * math.sin(ph * 0.5 + 1))
            rot(pbs, 'upperarm.L', y=0.05 * s); rot(pbs, 'upperarm.R', y=-0.05 * s)
            amp, spd = 0.18, 1
        elif kind == 'walk':
            rot(pbs, 'thigh.L', x=0.6 * s); rot(pbs, 'thigh.R', x=-0.6 * s)
            rot(pbs, 'shin.L', x=-0.5 * max(0, -s)); rot(pbs, 'shin.R', x=-0.5 * max(0, s))
            rot(pbs, 'upperarm.L', x=-0.45 * s); rot(pbs, 'upperarm.R', x=0.45 * s)
            rot(pbs, 'forearm.L', x=-0.3); rot(pbs, 'forearm.R', x=-0.3)
            rot(pbs, 'spine', z=0.08 * s)
            if 'hips' in names: P(pbs, 'hips').location = (0, 0.03 * abs(c), 0)
            for i in range(4):
                for sd, sg in (('L', 1), ('R', -1)):
                    rot(pbs, 'leg%s%d' % (sd, i), x=0.5 * math.sin(ph + i * math.pi * 0.5) * sg)
            amp, spd = 0.3, 2
        elif kind == 'attack':
            k = math.sin(min(1, t * 1.6) * math.pi)  # wind up then strike
            sw = -2.0 * k if t < 0.45 else -2.0 + 3.2 * min(1, (t - 0.45) / 0.25)
            sw = sw if t < 0.75 else 1.2 * (1 - (t - 0.75) / 0.25)
            rot(pbs, 'upperarm.R', x=sw); rot(pbs, 'upperarm.L', x=sw * 0.6)
            rot(pbs, 'forearm.R', x=-0.5 * k)
            rot(pbs, 'chest', x=0.3 * k, z=-0.3 * k); rot(pbs, 'spine', x=0.15 * k)
            rot(pbs, 'neck0', x=-0.8 * k); rot(pbs, 'jaw', x=0.6 * k)
            amp, spd = 0.6, 1
        else:  # hit
            k = math.sin(t * math.pi)
            rot(pbs, 'spine', x=-0.35 * k); rot(pbs, 'head', x=-0.3 * k)
            rot(pbs, 'upperarm.L', y=0.5 * k); rot(pbs, 'upperarm.R', y=-0.5 * k)
            amp, spd = 0.2, 1
        for b in pbs:
            n = b.name
            if n.startswith('tail'):
                i = int(n[-1]); rot(pbs, n, z=amp * math.sin(ph * spd + i * 0.8))
            elif n.startswith('wing'):
                i = int(n[-1]); sg = 1 if '.L' in n or n[4] == 'L' else -1
                rot(pbs, n, y=sg * (0.5 if kind == 'walk' else 0.2) * math.sin(ph * spd * (2 if kind == 'walk' else 1) + i * 0.5))
            elif n.startswith('tent') or n.startswith('hair') or n.startswith('snake'):
                i = int(n[-1]); j = sum(map(ord, n[:-1])) % 7
                rot(pbs, n, x=amp * 1.4 * math.sin(ph * spd + i * 0.9 + j), z=amp * math.cos(ph * spd + i * 0.7 + j))
            elif n.startswith('neck') and n[-1].isdigit():
                i = int(n[-1]); j = sum(map(ord, n[:-1])) % 5
                rot(pbs, n, x=amp * 0.6 * math.sin(ph * spd + i * 0.6 + j), z=amp * 0.5 * math.cos(ph * spd + j))
    return fn

ANIMS = {'idle': (48, tag_anim('idle')), 'walk': (24, tag_anim('walk')), 'attack': (20, tag_anim('attack')), 'hit': (12, tag_anim('hit'))}

# ---------------- dressing helpers ----------------
def dress_humanoid(b, skin, cloth, pants=None, head=0.26, torso=(0.42, 0.26), limb=0.065, extra=None):
    pants = pants or cloth
    _, _, hh, ht = b.bmap['head']
    b.add('ball', 'head', ((hh[0] + ht[0]) / 2, (hh[1] + ht[1]) / 2, (hh[2] + ht[2]) / 2 + 0.03), (head, head * 0.95, head * 1.08), skin, seg=12)
    b.seg('neck', skin, limb * 0.9)
    _, _, sh, st = b.bmap['spine']; _, _, ch, ct = b.bmap['chest']
    b.add('box', 'chest', ((ch[0] + ct[0]) / 2, (ch[1] + ct[1]) / 2, (ch[2] + ct[2]) / 2), (torso[0], torso[1], abs(ct[2] - ch[2]) + 0.06), cloth)
    b.add('box', 'spine', ((sh[0] + st[0]) / 2, (sh[1] + st[1]) / 2, (sh[2] + st[2]) / 2), (torso[0] * 0.9, torso[1] * 0.95, abs(st[2] - sh[2]) + 0.04), cloth)
    b.seg('hips', pants, torso[0] * 0.48, kind='cyl')
    for sd in 'LR':
        b.seg('upperarm.' + sd, cloth, limb); b.seg('forearm.' + sd, skin, limb * 0.9)
        b.seg('hand.' + sd, skin, limb * 1.1, kind='ball', pad=0.04)
        b.seg('thigh.' + sd, pants, limb * 1.25); b.seg('shin.' + sd, pants, limb * 1.05)
        _, _, sh2, st2 = b.bmap['shin.' + sd]
        b.add('box', 'shin.' + sd, (st2[0], st2[1] - 0.05, 0.04), (0.12, 0.22, 0.08), mat('boot', (0.12, 0.08, 0.06)))

def eyes(b, bone, col, y=-0.12, z=0.04, sp=0.06, r=0.045, emit=3.0):
    _, _, hh, ht = b.bmap[bone]
    cz = (hh[2] + ht[2]) / 2 + z; cy = (hh[1] + ht[1]) / 2 + y
    for x in (sp, -sp):
        b.add('ball', bone, (hh[0] + x, cy, cz), (r, r * 0.6, r), mat('eye_' + str(col), col, emit=emit), seg=8)

# ---------------- roster ----------------
C = {}

def reg(cid, tier=16):
    def deco(f):
        C[cid] = (f, tier)
        return f
    return deco

# ----- child (R16) -----
@reg('child')
def _child():
    B = humanoid(1.05)
    def d(b):
        dress_humanoid(b, mat('skin_c', (0.93, 0.74, 0.58)), mat('child_shirt', (0.98, 0.84, 0.2)), mat('child_pants', (0.2, 0.45, 0.85)), head=0.3, torso=(0.28, 0.18), limb=0.045)
        eyes(b, 'head', (0.05, 0.05, 0.05), y=-0.13, emit=0)
        _, _, hh, ht = b.bmap['head']
        b.add('ball', 'head', (0, 0.02, ht[2] - 0.02), (0.31, 0.3, 0.14), mat('hair_c', (0.18, 0.1, 0.05)))
    return B, d

# ----- saviors (R16) -----
def hero(cid, skin, cloth, pants, extra):
    @reg(cid)
    def _f():
        B = humanoid(1.85)
        def d(b):
            dress_humanoid(b, skin, cloth, pants)
            eyes(b, 'head', (0.05, 0.05, 0.08), y=-0.12, emit=0, r=0.035)
            extra(b)
        return B, d

SK = mat('skin_tan', (0.72, 0.5, 0.34)); SKD = mat('skin_dark', (0.36, 0.22, 0.14)); SKL = mat('skin_light', (0.9, 0.72, 0.58))
STEEL = mat('steel', (0.75, 0.78, 0.82), rough=0.25, metal=0.9); GOLD = mat('gold', (0.95, 0.7, 0.2), rough=0.3, metal=0.9)
BLUEG = mat('blue_glow', (0.2, 0.55, 1.0), emit=2.5)

def sword(b, side='R', m=STEEL, L=0.9):
    _, _, hh, ht = b.bmap['hand.' + side]
    b.add('box', 'hand.' + side, (ht[0], ht[1] - L / 2, ht[2]), (0.05, L, 0.12), m)
    b.add('box', 'hand.' + side, (ht[0], ht[1] - 0.06, ht[2]), (0.08, 0.04, 0.26), GOLD)

def headwrap(b, m, tall=0.1):
    _, _, hh, ht = b.bmap['head']
    b.add('cyl', 'head', (0, ht[1], ht[2] - 0.02), (0.3, 0.3, tall + 0.06), m, seg=12)

hero('antar', SKD, mat('antar_cloth', (0.75, 0.12, 0.1)), mat('antar_pants', (0.25, 0.18, 0.12)),
     lambda b: (sword(b, 'R', STEEL, 1.1), headwrap(b, mat('antar_wrap', (0.9, 0.85, 0.75)))))
hero('zaibaq', SK, mat('zaibaq_cloth', (0.15, 0.15, 0.18)), mat('zaibaq_pants', (0.1, 0.1, 0.12)),
     lambda b: (headwrap(b, mat('zaibaq_wrap', (0.3, 0.3, 0.35)), 0.04), sword(b, 'R', STEEL, 0.45), sword(b, 'L', STEEL, 0.45)))
hero('sindbad', SK, mat('sindbad_cloth', (0.1, 0.45, 0.6)), mat('sindbad_pants', (0.92, 0.88, 0.75)),
     lambda b: (headwrap(b, mat('sindbad_wrap', (0.95, 0.95, 0.95)), 0.16), sword(b, 'R', STEEL, 0.75)))
hero('zir', SK, mat('zir_cloth', (0.55, 0.35, 0.12)), mat('zir_pants', (0.2, 0.15, 0.1)),
     lambda b: (headwrap(b, mat('zir_wrap', (0.15, 0.12, 0.1)), 0.08), sword(b, 'R', STEEL, 1.25), sword(b, 'L', STEEL, 0.6)))
hero('hassan', SKL, mat('hassan_cloth', (0.2, 0.6, 0.35)), mat('hassan_pants', (0.9, 0.9, 0.85)),
     lambda b: (b.add('cyl', 'hand.R', (b.bmap['hand.R'][3][0], -0.1, b.bmap['hand.R'][3][2]), (0.06, 0.06, 1.3), mat('staff', (0.45, 0.3, 0.15)), (math.pi / 2, 0, 0)),
                b.add('ball', 'hand.R', (b.bmap['hand.R'][3][0], -0.75, b.bmap['hand.R'][3][2]), (0.16, 0.16, 0.16), BLUEG)))
hero('hercules', SKL, mat('herc_cloth', (0.95, 0.92, 0.85)), mat('herc_pants', (0.6, 0.2, 0.15)),
     lambda b: (b.add('ball', 'head', (0, 0.03, b.bmap['head'][3][2] - 0.05), (0.34, 0.34, 0.22), mat('lion', (0.8, 0.55, 0.2))),
                b.add('cyl', 'hand.R', (b.bmap['hand.R'][3][0], -0.25, b.bmap['hand.R'][3][2]), (0.13, 0.13, 0.9), mat('club', (0.4, 0.26, 0.12)), (math.pi / 2, 0, 0))))
hero('sayf', SKD, mat('sayf_cloth', (0.12, 0.2, 0.55)), mat('sayf_pants', (0.1, 0.1, 0.2)),
     lambda b: (headwrap(b, GOLD, 0.06), sword(b, 'R', BLUEG, 1.2)))

# ----- Talos and Kitsune come from GitHub (see make_github.py) -----

# ----- nightmares -----
def monster(cid, h, hunch, skin, cloth, eye, extra=None, pants=None, head=0.28, arm=1.0, torso=(0.46, 0.3), limb=0.07):
    @reg(cid)
    def _f():
        B = humanoid(h, hunch, arm)
        def d(b):
            dress_humanoid(b, skin, cloth, pants, head=head, torso=torso, limb=limb)
            eyes(b, 'head', eye, y=-head * 0.42)
            if extra: extra(b)
        return B, d

RED = (1.0, 0.1, 0.05)
monster('ghoul', 2.1, 0.6, mat('ghoul_skin', (0.35, 0.42, 0.3)), mat('ghoul_rag', (0.25, 0.2, 0.16)), RED, arm=1.35,
        extra=lambda b: [b.add('cone', 'hand.' + s, (b.bmap['hand.' + s][3][0] + dx, -0.06, b.bmap['hand.' + s][3][2] - 0.06), (0.04, 0.04, 0.18), mat('claw', (0.9, 0.9, 0.8)), (math.pi, 0, 0))
                         for s in 'LR' for dx in (-0.04, 0, 0.04)])
monster('naddaha', 1.95, 0.0, mat('nad_skin', (0.85, 0.85, 0.9)), mat('nad_dress', (0.95, 0.95, 1.0)), (0.6, 0.9, 1.0), head=0.25,
        extra=lambda b: (b.add('cone', 'hips', (0, 0, 0.55), (0.75, 0.6, 1.2), mat('nad_dress', (0.95, 0.95, 1.0))),
                         b.add('box', 'head', (0, 0.12, b.bmap['head'][3][2] - 0.35), (0.34, 0.12, 0.9), mat('nad_hair', (0.05, 0.05, 0.07)))))
monster('abu_rigl', 2.2, 0.25, mat('abu_skin', (0.5, 0.3, 0.25)), mat('abu_cloth', (0.12, 0.1, 0.1)), RED, arm=1.2,
        extra=lambda b: b.add('cyl', 'shin.L', (b.bmap['shin.L'][2][0], 0, b.bmap['shin.L'][2][2] * 0.55), (0.18, 0.18, 0.5), mat('raw', (0.7, 0.1, 0.12), emit=0.4)))
monster('silat', 1.9, 0.45, mat('silat_skin', (0.45, 0.35, 0.25)), mat('silat_cloth', (0.35, 0.22, 0.1)), (1.0, 0.8, 0.1), arm=1.3,
        extra=lambda b: b.add('box', 'head', (0, 0.1, b.bmap['head'][3][2] - 0.3), (0.4, 0.14, 0.8), mat('silat_hair', (0.2, 0.15, 0.1))))
monster('wendigo', 2.6, 0.3, mat('wen_skin', (0.75, 0.72, 0.65)), mat('wen_body', (0.3, 0.26, 0.22)), (0.7, 0.9, 1.0), arm=1.4, torso=(0.36, 0.22), limb=0.05,
        extra=lambda b: [b.add('cyl', 'head', (sx * 0.16, 0, b.bmap['head'][3][2] + 0.2), (0.035, 0.035, 0.5), mat('antler', (0.85, 0.8, 0.7)), (0, sx * 0.5, 0)) for sx in (1, -1)]
                        + [b.add('cyl', 'head', (sx * 0.3, 0, b.bmap['head'][3][2] + 0.38), (0.03, 0.03, 0.3), mat('antler', (0.85, 0.8, 0.7)), (0, sx * 1.1, 0)) for sx in (1, -1)])
monster('banshee', 2.0, 0.1, mat('ban_skin', (0.7, 0.85, 0.95)), mat('ban_robe', (0.55, 0.75, 0.9), emit=0.6), (0.9, 1.0, 1.0), head=0.25,
        extra=lambda b: (b.add('cone', 'hips', (0, 0, 0.6), (0.7, 0.6, 1.3), mat('ban_robe', (0.55, 0.75, 0.9), emit=0.6)),
                         b.add('box', 'head', (0, 0.12, b.bmap['head'][3][2] - 0.4), (0.36, 0.1, 1.0), mat('ban_hair', (0.9, 0.95, 1.0)))))
monster('werewolf', 2.3, 0.4, mat('wolf_fur', (0.32, 0.26, 0.22)), mat('wolf_fur', (0.32, 0.26, 0.22)), (1.0, 0.85, 0.1), arm=1.25,
        extra=lambda b: (b.add('box', 'head', (0, b.bmap['head'][3][1] - 0.22, (b.bmap['head'][2][2] + b.bmap['head'][3][2]) / 2), (0.16, 0.26, 0.14), mat('wolf_fur', (0.32, 0.26, 0.22))),
                         [b.add('cone', 'head', (sx * 0.1, 0, b.bmap['head'][3][2] + 0.08), (0.08, 0.06, 0.18), mat('wolf_fur', (0.32, 0.26, 0.22))) for sx in (1, -1)]))

# ----- R32 giants -----
@reg('ifrit', 32)
def _ifrit():
    B = humanoid(3.0, 0.15, 1.15)
    B += chain('tail', 'hips', (0, 0.15, 1.5), (0, 0.18, -0.25), 5)
    for s, x in (('L', 1), ('R', -1)):
        B += chain('wing' + s, 'chest', (x * 0.3, 0.2, 2.55), (x * 0.38, 0.12, 0.12), 4)
    B += [('horn.L', 'head', (0.12, 0, 2.85), (0.2, 0, 3.15)), ('horn.R', 'head', (-0.12, 0, 2.85), (-0.2, 0, 3.15)), ('jaw', 'head', (0, -0.1, 2.72), (0, -0.25, 2.66))]
    def d(b):
        fire = mat('ifrit_skin', (0.85, 0.18, 0.05), emit=0.8)
        dress_humanoid(b, fire, mat('ifrit_body', (0.3, 0.05, 0.04)), head=0.4, torso=(0.8, 0.5), limb=0.12)
        eyes(b, 'head', (1.0, 0.9, 0.2), y=-0.18, sp=0.1, r=0.07)
        for i in range(5): b.seg('tail%d' % i, mat('smoke', (0.15, 0.12, 0.14)), 0.16 - i * 0.025, kind='ball')
        for s in 'LR':
            for i in range(4): b.seg('wing%s%d' % (s, i), mat('ifrit_wing', (0.45, 0.06, 0.04), emit=0.3), 0.06, kind='box', scale=(1, 6 - i))
        b.seg('horn.L', mat('horn', (0.15, 0.1, 0.08)), 0.06, kind='cone'); b.seg('horn.R', mat('horn', (0.15, 0.1, 0.08)), 0.06, kind='cone')
        b.seg('jaw', fire, 0.1, kind='box')
    return B, d

@reg('minotaur', 32)
def _mino():
    B = humanoid(2.9, 0.2, 1.1)
    B += chain('tail', 'hips', (0, 0.18, 1.45), (0, 0.1, -0.18), 7)
    B += [('horn.L', 'head', (0.15, -0.05, 2.75), (0.45, -0.15, 2.95)), ('horn.R', 'head', (-0.15, -0.05, 2.75), (-0.45, -0.15, 2.95)),
          ('jaw', 'head', (0, -0.15, 2.6), (0, -0.35, 2.55)), ('ear.L', 'head', (0.2, 0, 2.7), (0.35, 0.05, 2.7)), ('ear.R', 'head', (-0.2, 0, 2.7), (-0.35, 0.05, 2.7))]
    for s, x in (('L', 1), ('R', -1)):
        B += chain('axe' + s, 'hand.' + s, (x * 0.5, -0.05, 1.05), (0, -0.25, 0), 1)
    B += [('belt', 'hips', (0, -0.2, 1.35), (0, -0.25, 1.15)), ('nose', 'head', (0, -0.35, 2.62), (0, -0.42, 2.6))]
    def d(b):
        fur = mat('mino_fur', (0.35, 0.2, 0.12))
        dress_humanoid(b, fur, fur, mat('mino_kilt', (0.5, 0.1, 0.08)), head=0.42, torso=(0.85, 0.55), limb=0.13)
        eyes(b, 'head', RED, y=-0.2, sp=0.12, r=0.06)
        b.seg('jaw', fur, 0.14, kind='box')
        for s in 'LR':
            b.seg('horn.' + s, mat('horn_w', (0.9, 0.85, 0.7)), 0.07, kind='cone'); b.seg('ear.' + s, fur, 0.05, kind='box')
            b.seg('axe%s0' % s, mat('axe', (0.4, 0.3, 0.2)), 0.04)
        for i in range(7): b.seg('tail%d' % i, fur, 0.04, kind='cyl')
        b.seg('nose', GOLD, 0.03, kind='ball')
        b.seg('belt', GOLD, 0.08, kind='box')
    return B, d

@reg('medusa', 32)
def _medusa():
    B = humanoid(2.2, 0.05)
    import random
    rnd = random.Random(7)
    for i in range(8):
        a = i / 8 * 2 * math.pi
        B += chain('snake%d_' % i, 'head', (math.cos(a) * 0.15, math.sin(a) * 0.15 + 0.03, 2.05), (math.cos(a) * 0.16, math.sin(a) * 0.16, 0.05), 2)
    def d(b):
        dress_humanoid(b, mat('med_skin', (0.45, 0.65, 0.45)), mat('med_dress', (0.65, 0.55, 0.25)), head=0.28)
        b.add('cone', 'hips', (0, 0, 0.6), (0.7, 0.6, 1.25), mat('med_tail', (0.25, 0.45, 0.25)))
        eyes(b, 'head', (1.0, 0.95, 0.3), y=-0.12, emit=5)
        for i in range(8):
            for j in range(2): b.seg('snake%d_%d' % (i, j), mat('snake', (0.2, 0.55, 0.2)), 0.04 - j * 0.01)
    return B, d

@reg('kraken', 32)
def _kraken():
    B = [('root', None, (0, 0, 0), (0, 0, 0.3)), ('body', 'root', (0, 0, 1.2), (0, 0, 2.6)), ('head', 'body', (0, -0.2, 2.6), (0, -0.2, 3.4)), ('jaw', 'body', (0, -0.6, 1.4), (0, -0.8, 1.3))]
    for i in range(8):
        a = i / 8 * 2 * math.pi + 0.2
        B += chain('tent%d_' % i, 'body', (math.cos(a) * 0.5, math.sin(a) * 0.5, 1.2), (math.cos(a) * 0.5, math.sin(a) * 0.5, -0.38), 3)
    B += chain('arm' + 'L', 'body', (0.6, -0.4, 1.8), (0.5, -0.4, 0.1), 2)
    B += chain('arm' + 'R', 'body', (-0.6, -0.4, 1.8), (-0.5, -0.4, 0.1), 2)
    def d(b):
        sk = mat('kraken_skin', (0.45, 0.12, 0.35))
        b.add('ball', 'body', (0, 0, 1.9), (1.4, 1.4, 1.6), sk, seg=14)
        b.add('cone', 'head', (0, -0.1, 3.0), (1.2, 1.1, 1.4), sk, seg=12)
        eyes(b, 'body', (1.0, 0.85, 0.1), y=-0.65, z=0.25, sp=0.35, r=0.18, emit=4)
        b.seg('jaw', mat('beak', (0.1, 0.08, 0.05)), 0.12, kind='cone')
        for i in range(8):
            for j in range(3): b.seg('tent%d_%d' % (i, j), sk, 0.17 - j * 0.04)
        for s in 'LR':
            for j in range(2): b.seg('arm%s%d' % (s, j), mat('kraken_arm', (0.55, 0.15, 0.4)), 0.13 - j * 0.03)
    return B, d

@reg('hydra', 32)
def _hydra():
    B = [('root', None, (0, 0, 0), (0, 0, 0.3)), ('body', 'root', (0, 0.4, 1.1), (0, -0.5, 1.2))]
    B += chain('tail', 'body', (0, 0.5, 1.05), (0, 0.25, -0.12), 7)
    for s, x in (('L', 1), ('R', -1)):
        for k, yy in ((0, -0.3), (1, 0.4)):
            B += [('leg%s%d' % (s, k * 2), 'body', (x * 0.45, yy, 0.95), (x * 0.55, yy, 0.45)), ('leg%s%d' % (s, k * 2 + 1), 'leg%s%d' % (s, k * 2), (x * 0.55, yy, 0.45), (x * 0.55, yy - 0.05, 0.02))]
    for h, x in ((0, 0.4), (1, 0.0), (2, -0.4)):
        B += chain('neck%d_' % h, 'body', (x * 0.7, -0.5, 1.3), (x * 0.35, -0.2, 0.42), 4)
        B += [('head%d' % h, 'neck%d_3' % h, (x * 0.7 + x * 1.4, -1.3, 2.98), (x * 0.7 + x * 1.4, -1.65, 2.95))]
    def d(b):
        sc = mat('hydra_scale', (0.12, 0.35, 0.3))
        b.add('ball', 'body', (0, 0, 1.15), (1.1, 1.6, 0.95), sc, seg=12)
        for i in range(7): b.seg('tail%d' % i, sc, 0.22 - i * 0.025)
        for s in 'LR':
            for k in range(4): b.seg('leg%s%d' % (s, k), sc, 0.13)
        for h in range(3):
            for j in range(4): b.seg('neck%d_%d' % (h, j), mat('hydra_neck', (0.15, 0.45, 0.35)), 0.13 - j * 0.015)
            if 'head%d' % h in b.bones:
                b.seg('head%d' % h, sc, 0.2, kind='box', pad=0.25)
                eyes(b, 'head%d' % h, RED, y=-0.05, z=0.1, sp=0.1, r=0.05)
    return B, d

@reg('rokh', 32)
def _rokh():
    B = [('root', None, (0, 0, 0), (0, 0, 0.3)), ('body', 'root', (0, 0.5, 1.6), (0, -0.5, 1.8))]
    B += chain('neck', 'body', (0, -0.5, 1.8), (0, -0.15, 0.25), 3)
    B += [('head', 'neck2', (0, -0.95, 2.55), (0, -1.25, 2.6)), ('jaw', 'head', (0, -1.2, 2.5), (0, -1.5, 2.4))]
    for s, x in (('L', 1), ('R', -1)):
        B += chain('wing' + s, 'body', (x * 0.4, 0, 1.9), (x * 0.55, 0.1, 0.07), 6)
        B += [('thigh.' + s, 'body', (x * 0.3, 0.1, 1.4), (x * 0.32, 0.05, 0.75)), ('shin.' + s, 'thigh.' + s, (x * 0.32, 0.05, 0.75), (x * 0.32, 0.0, 0.08)),
              ('foot.' + s, 'shin.' + s, (x * 0.32, 0.0, 0.08), (x * 0.32, -0.3, 0.02))]
    B += chain('tail', 'body', (0, 0.5, 1.6), (0, 0.22, 0.03), 6)
    B += [('crest', 'head', (0, -1.0, 2.7), (0, -0.8, 3.0))]
    def d(b):
        fe = mat('rokh_feather', (0.45, 0.28, 0.12))
        b.add('ball', 'body', (0, 0, 1.7), (1.0, 1.5, 0.95), fe, seg=12)
        for j in range(3): b.seg('neck%d' % j, fe, 0.2 - j * 0.03)
        b.seg('head', fe, 0.22, kind='ball', pad=0.2)
        b.seg('jaw', mat('beak_y', (0.95, 0.75, 0.15)), 0.12, kind='cone')
        b.seg('crest', mat('crest', (0.85, 0.15, 0.1)), 0.06, kind='cone')
        eyes(b, 'head', RED, y=-0.05, z=0.05, sp=0.15, r=0.05)
        for s in 'LR':
            for i in range(6): b.seg('wing%s%d' % (s, i), mat('rokh_wing', (0.35, 0.2, 0.08)), 0.05, kind='box', scale=(1, 9 - i * 1.2))
            b.seg('thigh.' + s, fe, 0.1); b.seg('shin.' + s, mat('beak_y', (0.95, 0.75, 0.15)), 0.05); b.seg('foot.' + s, mat('beak_y', (0.95, 0.75, 0.15)), 0.06, kind='box')
        for i in range(6): b.seg('tail%d' % i, fe, 0.06, kind='box', scale=(1, 5))
    return B, d

# ---------------- build ----------------
for cid, (f, tier) in C.items():
    if ONLY and cid not in ONLY: continue
    B, d = f()
    build(cid, B, d, ANIMS, tier)
