from kit import *
STEEL, BLK = 'steel.steel.B9BDC2', 'plastic.black.26292E'
@sm('wh')
def Rack(k):                                                    # pallet rack 1.32 x .6 x 2.35, shelves at .1 .75 1.4 2.05
    U, O = 'paint.blue.1F4B9A', 'paint.orange.E8772E'
    for x in (-.62, .62):
        for z in (-.27, .27):
            k.box(.06, 2.36, .05, (x, 1.18, z), U, .008); k.box(.11, .012, .1, (x, .006, z), STEEL, .003); k.cyl(.009, .009, .02, (x + .035, .018, z + .03), STEEL, 8)
            for i in range(20): k.box(.016, .03, .004, (x, .16 + i * .11, z + (.0255 if z > 0 else -.0255)), BLK, .001, seg=1)
        for i in range(4): y = .14 + i * .56; k.tube([(x, y, -.25), (x, y + .5, .25)], .013, U, 6); k.tube([(x, y, -.25), (x, y, .25)], .013, U, 6)
    for y in (.1, .75, 1.4, 2.05):
        for z in (-.27, .27):
            k.box(1.18, .09, .035, (0, y - .035, z), O, .008); k.box(1.18, .02, .05, (0, y + .0, z), O, .005)
            for x in (-.6, .6): k.box(.035, .13, .055, (x * .985, y - .035, z), O, .005); k.cyl(.007, .007, .012, (x * .965, y - .01, z + (.03 if z > 0 else -.03)), STEEL, 8, (PI / 2, 0, 0))
        for i in range(24): k.tube([(-.58 + i * .0504, y + .016, -.28), (-.58 + i * .0504, y + .016, .28)], .004, STEEL, 5)
        for z in (-.18, -.06, .06, .18): k.tube([(-.6, y + .01, z), (.6, y + .01, z)], .005, STEEL, 5)
    k.box(.5, .09, .006, (0, 2.0, .3), 'paint.label.F4F1EA', .002)
def carton(k, w, h, d, open_=0, n=0):
    C, T = 'card.box.C79B63', 'plastic.tape.C9AE7C'
    k.box(w, h, d, (0, h / 2, 0), C, .01, seg=2); k.box(w * .985, .006, d / 2 - .004, (0, h + .002, d / 4), C, .002, seg=1); k.box(w * .985, .006, d / 2 - .004, (0, h + .002, -d / 4), C, .002, seg=1)
    k.box(.055, .003, d + .004, (0, h + .0065, 0), T, .001, seg=1)
    for s in (-1, 1): k.box(.055, .09, .003, (0, h - .04, s * (d / 2 + .001)), T, .001, seg=1)
    z = d / 2 + .0015; lx, ly = w * .16, h * .42                    # the label: white, a colour bar, bar code and text lines
    k.box(.13, .1, .002, (lx, ly, z), 'print.white.F6F4EE', .0006, seg=1); k.box(.13, .018, .001, (lx, ly + .038, z + .0012), 'print.tag.E63946', .0003, seg=1)
    R = random.Random(n); x = lx - .055
    while x < lx + .03: q = R.choice([.002, .003, .005]); k.box(q, .034, .0008, (x + q / 2, ly + .002, z + .0012), 'print.ink.1E1E22', .0002, seg=1); x += q + R.choice([.002, .003, .004])
    for i, q in enumerate((.1, .08, .05)): k.box(q, .004, .0008, (lx - .06 + q / 2, ly - .024 - i * .009, z + .0012), 'print.ink.1E1E22', .0002, seg=1)
    for i in range(2):                                              # "this way up" arrows
        a = -w * .28 + i * .045; k.box(.008, .035, .0008, (a, ly - .02, z), 'print.ink2.5A4028', .0002, seg=1); k.extr([(-.014, 0), (.014, 0), (0, .02)], .0008, (a, ly - .004, z), 'print.ink2.5A4028', r=0)
    k.box(.055, .003, .0008, (-w * .28 + .022, ly - .044, z), 'print.ink2.5A4028', .0002, seg=1)
@sm('wh')
def Carton(k): carton(k, .37, .35, .42, n=1)
@sm('wh')
def CartonB(k): carton(k, .36, .27, .4, n=5)
@sm('wh')
def CartonC(k):                                                 # two small ones
    k.push((0, 0, 0)); carton(k, .35, .19, .4, n=8); k.pop(); k.push((.02, .197, -.02), .12); carton(k, .28, .15, .32, n=9); k.pop()
