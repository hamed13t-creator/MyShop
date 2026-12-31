from kit import *; from kit_shop import leafshape
IRON, STEEL = 'metal.iron.33373D', 'steel.steel.B9BDC2'
def leaves(k, cen, n, L, mats, R, squash=.85, hollow=.62, w=.5):
    """leaves on the outside of a round crown: a folded card each, both faces, roughly facing outwards"""
    V, F, M = [], {}, 0
    out = {m: ([], []) for m in mats}
    for i in range(n):
        c, r = cen[i % len(cen)]; z = 1 - 2 * R.random(); a = R.random() * 2 * PI; q = math.sqrt(1 - z * z); d = Vector((q * math.cos(a), z * squash, q * math.sin(a))); p = Vector(c) + d * r * (hollow + (1 - hollow) * R.random() ** .5)
        nn = (d + Vector((R.uniform(-.7, .7), R.uniform(-.2, .8), R.uniform(-.7, .7)))).normalized(); t = nn.cross(Vector((R.uniform(-1, 1), R.uniform(-1, .2), R.uniform(-1, 1)))).normalized(); s = nn.cross(t); l = L * R.uniform(.7, 1.25); m = mats[(i * 7 + (1 if d.y > .2 else 0)) % len(mats)]; V, F = out[m]; o = len(V)
        V += [p, p + t * l * .45 + s * l * w * .5 - nn * l * .1, p + t * l - nn * l * .14, p + t * l * .45 - s * l * w * .5 - nn * l * .1]; F += [[o, o + 1, o + 2], [o, o + 2, o + 3]]
        o = len(V); V += V[o - 4:o]; F += [[o + 2, o + 1, o], [o + 3, o + 2, o]]
    for m, (V, F) in out.items(): k.raw(V, F, m)
def tree(k, seed, H, cr, n, L, mats, bark):
    R = random.Random(seed); cen = []
    def br(p, d, ln, r, lv):
        P = [Vector(p)]; q = Vector(d).normalized()
        for i in range(5): q = (q + Vector((R.uniform(-.16, .16), R.uniform(-.02, .12), R.uniform(-.16, .16)))).normalized(); P.append(P[-1] + q * ln / 5)
        k.tube(P, r, bark, 10 if lv > 1 else 6, taper=lambda u: 1 - .45 * u)
        if lv == 0: cen.append((P[-1][:], cr * R.uniform(.8, 1.1))); return
        c = 3 if lv > 1 else 2; a0 = R.random() * 6
        for j in range(c + (1 if lv > 1 else 0)): a = a0 + j / c * 2 * PI; br(P[-1 - (j % 2)], (q * .75 + Vector((math.cos(a) * .8, R.uniform(.05, .4), math.sin(a) * .8))), ln * .6, r * .55, lv - 1)
    k.lathe([(.13, -.02), (.1, .03), (.082, .14), (.075, .3)], (0, 0, 0), bark, 12, cap=False); br((0, .25, 0), (0, 1, 0), H * .5, .075, 2); leaves(k, cen, n, L, mats, R)
def grate(k):
    for i in range(9): k.box(1.0, .012, .035, (0, -.0, -.44 + i * .11), IRON, .003, seg=1)
    k.ring(.56, .02, (0, .0, 0), IRON, 32, 6)
