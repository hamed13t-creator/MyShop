"""MyShop v52: the modern city block: glass buildings, cars, street things, the corridor and the loading bay (Blender, bpy).
   python3 kit_city.py  ->  /tmp/work/glb_kit/city.glb   (x along the street, y up, +z = the front of a piece; 1 unit = 0.735 m)
   surface names as in kit.py; new: glassfac = window wall drawn by the glass shader (key = r for offices, s for shop windows)"""
from kit import *; import kit_street
FR, WH, DK, STEEL, IRON = 'plastic.fr.55616D', 'plastic.w.FFFFFF', 'plastic.dk.414A54', 'steel.steel.C3C8CE', 'metal.iron.33373D'
def b(k, x0, x1, y0, y1, z0, z1, m, r=0, seg=1): k.box(x1 - x0, y1 - y0, z1 - z0, ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), m, r, seg=seg, grid=99)
def ring4(w, d, f):                                             # f(ry, half width, half depth) for the four sides
    for ry, hw, hd in ((0, w / 2, d / 2), (PI / 2, d / 2, w / 2), (PI, w / 2, d / 2), (-PI / 2, d / 2, w / 2)): f(ry, hw, hd)
def rail(k, w, d, y, m=FR, gl=True):
    def f(ry, hw, hd):
        k.push((0, 0, 0), ry); b(k, -hw, hw, y + .02, y + .72, hd - .03, hd, 'gthin.p.BFD8DE') if gl else None; b(k, -hw, hw, y + .72, y + .78, hd - .06, hd + .02, m); k.pop()
    ring4(w, d, f)
def curtain(k, w, d, y0, y1, bay, fl, glass, fin=.09, m=FR, band=.34, bandm=None, sides=4, at=(0, 0)):
    """a glass box with real posts and floor bands"""
    k.push((at[0], 0, at[1])); b(k, -w / 2, w / 2, y0, y1, -d / 2, d / 2, glass); n = max(1, round((y1 - y0) / fl)); fh = (y1 - y0) / n
    def f(ry, hw, hd):
        k.push((0, 0, 0), ry); c = max(1, round(hw * 2 / bay))
        for i in range(c + 1): x = -hw + i * 2 * hw / c; b(k, x - .035, x + .035, y0, y1, hd - .01, hd + fin, m)
        for j in range(n + 1): y = y0 + j * fh; b(k, -hw - .02, hw + .02, y - band / 2, y + band / 2, hd - .02, hd + fin * .7, bandm or m)
        for j in range(n): b(k, -hw, hw, y0 + (j + .72) * fh, y0 + (j + .72) * fh + .035, hd - .01, hd + fin * .5, m)
        k.pop()
    ring4(w, d, f); k.pop(); return n, fh
def awning(k, x0, x1, y, z, col, out=1.0, drop=.42, n=None):    # a fabric shade: striped bays, a scalloped edge, steel arms
    n = n or max(2, round((x1 - x0) / .42)); q = (x1 - x0) / n
    for i in range(n):
        m = 'linen.%s' % (col if i % 2 == 0 else 'aw0.F7F4EC'); a = x0 + i * q
        k.sheet(lambda u, v: (a + u * q, y - drop * v ** 1.25, z + out * v), 2, 6, m, .02)
        k.sheet(lambda u, v: (a + u * q, y - drop - v * (.13 + .07 * math.sin(u * PI)), z + out + .005), 6, 1, m, .015)
    for x in (x0 + .05, x1 - .05): k.tube([(x, y - .32, z), (x, y - drop - .02, z + out - .02)], .018, DK, 6)
    k.box(x1 - x0 + .06, .12, .12, ((x0 + x1) / 2, y + .03, z + .04), DK, .02, seg=1, grid=99)
