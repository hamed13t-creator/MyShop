/* MyShop v50: the furniture, building parts and props made in Blender (tools/real3d/kit*.py -> real/k/*.glb), handed to the game's own builders piece by piece.
   Names: SM_<thing>; material MAT_<surface>.<colour name>.<colour>. The vertex colours hold the baked shade (red) and the worn edges (green).
   Everything still goes through room3d.js's bake(), so a whole room part stays one draw call. */
import { THREE, model } from './realkit.js';
const KIT = new Map(), AUTO = new Map(), MATS = new Map(), PACKS = ['shop', 'wh', 'lounge', 'street', 'auto', 'city', 'river'];
const plain = a => { const n = a.count, s = a.itemSize, F = new Float32Array(n * s); for (let i = 0; i < n; i++) for (let k = 0; k < s; k++) F[i * s + k] = a.getComponent(i, k); return new THREE.BufferAttribute(F, s); };
export async function loadKit() {
  if (KIT.size) return;
  const all = await Promise.all(PACKS.map(p => model('k/' + p)));
  all.forEach((G, j) => { G.scene.updateMatrixWorld(true); G.scene.traverse(o => { if (!o.isMesh) return; let q = o; while (q && !/^SM_/.test(q.userData.name || '')) q = q.parent; if (!q) return; const name = q.userData.name.slice(3), a = o.geometry.attributes, g = new THREE.BufferGeometry();
    g.setAttribute('position', plain(a.position)); g.setAttribute('normal', plain(a.normal)); g.setIndex(o.geometry.index); g.applyMatrix4(o.matrixWorld); const c = a.color, n = a.position.count, U = new Uint8Array(n * 2); for (let i = 0; i < n; i++) { U[i * 2] = c ? c.getX(i) * 255 : 255; U[i * 2 + 1] = c ? c.getY(i) * 255 : 0; }
    const ib = new THREE.InterleavedBuffer(U, 2); g.setAttribute('ao', new THREE.InterleavedBufferAttribute(ib, 1, 0, true)); g.setAttribute('edge', new THREE.InterleavedBufferAttribute(ib, 1, 1, true)); g.userData.kit = true; g.computeBoundingBox(); o.geometry.dispose();
    const m = o.material.name.replace(/^MAT_/, ''); if (PACKS[j] === 'auto') AUTO.set(name.replace(/\W/g, '') + '|' + parseInt(m, 10), g); else { const [cls, key, hex] = m.split('.'); if (!KIT.has(name)) KIT.set(name, []); KIT.get(name).push({ cls, key, hex: '#' + hex, g }); } }); });
}
/* a plain material that says what it is made of */
export function mat(cls, c) { const k = cls + c; let m = MATS.get(k); if (!m) { m = cls === 'glow' ? new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(2.4) }) : new THREE.MeshStandardMaterial({ color: c, roughness: .8 }); m.userData.mc = cls; MATS.set(k, m); } return m; }
let night = false; export const setNight = v => { night = v; };
/* one thing: o = { tint: { colour name: colour }, x, y, z, ry, s | sx, sy, sz, only, skip } */
export function kit(name, par, o) {
  const L = KIT.get(name); if (!L) { if (!MISS.has(name)) { MISS.add(name); console.warn('real: no kit piece', name); } return null; } o = o || {}; const q = new THREE.Group(); q.name = 'SM_' + name; q.position.set(o.x || 0, o.y || 0, o.z || 0); q.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0); const s = o.s || 1; q.scale.set(o.sx || s, o.sy || s, o.sz || s);
  L.forEach(p => { const c = (o.tint && o.tint[p.key]) || p.hex; let cls = p.cls; if (cls === 'lampglass') cls = night ? 'glow' : 'china'; else if (cls === 'opal') cls = night ? 'glow' : 'lampon'; q.add(new THREE.Mesh(p.g, cls === 'lampon' ? soft(c) : mat(cls, c))); }); par.add(q); return q;
}
const MISS = new Set(), SOFTL = new Map(); function soft(c) { let m = SOFTL.get(c); if (!m) { m = new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(1.15) }); SOFTL.set(c, m); } return m; }
/* the smooth version of one of the game's low-poly models, and what that part is made of */
export const autoGeo = (name, i) => AUTO.get(name.replace(/\W/g, '') + '|' + i) || null;
export function autoClass(name, m) {
  if (/^(sedan|taxi|delivery|t_open|t_refuse|t_front)/.test(name)) return /tire|tyre|wheel|black|rubber/i.test(m) ? 'rubber' : 'china'; if (/^t_steam/.test(name)) return 'plastic';
  if (/^c(Win|Shop|Door|Corn|Roof|Boll|Manh)/.test(name)) return /Glass|Interior/.test(m) ? 'china' : /Slate/.test(m) ? 'roof' : /Brick/.test(m) ? 'brick' : 'paint';
  if (/^t_/.test(name)) return /woolly|snowman/.test(name) ? 'velvet' : /backpack/.test(name) ? 'linen' : /treasure/.test(name) ? 'wood' : 'plastic';
  if (/^(Soda|Jar|PeanutB|Cooking)/.test(name)) return 'china'; if (/^(House)/.test(name)) return 'leaf'; if (/^(Chair|Table)/.test(name)) return 'wood'; return 'food';
}
