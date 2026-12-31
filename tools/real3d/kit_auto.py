"""the game's own low-poly models made smooth: weld, tris to quads, crease, Catmull-Clark; hard things get bevels instead. python3 kit_auto.py models.json"""
import sys, json, base64, re; from kit import *
D = json.load(open(sys.argv[1])); bpy.ops.wm.read_factory_settings(use_empty=True); tot = 0
SKIP = re.compile(r'^(cWin|cShop|cDoor|cCorn|cRoof|cBoll|cManh|Houseplant|Chair|Table|Light)'); HARD = re.compile(r'^(sedan|taxi|delivery|Jar_|Soda|Waffle|ChocolateBar|PeanutB|t_front|t_open|t_refuse|t_steam|t_survival|t_fantasy|t_low-poly-humanoid|t_low-poly-knight|Cooking)')
for name, md in D.items():
    if SKIP.match(name): continue
    V = []; F = []; M = []; mats = []; n = 0
    for i, m in enumerate(md['m']):
        v = np.frombuffer(base64.b64decode(m[2]), '<i2').reshape(-1, 3) / 32000; t = np.frombuffer(base64.b64decode(m[3]), '<u2').reshape(-1, 3); F += [[int(a) + n for a in q] for q in t]; V += [tuple(x) for x in v]; n += len(v); M += [i] * len(t); mats.append('MAT_%d' % i)
    me = bpy.data.meshes.new(name); me.from_pydata([B(v) for v in V], [], F); me.polygons.foreach_set('material_index', M); [me.materials.append(bpy.data.materials.get(q) or bpy.data.materials.new(q)) for q in mats]
    b = bmesh.new(); b.from_mesh(me); size = max(max(v.co[i] for v in b.verts) - min(v.co[i] for v in b.verts) for i in range(3)); bmesh.ops.remove_doubles(b, verts=b.verts, dist=size * 2e-4); bmesh.ops.dissolve_degenerate(b, edges=b.edges, dist=size * 1e-4); nt = len(b.faces); hard = bool(HARD.match(name)); car = name in ('sedan', 'taxi', 'delivery')
    if hard:
        bmesh.ops.dissolve_limit(b, angle_limit=.03, verts=b.verts, edges=b.edges, delimit={'MATERIAL'}); es = [e for e in b.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > .5]
        bmesh.ops.bevel(b, geom=es, offset=size * (.006 if car else .009), segments=2, profile=.6, affect='EDGES', clamp_overlap=True); b.to_mesh(me); sharp = .9
    else:
        bmesh.ops.join_triangles(b, faces=b.faces, angle_face_threshold=.7, angle_shape_threshold=.9, cmp_materials=True); cr = b.edges.layers.float.get('crease_edge') or b.edges.layers.float.new('crease_edge')
        for e in b.edges:
            if len(e.link_faces) == 2: a = e.calc_face_angle(0); e[cr] = 0 if a < .9 else min(.75, (a - .9) * .9); 
            if len(e.link_faces) == 2 and e.link_faces[0].material_index != e.link_faces[1].material_index: e[cr] = max(e[cr], .35)
        b.to_mesh(me); ob = bpy.data.objects.new('x', me); bpy.context.scene.collection.objects.link(ob); s = ob.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = 2 if nt < 420 else 1; s.boundary_smooth = 'PRESERVE_CORNERS'; m2 = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(ob); me = m2; sharp = 1.1
    b.free(); k = K(); k.V = [Vector((v.co.x, v.co.z, -v.co.y)) for v in me.vertices]; k.F = [list(p.vertices) for p in me.polygons]; k.M = [p.material_index for p in me.polygons]; k.mats = [q[4:] for q in mats]; t = finish('SM_' + name, k, False); tot += t; print(name, len(F), '->', t, end='; ')
bpy.ops.export_scene.gltf(filepath=OUT + 'auto.glb', export_format='GLB', export_normals=True, export_texcoords=False, export_animations=False, export_yup=True, export_materials='EXPORT', export_vertex_color='ACTIVE', export_all_vertex_colors=True, export_active_vertex_color_when_no_material=True); print('\nauto', tot, os.path.getsize(OUT + 'auto.glb') >> 10, 'KB')