def shopfront(k, w, z, H, L, wall='paving.st.D8D2C6'):
    """ground floor: L = [(width share, colour, sign colour, kind)]"""
    tot = sum(a for a, *_ in L); x = -w / 2
    for i, (a, col, sg, kind) in enumerate(L):
        q = a / tot * w; x0, x1 = x + .16, x + q - .16; x += q
        b(k, x0 - .32 if i else x0 - .16, x0, 0, H, z - .3, z + .12, wall, .02)
        b(k, x0, x1, .34, H - .95, z - .06, z - .02, 'gshop.s.CFE3E6'); b(k, x0, x1, 0, .34, z - .16, z + .04, DK, .015); dw = 1.1; dx = x0 + .2 if i % 2 else x1 - .2 - dw
        c = max(2, round((x1 - x0) / 1.5)); [b(k, x0 + j * (x1 - x0) / c - .03, x0 + j * (x1 - x0) / c + .03, .3, H - .95, z - .08, z + .04, FR) for j in range(c + 1)]; b(k, x0, x1, H - 1.0, H - .9, z - .1, z + .06, FR)
        b(k, dx, dx + dw, .02, 2.55, z - .1, z + .05, FR, .02); b(k, dx + .09, dx + dw - .09, .2, 2.46, z + .045, z + .06, 'gshop.s.CFE3E6'); k.tube([(dx + dw - .18, 1.0, z + .1), (dx + dw - .18, 1.6, z + .1)], .02, STEEL, 8)
        b(k, x0 - .04, x1 + .04, H - .9, H - .22, z - .2, z + .13, 'paint.%s' % sg, .04, 2)
        for j in range(max(3, int((x1 - x0) * 1.1))):               # raised letters nobody can read from over the road
            lw = .16 + (j * 7 % 3) * .05; lx = (x0 + x1) / 2 + (j - max(3, int((x1 - x0) * 1.1)) / 2 + .5) * .34; b(k, lx - lw / 2, lx + lw / 2, H - .72, H - .72 + (.3 if j % 3 else .22), z + .125, z + .165, 'lampon.lt.FFFDF2', .03, 2)
        if kind: awning(k, x0, x1, H - 1.0, z + .1, col, 1.05)
    b(k, w / 2 - .16, w / 2, 0, H, z - .3, z + .12, wall, .02)
def roofkit(k, w, d, y, seed=1):
    R = random.Random(seed); b(k, -w / 2, w / 2, y, y + .5, -d / 2, d / 2, WH, .04); b(k, -w / 2 + .25, w / 2 - .25, y + .38, y + .52, -d / 2 + .25, d / 2 - .25, 'concrete.roof.B7B9B8')
    for i in range(3): x = R.uniform(-w * .32, w * .32); z = R.uniform(-d * .3, d * .25); s = R.uniform(.6, 1.1); k.box(s * 1.5, s, s, (x, y + .5 + s / 2, z), 'paint.ac.DDE1E2', .05, seg=1, grid=99); k.cyl(s * .36, s * .36, .08, (x, y + .54 + s, z), DK, 16)
@sm('city')
def TowerA(k):                                                  # 10 x 9, 9 office floors in glass with white fins, shops below
    b(k, -5, 5, 4.2, 4.6, -4.5, 4.62, WH, .03); b(k, -4.9, 4.9, 0, 4.2, -4.4, 3.9, 'concrete.core.C9CBCA'); shopfront(k, 10, 4.3, 4.3, [(1.1, 'aw.2A9D8F', 'sg.1F6F68', 1), (1, 'aw.E76F51', 'sg.C6513A', 1)])
    n, fh = curtain(k, 9.6, 8.6, 4.6, 24.4, 1.2, 2.2, 'gfac.r.8FD0EA', .1, FR, .3, WH); [b(k, x - .05, x + .05, 4.6, 25.2, 4.3, 4.62, WH, .02) for x in (-4.8, -2.4, 0, 2.4, 4.8)]; k.push((0, 0, 0)); roofkit(k, 9.7, 8.7, 24.4, 3); k.pop()
@sm('city')
def TowerB(k):                                                  # 9 x 9, warm terraces with plants that step back
    b(k, -4.4, 4.4, 0, 4.1, -4.4, 3.9, 'concrete.core.C9CBCA'); shopfront(k, 9, 4.3, 4.2, [(1.3, 'aw.F4A261', 'sg.7A4B8C', 1), (.9, 'aw.5B8DEF', 'sg.2F5FB3', 1)], 'brick.br.C98B6B')
    y = 4.2
    for i, (w, d, h) in enumerate(((9, 8.6, 4.4), (8, 7.4, 4.4), (6.6, 6.0, 4.4))):
        z = -(8.6 - d) / 2; b(k, -w / 2 - .15, w / 2 + .15, y, y + .35, z - d / 2, z + d / 2 + .45, 'plaster.sl.F1E9DC', .04); curtain(k, w - .5, d - .5, y + .35, y + h, 1.35, 2.05, 'gfac.r.9ADFE0', .08, 'wood.wd.B98254', .26, 'plaster.sl.F1E9DC', at=(0, z)); y += h
        zz = z + d / 2 + .3; k.box(w - .2, .4, .34, (0, y + .5 - h + .02 if i else y - h + .5, zz), 'wood.wd.A8713F', .03, seg=1, grid=99)
        import kit_street
        kit_street.leaves(k, [((x * .55, y - h + .85, zz), .3) for x in range(int(-w), int(w) + 1) if abs(x * .55) < w / 2 - .3], int(w * 90), .13, ['foliage.a.4E9646', 'foliage.b.7DB852'], random.Random(i), .8, .4)
    b(k, -3.5, 3.5, y, y + .4, -4.4, 1.8, 'plaster.sl.F1E9DC', .04)
