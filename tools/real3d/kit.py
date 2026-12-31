"""MyShop v50 kit: every piece of furniture, building part and prop for the Realistic look, modelled by Blender (bpy + bmesh).
   Game coordinates (x right, y up, z to the front, 1 unit = 0.735 m). Names: SM_<thing>; materials: MAT_<surface>.<colour name>.<hex>.
   Every edge is bevelled; the vertex colours hold baked shade (R, ray cast against the model and the floor) and edge wear (G).
   python3 kit.py <pack> : writes /tmp/work/glb_kit/<pack>.glb"""
import bpy, bmesh, math, random, sys, os
import numpy as np
from mathutils import Vector, Matrix, Euler
from mathutils.bvhtree import BVHTree
OUT = '/tmp/work/glb_kit/'; os.makedirs(OUT, exist_ok=True); PI = math.pi
KIT = {}
def sm(pack, floor=True):
    def d(f): KIT[f.__name__] = (pack, floor, f); return f
    return d
def B(v): return Vector((v[0], -v[2], v[1]))
class K:
    def __init__(s): s.V = []; s.F = []; s.M = []; s.mats = []; s.T = [Matrix()]
    def mat(s, m):
        if m not in s.mats: s.mats.append(m)
        return s.mats.index(m)
    def push(s, at=(0, 0, 0), ry=0, sc=1, rx=0, rz=0): s.T.append(s.T[-1] @ Matrix.Translation(at) @ Euler((rx, ry, rz), 'YXZ').to_matrix().to_4x4() @ (Matrix.Scale(sc, 4) if not hasattr(sc, '__len__') else Matrix.Diagonal((*sc, 1)))); return s
    def pop(s): s.T.pop(); return s
    def raw(s, V, F, m, at=(0, 0, 0), rot=(0, 0, 0)):
        M = s.T[-1] @ Matrix.Translation(at) @ Euler(rot, 'YXZ').to_matrix().to_4x4(); o = len(s.V); s.V += [M @ Vector(v) for v in V]; flip = M.determinant() < 0; i = s.mat(m)
        for f in F: s.F.append([o + x for x in (reversed(f) if flip else f)]); s.M.append(i)
        return s
    def bm(s, b, m, at, rot): b.verts.index_update(); s.raw([v.co[:] for v in b.verts], [[v.index for v in f.verts] for f in b.faces], m, at, rot); b.free(); return s
    def box(s, w, h, d, at, m, r=.012, rot=(0, 0, 0), seg=2, grid=.42):
        b = bmesh.new(); n = [max(1, min(9, round(q / grid))) for q in (w, h, d)]
        bmesh.ops.create_cube(b, size=1)
        for ax in range(3):
            for k in range(1, n[ax]):
                p = Vector((0, 0, 0)); p[ax] = k / n[ax] - .5; q = Vector((0, 0, 0)); q[ax] = 1
                bmesh.ops.bisect_plane(b, geom=b.verts[:] + b.edges[:] + b.faces[:], plane_co=p, plane_no=q)
        for v in b.verts: v.co = Vector((v.co.x * w, v.co.y * h, v.co.z * d))
        r = min(r, w * .45, h * .45, d * .45)
        if r > 0: bmesh.ops.bevel(b, geom=[e for e in b.edges if len(e.link_faces) == 2 and e.calc_face_angle() > 1], offset=r, segments=seg, profile=.6, affect='EDGES', clamp_overlap=True)
        return s.bm(b, m, at, rot)
    def lathe(s, prof, at, m, n=28, rot=(0, 0, 0), arc=2 * PI, cap=True):
        """prof: [(radius, y)...] from the bottom up"""
        V = []; F = []; full = arc > 6.28; c = n if full else n + 1
        for r, y in prof:
            for i in range(c): a = i / n * arc; V.append((math.sin(a) * r, y, math.cos(a) * r))
        for j in range(len(prof) - 1):
            for i in range(n): a, b = j * c + i, j * c + (i + 1) % c; F.append([a, b, b + c, a + c])
        if cap:
            if prof[0][0] > 1e-4: V.append((0, prof[0][1], 0)); q = len(V) - 1; F += [[q, (i + 1) % c, i] for i in range(n)]
            if prof[-1][0] > 1e-4: V.append((0, prof[-1][1], 0)); q = len(V) - 1; o = (len(prof) - 1) * c; F += [[q, o + i, o + (i + 1) % c] for i in range(n)]
        return s.raw(V, F, m, at, rot)
    def cyl(s, r0, r1, h, at, m, n=24, rot=(0, 0, 0), e=.008):
        """centre at `at`; r0 bottom, r1 top, softened rims"""
        e = min(e, r0 * .4 + 1e-5, r1 * .4 + 1e-5, h * .3); return s.lathe([(r0 - e, -h / 2), (r0 - e * .3, -h / 2 + e * .3), (r0, -h / 2 + e)] + [(r0 + (r1 - r0) * k, -h / 2 + e + (h - 2 * e) * k) for k in ([.33, .66] if h > .5 else [])] + [(r1, h / 2 - e), (r1 - e * .3, h / 2 - e * .3), (r1 - e, h / 2)], at, m, n, rot)
    def ball(s, r, at, m, n=20, sc=(1, 1, 1), rot=(0, 0, 0)): return s.push(at, rot[1], sc, rot[0], rot[2]).lathe([(max(1e-5, math.sin(k / (n // 2) * PI) * r), -math.cos(k / (n // 2) * PI) * r) for k in range(n // 2 + 1)], (0, 0, 0), m, n, cap=False).pop()
    def tube(s, P, r, m, n=10, closed=False, taper=None):
        P = [Vector(p) for p in P]; N = len(P); V = []; F = []; up = Vector((0, 1, 0)); prev = None
        for i, p in enumerate(P):
            t = ((P[(i + 1) % N] if closed or i < N - 1 else p) - (P[i - 1] if closed or i > 0 else p)).normalized(); a = prev or (up if abs(t.y) < .9 else Vector((1, 0, 0))); u = (a - t * a.dot(t)).normalized(); prev = u; w = t.cross(u); q = r * (taper(i / max(1, N - 1)) if taper else 1)
            for k in range(n): an = k / n * 2 * PI; V.append(p + u * math.cos(an) * q + w * math.sin(an) * q)
        for i in range(N if closed else N - 1):
            for k in range(n): a, b = i * n + k, i * n + (k + 1) % n; c, d = ((i + 1) % N) * n + k, ((i + 1) % N) * n + (k + 1) % n; F.append([a, b, d, c])
        if not closed: F += [list(range(n - 1, -1, -1)), [(N - 1) * n + k for k in range(n)]]
        return s.raw(V, F, m)
    def ring(s, R, r, at, m, n=32, k=10, rot=(0, 0, 0)): return s.push(at, rot[1], 1, rot[0], rot[2]).tube([(math.cos(i / n * 2 * PI) * R, 0, math.sin(i / n * 2 * PI) * R) for i in range(n)], r, m, k, True).pop()
    def sheet(s, f, nu, nv, m, th=0):
        """f(u, v) -> point; th = thickness"""
        P = [[Vector(f(i / nu, j / nv)) for j in range(nv + 1)] for i in range(nu + 1)]; V = [p for q in P for p in q]; w = nv + 1; F = [[i * w + j, (i + 1) * w + j, (i + 1) * w + j + 1, i * w + j + 1] for i in range(nu) for j in range(nv)]
        if th:
            N = [Vector() for _ in V]
            for q in F: n = (V[q[1]] - V[q[0]]).cross(V[q[3]] - V[q[0]]); [N[x].__iadd__(n) for x in q]
            o = len(V); V += [v - N[i].normalized() * th for i, v in enumerate(V[:o])]; G = [[o + x for x in reversed(q)] for q in F]
            R = [i * w for i in range(nu + 1)] + [nu * w + j for j in range(1, w)] + [i * w + nv for i in range(nu - 1, -1, -1)] + [j for j in range(nv - 1, 0, -1)]
            F = F + G + [[R[(i + 1) % len(R)], R[i], R[i] + o, R[(i + 1) % len(R)] + o] for i in range(len(R))]
        return s.raw(V, F, m)
    def extr(s, P, d, at, m, rot=(0, 0, 0), r=.008):
        """outline [(x, y)] pushed to depth d along z (centred), bevelled"""
        b = bmesh.new(); vs = [b.verts.new((x, y, -d / 2)) for x, y in P]; f = b.faces.new(vs); g = bmesh.ops.extrude_face_region(b, geom=[f]); [v.co.__setattr__('z', d / 2) for v in g['geom'] if isinstance(v, bmesh.types.BMVert)]; bmesh.ops.recalc_face_normals(b, faces=b.faces)
        if r: bmesh.ops.bevel(b, geom=[e for e in b.edges if e.calc_face_angle(0) > .7], offset=r, segments=2, profile=.6, affect='EDGES', clamp_overlap=True)
        return s.bm(b, m, at, rot)
def finish(name, k, floor):
    me = bpy.data.meshes.new(name); me.from_pydata([B(v) for v in k.V], [], k.F); me.update(); me.polygons.foreach_set('material_index', k.M)
    for m in k.mats: me.materials.append(bpy.data.materials.get('MAT_' + m) or bpy.data.materials.new('MAT_' + m))
    b = bmesh.new(); b.from_mesh(me); bmesh.ops.recalc_face_normals(b, faces=[f for f in b.faces if False]); bmesh.ops.triangulate(b, faces=[f for f in b.faces if len(f.verts) > 4]); b.normal_update()
    b.verts.ensure_lookup_table(); edge = np.zeros(len(b.verts))
    for e in b.edges:
        if len(e.link_faces) == 2:
            a = e.calc_face_angle_signed(0)
            if a > .2: 
                for v in e.verts: edge[v.index] = max(edge[v.index], min(1, (a - .15) / .5))
    b.to_mesh(me); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.set_sharp_from_angle(angle=.72)
    T = BVHTree.FromBMesh(b); R = random.Random(5); ray = []
    for i in range(36): z = math.sqrt((i + .5) / 36); a = i * 2.39996; q = math.sqrt(1 - z * z); ray.append((q * math.cos(a), q * math.sin(a), z))
    ao = np.ones(len(b.verts)); bur = np.zeros(len(b.verts), bool)
    for v in b.verts:
        n = v.normal; t = n.orthogonal().normalized(); u = n.cross(t); o = v.co + n * .006; hit = 0; near = 0
        for x, y, z in ray:
            d = t * x + u * y + n * z; h = T.ray_cast(o, d, .9); l = h[3] if h[0] is not None else 9
            if floor and d.z < -1e-4: l = min(l, max(0, o.z) / -d.z)
            near += l < .045
            if l < .9: hit += (1 - l / .9) ** .7
        ao[v.index] = max(.08, 1 - hit / 36); bur[v.index] = near > 17
    for _ in range(12):                                             # corners hidden behind another part take the shade of their neighbours (no dark triangles)
        if not bur.any(): break
        done = []
        for i in np.nonzero(bur)[0]:
            L = [e.other_vert(b.verts[i]).index for e in b.verts[i].link_edges]; L = [j for j in L if not bur[j]]
            if L: done.append((i, float(np.mean(ao[L]))))
        if not done: break
        for i, a in done: ao[i] = a; bur[i] = False
    b.free(); at = me.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.stack([ao, edge, np.zeros_like(ao), np.ones_like(ao)], 1).astype('f4').ravel()); me.color_attributes.active_color = at
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob); return sum(len(p.vertices) - 2 for p in me.polygons)
def build(pack, only=None):
    import time; t0 = time.time(); bpy.ops.wm.read_factory_settings(use_empty=True); tot = 0
    for n, (p, fl, f) in KIT.items():
        if p != pack or (only and n not in only): continue
        k = K(); random.seed(7); f(k); t = finish('SM_' + n, k, fl); tot += t; print(f'{n} {t}', end='; ', flush=True)
    bpy.ops.export_scene.gltf(filepath=OUT + pack + '.glb', export_format='GLB', export_normals=True, export_texcoords=False, export_animations=False, export_yup=True, export_materials='EXPORT', export_vertex_color='ACTIVE', export_all_vertex_colors=True, export_active_vertex_color_when_no_material=True); print(f'\n{pack}: {tot} triangles, {os.path.getsize(OUT + pack + ".glb") >> 10} KB, {time.time() - t0:.1f} s')
