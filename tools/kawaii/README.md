# How the kawaii people and animals are made (v51)
The game never loads this folder. It turns Blender (Python `bpy` 5.3.1, `numpy`, `scikit-image`) scripts into `kawaii.bin`. Every shape is our own; no outside models.

| File | What it does |
|---|---|
| `kw.py` | the skeleton, the seven body shapes (kid boy/girl, man, lady, heavy, older man/lady), tools for lofts, hair strands and seams, the export |
| `pieces.py` | the 78 pieces: body, 23 hairs, tops, bottoms, shoes, hats, glasses, extras. `python3 pieces.py h_bob t_dress` builds only those |
| `kwpets.py` | cat, dog, bunny, turtle, parrot, three fish |
| `pack.py` | all of it into one small file: positions in steps of 0.1 mm, the other six body shapes as a curve of the first one, raw deflate |
| `all.sh` | everything, in this order |

Working folder: `/tmp/work` (hard-coded). The body has no skin under the clothes: the game cuts out what a garment covers (`hides` in `kawaii.js`), and people are never drawn without clothes.
In the game: `kawaii.js` (people: puts the pieces together, colours, faces, movement), `kawpets.js` (animals), `people3d.js` (the choices), `walk3d.js` (the way round the shelves).