@sm('city')
def TowerC(k):                                                  # round corner tower: 8 x 8, blue glass, a sky garden
    b(k, -3.8, 3.8, 0, 4.2, -3.8, 3.4, 'concrete.core.C9CBCA'); shopfront(k, 8, 3.85, 4.3, [(1, 'aw.D6336C', 'sg.B02A5B', 1), (1, 'aw.F2B705', 'sg.3B4A5A', 0)])
    def pr(r=1.6, s=4.0): return [(math.copysign(s - r, math.cos(a)) + math.cos(a) * r, math.copysign(s - r, math.sin(a)) + math.sin(a) * r) for a in [(i + .5) / 40 * 2 * PI for i in range(40)]]
    def tube(P, y0, y1, m, cap=True):
        n = len(P); V = [(x, y0, z) for x, z in P] + [(x, y1, z) for x, z in P]; F = [[i, i + n, (i + 1) % n + n, (i + 1) % n] for i in range(n)]
        if cap: F += [list(range(n)), list(range(2 * n - 1, n - 1, -1))]
        k.raw(V, F, m)
    P, Q = pr(), pr(1.7, 4.14)
    for y0, y1 in ((4.3, 13.6), (16.0, 29.6)):
        tube(P, y0, y1, 'gfac.r.7FBCF5'); n = round((y1 - y0) / 2.25)
        for j in range(n + 1): y = y0 + j * (y1 - y0) / n; tube(Q, y - .13, y + .13, WH)
        for i in range(0, 40, 2): x, z = P[i]; k.cyl(.04, .04, y1 - y0, (x * 1.008, (y0 + y1) / 2, z * 1.008), FR, 6, e=0)
    b(k, -2, 2, 13.6, 16, -2, 2, 'gfac.r.A5CBD0')
    for i in range(0, 40, 5): x, z = P[i]; k.cyl(.12, .12, 2.4, (x * .93, 14.8, z * .93), WH, 12)
    import kit_street; kit_street.leaves(k, [((x * .8, 14.3, z * .8), .55) for x, z in P[::3]], 900, .22, ['foliage.a.4E9646', 'foliage.b.7DB852'], random.Random(8), .8, .4)
    tube(pr(1.5, 3.2), 29.6, 30.8, WH); k.cyl(.05, .03, 3, (0, 32.2, 0), STEEL, 8)
@sm('city')
def LowD(k):                                                    # 9 x 8, three floors: glass, wood slats, a roof garden
    b(k, -4.4, 4.4, 0, 4.1, -4, 3.4, 'concrete.core.C9CBCA'); shopfront(k, 9, 3.85, 4.2, [(1, 'aw.E63946', 'sg.8C2F39', 1), (1.2, 'aw.3FA7D6', 'sg.235789', 1)])
    b(k, -4.5, 4.5, 4.2, 4.55, -4, 4.1, WH, .04); curtain(k, 8.6, 7.6, 4.55, 9.3, 1.45, 2.35, 'gfac.r.A6DDE6', .08, FR, .3, WH)
    for i in range(16): b(k, -4.3 + i * .16, -4.24 + i * .16, 4.6, 9.2, 3.85, 4.02, 'wood.sl.B47B48', .01)
    b(k, -4.6, 4.6, 9.3, 9.7, -4, 4.2, WH, .04); rail(k, 8.8, 7.8, 9.7)
@sm('city')
def Upper(k):                                                   # the floors above our shop: 1 wide unit = the shop's width / 10.4; hidden while the shop is open like a doll's house
    b(k, -5.2, 5.2, 0, .5, -3.3, 3.55, WH, .05, 2); curtain(k, 9.9, 6.4, .5, 7.3, 1.24, 2.26, 'gfac.r.93D3EA', .1, FR, .28, WH)
    for x in (-4.95, -2.47, 0, 2.47, 4.95): b(k, x - .06, x + .06, .5, 7.5, 3.2, 3.5, WH, .02)
    b(k, -5.2, 5.2, 7.3, 7.75, -3.3, 3.55, WH, .05, 2); rail(k, 9.9, 6.5, 7.75)
