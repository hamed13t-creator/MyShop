"""contact sheet of the kit: python3 kview.py pack out.png"""
import sys, math, bpy; from mathutils import Vector
import kit; from kit import *; import kit_shop
for m in ('kit_wh', 'kit_lounge', 'kit_street', 'kit_river', 'kit_food'):
    try: __import__(m)
    except ModuleNotFoundError: pass
pack = sys.argv[1]; only = sys.argv[3:]; bpy.ops.wm.read_factory_settings(use_empty=True); n = [k for k, v in KIT.items() if v[0] == pack and (not only or k in only)]; W = math.ceil(math.sqrt(len(n) * 1.6)); H = math.ceil(len(n) / W)
S = 3.0
for i, k in enumerate(n):
    q = K(); random.seed(7); KIT[k][2](q); finish('SM_' + k, q, KIT[k][1]); o = bpy.data.objects['SM_' + k]; b = [Vector(c) for c in o.bound_box]; lo = Vector([min(c[j] for c in b) for j in range(3)]); hi = Vector([max(c[j] for c in b) for j in range(3)]); d = max(max(hi - lo), .01); s = 2.2 / d; o.scale = (s,) * 3; o.rotation_euler = (0, 0, .55); c = (lo + hi) / 2 * s; c = Vector((c.x * math.cos(.55) - c.y * math.sin(.55), c.x * math.sin(.55) + c.y * math.cos(.55), c.z)); o.location = Vector((i % W * S, 0, -(i // W) * S)) - c
for m in bpy.data.materials:
    p = m.name.split('.'); h = p[2] if len(p) > 2 and len(p[2]) == 6 else 'AAAAAA'; m.use_nodes = True; nt = m.node_tree; bs = nt.nodes['Principled BSDF'] if 'Principled BSDF' in nt.nodes else nt.nodes.new('ShaderNodeBsdfPrincipled'); m.diffuse_color = [(int(h[j:j + 2], 16) / 255) ** 2.2 for j in (0, 2, 4)] + [1]
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 12; sc.cycles.use_denoising = False; sc.cycles.max_bounces = 2
for m in bpy.data.materials: m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = m.diffuse_color; m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .6
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.6, .65, .75, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .7
l = bpy.data.objects.new('s', bpy.data.lights.new('s', 'SUN')); l.data.energy = 3; l.data.angle = .2; l.rotation_euler = (.8, .3, -.4); sc.collection.objects.link(l)
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.type = 'ORTHO'; cam.data.ortho_scale = max(W, H * 1.5) * S; cx, cz = (W - 1) * S / 2, -(H - 1) * S / 2; cam.location = (cx, -40, cz + 10); cam.rotation_euler = (Vector((cx, 0, cz)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
sc.render.resolution_x = 1500; sc.render.resolution_y = 1000; sc.render.filepath = sys.argv[2]; sc.view_settings.view_transform = 'Standard'; bpy.ops.render.render(write_still=True); print(' '.join(n))
