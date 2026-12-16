"""Takes two CC0 rigged models from GitHub and refits them for SOMBIE in Blender:
 talos   <- three.js RobotExpressive (Tomas Laulhe / Quaternius, CC0): bronze paint, 43 bones merged down to 32 (R32)
 kitsune <- KhronosGroup glTF-Sample-Assets Fox (CC0 + CC-BY 4.0): white-gold fur, 24-bone rig kept (fits R32), extra tails
Usage: python -I make_github.py -- SRC_DIR OUT_DIR"""
import bpy, sys, os
a = sys.argv[sys.argv.index('--') + 1:]
SRC, OUT = a[0], a[1]

def wipe():
    for c in (bpy.data.objects, bpy.data.meshes, bpy.data.armatures, bpy.data.actions, bpy.data.materials, bpy.data.images):
        for x in list(c): c.remove(x)

def arm_and_meshes():
    arm = [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]
    return arm, [o for o in bpy.data.objects if o.type == 'MESH']

def reduce_bones(arm, meshes, target):
    while len(arm.data.bones) > target:
        leaves = [b for b in arm.data.bones if not b.children and b.parent]
        # merge the deepest leaf first (fingers, toes before limbs)
        leaves.sort(key=lambda b: -len(b.parent_recursive))
        b = leaves[0]; par = b.parent.name; nm = b.name
        for m in meshes:
            g = m.vertex_groups.get(nm)
            if not g: continue
            pg = m.vertex_groups.get(par) or m.vertex_groups.new(name=par)
            for v in m.data.vertices:
                for e in v.groups:
                    if e.group == g.index:
                        pg.add([v.index], e.weight, 'ADD')
            m.vertex_groups.remove(g)
        bpy.context.view_layer.objects.active = arm
        bpy.ops.object.mode_set(mode='EDIT')
        arm.data.edit_bones.remove(arm.data.edit_bones[nm])
        bpy.ops.object.mode_set(mode='OBJECT')
        for act in bpy.data.actions:
            for fc in [f for f in getattr(act, 'fcurves', []) if '"%s"' % nm in f.data_path]:
                act.fcurves.remove(fc)

def keep_actions(arm, mapping):
    for act in list(bpy.data.actions):
        if act.name not in mapping.values(): bpy.data.actions.remove(act)
    ad = arm.animation_data or arm.animation_data_create()
    for t in list(ad.nla_tracks): ad.nla_tracks.remove(t)
    for new, old in mapping.items():
        act = bpy.data.actions.get(old)
        if act is None: continue
        if act.users and act.name != new and new in [x.name for x in bpy.data.actions]:
            act = act.copy()
        act.name = new
        tr = ad.nla_tracks.new(); tr.name = new
        tr.strips.new(new, int(act.frame_range[0]), act)
    ad.action = None

def export(name):
    p = os.path.join(OUT, name + '.glb')
    bpy.ops.export_scene.gltf(filepath=p, export_format='GLB', export_animation_mode='NLA_TRACKS', export_skins=True)
    arm = [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]
    print('BUILT', name, len(arm.data.bones), 'bones', os.path.getsize(p) // 1024, 'KB')

# ---- Talos ----
wipe()
bpy.ops.import_scene.gltf(filepath=os.path.join(SRC, 'robot.glb'))
arm, meshes = arm_and_meshes()
reduce_bones(arm, meshes, 32)
for m in bpy.data.materials:
    b = m.node_tree.nodes.get('Principled BSDF') if m.use_nodes else None
    if not b: continue
    if 'Main' in m.name: b.inputs['Base Color'].default_value = (0.72, 0.42, 0.16, 1); b.inputs['Metallic'].default_value = 0.85; b.inputs['Roughness'].default_value = 0.35
    elif 'Grey' in m.name: b.inputs['Base Color'].default_value = (0.35, 0.22, 0.1, 1); b.inputs['Metallic'].default_value = 0.8
    elif 'Black' in m.name: b.inputs['Base Color'].default_value = (0.2, 0.6, 1.0, 1); b.inputs['Emission Color'].default_value = (0.2, 0.6, 1.0, 1); b.inputs['Emission Strength'].default_value = 2
keep_actions(arm, {'idle': 'Idle', 'walk': 'Running', 'attack': 'Punch', 'hit': 'No'})
export('talos')

# ---- Kitsune ----
wipe()
bpy.ops.import_scene.gltf(filepath=os.path.join(SRC, 'fox.glb'))
arm, meshes = arm_and_meshes()
for m in bpy.data.materials:
    if not m.use_nodes: continue
    b = m.node_tree.nodes.get('Principled BSDF')
    if not b: continue
    # tint the fox texture to a white-gold spirit fox
    nt = m.node_tree
    tex = [n for n in nt.nodes if n.type == 'TEX_IMAGE']
    if tex:
        mix = nt.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.blend_type = 'MIX'
        mix.inputs['Factor'].default_value = 0.65
        nt.links.new(tex[0].outputs['Color'], mix.inputs['A'])
        mix.inputs['B'].default_value = (1.0, 0.93, 0.78, 1)
        nt.links.new(mix.outputs['Result'], b.inputs['Base Color'])
    b.inputs['Emission Color'].default_value = (0.4, 0.7, 1.0, 1); b.inputs['Emission Strength'].default_value = 0.25
keep_actions(arm, {'idle': 'Survey', 'walk': 'Walk', 'attack': 'Run', 'hit': 'Survey'})
export('kitsune')
