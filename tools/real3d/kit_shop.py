from kit import *
STEEL, BRASS, BLK = 'steel.steel.B9BDC2', 'steel.brass.C49A4A', 'plastic.black.26292E'
def pull(k, x, y, z, w=.16): k.tube([(x - w / 2, y, z), (x - w / 2, y, z + .035), (x - w / 2 + .02, y, z + .045), (x + w / 2 - .02, y, z + .045), (x + w / 2, y, z + .035), (x + w / 2, y, z)], .008, BRASS, 8)
def panel(k, w, h, at, fr, inn, ry=0, t=.05, b=.07):          # a frame-and-panel door
    k.push(at, ry)
    for x in (-1, 1): k.box(b, h, t, (x * (w - b) / 2, 0, 0), fr, .008)
    for y in (-1, 1): k.box(w - 2 * b, b, t, (0, y * (h - b) / 2, 0), fr, .008)
    k.box(w - 2 * b + .01, h - 2 * b + .01, t * .35, (0, 0, -t * .2), inn, .003); k.box(w - 3.4 * b, h - 3.4 * b, t * .5, (0, 0, -t * .12), inn, .014); k.pop()
def shelfboard(k, w, d, at, m, ry=0, rail=True):
    k.push(at, ry); k.box(w, .055, d, (0, 0, 0), m, .012)
    if rail: k.box(w, .075, .022, (0, .0, d / 2 + .004), m, .006); k.box(w, .02, .012, (0, .03, d / 2 + .02), STEEL, .003)
    k.pop()
@sm('shop', False)
def WallShelf(k):                                               # boards at y 1.5 and 2.6 on iron brackets, 4.6 wide
    for y in (1.5, 2.6): k.box(4.6, .075, .7, (0, y + .03, 0), 'wood.plank.D69A5A', .012); k.box(4.6, .05, .03, (0, y - .02, .325), 'wood.frame.8A5527', .006); k.box(4.6, .1, .03, (0, y + .1, -.33), 'wood.frame.8A5527', .008)
    for x in (-2.25, 2.25):
        k.box(.09, 1.3, .6, (x, 2.05, -.04), 'wood.frame.8A5527', .014)
        for z in (-.18, .1): k.box(.105, .5, .16, (x, 2.05, z), 'wood.plank.D69A5A', .01)
    for x in (-1.5, -.75, 0, .75, 1.5):
        k.box(.035, 1.35, .02, (x, 2.05, -.345), 'metal.iron.3A3D42', .004)
        for y in (1.47, 2.57):
            k.box(.035, .02, .6, (x, y - .005, -.05), 'metal.iron.3A3D42', .004); k.tube([(x, y - .02, .2), (x, y - .09, .05), (x, y - .2, -.16), (x, y - .27, -.33)], .012, 'metal.iron.3A3D42', 8)
@sm('shop')
def SideCab(k):                                                 # open cabinet, front to +x, 2.6 long along z
    F, L = 'wood.frame.8A5527', 'wood.light.E8B57A'
    for i in range(13): k.box(.03, 2.2, .196, (-.36, 1.2, -1.2 + i * .2), F, .008)
    for z in (-1.3, 1.3):
        k.box(.8, 2.25, .045, (0, 1.2, z), F, .008); s = 1 if z > 0 else -1
        for x in (-.36, .36): k.box(.09, 2.25, .03, (x, 1.2, z + s * .03), F, .006)
        for y in (.17, 1.2, 2.26): k.box(.64, .1, .03, (0, y, z + s * .03), F, .006)
    k.box(.8, .07, 2.6, (0, .42, 0), F, .01); k.box(.74, .32, 2.6, (-.03, .22, 0), F, .01); k.box(.7, .07, 2.5, (-.05, .035, 0), 'wood.frame.8A5527', .01)
    for i in range(3): panel(k, .82, .28, (.36, .22, -.85 + i * .85), L, F, PI / 2, .04, .05); pull(k.push((.36, .22, -.85 + i * .85), PI / 2), 0, .05, .02); k.pop()
    k.box(.92, .05, 2.76, (0, 2.36, 0), F, .014); k.box(.88, .06, 2.7, (0, 2.31, 0), L, .02)
    for y in (.55, 1.25, 1.95): k.box(.88, .05, 2.54, (.05, y + .075, 0), L, .008); k.box(.03, .09, 2.56, (.49, y + .055, 0), L, .008); k.box(.012, .018, 2.54, (.508, y + .087, 0), STEEL, .003)
@sm('shop')
def Counter(k):                                                 # 2.6 x 1.0, the customers' side to +z (z centre .25), top at 1.23
    Bd, F, L = 'wood.body.A86A31', 'wood.frame.8A5527', 'wood.light.E8B57A'
    k.box(2.56, 1.0, .94, (0, .62, .25), Bd, .012); k.box(2.46, .12, .88, (0, .06, .25), 'metal.kick.7C8086', .006)
    for x in (-.84, 0, .84): panel(k, .78, .84, (x, .63, .735), L, Bd, 0, .05, .085)
    for x in (-1.29, 1.29):
        for z in (-.2, .7): k.box(.09, 1.02, .09, (x, .62, z), F, .012)
        k.push((x * 1.0, .63, .25), PI / 2 if x > 0 else -PI / 2); panel(k, .8, .84, (0, 0, .015), L, Bd, 0, .04, .08); k.pop()
    k.box(2.7, .05, 1.05, (0, 1.115, .25), F, .016); k.box(2.84, .085, 1.17, (0, 1.185, .25), L, .026, seg=3)
    k.box(2.84, .012, .02, (0, 1.15, .84), BRASS, .003); k.tube([(-1.2, .2, .86), (1.2, .2, .86)], .022, BRASS, 12)
    for x in (-1.1, 0, 1.1): k.tube([(x, .2, .86), (x, .2, .76)], .014, BRASS, 8)