@sm('street')
def TreeA(k): grate(k); tree(k, 4, 1.35, .42, 2600, .13, ['foliage.a.4E8F3C', 'foliage.b.6BA84A', 'foliage.c.3A7A33'], 'bark.t.6E5540')
@sm('street')
def TreeB(k): grate(k); tree(k, 11, 1.5, .4, 2600, .12, ['foliage.a.5E9E3E', 'foliage.b.88B84C', 'foliage.c.4A8A3A'], 'bark.t.8A7A68')
@sm('street')
def Bush(k): R = random.Random(3); leaves(k, [((0, .2, 0), .26), ((.12, .17, .1), .2), ((-.13, .16, -.06), .2)], 420, .085, ['foliage.a.3F8A3E', 'foliage.b.5BA24A'], R, .9, .55); [k.tube([(0, 0, 0), (math.cos(a) * .12, .2, math.sin(a) * .12)], .008, 'bark.t.6E5540', 5) for a in (0, 1.3, 2.6, 3.9, 5.1)]
@sm('street')
def Flowers(k):                                                 # one clump of flowers, about .3 across
    R = random.Random(9); leaves(k, [((0, .1, 0), .16)], 120, .08, ['foliage.a.4C9343'], R, .7, .4)
    for i in range(9):
        a = i * 2.4; r = .035 * math.sqrt(i) * 1.5; h = .24 + R.random() * .07; x, z = math.cos(a) * r, math.sin(a) * r; k.tube([(x * .4, .05, z * .4), (x, h, z)], .005, 'leaf.stem.5E8F43', 5)
        for j in range(6): leafshape(k, (x, h, z), j / 6 * 2 * PI, .042, .016, 'velvet.fl.FFD166', .3, .35, .1, 2)
        k.ball(.012, (x, h + .006, z), 'carpet.eye.C9822A', 8)
@sm('street')
def HedgeBox(k):                                                # clipped hedge 1 x .66 x .34, y 0 = its foot
    R = random.Random(5); mats = ['foliage.a.3E8640', 'foliage.b.559C4A', 'foliage.c.2F7236']; out = {m: ([], []) for m in mats}
    k.box(.96, .6, .27, (0, .32, 0), 'foliage.in.24502A', .06)
    for i in range(1500):
        f = R.random(); u, v = R.uniform(-.5, .5), R.random()
        if f < .36: p, n = Vector((u, .04 + v * .6, .15)), Vector((0, 0, 1))
        elif f < .6: p, n = Vector((u, .04 + v * .6, -.15)), Vector((0, 0, -1))
        elif f < .86: p, n = Vector((u, .65, R.uniform(-.15, .15))), Vector((0, 1, 0))
        else: s = R.choice((-1, 1)); p, n = Vector((s * .49, .04 + v * .6, R.uniform(-.15, .15))), Vector((s, 0, 0))
        n = (n + Vector([R.uniform(-.75, .75) for _ in range(3)])).normalized(); t = n.cross(Vector([R.uniform(-1, 1) for _ in range(3)])).normalized(); s = n.cross(t); l = R.uniform(.05, .085); p = p + n * R.uniform(-.02, .03); V, F = out[mats[i % 3]]; o = len(V); V += [p, p + t * l * .5 + s * l * .3, p + t * l - n * .01, p + t * l * .5 - s * l * .3]; F += [[o, o + 1, o + 2], [o, o + 2, o + 3]]; o += 4; V += V[-4:]; F += [[o + 2, o + 1, o], [o + 3, o + 2, o]]
    for m, (V, F) in out.items(): k.raw(V, F, m)
@sm('street')
def Planter(k):                                                 # slatted wooden trough 1 x .44 x .38 with soil
    W = 'wood.pl.8E5E35'
    for i in range(3):
        for s in (-1, 1): k.box(1.0, .125, .025, (0, .1 + i * .135, s * .17), W, .008); k.box(.025, .125, .34, (s * .49, .1 + i * .135, 0), W, .008)
    for x in (-.46, .46):
        for z in (-.16, .16): k.box(.06, .45, .06, (x, .225, z), W, .01)
    for s in (-1, 1): k.box(1.04, .03, .07, (0, .455, s * .17), W, .008); k.box(.07, .03, .4, (s * .49, .455, 0), W, .008)
    k.box(.95, .02, .32, (0, .4, 0), 'asphalt.soil.3B2A1E', .004)