@sm('city')
def Far(k):                                                     # a plain far tower 6 x 6 x 20 for the skyline
    b(k, -3, 3, 0, 20, -3, 3, 'gfac.r.8FB6CC'); [b(k, -3.05, 3.05, y, y + .22, -3.05, 3.05, WH) for y in range(2, 21, 2)]
# ---------- cars: length along x, nose at +x, wheels are separate ----------
def loft(k, S, m, n=24, caps=True):
    """S: [(x, half width, y bottom, y top, roundness 2..6)]"""
    V = []; F = []
    for x, w, y0, y1, e in S:
        for i in range(n):
            a = i / n * 2 * PI; c, s = math.cos(a), math.sin(a); V.append((x, (y0 + y1) / 2 + math.copysign(abs(s) ** (2 / e), s) * (y1 - y0) / 2, math.copysign(abs(c) ** (2 / e), c) * w))
    for j in range(len(S) - 1):
        for i in range(n): p, q = j * n + i, j * n + (i + 1) % n; F.append([p, q, q + n, p + n])
    k.raw(V, F, m)
    if caps: k.raw(V[:n], [list(range(n - 1, -1, -1))], m); k.raw(V[-n:], [list(range(n))], m)
def smooth(S, sub=4):                                           # Catmull-Rom between the stations
    out = []
    for i in range(len(S) - 1):
        p0, p1, p2, p3 = S[max(0, i - 1)], S[i], S[i + 1], S[min(len(S) - 1, i + 2)]
        for j in range(sub): t = j / sub; out.append(tuple(.5 * (2 * b1 + (c - a) * t + (2 * a - 5 * b1 + 4 * c - d) * t * t + (3 * b1 - a - 3 * c + d) * t ** 3) for a, b1, c, d in zip(p0, p1, p2, p3)))
    return out + [S[-1]]