@sm('wh')
def Tote(k):                                                    # a plastic crate
    C = 'plastic.a.2C6FB5'
    k.box(.36, .012, .4, (0, .01, 0), C, .004)
    for s in (-1, 1): k.box(.36, .24, .014, (0, .13, s * .195), C, .005); k.box(.014, .24, .4, (s * .175, .13, 0), C, .005); k.box(.4, .025, .03, (0, .25, s * .2), C, .008); k.box(.03, .025, .42, (s * .185, .25, 0), C, .008); k.box(.14, .05, .02, (0, .19, s * .205), C, .008)
    for i in range(5):
        for s in (-1, 1): k.box(.012, .2, .012, (-.14 + i * .07, .12, s * .205), C, .003, seg=1)
@sm('wh')
def Pallet(k):                                                  # EUR pallet, .9 x .9 here
    W = 'wood.pal.C09A68'; R = random.Random(3)
    for x, w in ((-.38, .13), (-.19, .09), (0, .13), (.19, .09), (.38, .13)): k.box(w, .02, .9, (x + R.uniform(-.004, .004), .132, 0), W, .004)
    for z in (-.4, 0, .4): k.box(.9, .02, .1, (0, .112, z), W, .004); [k.box(.12, .075, .1, (x, .064, z), W, .005) for x in (-.38, 0, .38)]
    for x in (-.38, 0, .38): k.box(.1, .02, .9, (x, .014, 0), W, .004)
    for x in (-.38, 0, .38):
        for z in (-.4, 0, .4):
            for q in (-.03, .03): k.cyl(.006, .006, .004, (x + q, .143, z), STEEL, 6)
@sm('wh', False)
def Shutter(k):                                                 # roll-up door 2.7 x 2.8, hangs from y 0, front +z
    C = 'paint.a.D9DDE0'; H = 2.72; n = 34
    for i in range(n):
        y0 = -i * H / n; h = H / n
        k.sheet(lambda u, v, y0=y0, h=h: (-1.31 + u * 2.62, y0 - v * h, .012 + .02 * math.sin(v * PI) ** .5), 6, 5, C)
    k.box(2.62, 2.72, .01, (0, -1.36, -.012), C, .001, seg=1); k.box(2.66, .1, .07, (0, -2.75, .01), STEEL, .01); k.box(2.62, .03, .05, (0, -2.81, .01), 'rubber.seal.1C1D20', .006)
    for x in (-.5, .5): k.tube([(x - .06, -2.6, .04), (x - .06, -2.6, .085), (x + .06, -2.6, .085), (x + .06, -2.6, .04)], .01, BLK, 8)
    k.box(2.62, .1, .006, (0, -2.2, .034), 'paint.haz.F2B91E', .001, seg=1)
@sm('wh', False)
def DockFrame(k):                                               # opening 2.6 x 2.75: rails, housing, rubber shelter, bumpers; back wall inner side is +z
    for s in (-1, 1):
        k.box(.11, 2.95, .14, (s * 1.36, 1.47, .05), 'metal.rail.8F959C', .008); k.box(.05, 2.9, .02, (s * 1.31, 1.45, .125), STEEL, .004)
        for i in range(7): k.cyl(.012, .012, .012, (s * 1.375, .2 + i * .42, .125), STEEL, 8, (PI / 2, 0, 0))
        k.box(.13, 1.0, .16, (s * 1.5, .5, .06), 'paint.haz.F2B91E', .02)
        for i in range(5): k.box(.134, .07, .166, (s * 1.5, .13 + i * .19, .06), BLK, .02, (0, 0, .5 * s), seg=1)
        k.box(.22, .3, .16, (s * 1.18, .1, -.42), 'rubber.bump.1C1D20', .03)
    k.box(2.9, .36, .34, (0, 2.96, .12), 'metal.house.A7ADB3', .02); k.box(.22, .3, .26, (1.56, 2.96, .12), 'paint.motor.2D3E63', .02)
    k.box(.16, .24, .08, (1.72, 1.3, .06), 'plastic.ctl.D9DDE0', .012)
    for i, c in enumerate(('3BA55C', 'D8433F', '2F3238')): k.cyl(.022, .024, .02, (1.72, 1.37 - i * .07, .105), 'plastic.k%d.%s' % (i, c), 16, (PI / 2, 0, 0))
    k.tube([(1.72, 1.42, .05), (1.72, 2.7, .05), (1.66, 2.86, .06)], .012, BLK, 8)
