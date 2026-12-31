"""MyShop v53 (phase 3): the lounge's soft furniture, the balcony, and what stands along the river (Blender, bpy).
   python3 kit_run.py river  ->  /tmp/work/glb_kit/river.glb   (y up, 1 unit = 0.735 m; surface names as in kit.py)"""
from kit import *; import kit_street
from mathutils import noise
OAK, WAL, BR, WH = 'wood.oak.C9965F', 'wood.walnut.8A5A36', 'steel.brass.D9B26A', 'plastic.w.FFFFFF'
def cushion(k, w, h, d, at, m, p=.5, ry=0, rx=0):               # a stuffed cushion: a rounded box that bulges
    n, q = 12, 6; V = []; F = []; e = 3.2
    for j in range(q * 2 + 1):
        v = -PI / 2 + j / (q * 2) * PI
        for i in range(n * 2):
            u = i / (n * 2) * 2 * PI; c = lambda a: math.copysign(abs(a) ** (2 / e), a); r = abs(math.cos(v)) ** (2 / 2.4)
            V.append((c(math.cos(u)) * r * w / 2, math.copysign(abs(math.sin(v)) ** (2 / 2.2), math.sin(v)) * h / 2, c(math.sin(u)) * r * d / 2))
    N = n * 2
    for j in range(q * 2):
        for i in range(N): a, b = j * N + i, j * N + (i + 1) % N; F.append([a, a + N, b + N, b])
    k.raw(V, F, m, at, (rx, ry, 0))
@sm('river')
def SoftChair(k):                                               # a small tub chair, round and soft; front +x, seat .47
    for x, z in ((.17, .17), (.17, -.17), (-.17, .17), (-.17, -.17)): k.tube([(x * .8, .3, z * .8), (x * 1.15, 0, z * 1.15)], .02, OAK, 8, taper=lambda u: 1.2 - .5 * u)
    cushion(k, .5, .2, .5, (.02, .395, 0), 'velvet.cush.F0A58F')
    P = lambda a, r: (math.cos(a) * r - .02, math.sin(a) * r); n = 22
    def shell(u, v):                                            # the back goes round the sitter
        a = PI * .42 + u * PI * 1.16; h = .6 + .22 * math.sin(u * PI) ** .8; t = v * 2 * PI; r = .262 + .045 * math.cos(t); y0, y1 = .3, h; m = (y0 + y1) / 2; y = m + math.sin(t) * (y1 - y0) / 2; x, z = P(a, r); return (x, y, z)
    k.sheet(shell, n, 14, 'velvet.cush.F0A58F'); [k.ball(.05, (*[c for c in (P(PI * .42 + u * PI * 1.16, .262)[0], .46, P(PI * .42 + u * PI * 1.16, .262)[1])],), 'velvet.cush.F0A58F', 10, (.5, 3.1, .5)) for u in (0, 1)]
@sm('river')
def Sofa(k):                                                    # two seats, 2.0 wide, front +z, boucle and oak
    m, W = 'velvet.sofa.F4EBDD', 2.0; k.box(W - .1, .1, .74, (0, .2, 0), OAK, .03); [k.cyl(.03, .024, .16, (x, .08, z), OAK, 10) for x in (-.85, .85) for z in (-.28, .28)]
    for x in (-.4, .4): cushion(k, .82, .24, .74, (x, .36, .04), m); cushion(k, .8, .5, .26, (x, .64, -.27), m, rx=-.18)
    k.box(1.7, .46, .16, (0, .5, -.31), m, .07, seg=3)
    for x in (-.92, .92): cushion(k, .24, .5, .82, (x, .46, 0), m)
    cushion(k, .4, .38, .16, (-.62, .62, -.06), 'velvet.pa.7CC4B8', rx=-.35, ry=.25); cushion(k, .36, .34, .15, (.6, .6, -.05), 'velvet.pb.F6C667', rx=-.35, ry=-.3)
@sm('river')
def Pouf(k): cushion(k, .56, .36, .56, (0, .18, 0), 'velvet.cush.7CC4B8')
@sm('river')
def LowTable(k): k.lathe([(.4, .33), (.44, .34), (.45, .36), (.44, .38), (.0001, .385)], (0, 0, 0), OAK, 36); [k.tube([(math.cos(a) * .3, .34, math.sin(a) * .3), (math.cos(a) * .36, 0, math.sin(a) * .36)], .022, OAK, 8) for a in (.5, 2.6, 4.7)]; k.lathe([(.05, .385), (.07, .42), (.05, .5), (.035, .54)], (.12, 0, -.08), 'china.v.FFFFFF', 18, cap=False); kit_street.leaves(k, [((.12, .62, -.08), .1)], 40, .09, ['leaf.a.5E9E4A'], random.Random(2), .9, .3); k.lathe([(.05, .385), (.055, .46), (.05, .47)], (-.12, 0, .1), 'china.cup.F2A03D', 16)
@sm('river', False)
def LampRattan(k):                                                  # a woven basket lamp, hangs from y 0
    k.cyl(.008, .008, .7, (0, -.35, 0), 'plastic.dk.414A54', 6, e=0); k.ball(.07, (0, -.9, 0), 'lampon.b.FFE3A8', 12)
    for i in range(18): a = i / 18 * 2 * PI; k.tube([(math.cos(a) * r, y, math.sin(a) * r) for r, y in ((.05, -.7), (.2, -.76), (.3, -.9), (.29, -1.02))], .008, 'wood.rat.D9A766', 5)
    for r, y in ((.12, -.72), (.22, -.775), (.285, -.86), (.3, -.94), (.29, -1.02)): k.ring(r, .012, (0, y, 0), 'wood.rat.D9A766', 24, 6)
