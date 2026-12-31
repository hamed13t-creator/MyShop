# Packs the CC0 surface photos (AmbientCG) for the rooms: one 1024 picture per surface, RGBA = normal x, normal y (OpenGL), brightness round its mean / 2, roughness.
import subprocess, os, re, sys, io, tarfile
import numpy as np
from PIL import Image
A = '/tmp/src/acg'; OUT = '/tmp/work/png_rooms'; os.makedirs(OUT, exist_ok=True)
L = ['PaintedPlaster017', 'Wood058', 'WoodFloor051', 'Metal009', 'Plastic018B', 'Fabric036', 'Leather029', 'Bricks085', 'Concrete016', 'Cardboard004', 'Asphalt027A', 'PavingStones112', 'Tiles133A', 'Marble012', 'Fabric030', 'Grass005', 'CorrugatedSteel007A', 'PaintedWood009A', 'RoofingTiles013A', 'Carpet014', 'Bark004', 'SurfaceImperfections013']
idx = {}
for l in open(A + '/index.txt'):
    t, n = l.split(None, 1); idx[n.strip()] = t
def get(n, k):
    c = [x for x in idx if re.match(rf'{n}_1K-JPG_.*_{k}\.(jpg|png)$', x)]
    if not c: return None
    with tarfile.open(f'{A}/d{idx[c[0]]}.tar') as t: return np.asarray(Image.open(io.BytesIO(t.extractfile(c[0]).read())).convert('RGB').resize((1024, 1024), Image.LANCZOS)).astype(float) / 255
def do(i):
    n = L[i]; c, N, R, ao = [get(n, k) for k in ('Color', 'NormalGL', 'Roughness', 'AmbientOcclusion')]
    lin = np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4) if c is not None else np.ones((1024, 1024, 3)) * .5
    y = lin @ [.2126, .7152, .0722]
    if ao is not None: y = y * (.4 + .6 * ao[..., 0])
    y = y / y.mean(); o = np.dstack([N[..., 0], N[..., 1], np.clip(np.sqrt(y / 4), 0, 1), R[..., 0] if R is not None else np.full((1024, 1024), .6)])      # brightness kept as a square root: finer steps in the dark
    Image.fromarray((o * 255 + .5).clip(0, 255).astype('uint8'), 'RGBA').save(f'{OUT}/N_{i:02d}.png'); print(i, n, 'mean rough', round(o[..., 3].mean(), 2), 'mean colour', (lin.mean((0, 1)) ** .4545).round(2), 'bright', y.min().round(2), y.max().round(2), flush=True)
if __name__ == '__main__':
    from multiprocessing import Pool
    with Pool(4) as p: p.map(do, range(len(L)))