@sm('wh')
def Trolley(k):                                                 # platform trolley .8 x .5, handle at -x
    k.box(.82, .035, .52, (0, .165, 0), 'paint.plat.2D3E63', .012); k.box(.78, .008, .48, (0, .186, 0), 'rubber.mat.2A2C30', .003)
    k.tube([(-.38, .17, -.2), (-.38, .95, -.2), (-.4, 1.0, -.16), (-.4, 1.0, .16), (-.38, .95, .2), (-.38, .17, .2)], .018, STEEL, 12); k.tube([(-.38, .5, -.2), (-.38, .5, .2)], .012, STEEL, 8); k.tube([(-.4, 1.0, -.1), (-.4, 1.0, .1)], .024, 'rubber.grip.1C1D20', 12)
    for x in (-.3, .3):
        for z in (-.19, .19): k.cyl(.065, .065, .035, (x, .067, z), 'rubber.wheel.2A2C30', 20, (PI / 2, 0, 0), .012); k.cyl(.035, .035, .04, (x, .067, z), STEEL, 14, (PI / 2, 0, 0)); [k.box(.05, .1, .006, (x, .105, z + s * .024), STEEL, .002, seg=1) for s in (-1, 1)]; k.box(.08, .012, .07, (x, .145, z), STEEL, .003)
@sm('wh')
def PalletJack(k):
    C = 'paint.jack.D8433F'
    for x in (-.17, .17): k.box(.14, .045, 1.0, (x, .1, .1), C, .012); k.cyl(.035, .035, .1, (x, .038, .5), 'plastic.roll.E9E2CF', 14, (0, 0, PI / 2))
    k.box(.5, .3, .1, (0, .22, -.42), C, .02); k.cyl(.05, .05, .32, (0, .34, -.5), STEEL, 18); k.cyl(.08, .08, .06, (-.05, .08, -.52), 'rubber.wheel.2A2C30', 20, (0, 0, PI / 2)); k.cyl(.08, .08, .06, (.05, .08, -.52), 'rubber.wheel.2A2C30', 20, (0, 0, PI / 2))
    k.tube([(0, .45, -.5), (0, .8, -.62), (0, 1.1, -.72)], .022, C, 12); k.tube([(0, 1.1, -.72), (-.1, 1.14, -.735), (-.13, 1.24, -.77), (-.09, 1.31, -.79), (.09, 1.31, -.79), (.13, 1.24, -.77), (.1, 1.14, -.735)], .016, BLK, 10, True)
@sm('wh', False)
def HighBay(k):                                                 # industrial bell lamp, rim at y 0, r .3
    k.lathe([(.3, 0), (.31, .01), (.28, .1), (.2, .2), (.12, .26), (.1, .3)], (0, 0, 0), 'metal.bell.8B9299', 40, cap=False); k.lathe([(.095, .3), (.115, .255), (.195, .196), (.272, .096), (.3, 0)], (0, 0, 0), 'paint.refl.F6F3EA', 40, cap=False)
    k.cyl(.25, .25, .012, (0, .045, 0), 'glow.led.FFF1D6', 32, e=.003); k.cyl(.09, .1, .16, (0, .37, 0), BLK, 24)
    for i in range(14): a = i / 14 * 2 * PI; k.box(.05, .13, .006, (math.cos(a) * .1, .37, math.sin(a) * .1), BLK, .002, (0, -a, 0), seg=1)
    k.ring(.03, .007, (0, .48, 0), STEEL, 16, 8, (PI / 2, 0, 0)); k.tube([(0, .5, 0), (0, 1.0, 0)], .006, STEEL, 6)
@sm('wh', False)
def Extinguisher(k):                                            # hangs on a wall at y 0 = its foot, wall behind (-z)
    k.lathe([(.06, 0), (.072, .01), (.075, .04), (.075, .36), (.06, .42), (.03, .45), (.025, .48)], (0, 0, .09), 'paint.ext.C8262B', 24); k.box(.05, .04, .05, (0, .5, .09), STEEL, .008); k.box(.03, .012, .12, (0, .53, .13), BLK, .004); k.box(.03, .012, .1, (0, .555, .12), BLK, .004, (-.25, 0, 0)); k.tube([(.03, .5, .09), (.1, .46, .1), (.105, .3, .1), (.09, .15, .1)], .01, BLK, 8); k.box(.1, .12, .004, (0, .22, .1655), 'print.white.F6F4EE', .002, seg=1); k.box(.12, .03, .03, (0, .3, .012), STEEL, .004); k.box(.2, .2, .008, (0, .86, .006), 'print.tag.C8262B', .003); k.extr([(-.03, -.06), (.03, -.06), (.03, .03), (0, .065), (-.03, .03)], .003, (0, .86, .012), 'print.white.F6F4EE', r=0)