def rock(k, seed, r, sc, m='concrete.rk.9A978E', at=(0, 0, 0)):
    b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=3, radius=1)
    for v in b.verts:
        p = v.co.copy(); q = noise.noise(p * 1.1 + Vector((seed, 0, 3))) * .5 + noise.noise(p * 2.7 + Vector((0, seed, 1))) * .18; s = 1 + q
        c = noise.cell(p * 1.4 + Vector((seed, seed, 0))) * .08; v.co = Vector((p.x * sc[0], p.y * sc[1], p.z * sc[2])) * (s + c) * r
    k.bm(b, m, at, (0, 0, 0))
@sm('river')
def RockA(k): rock(k, 2, .6, (1.2, .62, .9))
@sm('river')
def RockB(k): rock(k, 7, .5, (1, .8, 1.15), 'concrete.rk.8C8B86'); rock(k, 9, .26, (1.1, .7, 1), 'concrete.rk.A5A198', (.62, -.05, .2))
@sm('river')
def Reeds(k):                                                   # a clump of reeds, 1.3 high
    R = random.Random(4)
    for i in range(34):
        a, r = R.random() * 6.28, R.random() ** .5 * .32; x, z = math.cos(a) * r, math.sin(a) * r; h = R.uniform(.7, 1.3); b, w = R.uniform(.05, .35), R.uniform(.015, .026); d = (math.cos(a) * b, math.sin(a) * b); t = (-math.sin(a) * w, math.cos(a) * w)
        P = lambda u, s: (x + d[0] * u * u + t[0] * s * (1 - u), h * u, z + d[1] * u * u + t[1] * s * (1 - u)); k.sheet(lambda u, v: P(u, v * 2 - 1), 4, 1, 'foliage.%s' % ('a.5C8F3E' if i % 3 else 'b.8DB04E')); k.sheet(lambda u, v: P(u, 1 - v * 2), 4, 1, 'foliage.%s' % ('a.5C8F3E' if i % 3 else 'b.8DB04E'))
        if i % 7 == 0: k.cyl(.022, .022, .17, (x, h + .12, z), 'leather.cat.6E4528', 8); k.cyl(.005, .005, h + .1, (x, (h + .1) / 2, z), 'leaf.st.7A9A4A', 5, e=0)
@sm('river')
def Puff(k):                                                    # a round storybook tree for the hills, 2.6 high, few triangles
    k.tube([(0, 0, 0), (.02, .5, 0), (0, 1.1, .02)], .1, 'bark.t.7A5A40', 7, taper=lambda u: 1.3 - .6 * u)
    for x, y, z, r, c in ((0, 1.75, 0, .72, 'a.86BE58'), (.5, 1.4, .1, .48, 'a.86BE58'), (-.45, 1.45, .2, .5, 'b.A3D070'), (.05, 1.4, -.45, .5, 'b.A3D070'), (.1, 2.2, .1, .44, 'b.A3D070')):
        b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=2, radius=r); [setattr(v, 'co', v.co * (1 + .2 * noise.noise(v.co * 4 + Vector((x * 9, y, z))))) for v in b.verts]; k.bm(b, 'foliage.' + c, (x, y, z), (0, 0, 0))
@sm('river')
def Tuft(k):                                                    # a few flowers in the grass, for copies far away
    R = random.Random(5); kit_street.leaves(k, [((0, .1, 0), .17)], 34, .15, ['foliage.a.5C9A48', 'foliage.b.7FB455'], R, .7, .4)
    for i, c in enumerate(('FFD166', 'F7B7CF', 'FFFFFF', 'FFD166', 'F7B7CF')): a = i * 2.5; r = .05 + i * .03; b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=1, radius=.038); k.bm(b, 'velvet.f%d.%s' % (i % 3, c), (math.cos(a) * r, .27 + .03 * (i % 2), math.sin(a) * r), (0, 0, 0))
