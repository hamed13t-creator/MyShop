from kit import *; from kit_shop import panel, pull, STEEL, BRASS, BLK
WAL, OAK = 'wood.frame.6B4327', 'wood.top.B7794A'
@sm('lounge')
def Chair(k):                                                   # bentwood chair with a stuffed seat and back; front +x (as the game turns it), seat .47
    for x, z in ((.19, -.18), (.19, .18)): k.tube([(x, .44, z), (x + .01, .2, z * 1.03), (x + .03, .0, z * 1.1)], .02, WAL, 10, taper=lambda u: 1.15 - .45 * u)
    for s in (-1, 1): k.tube([(-.27, .0, s * .19), (-.21, .22, s * .18), (-.2, .45, s * .175), (-.235, .72, s * .17), (-.29, 1.0, s * .15)], .02, WAL, 10)
    k.tube([(-.29, 1.0, -.15), (-.31, 1.055, -.08), (-.315, 1.07, 0), (-.31, 1.055, .08), (-.29, 1.0, .15)], .021, WAL, 10)
    for y in (.4,): k.tube([(math.cos(a) * .22, y, math.sin(a) * .22) for a in [i / 28 * 2 * PI for i in range(28)]], .021, WAL, 8, True)
    for s in (-1, 1): k.tube([(.205, .2, s * .18), (-.215, .22, s * .18)], .011, WAL, 7)
    k.tube([(.0, .21, -.18), (.0, .21, .18)], .011, WAL, 7)
    n = 40; prof = [(.2, .415), (.228, .43), (.238, .455), (.23, .482), (.19, .5), (.1, .508), (.0001, .505)]; k.lathe(prof, (0, 0, 0), 'velvet.cush.B8543E', n); k.ring(.232, .006, (0, .437, 0), 'velvet.pipe.8E3E2D', 40, 6); [k.ball(.012, (math.cos(a) * .09, .505, math.sin(a) * .09), 'velvet.pipe.8E3E2D', 8, (1, .5, 1)) for a in (.8, 2.37, 3.94, 5.5)]
    def bk(u, v, o): a = (v - .5) * 2; b = (u - .5) * 2; pf = max(0, 1 - abs(a) ** 3) * max(0, 1 - abs(b) ** 3); return (-.243 - (u) * .046 + o * (.012 + .024 * pf) - .02 * a * a * -1, .67 + u * .3, a * .148)
    k.sheet(lambda u, v: bk(u, 1 - v, 1), 10, 12, 'velvet.cush.B8543E'); k.sheet(lambda u, v: bk(u, v, -1), 10, 12, 'velvet.cush.B8543E'); k.tube([bk(0, i / 10, 0) for i in range(11)] + [bk(i / 6, 1, 0) for i in range(1, 7)] + [bk(1, 1 - i / 10, 0) for i in range(1, 11)] + [bk(1 - i / 6, 0, 0) for i in range(1, 6)], .013, 'velvet.pipe.8E3E2D', 7, True)
@sm('lounge')
def Table(k):                                                   # pedestal: cast iron foot, oak top r .58 at .79
    I = 'metal.iron.3A3D42'
    k.lathe([(.29, 0), (.3, .012), (.28, .03), (.12, .055), (.055, .1), (.042, .16), (.04, .6), (.055, .66), (.1, .7), (.2, .715), (.2, .73)], (0, 0, 0), I, 40); k.ring(.05, .012, (0, .3, 0), BRASS, 24, 8)
    k.lathe([(.5, .73), (.555, .735), (.578, .75), (.585, .765), (.58, .782), (.565, .79), (.3, .7905), (.0001, .7905)], (0, 0, 0), OAK, 64)