@sm('street')
def Lamp(k):                                                    # street lamp 2.95 high; the glass lantern's light is a separate material
    k.lathe([(.13, 0), (.13, .04), (.1, .06), (.095, .2), (.075, .24), (.055, .3), (.05, .5), (.06, .52), (.06, .55), (.04, .58), (.034, 2.3), (.05, 2.33), (.05, 2.37), (.03, 2.4), (.03, 2.46)], (0, 0, 0), IRON, 24)
    k.lathe([(.06, 2.46), (.1, 2.48), (.1, 2.5), (.02, 2.5)], (0, 0, 0), IRON, 6); k.lathe([(.17, 2.86), (.19, 2.87), (.12, 2.95), (.05, 2.99), (.03, 3.05), (.0001, 3.07)], (0, 0, 0), IRON, 6)
    for i in range(6): a = i / 6 * 2 * PI; k.tube([(math.sin(a) * .09, 2.49, math.cos(a) * .09), (math.sin(a) * .155, 2.87, math.cos(a) * .155)], .009, IRON, 6)
    k.lathe([(.075, 2.5), (.142, 2.86)], (0, 0, 0), 'lampglass.a.FFF2D2', 6); [k.tube([(0, 2.3, 0), (s * .16, 2.28, 0), (s * .2, 2.24, 0)], .012, IRON, 6) for s in (-1, 1)]
@sm('street')
def Bench(k):                                                   # 1.2 x .45, front +z
    W = 'wood.b.A9744A'
    for i in range(5): k.box(1.24, .03, .075, (0, .43 + (.008 if i == 4 else 0), -.17 + i * .088), W, .01)
    for i in range(4): k.box(1.24, .075, .028, (0, .53 + i * .092, -.215 - i * .018), W, .01, (-.19, 0, 0))
    for x in (-.46, .46): k.tube([(x, .0, .19), (x, .2, .17), (x, .4, .19), (x, .415, 0), (x, .4, -.18), (x, .55, -.235), (x, .86, -.3)], .02, IRON, 8); k.tube([(x, .4, -.18), (x, .2, -.2), (x, .0, -.26)], .02, IRON, 8); k.tube([(x, .42, .17), (x, .62, .16), (x, .65, .05), (x, .63, -.24)], .016, IRON, 8); k.ring(.05, .008, (x, .3, 0), IRON, 16, 6, (0, 0, PI / 2))
@sm('street')
def Bin(k):
    k.lathe([(.17, .04), (.19, .06), (.2, .6), (.205, .62), (.19, .62)], (0, 0, 0), 'paint.bin.3A5A48', 28); [k.box(.02, .5, .01, (math.sin(a) * .2, .33, math.cos(a) * .2), IRON, .003, (0, a, 0), seg=1) for a in [i / 16 * 2 * PI for i in range(16)]]; k.ring(.205, .012, (0, .62, 0), IRON, 28, 8); k.cyl(.17, .15, .04, (0, .02, 0), IRON, 24); k.lathe([(.21, .74), (.2, .77), (.1, .82), (.0001, .83)], (0, 0, 0), 'paint.bin.3A5A48', 28); [k.box(.014, .14, .014, (math.sin(a) * .19, .69, math.cos(a) * .19), IRON, .003, seg=1) for a in (0, 2.09, 4.19)]
@sm('street')
def Hydrant(k):
    C = 'paint.hy.C8303C'; k.lathe([(.12, 0), (.12, .03), (.085, .04), (.08, .42), (.1, .43), (.1, .46), (.09, .47), (.075, .54), (.03, .59), (.03, .62), (.0001, .63)], (0, 0, 0), C, 24)
    for a, r in ((0, .05), (PI / 2, .04), (-PI / 2, .04)): k.lathe([(r, .06), (r, .13), (r * 1.25, .13), (r * 1.25, .165), (.0001, .17)], (0, .33, 0), C, 16, (PI / 2, a, 0)); 
    for i in range(6): a = i / 6 * 2 * PI; k.cyl(.01, .01, .02, (math.cos(a) * .105, .04, math.sin(a) * .105), STEEL, 6)
@sm('street', False)
def Downpipe(k):                                                # 1 unit tall (stretch), wall behind; brackets
    k.cyl(.045, .045, 1, (0, .5, .06), 'metal.zinc.8F979E', 16, e=.002); [k.box(.12, .03, .012, (0, y, .012), STEEL, .003) or k.ring(.049, .008, (0, y, .06), STEEL, 16, 6) for y in (.25, .75)]