@sm('shop', False)
def Register(k):                                                # a modern till: drawer, screen on a stand, printer, card machine; stands on y 0, customers at +z
    D, G = 'plastic.dark.2B2F36', 'plastic.grey.8D939B'
    k.box(.62, .13, .52, (0, .065, 0), D, .014); k.box(.56, .085, .02, (0, .062, -.262), G, .006); k.cyl(.012, .012, .02, (0, .062, -.278), STEEL, 12, (PI / 2, 0, 0))
    k.box(.2, .02, .16, (-.06, .14, -.02), D, .006); k.tube([(-.06, .14, .02), (-.06, .22, .03), (-.06, .3, 0)], .024, STEEL, 12)
    k.push((-.06, .37, -.02), 0, 1, .32); k.box(.46, .32, .035, (0, 0, 0), D, .012); k.box(.42, .28, .006, (0, 0, -.018), 'glow.screen.9FF2D0', .001, seg=1); k.pop()
    k.push((-.06, .37, .06), 0, 1, -.25); k.box(.24, .12, .03, (0, .03, .0), D, .01); k.box(.21, .09, .004, (0, .03, .0165), 'glow.screen.9FF2D0', .001, seg=1); k.pop()
    k.box(.18, .16, .2, (.2, .21, -.04), G, .03, seg=3); k.box(.12, .006, .05, (.2, .291, -.02), D, .002); k.sheet(lambda u, v: (.15 + u * .1, .29 + math.sin(v * 1.3) * .1, -.02 + v * v * .05), 3, 8, 'print.paper.F2F0EA', .001)
    k.push((.2, .15, .23), .1, 1, .3); k.box(.1, .035, .17, (0, 0, 0), D, .012); k.box(.075, .004, .055, (0, .018, -.045), 'glow.screen.9FF2D0', .001, seg=1)
    for i in range(12): k.box(.017, .008, .013, (-.022 + i % 3 * .022, .02, .0 + i // 3 * .019), G, .003, seg=1)
    k.pop()
@sm('shop')
def Island(k):                                                  # double sided gondola 2.7 x 1.15, shelves both sides (.58 and 1.18), top 1.9
    F, L, P = 'wood.frame.8A5527', 'wood.light.E8B57A', 'wood.plank.D69A5A'
    k.box(2.58, .2, 1.06, (0, .13, 0), F, .012); k.box(2.5, .06, .98, (0, .03, 0), 'metal.kick.7C8086', .004)
    for i in range(12): k.box(.206, 1.6, .05, (-1.135 + i * .2065, 1.03, 0), 'wood.body.A86A31', .006)
    k.box(2.72, .07, 1.17, (0, 1.875, 0), P, .02); k.box(2.62, .05, 1.08, (0, 1.82, 0), F, .012)
    for x in (-1.29, 1.29):
        k.box(.055, 1.6, 1.08, (x, 1.03, 0), F, .01); s = 1 if x > 0 else -1; k.push((x + s * .03, 1.0, 0), s * PI / 2); panel(k, .94, 1.4, (0, 0, .01), L, F, 0, .035, .09); k.pop()
    for y in (.55, 1.15):
        for s in (-1, 1):
            k.box(2.5, .045, .48, (0, y, s * .29), L, .008); k.box(2.5, .08, .025, (0, y - .01, s * .54), L, .006)
            for x in (-.85, 0, .85): k.box(.02, .1, .3, (x, y - .06, s * .2), 'metal.iron.3A3D42', .003)
@sm('shop')
def Fridge(k):                                                  # drinks fridge 1.3 x .9 x 2.5
    W, S = 'paint.white.EEF1F3', 'metal.wire.A9AFB6'
    k.box(1.3, 2.3, .06, (0, 1.17, -.42), W, .01); k.box(1.3, .3, .88, (0, .17, 0), W, .02)
    for x in (-.61, .61): k.box(.07, 2.05, .88, (x, 1.25, 0), W, .012)
    k.box(1.32, .4, .92, (0, 2.36, 0), 'paint.head.C8303C', .035, seg=3); k.box(1.14, .03, .04, (0, 2.13, .36), 'glow.led.E8F6FF', .004, seg=1)
    k.box(1.1, 1.9, .012, (0, 1.24, -.385), 'glow.back.B9DCE8', .002, seg=1)
    for x in (-.56, .56): k.box(.018, 1.8, .02, (x, 1.22, .36), 'glow.led.E8F6FF', .003, seg=1)
    for i in range(9): k.box(.9, .012, .02, (0, .08 + i * .022, .441), BLK, .003, seg=1)
    for y in (.35, .95, 1.55):
        k.box(1.13, .02, .02, (0, y, .36), S, .004); k.box(1.13, .02, .02, (0, y, -.33), S, .004)
        for i in range(22): k.tube([(-.54 + i * .0515, y, -.33), (-.54 + i * .0515, y, .36)], .005, S, 6)
        k.box(1.13, .05, .012, (0, y - .015, .38), 'plastic.rail.DDE3E8', .003)
    for x in (-.5, .5):
        for z in (-.32, .32): k.cyl(.03, .035, .04, (x, .02, z), BLK, 12)
@sm('shop', False)
def FridgeDoor(k):                                              # the open glass door's frame, hinge at x 0, 1.2 wide
    for x in (.03, 1.13): k.box(.05, 1.86, .035, (x, 0, 0), 'metal.alu.C3C8CD', .008)
    for y in (-.905, .905): k.box(1.15, .05, .035, (.58, y, 0), 'metal.alu.C3C8CD', .008)
    k.tube([(1.08, -.3, .02), (1.08, -.3, .07), (1.08, .3, .07), (1.08, .3, .02)], .014, STEEL, 10)
@sm('shop')
def Stand(k):                                                   # market stall 1.9 x 1.0; crates on top, posts for the awning
    Bd, F, L = 'wood.body.A86A31', 'wood.frame.8A5527', 'wood.light.E8B57A'
    for x in (-.86, .86):
        for z in (-.4, .4): k.box(.08, .8, .08, (x, .4, z), F, .01)
    for i in range(5): k.box(1.7, .13, .03, (0, .12 + i * .15, .42), Bd, .008); 
    for x in (-.88, .88):
        for i in range(5): k.box(.03, .13, .78, (x, .12 + i * .15, 0), Bd, .008)
    for i in range(6): k.box(1.92, .045, .16, (0, .85, -.42 + i * .168), L, .008)
    k.box(1.8, .42, .03, (0, 1.06, -.045), F, .008); k.box(1.84, .045, .44, (0, 1.285, -.25), L, .008); k.box(1.8, .42, .03, (0, 1.06, -.46), F, .008)
    for x in (-.89, .89): k.box(.035, .42, .4, (x, 1.06, -.25), F, .008); k.lathe([(.034, .87), (.034, .92), (.024, .94), (.024, 2.05), (.034, 2.07), (.034, 2.1), (.02, 2.13)], (x * .99, 0, -.45), F, 14); k.tube([(x * .99, 1.75, -.45), (x * .99, 1.95, -.2), (x * .99, 1.98, .02)], .014, 'metal.iron.3A3D42', 8)
@sm('shop', False)
def AwningCloth(k):                                             # one stripe of an awning: 1 wide, 1 deep, slopes to +z, scalloped front
    k.sheet(lambda u, v: ((u - .5), -.34 * v - .035 * math.sin(v * PI) - .008 * math.cos((u - .5) * 2 * PI), v), 6, 8, 'linen.a.FFFFFF', .008)
    k.sheet(lambda u, v: ((u - .5), -.34 - v * (.1 + .09 * math.sin(u * PI) ** .7), 1.0 + .012 * math.sin(u * PI * 2) * v), 10, 4, 'linen.a.FFFFFF', .008)
@sm('shop')
def Basket(k):                                                  # wicker basket r .5, h .62
    W = 'wood.wicker.B98A50'; N = 40
    k.lathe([(.36, .04), (.4, .06), (.42, .2), (.45, .4), (.47, .58), (.45, .58), (.42, .4), (.39, .2), (.36, .08)], (0, 0, 0), 'wood.wickerin.8A6236', 40)
    for j in range(15):
        y = .05 + j * .037; R = .405 + .075 * (y / .6); k.tube([(math.cos(i / N * 2 * PI) * (R + (.014 if (i + j) % 2 else -.006)), y, math.sin(i / N * 2 * PI) * (R + (.014 if (i + j) % 2 else -.006))) for i in range(N)], .016, W, 6, True)
    for s in (0, PI): k.tube([(math.cos(i / 48 * 2 * PI) * .485 + math.cos(i * .9 + s) * .02 * math.cos(i / 48 * 2 * PI), .62 + math.sin(i * .9 + s) * .02, math.sin(i / 48 * 2 * PI) * .485) for i in range(48)], .022, W, 7, True)
    k.box(.05, .012, .05, (0, .7, -.42), STEEL, .002); k.tube([(0, .55, -.42), (0, 1.32, -.42)], .012, 'steel.steel.B9BDC2', 10)
@sm('shop')
def Counter2(k):
    Bd, F, L = 'wood.body.A86A31', 'wood.frame.8A5527', 'wood.light.E8B57A'
    k.box(1.98, .95, .64, (0, .57, .1), Bd, .012); k.box(1.9, .1, .58, (0, .05, .1), 'metal.kick.7C8086', .005)
    for x in (-.5, .5): panel(k, .94, .8, (x, .58, .44), L, Bd, 0, .045, .08)
    for x in (-1.0, 1.0): k.box(.07, .98, .7, (x, .57, .1), F, .012)
    k.box(2.06, .04, .76, (0, 1.06, .1), F, .012); k.box(2.17, .075, .87, (0, 1.115, .1), L, .022, seg=3); k.tube([(.8, 1.15, .3), (.8, 1.82, .3)], .012, STEEL, 10); k.cyl(.07, .07, .015, (.8, 1.16, .3), STEEL, 20)
@sm('shop')
def DogHouse(k):                                                # planks, shingles, a round-topped door; 1.4 x 1.2, front +z
    W, R = 'paint.wall.E9C46A', 'roof.top.C8303C'
    for i in range(8):
        for x in (-1, 1): k.box(.03, .135, 1.14, (x * .665, .12 + i * .138, 0), W, .008)
        k.box(1.3, .135, .03, (0, .12 + i * .138, -.56), W, .008)
        y = .12 + i * .138
        if y > .82: k.box(1.3, .135, .03, (0, y, .56), W, .008)
        else:
            for x in (-1, 1): k.box(.36, .135, .03, (x * .475, y, .56), W, .008)
    k.box(.62, .72, .02, (0, .42, .4), 'plastic.dark.1E1712', .01); arch = [(-.27, 0)] + [(-.27 + .27 * (1 - math.cos(a * PI / 12)), .5 + .27 * math.sin(a * PI / 12)) for a in range(13)] + [(.27, 0)]
    k.tube([(x, y + .05, .585) for x, y in arch], .028, 'wood.trim.F3EBDD', 8)
    for x in (-1, 1):
        for z in (-1, 1): k.box(.07, 1.16, .07, (x * .67, .6, z * .565), 'wood.trim.F3EBDD', .01)
    for s in (-1, 1):
        k.extr([(-.6, 0), (.6, 0), (0, .5)], .03, (s * .665, 1.17, 0), W, (0, PI / 2, 0), .006)
        for j in range(6):
            for i in range(9 + j % 2): x = -.76 + (i + (0 if j % 2 else .5)) * .169; a = math.atan2(.5, .6); q = .08 + j * .125; k.box(.16, .02, .17, (x, 1.215 + (.64 - q) * math.sin(a) - .03, s * (q) * math.cos(a) * 1.02), R, .006, (s * a - s * -.05, 0, 0), seg=1)
    k.tube([(-.8, 1.66, 0), (.8, 1.66, 0)], .035, R, 10); k.box(1.5, .05, 1.3, (0, .03, 0), 'wood.trim.8A5527', .01)
    k.lathe([(.2, 0), (.24, .02), (.22, .1), (.2, .1), (.17, .035), (.0001, .03)], (.42, .02, .95), 'china.bowl.3E78B8', 28); k.box(.8, .035, .4, (-.18, .03, .85), 'carpet.mat.7B4FC0', .012)
@sm('shop')
def PetBed(k):                                                  # a stuffed round bed, r .6
    A = 'velvet.a.6F78D8'; N = 48
    k.lathe([(.5, 0), (.56, .03), (.5, .1), (.4, .14), (.2, .155), (.0001, .15)], (0, 0, 0), 'carpet.in.F1E9DC', 40)
    k.tube([(math.cos(i / N * 2 * PI) * .5, .16 + (.02 * math.sin(i / N * 2 * PI * 9)) - (.07 if 9 < i < 15 else .035 if i in (8, 9, 15, 16) else 0), math.sin(i / N * 2 * PI) * .5) for i in range(N)], .13, A, 14, True)
@sm('shop')
def Hutch(k):                                                   # rabbit hutch .9 x .7
    W = 'wood.body.C98F55'
    for x in (-.42, .42):
        for z in (-.32, .32): k.box(.05, .62, .05, (x, .31, z), W, .008)
    k.box(.88, .04, .68, (0, .12, 0), W, .008); k.box(.84, .4, .02, (0, .33, -.32), W, .006); k.box(.4, .4, .025, (-.22, .33, .32), W, .008); [k.box(.02, .4, .62, (x, .33, 0), W, .006) for x in (-.42, .42)]; k.push((0, .6, 0), 0, 1, .1); k.box(1.02, .04, .86, (0, 0, 0), 'roof.top.6E7B85', .012); k.pop()
    for i in range(11): k.tube([(-.01 + i * .042, .14, .32), (-.01 + i * .042, .52, .32)], .005, STEEL, 6)
    for i in range(8): k.tube([(-.01, .16 + i * .05, .32), (.41, .16 + i * .05, .32)], .005, STEEL, 6)
    for i in range(30): a = i * 2.4; k.tube([(.2 + math.cos(a) * .12, .15, math.sin(a) * .16), (.2 + math.cos(a + 1) * .15, .17 + i % 3 * .012, math.sin(a + 1) * .2)], .004, 'wood.straw.DDBE6A', 4)
@sm('shop')
def Pond(k):
    k.lathe([(.5, 0), (.55, .03), (.56, .08), (.52, .1), (.47, .09), (.45, .05), (.0001, .045)], (0, 0, 0), 'concrete.a.9AA39F', 40); k.cyl(.45, .45, .012, (0, .075, 0), 'china.water.4C9BB0', 40, e=.002)
    for i in range(16): a = i / 16 * 2 * PI + .1 * (i % 3); r = .07 + .025 * (i * 7 % 3); k.ball(r, (math.cos(a) * .52, .07, math.sin(a) * .52), 'concrete.a.9AA39F' if i % 2 else 'concrete.b.B6B0A4', 12, (1.2, .7, 1))
@sm('shop', False)
def Pendant(k):                                                 # hanging lamp: shade r .3, opens down, origin at the rim
    k.lathe([(.3, 0), (.305, .012), (.29, .1), (.24, .19), (.15, .26), (.07, .3), (.07, .36), (.045, .38)], (0, 0, 0), 'metal.shade.2F3E66', 40, cap=False); k.lathe([(.035, .37), (.062, .355), (.06, .295), (.142, .25), (.232, .183), (.282, .096), (.294, .012), (.3, 0)], (0, 0, 0), 'paint.inner.F3EEE2', 40, cap=False)
    k.ball(.085, (0, .1, 0), 'glow.bulb.FFE2A0', 18, (1, 1.15, 1)); k.cyl(.035, .03, .1, (0, .24, 0), BRASS, 16); k.cyl(.02, .03, .06, (0, .41, 0), BRASS, 14); k.tube([(0, .43, 0), (0, 2.1, 0)], .007, BLK, 6)
@sm('shop', False)
def DoorLeaf(k):                                                # panelled door 1.28 x 2.4, hinge at x 0, goes to -x, y 0 = foot
    C = 'paint.a.14B8A6'
    for x in (-.07, -1.21): k.box(.14, 2.4, .07, (x, 1.2, 0), C, .01)
    for y, h in ((.12, .24), (1.0, .14), (2.32, .16)): k.box(1.02, h, .07, (-.64, y, 0), C, .01)
    k.box(1.02, 2.2, .025, (-.64, 1.2, 0), C, .002)
    for y, h in ((.585, .56), (1.655, 1.02)):
        for s in (1, -1): k.box(.88, h, .02, (-.64, y, s * .018), C, .016)
    for s in (1, -1): k.lathe([(.035, 0), (.035, .012), (.014, .02), (.014, .05), (.034, .062), (.04, .085), (.03, .105), (.0001, .11)], (-1.16, 1.12, s * .035), BRASS, 20, (s * PI / 2, 0, 0)); k.box(.05, .16, .008, (-1.16, 1.09, s * .037), BRASS, .003)
    k.box(1.0, .16, .008, (-.64, .11, .038), STEEL, .003)
    for y in (.3, 1.2, 2.1): k.cyl(.014, .014, .11, (.0, y, .03), STEEL, 10)
@sm('shop', False)
def DoorFrame(k):                                               # around an opening 1.3 wide, 2.45 high
    C = 'paint.a.EFEAE0'
    for s in (-1, 1): k.box(.1, 2.5, .13, (s * .7, 1.25, 0), C, .012); k.box(.06, 2.5, .16, (s * .735, 1.25, 0), C, .012); k.box(.13, .2, .17, (s * .7, .1, 0), C, .01)
    k.box(1.6, .11, .15, (0, 2.53, 0), C, .014); k.box(1.7, .05, .2, (0, 2.61, .01), C, .016)
@sm('shop', False)
def Aquarium(k):                                                # cabinet 1.5 x .8 and the tank's frame; water and glass are made by the game
    C, T = 'paint.a.14B8A6', 'metal.trim.4A4E55'
    k.box(1.44, .62, .74, (0, .37, 0), C, .012); k.box(1.38, .06, .68, (0, .03, 0), BLK, .005); k.box(1.5, .045, .8, (0, .695, 0), 'wood.top.C98B4F', .012)
    for x in (-.36, .36): panel(k, .68, .54, (x, .37, .385), C, C, 0, .035, .07); pull(k, x, .56, .4)
    for z in (-.36, .36): k.box(1.44, .035, .025, (0, .735, z), T, .005); k.box(1.44, .035, .025, (0, 1.52, z), T, .005)
    for x in (-.71, .71):
        k.box(.025, .035, .72, (x, .735, 0), T, .005); k.box(.025, .035, .72, (x, 1.52, 0), T, .005)
        for z in (-.355, .355): k.box(.022, .79, .022, (x, 1.13, z), T, .004)
    k.box(1.2, .05, .16, (0, 1.565, -.1), T, .014); k.box(1.1, .01, .1, (0, 1.536, -.1), 'glow.led.E8F6FF', .002, seg=1)
    k.sheet(lambda u, v: (-.69 + u * 1.38, .78 + .035 * math.sin(u * 7 + v * 3) * math.sin(v * 5 + 1) + .02 * math.sin(u * 17), .34 - v * .68), 24, 12, 'concrete.sand.D9BC82')
    for x, z, h, c in ((-.5, -.15, .5, '2F8F4E'), (-.42, .05, .36, '57A83C'), (.52, -.12, .55, '3B9A46'), (.6, .1, .34, '7DB83A'), (.1, -.24, .42, '2F8F4E'), (-.2, -.26, .6, '57A83C')):
        for i in range(9): a = i * 2.4; k.sheet(lambda u, v, a=a, h=h, x=x, z=z, i=i: (x + math.cos(a) * (.03 + .06 * u * u) + math.cos(a + 1.57) * (v - .5) * .035 * math.sin(max(.06, u) * PI) ** .6 + .02 * math.sin(u * 6 + i), .78 + u * h * (.7 + .3 * math.sin(i * 3.1) ** 2), z + math.sin(a) * (.03 + .06 * u * u) + math.sin(a + 1.57) * (v - .5) * .035 * math.sin(max(.06, u) * PI) ** .6), 8, 2, 'leaf.weed%s.%s' % (c[:2], c), .003)
    for x, z, r in ((.3, .1, .1), (.38, .0, .07), (-.62, .16, .06), (.2, .2, .05)): k.ball(r, (x, .8 + r * .3, z), 'concrete.rock.7E8784', 14, (1.2, .8, 1), (0, x * 9, .2))
@sm('shop')
def Cage(k):                                                    # parrot cage: stand, dish and dome of wires r .32, floor y 1.75
    G = 'steel.brass.C49A4A'
    k.lathe([(.27, 0), (.28, .02), (.26, .045), (.1, .07), (.045, .12), (.03, .2), (.026, 1.5), (.05, 1.6), (.06, 1.66), (.3, 1.7), (.33, 1.72), (.33, 1.8), (.31, 1.8), (.3, 1.745), (.0001, 1.74)], (0, 0, 0), G, 36)
    for i in range(24):
        a = i / 24 * 2 * PI; k.tube([(math.cos(a) * .315, 1.78, math.sin(a) * .315), (math.cos(a) * .315, 2.1, math.sin(a) * .315), (math.cos(a) * .315, 2.4, math.sin(a) * .315), (math.cos(a) * .29, 2.52, math.sin(a) * .29), (math.cos(a) * .21, 2.63, math.sin(a) * .21), (math.cos(a) * .1, 2.7, math.sin(a) * .1), (0, 2.72, 0)], .0055, G, 5)
    for y in (1.95, 2.18, 2.4): k.ring(.316, .007, (0, y, 0), G, 36, 6)
    k.ring(.045, .008, (0, 2.78, 0), G, 20, 8, (PI / 2, 0, 0)); k.ball(.025, (0, 2.72, 0), G, 12)
    for s in (-1, 1): k.lathe([(.0001, 1.86), (.04, 1.865), (.055, 1.9), (.05, 1.9), (.035, 1.875)], (s * .22, 0, .1), 'china.cup.F4F1EA', 18)
@sm('shop')
def CatTower(k):
    P, S = 'carpet.a.C9B08C', 'wood.rope.CDB583'
    k.box(1.4, .1, 1.1, (0, .05, 0), P, .03)
    for x, y0, h, z in ((0, .1, .4, 0), (-.45, .1, .4, -.3), (.2, .56, .63, 0), (-.15, 1.31, .53, 0)):
        k.cyl(.075, .075, h, (x, y0 + h / 2, z), S, 20); n = int(h / .022)
        for i in range(n): k.ring(.08, .0115, (x, y0 + (i + .5) * h / n, z), S, 18, 6)
    for x, y, w, d in ((0, .5, 1.2, .9), (.2, 1.25, .8, .7), (-.15, 1.9, .7, .6)): k.box(w, .1, d, (x, y, 0), P, .035, seg=3)
    k.tube([(math.cos(i / 24 * 2 * PI) * .3 - .15, 1.97, math.sin(i / 24 * 2 * PI) * .24) for i in range(24)], .055, 'velvet.b.A8917A', 10, True); k.tube([(.5, 1.2, .3), (.505, 1.0, .305), (.5, .62, .3)], .004, BLK, 5); k.ball(.07, (.5, .58, .3), 'velvet.c.C8303C', 14)
@sm('shop')
def Playset(k):
    k.box(.5, .06, .5, (-.55, .97, -.3), 'plastic.y.F2C230', .02)
    for x in (-.77, -.33):
        for z in (-.52, -.08): k.cyl(.03, .03, 1.45, (x, .72, z), 'plastic.b.3A7FD0', 14)
        k.box(.03, .05, .42, (x, 1.4, -.3), 'plastic.r.D8433F', .012); k.box(.03, .05, .42, (x, 1.18, -.3), 'plastic.r.D8433F', .012)
    for i in range(4): k.cyl(.018, .018, .42, (-.55, .2 + i * .22, -.54), 'plastic.r.D8433F', 12, (0, 0, PI / 2))
    def sl(u, v): a = (v - .5) * 2; t = u; y = .97 - .86 * (t * t * (3 - 2 * t)) + (.1 if abs(a) > .8 else 0); return (-.55 + a * .21, y + .03, -.05 + t * 1.42)
    k.sheet(sl, 16, 10, 'plastic.y.F2C230', .018)
    k.push((.55, 0, .2)); k.lathe([(.5, 0), (.54, .03), (.0001, .06)], (0, 0, 0), 'leather.pit.5A46A8', 36)
    for y in (.1, .26): k.ring(.5, .1, (0, y, 0), 'plastic.p.7C5CD8', 36, 12)
    C = ['D8433F', 'F2C230', '3DAF5C', '3A7FD0', 'F08A2C', '8A5CD8']; R = random.Random(3)
    for i in range(46): a = R.random() * 2 * PI; r = math.sqrt(R.random()) * .38; k.ball(.068, (math.cos(a) * r, .1 + R.random() * .1, math.sin(a) * r), 'plastic.ball%d.%s' % (i % 6, C[i % 6]), 12)
    k.pop()
@sm('shop')
def LuxCase(k):                                                 # jeweller's case; glass made by the game
    W, G = 'wood.lux.3A1F1C', 'steel.gold.D4A93C'
    k.box(1.6, .76, .62, (0, .45, 0), W, .012); k.box(1.52, .08, .54, (0, .04, 0), G, .008)
    for x in (-.4, .4): panel(k, .72, .62, (x, .45, .325), W, 'velvet.lux.5B1626', 0, .035, .07)
    for y in (.855, 1.62): k.box(1.66, .04, .68, (0, y, 0) if y < 1 else (0, y, 0), G, .01) if y < 1 else [k.box(1.66, .035, .03, (0, y, z), G, .006) for z in (-.32, .32)] + [k.box(.03, .035, .68, (x, y, 0), G, .006) for x in (-.815, .815)]
    for x in (-.8, .8):
        for z in (-.3, .3): k.box(.028, .76, .028, (x, 1.24, z), G, .005)
    k.box(1.5, .035, .5, (0, .895, 0), 'velvet.pad.F0E6D8', .014); k.box(1.4, .012, .03, (0, 1.6, .24), 'glow.led.FFF2D0', .002, seg=1)
def leafshape(k, base, a, L, w, m, droop, up=.6, fold=.25, n=8, split=0):
    ca, sa = math.cos(a), math.sin(a)
    def f(u, v):
        s = (v - .5) * 2; r = u * L * math.cos(up * .4); W = w * math.sin(min(1, u * 1.06 + .03) * PI) ** .75 * (1 - .25 * u)
        if split: W *= 1 - .45 * (abs(math.sin(u * split * PI)) ** 6) * abs(s)
        y = up * L * u - droop * L * u * u + fold * abs(s) * W; return (base[0] + ca * r - sa * s * W, base[1] + y, base[2] + sa * r + ca * s * W)
    k.sheet(f, n, 4, m, .004)
def pot(k, r, h, c, y=0, rim=.03): k.lathe([(r * .74, y), (r * .78, y + .01), (r * .96, y + h - rim * 1.6), (r * 1.04, y + h - rim * 1.5), (r * 1.06, y + h - .008), (r * 1.02, y + h), (r * .92, y + h - .005), (r * .88, y + h - rim * 1.6), (.0001, y + h - rim * 1.8)], (0, 0, 0), c, 36); k.cyl(r * .88, r * .88, .02, (0, y + h - rim * 1.5, 0), 'asphalt.soil.3B2A1E', 24)
@sm('shop')
def PlantMonstera(k):
    pot(k, .27, .4, 'china.pot.EFEBE2'); R = random.Random(2)
    for i in range(15):
        a = i * 2.4 + R.random() * .4; h = .3 + .5 * R.random(); o = .1 + .14 * (i / 15); b = (math.cos(a) * .05, .36, math.sin(a) * .05); t = (math.cos(a) * (o + .06), .36 + h, math.sin(a) * (o + .06)); k.tube([b, (b[0] * 1.5, .36 + h * .5, b[2] * 1.5), t], .009, 'leaf.stem.5E8F43', 6); leafshape(k, t, a, .34 + .1 * R.random(), .15, 'leaf.leaf%d.%s' % (i % 3, ['2F7D3B', '3F9145', '276B36'][i % 3]), .75, .35, .12, 10, 4)
@sm('shop')
def PlantPalm(k):
    pot(k, .28, .42, 'china.pot.D9A273'); R = random.Random(4)
    k.lathe([(.07, .36), (.055, .5), (.06, .56), (.05, .7), (.055, .76), (.045, .92), (.05, .96), (.03, 1.05)], (0, 0, 0), 'bark.trunk.9A7450', 14)
    for i in range(13):
        a = i * 2.4; L = .62 + .16 * R.random(); up = .95 - .07 * i; dr = .75 + .03 * i; P = [(math.cos(a) * L * u * .9, 1.02 + up * L * u - dr * L * u * u, math.sin(a) * L * u * .9) for u in [q / 9 for q in range(10)]]; k.tube(P, .007, 'leaf.stem.6E9A45', 5, taper=lambda u: 1 - .7 * u)
        for j in range(2, 10):
            p = P[j]
            for s in (-1, 1): leafshape(k, p, a + s * .95, .24 * (1.05 - abs(j - 5) * .07), .018, 'leaf.leaf%d.%s' % (i % 2, ['3E8B42', '4F9C46'][i % 2]), .5, .25, .3, 4)
@sm('shop')
def PlantCactus(k):
    pot(k, .24, .32, 'china.pot.D8674E')
    def col(at, r, h, tilt=0):
        k.push(at, 0, 1, 0, tilt); n = 40; prof = [(r * .85, 0), (r, h * .15), (r * 1.02, h * .55), (r * .95, h * .82), (r * .68, h * .95), (.0001, h)]; V = []; F = []
        for q, (rr, y) in enumerate(prof):
            for i in range(n): a = i / n * 2 * PI; z = rr * (1 + .09 * math.cos(a * 10)); V.append((math.sin(a) * z, y, math.cos(a) * z))
        for j in range(len(prof) - 1):
            for i in range(n): F.append([j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i])
        k.raw(V, F, 'leaf.cactus.3C8A5E')
        for i in range(10):
            for j in range(int(h / .07)): a = i / 10 * 2 * PI; y = .05 + j * .07; k.ball(.008, (math.sin(a) * r * 1.09, y, math.cos(a) * r * 1.09), 'linen.spine.EFE6C8', 6)
        k.pop()
    col((0, .28, 0), .13, .72); k.tube([(.1, .55, 0), (.2, .56, 0), (.25, .64, 0)], .055, 'leaf.cactus.3C8A5E', 14); col((.25, .62, 0), .062, .24); k.tube([(-.1, .66, 0), (-.18, .67, 0), (-.22, .73, 0)], .05, 'leaf.cactus.3C8A5E', 14); col((-.22, .72, 0), .055, .2)
    for i in range(12): a = i / 12 * 2 * PI; leafshape(k, (0, 1.0, 0), a, .09, .02, 'velvet.bloom.E8557E', .3, .8, .1, 4)
@sm('shop')
def PlantSun(k):
    pot(k, .22, .32, 'china.pot.3E78B8')
    for x, h, s, a in ((0, 1.1, 1, 0), (-.13, .82, .75, .5), (.14, .7, .65, -.5)):
        k.tube([(x * .3, .28, 0), (x, h * .6, .02), (x * 1.25, h, .04)], .015, 'leaf.stem.5E8F43', 8)
        for i in range(4): leafshape(k, (x * .9, .36 + i * .16 * h, 0), i * 2.6 + x * 9, .2 * s, .07, 'leaf.leaf.3F9145', .7, .4, .15, 6)
        k.push((x * 1.25, h, .05), a, s, 1.15)
        for q, L in ((0, .2), (1, .17)):
            for i in range(18): b = (i + q * .5) / 18 * 2 * PI; leafshape(k, (math.cos(b) * .075, -q * .008, math.sin(b) * .075), b, L * .75, .026, 'velvet.petal.F4B41E', .25, .22, .1, 5)
        k.lathe([(.09, -.02), (.095, 0), (.085, .018), (.05, .012), (.0001, .008)], (0, 0, 0), 'carpet.seed.4A2E17', 24); k.pop()
@sm('shop')
def PlantTulip(k):
    pot(k, .22, .32, 'china.pot.E9A3B8'); C = ['D8344A', 'F2B632', '9B6BD0', 'F08AA6']; R = random.Random(8)
    for i in range(11):
        a = i * 2.4; r = .03 + .014 * i; h = .72 - .012 * i + .06 * R.random(); x, z = math.cos(a) * r, math.sin(a) * r; tx, tz = x * 1.6, z * 1.6; k.tube([(x, .28, z), (x * 1.3, .5, z * 1.3), (tx, h, tz)], .009, 'leaf.stem.6FA04E', 6); leafshape(k, (x, .28, z), a + .8, .34, .035, 'leaf.leaf.4F9C56', .35, 1.1, .3, 6)
        for q in range(2):
            for j in range(3):
                b = (j + q * .5) / 3 * 2 * PI; k.sheet(lambda u, v, b=b, q=q: (tx + math.cos(b + (v - .5) * 1.5) * (.012 + .046 * math.sin(min(1, u * 1.25) * PI * .62) - .012 * u) * (1 - q * .08), h + u * .125, tz + math.sin(b + (v - .5) * 1.5 * (1 - .75 * u ** 3)) * (.012 + .046 * math.sin(min(1, u * 1.25) * PI * .62) - .012 * u) * (1 - q * .08)), 6, 4, 'velvet.t%d.%s' % (i % 4, C[i % 4]), .003)
@sm('shop')
def PlantBlossom(k):
    pot(k, .3, .38, 'china.pot.C98B5E'); R = random.Random(6); ends = []
    def br(p, d, L, r, n):
        P = [Vector(p)]; q = Vector(d)
        for i in range(5): q = (q + Vector((R.uniform(-.25, .25), R.uniform(-.05, .2), R.uniform(-.25, .25)))).normalized(); P.append(P[-1] + q * L / 5)
        k.tube(P, r, 'bark.trunk.6E4A34', 8, taper=lambda u: 1 - .45 * u)
        if n == 0: ends.append(P)
        else: [br(P[-1 - j % 2], (q + Vector((R.uniform(-1, 1), R.uniform(-.1, .5), R.uniform(-1, 1)))).normalized(), L * .62, r * .55, n - 1) for j in range(3)]
    br((0, .33, 0), (0, 1, 0), .75, .055, 2); [br((0, .75 + .12 * j, 0), (math.cos(j * 2.1), .7, math.sin(j * 2.1)), .5, .028, 1) for j in range(3)]
    for P in ends:
        for j in range(22):
            c = P[1 + j % 5] + Vector((R.uniform(-.13, .13), R.uniform(-.09, .12), R.uniform(-.13, .13))); 
            for i in range(5): a = i / 5 * 2 * PI + j; leafshape(k, c, a, .07, .026, 'velvet.bl%d.%s' % (j % 2, ['F6B8CE', 'FBD9E4'][j % 2]), .5, .55, .1, 2)