@sm('lounge', False)
def TableLamp(k):                                               # brass pendant with an opal ball; hangs from 4.2, the ball at y 0
    k.ball(.17, (0, 0, 0), 'opal.lamp.FFE3B0', 32); k.lathe([(.075, .15), (.08, .16), (.06, .2), (.025, .22), (.022, .3)], (0, 0, 0), BRASS, 24); k.tube([(0, .3, 0), (0, 1.02, 0)], .007, BLK, 6); k.lathe([(.07, 1.0), (.07, 1.02), (.0001, 1.03)], (0, 0, 0), BRASS, 24)
@sm('lounge')
def Bar(k):                                                     # bar counter 2.9 x .7, top 1.08; fluted front +z, marble top, brass rail
    k.box(2.86, .98, .6, (0, .53, -.02), WAL, .01); k.box(2.8, .1, .56, (0, .05, -.02), 'metal.kick.3A3D42', .005)
    for i in range(56): x = -1.4 + i * .0509; k.sheet(lambda u, v, x=x: (x + .0215 * -math.cos(v * PI), .16 + u * .8, .28 + .03 * math.sin(v * PI)), 3, 6, 'wood.flute.8E5A35')
    for y in (.13, .985): k.box(2.88, .05, .1, (0, y, .28), WAL, .008)
    k.box(3.02, .055, .82, (0, 1.05, 0), 'marble.top.EDE8DF', .014, seg=3); k.box(3.0, .012, .015, (0, 1.015, .4), BRASS, .003)
    k.tube([(-1.38, .2, .42), (1.38, .2, .42)], .022, BRASS, 12); [k.tube([(x, .2, .42), (x, .2, .3)], .014, BRASS, 8) for x in (-1.3, -.43, .43, 1.3)]; [k.ball(.03, (x, .2, .42), BRASS, 12) for x in (-1.38, 1.38)]