@sm('street', False)
def Gutter(k):                                                  # 1 unit long along x, front +z
    k.sheet(lambda u, v: (u - .5, -.07 * math.sin(v * PI), .02 + .07 * (1 - math.cos(v * PI))), 2, 12, 'metal.zinc.8F979E', .008); k.tube([(-.5, 0, .165), (.5, 0, .165)], .01, 'metal.zinc.8F979E', 8); [k.box(.02, .012, .17, (x, .008, .085), STEEL, .003, seg=1) for x in (-.25, .25)]
@sm('street', False)
def AcUnit(k):                                                  # .8 x .55 x .3, on the wall (-z)
    k.box(.8, .55, .28, (0, 0, .2), 'paint.ac.E4E6E4', .025, seg=3); k.cyl(.2, .2, .02, (-.12, 0, .335), 'plastic.dark.2A2E33', 32, (PI / 2, 0, 0))
    for r in (.05, .09, .13, .17, .2): k.ring(r, .004, (-.12, 0, .352), 'plastic.g.C9CDCD', 28, 5, (PI / 2, 0, 0))
    for i in range(5): a = i / 5 * 2 * PI; k.box(.15, .06, .006, (-.12 + math.cos(a) * .09, math.sin(a) * .09, .34), 'plastic.f.4A5058', .002, (.35, 0, a), seg=1)
    for i in range(8): k.box(.16, .008, .008, (.26, -.18 + i * .05, .342), 'plastic.g.C9CDCD', .002, seg=1)
    [k.box(.03, .04, .36, (x, -.3, .18), STEEL, .005) for x in (-.28, .28)]; k.tube([(.36, -.2, .1), (.46, -.3, .05), (.46, -.9, .03)], .018, 'plastic.pipe.DDDDD6', 8)
@sm('street', False)
def WallLamp(k):                                                # gooseneck sign lamp: wall at z 0, throws light back at the sign
    k.cyl(.05, .05, .02, (0, 0, .01), IRON, 20, (PI / 2, 0, 0)); k.tube([(0, 0, .02), (0, .08, .1), (0, .14, .24), (0, .12, .4), (0, .05, .47)], .014, IRON, 10); k.push((0, .04, .48), 0, 1, .55); k.lathe([(.14, -.12), (.145, -.115), (.11, -.03), (.04, .03), (.03, .07)], (0, 0, 0), 'paint.shade.1F4238', 28, cap=False); k.lathe([(.03, .02), (.1, -.035), (.138, -.12)], (0, 0, 0), 'paint.inner.F3EEE2', 28, cap=False); k.ball(.045, (0, -.06, 0), 'lampglass.a.FFF2D2', 14); k.pop()
@sm('street')
def Aboard(k):                                                  # A-frame chalk board
    for s in (-1, 1): k.push((0, .42, s * .13), 0, 1, -s * .27); k.box(.5, .84, .025, (0, 0, 0), 'wood.f.8E5E35', .008); k.box(.42, .7, .008, (0, .02, s * .012), 'paint.board.23302B', .002); k.pop()
@sm('street', False)
def Vent(k): k.box(.5, .34, .03, (0, 0, .015), 'metal.zinc.8F979E', .008); [k.box(.42, .03, .03, (0, -.12 + i * .048, .035), 'metal.zinc.8F979E', .003, (.6, 0, 0), seg=1) for i in range(6)]
@sm('street')
def Manhole(k): k.cyl(.3, .3, .02, (0, 0, 0), IRON, 36); [k.box(.05, .008, .05, (x * .1, .012, z * .1), IRON, .003, seg=1) for x in range(-2, 3) for z in range(-2, 3) if x * x + z * z < 6]
@sm('street')
def Drain(k): k.box(.5, .02, .28, (0, 0, 0), IRON, .004); [k.box(.03, .012, .22, (-.2 + i * .05, .012, 0), 'paint.dk.17191C', .002, seg=1) for i in range(9)]
