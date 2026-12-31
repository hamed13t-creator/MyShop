# How the Realistic look's files are made (v50; the people and animals of v50 were replaced in v51, see `../kawaii`)
The game never loads this folder. It turns Blender scripts and CC0 sources into `real/`.

Needs: Python 3.11+ with `bpy` 5.3.1, `numpy`, `scipy`, `scikit-image`, `Pillow`; Node 22 with `npm install` in `node/`. Working folder: `/tmp/work` (hard-coded), sources in `/tmp/src`.

| Files | What they make |
|---|---|
| `kit.py`, `kit_shop.py`, `kit_wh.py`, `kit_lounge.py`, `kit_street.py`, `kit_city.py` (v52), `kit_auto.py`, `mdump.mjs` | furniture, building parts, props, and smooth versions of the game's own toys, food and cars: `real/k/*.glb`. Run `kit.sh` (about 20 s) |
| `tex_rooms.py`, `node/enc.mjs` | pictures, then KTX2: `real/s/` |
| `node/opt.mjs` | smaller GLBs (quantised, EXT_meshopt_compression) |
| `node/entry.js` | esbuild bundle of the three.js r170 add-ons: `real/lib.js` (three itself stays `three.module.min.js`) |
| `kview.py` | contact sheet of every kit piece |

Contract: meshes `SM_`, materials `MAT_<surface>.<colour key>.<hex>`, metres, y up, vertex colour R = baked shade, G = edge wear. The room surfaces are laid on from three sides, so kit pieces carry no UVs or tangents. 

Sources, all CC0: AmbientCG surfaces and skies. Libraries in `real/`: three.js add-ons and meshoptimizer (MIT), Basis Universal transcoder (Apache 2.0).

After changing a file in `real/`, change the name `REAL` in `sw.js`, or devices keep the old one.