@sm('lounge')
def Espresso(k):                                                # two-group machine .72 x .5 x .62, front +z
    C, R = 'steel.chrome.C9CDD2', 'paint.red.A3161E'
    k.box(.72, .07, .48, (0, .075, 0), C, .02); k.box(.72, .36, .26, (0, .29, -.1), R, .05, seg=4); k.box(.74, .13, .46, (0, .5, 0), R, .05, seg=4); k.box(.7, .02, .4, (0, .575, -.01), C, .006)
    for x in (-.3, .3):
        for z in (-.18, .18): k.cyl(.022, .03, .04, (x, .02, z), BLK, 12)
    k.box(.6, .012, .2, (0, .117, .13), BLK, .004); [k.box(.008, .008, .19, (-.28 + i * .028, .125, .13), C, .002, seg=1) for i in range(21)]; k.box(.62, .05, .012, (0, .5, .232), C, .004); k.box(.2, .035, .008, (0, .5, .24), 'print.name.F3EBDD', .002, seg=1)
    for x in (-.16, .16):
        k.cyl(.05, .055, .07, (x, .405, .12), C, 24); k.cyl(.042, .046, .04, (x, .352, .12), C, 24); k.tube([(x, .352, .15), (x, .345, .24), (x, .33, .33)], .014, BLK, 10, taper=lambda u: .7 + .6 * u); k.tube([(x, .335, .12), (x - .018, .31, .12)], .006, C, 6); k.tube([(x, .335, .12), (x + .018, .31, .12)], .006, C, 6)
        k.lathe([(.022, 0), (.028, .004), (.04, .05), (.042, .06), (.038, .06), (.03, .02), (.0001, .015)], (x, .13, .12), 'china.cup.F5F2EB', 20); k.cyl(.036, .036, .004, (x, .178, .12), 'food.coffee.5A3218', 18, e=.001); k.ring(.016, .005, (x + .048, .16, .12), 'china.cup.F5F2EB', 12, 6, (PI / 2, 0, 0))
    for x in (-.05, .05): k.cyl(.032, .032, .012, (x, .43, .038), C, 24, (PI / 2, 0, 0)); k.cyl(.027, .027, .004, (x, .43, .046), 'print.dial.F6F4EE', 20, (PI / 2, 0, 0)); k.box(.003, .02, .002, (x, .437, .05), 'print.tag.C8262B', .0005, (0, 0, .6), seg=1)
    for s in (-1, 1): k.tube([(s * .31, .45, .12), (s * .33, .4, .19), (s * .32, .22, .2), (s * .3, .17, .21)], .009, C, 8); k.cyl(.025, .025, .05, (s * .33, .46, .24), BLK, 14, (PI / 2, 0, 0))
    k.tube([(-.34, .62, -.18), (-.34, .62, .18), (.34, .62, .18), (.34, .62, -.18)], .007, C, 7, True); [k.tube([(x, .58, z), (x, .62, z)], .006, C, 6) for x in (-.34, .34) for z in (-.18, .18)]
    for i in range(12): k.lathe([(.026, 0), (.04, .055), (.037, .055), (.024, .006), (.0001, .006)], (-.275 + (i % 6) * .11, .585 + (.0), -.09 + (i // 6) * .15), 'china.cup.F5F2EB', 16)
@sm('lounge')
def Grinder(k):
    k.box(.16, .06, .22, (0, .03, 0), BLK, .012); k.box(.13, .3, .13, (0, .2, -.03), 'paint.red.A3161E', .03, seg=3); k.lathe([(.05, .35), (.085, .5), (.088, .56), (.09, .565), (.08, .58), (.0001, .585)], (0, 0, -.03), 'china.hopper.6B4A36', 24); k.tube([(0, .2, .03), (0, .19, .12)], .02, BLK, 10)
@sm('lounge', False)
def Case(k):                                                    # the pastry window's frame 1.3 x .62 x .58; glass by the game
    k.box(1.32, .035, .64, (0, .018, 0), 'marble.b.EDE8DF', .006); k.box(1.32, .03, .64, (0, .575, 0), BRASS, .006); k.box(1.24, .012, .56, (0, .3, .0), 'print.glass.D7E6E8', .003, seg=1)
    for x in (-.645, .645):
        for z in (-.3, .3): k.box(.018, .56, .018, (x, .3, z), BRASS, .003)
    k.box(1.2, .01, .03, (0, .555, .2), 'glow.led.FFEFC8', .002, seg=1)
@sm('lounge', False)
def Shelf(k):                                                   # wall shelf 2.6 long with brass brackets, top at y .03, wall at -z .16
    k.box(2.6, .05, .32, (0, 0, 0), WAL, .01)
    for x in (-1.1, 0, 1.1): k.tube([(x, -.03, .12), (x, -.05, .0), (x, -.14, -.1), (x, -.26, -.15)], .011, BRASS, 8); k.box(.03, .3, .012, (x, -.14, -.155), BRASS, .003); k.box(.03, .012, .3, (x, -.03, 0), BRASS, .003)
    k.tube([(-1.28, .1, .14), (1.28, .1, .14)], .006, BRASS, 8); [k.tube([(x, .02, .14), (x, .1, .14)], .005, BRASS, 6) for x in (-1.28, -.64, 0, .64, 1.28)]
@sm('lounge')
def Mug(k): k.lathe([(.05, 0), (.06, .006), (.068, .05), (.07, .13), (.066, .134), (.062, .13), (.058, .03), (.0001, .02)], (0, 0, 0), 'china.a.F5F2EB', 28); k.tube([(.062 + .046 * math.sin(i / 12 * PI), .072 + .04 * math.cos(i / 12 * PI), 0) for i in range(13)], .009, 'china.a.F5F2EB', 8)
@sm('lounge')
def Tin(k): k.lathe([(.075, 0), (.08, .006), (.08, .19), (.083, .192), (.083, .225), (.078, .232), (.02, .235), (.018, .25), (.0001, .255)], (0, 0, 0), 'metal.a.B98A3E', 28); k.lathe([(.0808, .05), (.0808, .15)], (0, 0, 0), 'print.label.F3EBDD', 28, cap=False)
@sm('lounge')
def Bottle(k): k.lathe([(.04, 0), (.047, .008), (.047, .17), (.04, .2), (.018, .24), (.015, .29), (.019, .292), (.019, .31), (.0001, .312)], (0, 0, 0), 'china.a.2E6B4F', 24); k.lathe([(.0478, .05), (.0478, .14)], (0, 0, 0), 'print.label.F3EBDD', 24, cap=False)
@sm('lounge')
def Bag(k): k.box(.16, .2, .1, (0, .1, 0), 'card.kraft.B98F5C', .025, seg=3); k.box(.16, .04, .035, (0, .21, 0), 'card.kraft.B98F5C', .01); k.box(.09, .08, .002, (0, .1, .051), 'print.label.F3EBDD', .001, seg=1)
@sm('lounge')
def Vase(k):                                                    # bud vase with three flowers, .3 high
    k.lathe([(.03, 0), (.042, .01), (.045, .04), (.025, .08), (.018, .1), (.022, .11), (.018, .108), (.012, .09), (.0001, .06)], (0, 0, 0), 'china.v.E8EEF0', 24)
    from kit_shop import leafshape
    for i, (a, h, c) in enumerate(((0, .27, 'D8344A'), (2.2, .23, 'F2B632'), (4.2, .25, 'F3EFE6'))):
        x, z = math.cos(a) * .035, math.sin(a) * .035; k.tube([(0, .08, 0), (x * .5, .17, z * .5), (x, h, z)], .004, 'leaf.stem.5E8F43', 5); leafshape(k, (x * .5, .17, z * .5), a, .06, .014, 'leaf.l.4F9C56', .4, .5, .2, 4)
        for q, (L, up) in enumerate(((.036, .3), (.028, .9), (.018, 1.6))):
            for j in range(7 - q): leafshape(k, (x, h, z), j / (7 - q) * 2 * PI + q, L, .012, 'velvet.fl%d.%s' % (i, c), .2, up, .12, 3)
@sm('lounge', False)
def Parasol(k):                                                 # pole from 0 (table) up; canopy r 1.2 from 2.35 to 2.85, open below; white and coloured panels
    k.cyl(.026, .026, 2.86, (0, 1.42, 0), 'wood.pole.B98A50', 14); k.ball(.04, (0, 2.9, 0), BRASS, 14, (1, 1.4, 1)); k.cyl(.05, .05, .1, (0, 2.3, 0), BRASS, 16)
    for i in range(8):
        a0 = i * PI / 4; k.tube([(math.cos(a0) * .04, 2.8, math.sin(a0) * .04), (math.cos(a0) * .65, 2.63, math.sin(a0) * .65), (math.cos(a0) * 1.2, 2.36, math.sin(a0) * 1.2)], .011, 'wood.pole.B98A50', 6); k.tube([(math.cos(a0) * .05, 2.3, math.sin(a0) * .05), (math.cos(a0) * .62, 2.62, math.sin(a0) * .62)], .008, 'wood.pole.B98A50', 5)
        m = 'linen.a.FFFFFF' if i % 2 else 'linen.b.E76F51'
        def f(u, v, a0=a0): a = a0 + v * PI / 4; r = 1.22 * (.03 + .97 * u) * math.cos(PI / 8) / math.cos((v - .5) * PI / 4); return (math.cos(a) * r, 2.85 - .44 * u ** 1.25 - .035 * math.sin(v * PI) * u, math.sin(a) * r)
        k.sheet(f, 8, 8, m, .006)
        def g(u, v, a0=a0): p = f(1, v); return (p[0] * (1 + .01 * u), p[1] - u * (.1 + .05 * math.sin(v * 4 * PI) ** 2), p[2] * (1 + .01 * u))
        k.sheet(g, 3, 12, m, .006)
@sm('lounge')
def Fence(k):                                                   # low terrace fence, 1 unit long, .65 high
    k.box(1, .045, .07, (0, .63, 0), 'wood.w.EDE7DB', .01); k.box(1, .04, .04, (0, .14, 0), 'wood.w.EDE7DB', .008); [k.box(.045, .5, .025, (-.417 + i * .1667, .38, 0), 'wood.w.EDE7DB', .008) for i in range(6)]
@sm('lounge')
def Aquarium2(k):                                               # long tank: cabinet 1.9 x .6, sand and plants; glass by the game (y .87 to 1.77)
    T = 'metal.trim.2E3237'
    k.box(1.86, .74, .54, (0, .43, 0), WAL, .012); k.box(1.78, .06, .48, (0, .03, 0), BLK, .005); k.box(1.95, .05, .65, (0, .825, 0), OAK, .014)
    for x in (-.62, 0, .62): panel(k, .58, .62, (x, .44, .285), WAL, 'wood.in.8E5A35', 0, .03, .06); pull(k, x, .66, .3, .12)
    for y in (.865, 1.765):
        for z in (-.255, .255): k.box(1.84, .03, .02, (0, y, z), T, .004)
        for x in (-.91, .91): k.box(.02, .03, .52, (x, y, 0), T, .004)
    [k.box(.018, .9, .018, (x, 1.315, z), T, .003) for x in (-.91, .91) for z in (-.255, .255)]; k.box(1.6, .05, .2, (0, 1.81, -.05), T, .014); k.box(1.5, .01, .12, (0, 1.782, -.05), 'glow.led.E8F6FF', .002, seg=1)
    k.sheet(lambda u, v: (-.89 + u * 1.78, .93 + .035 * math.sin(u * 8 + v * 3) * math.sin(v * 5 + 1) + .02 * math.sin(u * 19), .24 - v * .48), 28, 10, 'concrete.sand.D9BC82')
    for x, z, h, c in ((-.7, -.1, .55, '2F8F4E'), (-.6, .06, .38, '57A83C'), (.68, -.1, .6, '3B9A46'), (.76, .08, .36, '7DB83A'), (.12, -.17, .46, '2F8F4E'), (-.3, -.17, .62, '57A83C')):
        for i in range(9): a = i * 2.4; k.sheet(lambda u, v, a=a, h=h, x=x, z=z, i=i: (x + math.cos(a) * (.03 + .06 * u * u) + math.cos(a + 1.57) * (v - .5) * .035 * math.sin(max(.06, u) * PI) ** .6 + .02 * math.sin(u * 6 + i), .93 + u * h * (.7 + .3 * math.sin(i * 3.1) ** 2), z + math.sin(a) * (.03 + .06 * u * u) + math.sin(a + 1.57) * (v - .5) * .035 * math.sin(max(.06, u) * PI) ** .6), 8, 2, 'leaf.weed%s.%s' % (c[:2], c), .003)
    for x, z, r in ((.36, .05, .13), (.46, -.05, .08), (-.12, .1, .06), (.25, .14, .05)): k.ball(r, (x, .94 + r * .3, z), 'concrete.rock.7E8784', 14, (1.2, .8, 1), (0, x * 9, .2))
@sm('lounge')
def Glass(k): k.lathe([(.026, 0), (.03, .004), (.036, .11), (.034, .11), (.028, .014), (.0001, .012)], (0, 0, 0), 'china.g.DCEBEE', 24)
@sm('lounge', False)
def Menu(k):                                                    # framed chalk menu frame 1.5 x 1
    [k.box(1.6, .07, .05, (0, y, 0), WAL, .012) for y in (-.5, .5)]; [k.box(.07, 1.0, .05, (x, 0, 0), WAL, .012) for x in (-.77, .77)]; k.box(1.5, .96, .01, (0, 0, -.012), 'paint.board.23302B', .001, seg=1)