GL, PT, TRIM = 'cwin.glass.3A5566', 'china.body.FFFFFF', 'plastic.trim.2A2F35'
def car(k, L, W, body, cab, wheels, r, face=.62, roof=PT, stripe=None):
    loft(k, smooth(body), PT); S = smooth(cab); loft(k, S, GL)
    top = [(x, w * .97, y1 - (y1 - y0) * .2, y1 + .025, e) for x, w, y0, y1, e in S if y1 > max(q[3] for q in S) - .1]; loft(k, top, roof)
    hw = max(q[1] for q in cab); ym = min(q[2] for q in cab); yt = max(q[3] for q in cab)
    xs = [q[0] for q in cab]; mid = (xs[0] + xs[-1]) / 2 - .05
    for s in (-1, 1):
        b(k, mid - .05, mid + .05, ym, yt - .02, s * hw - .05, s * hw + .012, roof, .012)
        for wx in wheels:                                       # the arch: a dark well with a soft lip
            k.cyl(r * 1.2, r * 1.2, .3, (wx, r, s * (W / 2 - .142)), 'rubber.well.15181B', 18, (PI / 2, 0, 0)); k.ring(r * 1.2, .035, (wx, r, s * (W / 2 + .012)), TRIM, 20, 6, (PI / 2, 0, 0))
        k.box(.3, .05, .03, (mid - .32, body[len(body) // 2][3] * .8, s * (W / 2 + .012)), 'steel.h.D5DADF', .012, seg=2, grid=99); k.box(.3, .05, .03, (mid + .55, body[len(body) // 2][3] * .8, s * (W / 2 + .012)), 'steel.h.D5DADF', .012, seg=2, grid=99)
        k.ball(.1, (cab[-1][0] - .28, ym + .1, s * (W / 2 + .06)), PT, 10, (.7, .8, 1))
        k.lathe([(.0001, .05), (.1, .045), (.14, 0), (.15, -.05)], (L / 2 - .045, face, s * W * .31), 'lampon.head.FFFBEA', 14, (0, 0, -PI / 2)); k.ring(.15, .022, (L / 2 - .04, face, s * W * .31), 'steel.h.D5DADF', 16, 6, (0, 0, PI / 2))
        k.box(.05, .13, .26, (-L / 2 + .015, face + .02, s * W * .33), 'plastic.tail.8E1622', .03, seg=2, grid=99)
    k.box(.1, .16, W * .84, (L / 2 - .03, .3, 0), TRIM, .05, seg=2, grid=99); k.box(.1, .16, W * .84, (-L / 2 + .03, .3, 0), TRIM, .05, seg=2, grid=99)
    k.tube([(L / 2 + .005, face - .17 + .035 * abs(i) ** 2 / 4, i * .07) for i in range(-3, 4)], .016, TRIM, 8)                     # the little smile
    k.box(.02, .1, .34, (-L / 2 - .015, .42, 0), 'print.pl.F6D65B', .005, seg=1, grid=99)
    k.box(L * .82, .1, W * .86, (0, .2, 0), TRIM, .03, seg=1, grid=99)
    if stripe: [k.box(L * .62, .07, .012, (0, .52, s * (W / 2 + .006)), stripe, .004, seg=1, grid=99) for s in (-1, 1)]
def brake(k, L, W, y): [k.box(.05, .15, .28, (-L / 2 - .003, y + .02, s * W * .33), 'glow.red.FF2A1E', .03, seg=2, grid=99) for s in (-1, 1)]; k.box(.03, .04, .3, (-L / 2 + .3, y + .62, 0), 'glow.red.FF2A1E', .01, seg=1, grid=99) if y < .7 else None
@sm('city', False)
def CarMini(k): car(k, 2.75, 1.42, [(-1.36, .5, .28, .66, 3.2), (-1.28, .64, .2, .84, 3.6), (-.9, .71, .17, .92, 4), (0, .71, .16, .93, 4), (.75, .71, .17, .9, 4), (1.2, .65, .2, .8, 3.6), (1.36, .5, .28, .66, 3.2)], [(-1.22, .46, .8, 1.0, 3), (-1.02, .57, .78, 1.34, 3.4), (-.6, .62, .78, 1.5, 3.6), (.1, .62, .78, 1.5, 3.6), (.55, .57, .78, 1.3, 3.4), (.95, .46, .78, .9, 3)], (-.82, .82), .27)
@sm('city', False)
def BrakeMini(k): brake(k, 2.75, 1.42, .62)
@sm('city', False)
def CarSedan(k): car(k, 3.4, 1.5, [(-1.69, .54, .28, .66, 3.2), (-1.6, .68, .2, .84, 3.8), (-1.1, .75, .17, .9, 4.2), (0, .75, .16, .9, 4.2), (1.0, .75, .17, .85, 4.2), (1.55, .69, .2, .74, 3.8), (1.69, .54, .28, .62, 3.2)], [(-1.25, .48, .78, .92, 3), (-.9, .6, .76, 1.3, 3.4), (-.4, .65, .76, 1.44, 3.8), (.25, .65, .76, 1.42, 3.8), (.7, .59, .76, 1.18, 3.4), (1.05, .48, .76, .86, 3)], (-1.05, 1.05), .29, .58)
@sm('city', False)
def BrakeSedan(k): brake(k, 3.4, 1.5, .58)
@sm('city', False)
def TaxiSign(k): k.box(.34, .2, .62, (-.08, 1.56, 0), 'lampon.tx.FFF1B8', .05, seg=2, grid=99); [k.box(3.0, .06, .012, (0, .6, s * .757), 'paint.ck.20242A', .003, seg=1, grid=99) for s in (-1, 1)]
@sm('city', False)
def CarVan(k): car(k, 3.6, 1.62, [(-1.79, .66, .26, 1.7, 5), (-1.74, .77, .2, 1.95, 6), (-1.2, .81, .17, 2.02, 6), (.35, .81, .17, 2.0, 6), (.8, .81, .17, 1.55, 5), (1.2, .8, .17, 1.05, 4.6), (1.66, .74, .2, .86, 4), (1.79, .58, .28, .7, 3.4)], [(.32, .74, 1.05, 1.86, 5), (.62, .74, 1.02, 1.83, 5), (.92, .7, 1.0, 1.55, 4), (1.3, .6, .95, 1.06, 3)], (-1.1, 1.12), .31, .62, stripe='paint.st.F97316')
@sm('city', False)
def BrakeVan(k): brake(k, 3.6, 1.62, .72)
@sm('city', False)
def CarBus(k):                                                  # a small city bus
    L, W = 6.4, 1.9; loft(k, smooth([(-3.19, .8, .3, 2.34, 7), (-3.12, .92, .23, 2.47, 8), (-2.4, .95, .2, 2.52, 8), (2.4, .95, .2, 2.52, 8), (3.1, .92, .23, 2.47, 8), (3.19, .82, .3, 2.34, 7)]), PT)
    for s in (-1, 1):
        b(k, -2.95, 2.85, 1.12, 2.08, s * .968 - .012, s * .968 + .012, GL, .01)
        for i in range(7): x = -2.95 + i * 5.8 / 6; b(k, x - .03, x + .03, 1.1, 2.1, s * .972 - .015, s * .972 + .015, TRIM)
        b(k, -3.0, 3.0, .74, .86, s * .966 - .01, s * .966 + .014, 'paint.st.FFFFFF', .004)
        for wx in (-1.95, 1.95): k.cyl(.44, .44, .3, (wx, .37, s * .808), 'rubber.well.15181B', 18, (PI / 2, 0, 0)); k.ring(.44, .035, (wx, .37, s * .965), TRIM, 20, 6, (PI / 2, 0, 0))
        k.lathe([(.0001, .05), (.1, .045), (.14, 0), (.15, -.05)], (3.16, .68, s * .62), 'lampon.head.FFFBEA', 14, (0, 0, -PI / 2)); k.box(.05, .3, .16, (-3.18, .8, s * .66), 'plastic.tail.8E1622', .03, seg=2, grid=99); k.ball(.11, (3.05, 1.5, s * 1.08), TRIM, 14, (.6, 1.4, .8))
    for x in (1.15, -.75): b(k, x - .5, x + .5, .32, 2.08, -.992, -.965, GL, .01); [b(k, q - .03, q + .03, .3, 2.1, -1.0, -.97, TRIM) for q in (x - .5, x, x + .5)]     # doors on the pavement side (right of the nose)
    k.box(.06, .98, 1.5, (3.185, 1.56, 0), GL, .02, seg=2, grid=99); k.box(.05, .26, 1.2, (3.17, 2.2, 0), 'lampon.dest.FFD98A', .02, seg=1, grid=99); k.box(.05, .8, 1.4, (-3.19, 1.65, 0), GL, .02, seg=2, grid=99)
    k.box(.1, .2, 1.6, (3.16, .38, 0), TRIM, .06, seg=2, grid=99); k.box(.1, .2, 1.6, (-3.16, .38, 0), TRIM, .06, seg=2, grid=99); k.tube([(3.2, .5 + .03 * i * i / 4, i * .09) for i in range(-3, 4)], .018, TRIM, 8); k.box(3.0, .16, 1.2, (-.4, 2.58, 0), 'paint.ac.E6E9EA', .06, seg=2, grid=99)
@sm('city', False)
def BrakeBus(k): [k.box(.05, .32, .18, (-3.2, .8, s * .66), 'glow.red.FF2A1E', .03, seg=2, grid=99) for s in (-1, 1)]
@sm('city', False)
def Wheel(k):                                                   # radius 1 (scaled), axle along z, .55 wide
    k.lathe([(.62, -.27), (.9, -.27), (1.0, -.18), (1.0, .18), (.9, .27), (.62, .27)], (0, 0, 0), 'rubber.tyre.1F2226', 24, (PI / 2, 0, 0), cap=False)
    for s in (-1, 1):
        k.lathe([(.0001, .2), (.62, .2), (.64, .26)], (0, 0, 0), 'steel.rim.D9DEE2', 18, (s * PI / 2, 0, 0), cap=False); k.lathe([(.16, .2), (.15, .27), (.0001, .285)], (0, 0, 0), 'steel.rim.D9DEE2', 12, (s * PI / 2, 0, 0))
        for i in range(5): a = i / 5 * 2 * PI; k.box(.42, .13, .06, (math.cos(a) * .36, math.sin(a) * .36, s * .225), 'steel.rim.F1F4F6', 0, (0, 0, a), seg=1, grid=99); k.box(.2, .1, .03, (math.cos(a + .63) * .46, math.sin(a + .63) * .46, s * .205), 'plastic.hole.30363C', 0, (0, 0, a + .63), seg=1, grid=99)
# ---------- street ----------
@sm('city')
def LampLed(k):                                                 # modern lamp, 4.4 high, the arm points to +z
    k.lathe([(.12, 0), (.12, .05), (.075, .08), (.07, .9), (.045, 1.0), (.04, 4.0)], (0, 0, 0), DK, 20); k.tube([(0, 3.95, 0), (0, 4.2, .05), (0, 4.36, .25), (0, 4.4, .7), (0, 4.4, 1.25)], .035, DK, 10); k.box(.17, .05, .62, (0, 4.38, 1.15), DK, .02, seg=2, grid=99); k.box(.12, .02, .5, (0, 4.35, 1.17), 'opal.l.FFF6DC', .005, seg=1, grid=99)
    pass
@sm('city')
def Signal(k):                                                  # traffic light, 3.2 high, lamps look to +z; the lit lamp is drawn by the game
    k.lathe([(.1, 0), (.1, .05), (.05, .08), (.045, 3.1)], (0, 0, 0), DK, 16); k.box(.34, .96, .24, (0, 2.6, .12), 'plastic.box.1C2024', .06, seg=3, grid=99)
    for i, c in enumerate(('5A1512', '5C4210', '123F22')): k.lathe([(.0001, .015), (.09, .01), (.11, 0)], (0, 2.9 - i * .3, .245), 'china.l%d.%s' % (i, c), 20, (PI / 2, 0, 0)); k.sheet(lambda u, v: (math.cos(PI * u) * .13, 2.9 - i * .3 + math.sin(PI * u) * .13, .24 + v * .13), 12, 1, 'plastic.box.1C2024', .012)
@sm('city')
def Shelter(k):                                                 # bus stop 3.2 x 1.2, open to +z
    for x in (-1.5, 1.5):
        for z in (-.5, .45): b(k, x - .035, x + .035, 0, 2.45, z - .035, z + .035, FR)
    k.box(3.3, .1, 1.35, (0, 2.5, .05), WH, .04, seg=2, grid=99); b(k, -1.46, 1.46, .3, 2.3, -.52, -.5, 'gthin.p.CFE6E8'); b(k, -1.5, -1.48, .3, 2.3, -.45, .4, 'gthin.p.CFE6E8'); k.box(1.5, .06, .36, (-.4, .5, -.25), 'wood.b.B98254', .02, seg=1, grid=99); [b(k, x - .03, x + .03, 0, .48, -.3, -.2, FR) for x in (-1, .2)]
    k.box(.1, 1.7, .95, (1.5, 1.25, -.02), FR, .03, seg=2, grid=99); [b(k, 1.5 + s * .055 - .004, 1.5 + s * .055 + .004, .5, 2.0, -.42, .38, 'lampon.ad%d.%s' % (s + 1, 'FFC857' if s > 0 else '8FD3C8')) for s in (-1, 1)]
@sm('city')
def PlanterBox(k):                                              # 2.2 x .6 modern planter with grasses and flowers
    k.box(2.2, .5, .62, (0, .25, 0), 'concrete.pl.DAD8D2', .04, seg=2, grid=99); k.box(2.06, .03, .48, (0, .49, 0), 'asphalt.soil.3B2A1E', 0, seg=1, grid=99); import kit_street
    R = random.Random(4); kit_street.leaves(k, [((x * .3, .68, R.uniform(-.06, .06)), .24) for x in range(-3, 4)], 320, .15, ['foliage.a.4E9646', 'foliage.b.86BE56'], R, .8, .3)
    for i in range(20): x, z = R.uniform(-1, 1), R.uniform(-.2, .24); y = R.uniform(.78, .98); k.tube([(x, .5, z), (x, y, z)], .006, 'leaf.stem.5E8F43', 4); k.ball(.045, (x, y, z), 'velvet.fl%d.%s' % (i % 3, ('FF8FA3', 'FFD166', 'FFFFFF')[i % 3]), 8, (1, .6, 1))
@sm('city')
def Rack2(k):                                                   # bicycle stands with a small bicycle
    for i in range(3): x = -.6 + i * .6; k.tube([(x, 0, -.3), (x, .62, -.3), (x, .72, -.2), (x, .72, .2), (x, .62, .3), (x, 0, .3)], .022, STEEL, 8)
    for z in (-.42, .42): k.ring(.29, .022, (-.45, .3, z), 'rubber.t.23262A', 28, 6, (0, 0, PI / 2)); k.ring(.26, .01, (-.45, .3, z), STEEL, 24, 5, (0, 0, PI / 2))
    C = 'china.bike.3FB8AF'; x = -.45; [k.tube(P, .02, C, 8) for P in ([(x, .3, -.42), (x, .36, 0), (x, .72, .26), (x, .3, .42)], [(x, .36, 0), (x, .74, -.14), (x, .3, -.42)], [(x, .68, -.12), (x, .7, .25)])]; k.box(.1, .05, .2, (x, .78, -.15), 'leather.s.6B4630', .02, seg=2, grid=99); k.tube([(x - .2, .9, .2), (x, .86, .3), (x + .2, .9, .2)], .014, DK, 6); k.tube([(x, .72, .26), (x, .86, .3)], .016, C, 6)
# ---------- the way to the warehouse and the loading bay ----------
@sm('city', False)
def AwnBay(k):                                                  # one bay of our shop's shade, 1 wide, sticks out to +z; colour a
    awning(k, -.5, .5, 0, 0, 'a.2A9D8F', 1.15, .46, 1)
@sm('city', False)
def SwingLeaf(k):                                               # one leaf of the double swing door: hinge at x = 0, .72 wide, 2.5 high, a round window
    n = 32; o, w, h = [], .72, 2.5; cx, cy, r = .36, 1.72, .19
    for s in (-1, 1):                                           # a plate with a round hole
        ring = [(cx + math.cos(a) * r, cy + math.sin(a) * r) for a in [i / n * 2 * PI for i in range(n)]]; out = []
        for a in [i / n * 2 * PI for i in range(n)]:
            c, d = math.cos(a), math.sin(a); t = min((w - cx) / c if c > 1e-6 else cx / -c if c < -1e-6 else 9, (h - cy) / d if d > 1e-6 else cy / -d if d < -1e-6 else 9); out.append((cx + c * t, cy + d * t))
        V = [(x, y, s * .03) for x, y in ring + out]; F = [[i, (i + 1) % n, (i + 1) % n + n, i + n] for i in range(n)]; k.raw(V, [f[::-1] for f in F] if s > 0 else F, 'paint.a.2A9D8F')
    for x in (0, w): b(k, x - .012, x + .012, 0, h, -.032, .032, STEEL)
    for y in (0, h): b(k, 0, w, y - .012, y + .012, -.032, .032, STEEL)
    k.ring(r, .03, (cx, cy, 0), STEEL, 32, 8, (PI / 2, 0, 0)); [b(k, .02, w - .02, .04, .5, s * .034 - .006, s * .034 + .006, STEEL, .002) for s in (-1, 1)]; [b(k, .5, .64, 1.0, 1.35, s * .036 - .006, s * .036 + .006, STEEL, .003) for s in (-1, 1)]; k.cyl(r, r, .01, (cx, cy, 0), 'gthin.p.D9ECEE', 32, (PI / 2, 0, 0))
@sm('city')
def Lockers(k):                                                 # 1.5 x 2 x .45 staff lockers
    for i, c in enumerate(('F4A261', '2A9D8F', '5B8DEF', 'E9C46A')):
        x = -.56 + i * .375; k.box(.365, 1.9, .42, (x, 1.03, 0), 'paint.l%d.%s' % (i, c), .02, seg=2, grid=99); k.box(.32, 1.8, .012, (x, 1.03, .214), 'paint.l%d.%s' % (i, c), .01, seg=2, grid=99); k.cyl(.02, .02, .04, (x + .11, 1.0, .235), STEEL, 10, (PI / 2, 0, 0)); [b(k, x - .1, x + .1, 1.7 - j * .05, 1.715 - j * .05, .218, .226, DK) for j in range(4)]
    b(k, -.75, .75, 0, .09, -.2, .2, DK)
@sm('city')
def DockCanopy(k):                                              # the roof over the loading door, 3.6 wide, sticks out to +z
    k.box(3.8, .14, 1.5, (0, 0, .75), 'plastic.cn.4A545F', .03, seg=2, grid=99); k.box(3.82, .24, .05, (0, 0, 1.5), 'paint.cy.F2A93B', .01, seg=1, grid=99); [k.tube([(x, .9, .04), (x, .08, 1.35)], .025, STEEL, 8) for x in (-1.7, 1.7)]; k.box(1.6, .03, .1, (0, -.08, .8), 'opal.l.FFF6DC', .01, seg=1, grid=99)
@sm('city')
def DockBase(k):                                                # rubber bumpers and yellow guides on the ground
    for s in (-1, 1): k.box(.2, .55, .14, (s * 1.25, .5, .07), 'rubber.bm.1B1D20', .03, seg=2, grid=99); k.tube([(s * 1.55, .13, .1), (s * 1.55, .13, 2.6), (s * 1.75, .13, 3.0)], .1, 'paint.y.F2B632', 12)
@sm('city')
def Cone(k): k.box(.42, .04, .42, (0, .02, 0), 'rubber.b.E4572E', .015, seg=1, grid=99); k.lathe([(.15, .04), (.09, .28)], (0, 0, 0), 'plastic.c.F2682F', 24, cap=False); k.lathe([(.09, .28), (.07, .38)], (0, 0, 0), 'plastic.c2.F8F8F5', 24, cap=False); k.lathe([(.07, .38), (.035, .55), (.0001, .56)], (0, 0, 0), 'plastic.c.F2682F', 24)
if __name__ == '__main__': import kit; build('city', sys.argv[1:] or None)