@sm('river')
def Oak(k): kit_street.tree(k, 4, 1.35, .46, 1500, .17, ['foliage.a.5E9A3C', 'foliage.b.7DB44C', 'foliage.c.468536'], 'bark.t.6E5540')
@sm('river')
def Willow(k):                                                  # a weeping willow, 3.2 high, its branches hang down to the water
    R = random.Random(8); k.tube([(0, 0, 0), (.06, .7, .02), (-.04, 1.5, .05), (.03, 2.2, 0)], .15, 'bark.t.6E5B45', 10, taper=lambda u: 1.35 - .75 * u)
    for i in range(46):
        a = i * 2.4; r = .35 + .95 * R.random() ** .7; h = 2.75 + .35 * (1 - r) + R.uniform(-.1, .1); L = R.uniform(1.2, 2.1) * (.6 + .4 * r); c, s = math.cos(a), math.sin(a)
        P = [(c * r * min(1, u * 2.4) ** .8 + c * .08 * u, h - 2.1 * max(0, .36 - u) ** 2 * 3 - L * max(0, u - .25) ** 1.15 * 1.25, s * r * min(1, u * 2.4) ** .8 + s * .08 * u) for u in [j / 9 for j in range(10)]]
        k.tube(P, .009, 'bark.t.8A8A4A', 4); kit_street.leaves(k, [(p, .05) for p in P[2:]], 26, .15, ['foliage.a.86B24A', 'foliage.b.A4C75A', 'foliage.c.6E9E3E'], R, .7, .35)
@sm('river')
def Poplar(k):                                                  # a slim tree, 4 high
    k.tube([(0, 0, 0), (0, .8, 0)], .09, 'bark.t.7A5A40', 7)
    for y, r, s in ((1.3, .42, 1.5), (2.2, .4, 1.7), (3.1, .27, 1.9)):
        b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=2, radius=r); [setattr(v, 'co', Vector((v.co.x, v.co.y * s, v.co.z)) * (1 + .18 * noise.noise(v.co * 5 + Vector((y, 0, 0))))) for v in b.verts]; k.bm(b, 'foliage.a.6BA850', (0, y, 0), (0, 0, 0))
@sm('river')
def Boat(k):                                                    # a small rowing boat, 2.6 long along x, water line at y 0
    S = 14
    def hull(u, v, o=0):
        x = (u - .5) * 2.6; w = (.52 - o) * (1 - abs(2 * u - 1) ** 3.2) ** .7 + .012; t = (v - .5) * PI; y = .3 + .16 * abs(2 * u - 1) ** 2.4; return (x * (1 - o * .06), -.16 + o + (y + .16 - o) * (1 - math.cos(t)), math.sin(t) * w)
    k.sheet(lambda u, v: hull(u, v), S * 2, S, 'paint.h.F4F1E8'); k.sheet(lambda u, v: hull(u, 1 - v, .035), S * 2, S, OAK)
    for s in (0, 1): k.tube([hull(i / 24, s) for i in range(25)], .028, 'paint.r.E76F51', 8)
    for x in (-.55, .35): k.box(.24, .04, .92, (x, .16, 0), OAK, .012, seg=1)
    for s in (-1, 1): k.tube([(-.1, .36, s * .5), (.95, .2, s * .16)], .016, OAK, 7); k.box(.34, .012, .1, (1.05, .185, s * .13), OAK, .004, seg=1, rot=(0, s * .3, 0))
@sm('river')
def Lily(k): 
    for x, z, r in ((0, 0, .2), (.34, .12, .15), (.1, .36, .17), (-.3, .2, .13)): k.lathe([(r, .012), (.0001, .01)], (x, 0, z), 'leaf.l.5FA04E', 16, arc=5.9, cap=False)
    for i in range(10): a = i / 10 * 2 * PI; k.ball(.05, (math.cos(a) * .045, .05, math.sin(a) * .045), 'velvet.f.F7B7CF', 6, (.5, 1, .5), (0, 0, 0))
@sm('river')
def Hang(k):                                                    # a hanging pot with trailing leaves; hangs from y 0
    [k.tube([(0, 0, 0), (math.cos(a) * .15, -.6, math.sin(a) * .15)], .005, 'linen.r.E9DDC6', 5) for a in (.3, 2.4, 4.5)]; k.lathe([(.07, -.82), (.13, -.78), (.16, -.66), (.165, -.6), (.15, -.6)], (0, 0, 0), 'china.p.F4F1EA', 24); R = random.Random(3)
    for i in range(9):
        a = i / 9 * 2 * PI; L = R.uniform(.35, .85); P = [(math.cos(a) * (.14 + .07 * u), -.58 + .05 * math.sin(u * 3) - L * max(0, u - .2), math.sin(a) * (.14 + .07 * u)) for u in [j / 8 for j in range(9)]]; k.tube(P, .005, 'leaf.st.5E8F43', 4)
        kit_street.leaves(k, [(p, .03) for p in P[1:]], 16, .085, ['leaf.a.5E9E4A', 'leaf.b.8CBF5E'], R, .8, .4)
if __name__ == '__main__': build('river', sys.argv[1:] or None)
