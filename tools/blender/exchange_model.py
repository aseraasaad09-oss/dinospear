"""DINOSPEAR town — the exchange office (V01, V2.44): assets/models/gov/exchange.glb.   2D drawing: assets/img/coins/office.svg
Run:  python tools/blender/exchange_model.py      Nodes: body · board (the rate board, town/exchange.js paints it live, UV 0..1) · coin (turns on the roof)
Blender -Y = front (becomes +Z in three.js)."""
import bpy, os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import break_models as B
from break_models import M, box, cyl, lathe, PI
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'models', 'gov', 'exchange.glb')
B.reset()
stone = M('stone', (.78, .72, .60), .75); white = M('white', (.92, .90, .85), .6); navy = M('navy', (.035, .075, .19), .45); gold = M('gold', (.95, .62, .12), .25, .95)
wood = M('wood', (.30, .15, .06), .55); glass = M('glass', (.10, .24, .32), .08, .3); dark = M('dark', (.02, .025, .04), .5); red = M('red', (.62, .05, .06), .7); cream = M('cream', (.95, .90, .78), .7); lamp = M('lamp', (1, .82, .45), .3)
lamp.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = (1, .75, .3, 1); lamp.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 1.6
box((5.4, 4.2, .18), (0, 0, .09), stone, bevel=.03); box((5.0, 3.8, .16), (0, 0, .26), white, bevel=.03)
box((4.4, .22, 2.7), (0, 1.55, 1.69), stone, bevel=.02)                                   # back
for s in (-1, 1):
    box((.22, 3.1, 2.7), (s * 2.1, .1, 1.69), stone, bevel=.02)
    for y in (-.75, .7): box((.05, .8, 1.2), (s * 2.215, y, 1.85), glass, bevel=.01); box((.07, .92, .08), (s * 2.22, y, 1.2), white, bevel=.01); box((.07, .92, .08), (s * 2.22, y, 2.5), white, bevel=.01)
box((4.2, .2, 1.0), (0, -1.35, .84), navy, bevel=.02); box((4.5, .62, .1), (0, -1.45, 1.38), wood, bevel=.03)      # counter
for x in (-1.4, -.47, .47, 1.4): box((.78, .04, .62), (x, -1.47, .84), white, bevel=.01); box((.66, .05, .5), (x, -1.475, .84), navy, bevel=.01)
for i in range(11): cyl(.018, 1.0, (-2 + i * .4, -1.35, 1.92), gold, v=6)
box((4.2, .06, .06), (0, -1.35, 2.42), gold, bevel=.01)
for x in (-2.25, -.75, .75, 2.25):                                                        # columns
    lathe([(.2, 0), (.2, .1), (.15, .16), (.145, .9), (.125, 2.3), (.2, 2.42), (.2, 2.52), (0, 2.52)], white, 14, (x, -1.78, .34))
box((5.1, 4.0, .22), (0, -.06, 2.98), white, bevel=.03); box((5.3, 4.2, .1), (0, -.06, 3.14), stone, bevel=.02)
box((4.7, .1, .62), (0, -2.06, 3.52), navy, bevel=.02); box((4.8, .06, .06), (0, -2.09, 3.86), gold, bevel=.01); box((4.8, .06, .06), (0, -2.09, 3.2), gold, bevel=.01)
for i in range(12): box((.4, .95, .045), (-2.2 + i * .4, -2.32, 2.72), red if i % 2 else cream, rot=(.42, 0, 0), bevel=.005)          # awning
lathe([(1.45, 0), (1.45, .12), (1.3, .2), (1.22, .55), (.95, .92), (.5, 1.18), (.16, 1.26), (0, 1.26)], navy, 22, (0, .15, 3.19)); cyl(1.34, .06, (0, .15, 3.4), gold, v=22)
cyl(.07, .5, (0, .15, 4.6), gold, v=8)
for s in (-1, 1): cyl(.03, .5, (s * 2.35, -2.2, 2.2), dark, v=6); lathe([(0, 0), (.13, .04), (.15, .2), (.09, .32), (0, .34)], lamp, 10, (s * 2.35, -2.2, 1.72))
for s in (-1, 1): box((.5, .5, .5), (s * 2.95, -1.9, .27), wood, bevel=.03); lathe([(.22, 0), (.3, .25), (.2, .5), (0, .62)], M('leaf', (.07, .30, .08), .8), 9, (s * 2.95, -1.9, .5))
for x, h in ((-1.3, 5), (-1.0, 8), (1.2, 7), (1.5, 4)): cyl(.1, .025 * h, (x, -1.45, 1.43 + .0125 * h), gold, v=12)      # stacks of coins on the counter
B.join('body')
bpy.ops.object.select_all(action='DESELECT')
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, -2.125, 3.53), rotation=(PI / 2, 0, 0)); b = bpy.context.object; b.scale = (4.5, .54, 1); bpy.ops.object.transform_apply(location=False, rotation=True, scale=True); b.name = b.data.name = 'board'; b.data.materials.append(M('board', (1, 1, 1), .5))
def coin():
    before = set(bpy.data.objects)
    cyl(.72, .14, (0, 0, 0), gold, rot=(PI / 2, 0, 0), v=36, bevel=.02); cyl(.56, .17, (0, 0, 0), M('gold2', (.98, .75, .26), .2, .95), rot=(PI / 2, 0, 0), v=32)
    for s in (-1, 1):                                                                      # a spear head on both faces
        for sx in (-1, 1): box((.09, .05, .5), (sx * .1, s * .09, .08), navy, rot=(0, sx * .42, 0), bevel=0)
        box((.09, .05, .62), (0, s * .09, -.08), navy, bevel=0)
    new = [o for o in bpy.data.objects if o not in before]
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in new]; bpy.context.view_layer.objects.active = new[0]; bpy.ops.object.join(); o = bpy.context.object; o.name = o.data.name = 'coin'
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); o.location = (0, .15, 5.5)
coin()
tris = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in bpy.data.objects if o.type == 'MESH')
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=True)
print('exchange', tris, 'tris', os.path.getsize(OUT) // 1024, 'KB')