@sm('wh')
def Bollard(k): k.cyl(.075, .075, .8, (0, .4, 0), 'paint.haz.F2B91E', 24, e=.03); [k.cyl(.077, .077, .09, (0, y, 0), 'paint.dark.26292E', 24) for y in (.45, .65)]; k.cyl(.12, .12, .015, (0, .008, 0), STEEL, 24); [k.cyl(.012, .012, .02, (math.cos(a) * .1, .02, math.sin(a) * .1), STEEL, 8) for a in (0, PI / 2, PI, 3 * PI / 2)]
@sm('wh', False)
def Truss(k):                                                   # roof girder 1 unit long along x (repeat), depth .4, top at y 0
    G = 'paint.beam.8A929B'
    k.box(1, .05, .12, (0, -.025, 0), G, .004); k.box(1, .05, .12, (0, -.4, 0), G, .004)
    for s in (-1, 1): k.tube([(s * .5, -.39, 0), (0, -.04, 0)], .016, G, 8); k.box(.12, .1, .012, (s * .44, -.36, .0), G, .003)
    k.box(.16, .08, .012, (0, -.07, 0), G, .003)
@sm('wh')
def Stepladder(k):
    A = 'metal.alu.C3C8CD'
    for s in (-1, 1): k.box(.03, 1.45, .055, (s * .22, .72, .2), A, .006, (-.28, 0, 0)); k.box(.025, 1.4, .035, (s * .2, .7, -.18), A, .006, (.26, 0, 0)); k.box(.045, .03, .08, (s * .22, .015, .4), BLK, .006)
    for i in range(5): k.box(.42, .025, .1, (0, .22 + i * .26, .335 - i * .074), A, .005)
    k.box(.42, .03, .24, (0, 1.42, .0), 'plastic.top.D8433F', .012)
@sm('wh', False)
def Truck(k):                                                   # delivery van seen from behind: origin = middle of its back, on the ground
    W, D = 'paint.body.F1F3F5', 'plastic.dark.1F242C'
    for s in (-1, 1): k.box(.05, 2.1, 3.0, (s * 1.075, 1.72, -1.55), W, .02); k.box(.052, .26, 3.0, (s * 1.078, 1.3, -1.55), 'paint.stripe.F97316', .006)
    k.box(2.2, .06, 3.0, (0, 2.76, -1.55), W, .02); k.box(2.2, .08, 3.0, (0, .68, -1.55), 'wood.floor.A98154', .006); k.box(2.1, 2.05, .05, (0, 1.72, -3.03), W, .01)
    k.box(2.0, .22, 4.7, (0, .52, -2.35), D, .03); k.box(2.1, 1.0, 1.45, (0, 1.05, -3.85), 'paint.cab.2563EB', .16, seg=4); k.box(1.94, .75, 1.1, (0, 1.8, -3.72), 'paint.cab.2563EB', .2, seg=4); k.box(1.8, .5, .05, (0, 1.78, -4.27), 'china.win.2B3E52', .06); 
    for s in (-1, 1):
        k.box(.03, .45, .7, (s * .965, 1.8, -3.75), 'china.win.2B3E52', .04)
        for z in (-.75, -3.85): k.cyl(.4, .4, .28, (s * .95, .4, z), 'rubber.tyre.26282C', 32, (0, 0, PI / 2), .06); k.cyl(.22, .24, .3, (s * .955, .4, z), STEEL, 24, (0, 0, PI / 2)); k.box(.34, .06, 1.0, (s * .93, .88, z), D, .02)
        k.box(.1, 2.1, .1, (s * 1.08, 1.7, -.02), STEEL, .012); k.box(.2, .13, .05, (s * .92, .62, .05), 'plastic.lamp.B3202A', .012); k.box(.1, .09, .05, (s * .72, .62, .05), 'plastic.lamp2.F0A030', .01)
    k.box(2.26, .12, .1, (0, 2.74, -.02), STEEL, .012); k.box(2.26, .1, .1, (0, .66, -.01), STEEL, .012); k.box(2.2, .16, .2, (0, .46, .06), D, .03); k.box(.5, .11, .01, (0, .46, .165), 'print.plate.F4D35E', .003); k.box(1.6, .03, .05, (0, 2.6, -.12), 'glow.led.FFF3C4', .004, seg=1)
    for i in range(4): k.box(2.05, .06, .02, (0, .9 + i * .5, -3.0), 'wood.lath.A98154', .004)
