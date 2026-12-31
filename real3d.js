/* MyShop v50: the Realistic look (computers). room3d.js loads this only when that look is on; it keeps drawing the same room, and this file gives it
   real light (sky photo, sun, lamps), real surfaces (realmat.js), real people and animals (realppl.js, realpets.js) and the camera's finish (shade in corners, glow, film colours). */
import { THREE, kitInit, settled, busy, MEM, TIME, simplify } from './realkit.js';
import { Real, people, PPL, setSexOf } from './realppl.js';
import { RealPet, pets, bird, fish, PETS } from './realpets.js';
import { roomMat, surf, loadSurf, codeOf } from './realmat.js';
import { loadKit, kit, mat, autoGeo, autoClass, setNight } from './realkit3.js';
import { glassMat, glass, water, cloth, whFloor, motes, around } from './realprops.js';
export { kit, mat, autoGeo, autoClass, glassMat, glass, water, cloth, whFloor };
export { surf, codeOf, bird, fish, PPL, PETS, MEM, THREE };
let K = null, RN = null, scene, cam, sun, hemi, lampL, ENV = {}, FX = null, ground = null, base = 1, eve = null;
export async function start(ctx) {
  K = ctx; ({ RN, scene, cam, sun, hemi, lampL } = ctx); setSexOf(ctx.sexOf); kitInit(RN); await Promise.all([loadSurf(), loadKit()]);
  const [d, n] = await Promise.all([envOf('day', 26), envOf('eve', 9)]); ENV = { day: d, eve: n }; eve = null; for (const [k, f] of [['d', 'skyd'], ['e', 'skye']]) if (!SKY[k]) { const t = await new THREE.TextureLoader().loadAsync('./real/' + f + '.jpg'); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.MirroredRepeatWrapping; t.matrixAutoUpdate = false; t.userData.sky = 1; SKY[k] = t; }
  RN.toneMapping = THREE.NoToneMapping; RN.shadowMap.type = THREE.PCFSoftShadowMap; RN.shadowMap.autoUpdate = true;
  if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } sun.shadow.mapSize.set(...(RN.capabilities.maxTextureSize >= 8192 && (navigator.hardwareConcurrency || 4) >= 8 ? [4096, 4096] : [2048, 2048]));
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: .5, far: 40 }); sun.shadow.camera.updateProjectionMatrix(); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; sun.shadow.radius = 2.2;
  if (FX) FX.dispose(); FX = effects(); ground = null; return true;
}
/* ---------- light ---------- */
async function envOf(name, sunK) {                      // a sky photo (CC0) as light: the bright spots get back the strength a photo cannot hold
  const im = await new THREE.ImageLoader().loadAsync('./real/' + name + '.jpg'), c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
  const s = g.getImageData(0, 0, c.width, c.height).data, D = new Uint16Array(c.width * c.height * 4), H = THREE.DataUtils.toHalfFloat, lin = new Float32Array(256).map((_, i) => { const x = i / 255; return x <= .04045 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); });
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) { const i = (y * c.width + x) * 4, o = ((c.height - 1 - y) * c.width + x) * 4, r = lin[s[i]], q = lin[s[i + 1]], b = lin[s[i + 2]], l = r * .21 + q * .72 + b * .07, k = 1 + sunK * Math.pow(Math.max(0, l - .5) * 2, 3); D[o] = H(r * k); D[o + 1] = H(q * k); D[o + 2] = H(b * k); D[o + 3] = H(1); }
  const t = new THREE.DataTexture(D, c.width, c.height, THREE.RGBAFormat, THREE.HalfFloatType); t.mapping = THREE.EquirectangularReflectionMapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = THREE.RepeatWrapping; t.needsUpdate = true;
  const P = new THREE.PMREMGenerator(RN), e = P.fromEquirectangular(t).texture; P.dispose(); return { sky: t, env: e };
}
const R_E = -2.73;                                       // the bright side of the sky photo is where the sun stands
/* [sky light, sun, its colour, lamp x, soft fill, background, exposure] */
const LT = { day: [2.1, 4.2, '#FFEBCF', 2.2, .5, 2.2, 1.0], night: [2.0, .7, '#9DB4FF', 1.9, .3, 1.5, 1.2], dinner: [2.0, .7, '#A9B8FF', 1.7, .3, 1.5, 1.2], wh: [2.0, 3.4, '#FFEFD8', 3, .6, 2.2, 1.0] };
export function light(k, lamp, dist, dark) {
  const q = LT[k] || LT.day, e = k === 'night' || k === 'dinner'; base = q[4]; hemi.intensity = q[4]; hemi.color.set('#FFF6EA'); hemi.groundColor.set('#8A7460'); sun.intensity = q[1]; sun.color.set(q[2]); lampL.intensity = lamp * q[3]; lampL.distance = dist * 1.6; lampL.color.set('#FFC98A');
  scene.environmentRotation.y = scene.backgroundRotation.y = e ? 2.2 : R_E; scene.userData.env = q[0] * (dark ? .6 : 1); scene.backgroundIntensity = q[5]; if (FX) FX.expo = q[6]; if (eve !== e) { eve = e; } setNight(!!e); if (scene.background && scene.background.userData && scene.background.userData.sky) scene.background = sky(); motes(scene, k === 'wh' ? 1 : .55, e); scene.environment = ENV[e ? 'eve' : 'day'].env;
}
/* the sky behind everything: a photo whose lower edge follows the horizon of the camera */
let SKY = {}; const hz = new THREE.Vector3();
export function sky() { return SKY[eve ? 'e' : 'd']; }
function skyFit() { const t = scene.background; if (!t || !t.isTexture || !t.userData.sky) return; cam.getWorldDirection(hz); const yaw = Math.atan2(hz.x, hz.z); hz.y = 0; hz.normalize().multiplyScalar(27).add(cam.position); hz.y = 0; hz.project(cam); const v = Math.min(.92, Math.max(-.6, hz.y * .5 + .5)) - .02, h = .62; t.repeat.set(.62 * Math.min(1.4, cam.aspect / 1.8), 1 / h); t.offset.set(yaw / 6.2832 * -1.4, -v / h); t.updateMatrix(); }
/* ---------- things that room3d.js hands over ---------- */
export function person(o, look, opt) { return new Real(o, look, opt); }
export function pet(o, id) { return new RealPet(o, id, {}); }
export { roomMat };
const FL = { wood: 'planks', tiles: 'ftile', stone: 'paving', marble: 'marble', checker: 'marble', wh: 'concrete' }, WL = { bricks: 'brick', tiles: 'tile', stripes: 'plaster', dots: 'plaster', panels: 'corr' };
export function dress(root) {                          // the flat pictures (floors, patterns, signs) get a real surface and take part in the light
  root.traverse(c => { const m = c.material; if (!c.isMesh || !m || m.isShaderMaterial || m.userData.keep || m.userData.real || !m.map || c.userData.blob || c.userData.toy) return; const k = m.map.userData || {}; let n = null;
    if (k.floor) { n = surf(FL[k.floor] || 'concrete', k.floor === 'checker' || k.map ? { map: m.map, rough: k.map ? 1 : 1.6 } : { color: k.c, axis: c.geometry.type === 'PlaneGeometry' ? 0 : 0 }); }
    else if (k.wall) n = surf(WL[k.wall] || 'plaster', k.wall === 'bricks' || k.wall === 'tiles' || k.wall === 'panels' ? { color: k.c } : { map: m.map });
    else if (m.isMeshBasicMaterial && !k.live) { if (m.blending !== THREE.NormalBlending || m.color.r > 1.05) return; n = new THREE.MeshStandardMaterial({ map: m.map, transparent: m.transparent, side: m.side, roughness: .48, depthWrite: m.depthWrite, opacity: m.opacity, polygonOffset: m.polygonOffset, polygonOffsetFactor: m.polygonOffsetFactor, polygonOffsetUnits: m.polygonOffsetUnits, emissive: '#fff', emissiveMap: m.map, emissiveIntensity: .1 }); }
    else return;
    n.userData.real = 1; n.userData.own = m.userData.own; if (n.map !== m.map) n.userData.map0 = m.map; c.material = n; c.receiveShadow = true; });
}
/* ---------- the camera's finish: scene -> shade in corners -> glow of lights -> film colours ---------- */
const VS = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
function effects() {
  const HF = { type: THREE.HalfFloatType, depthBuffer: false }, q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), oc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), sc = new THREE.Scene(); sc.add(q); q.frustumCulled = false;
  const mk = (f, u, o) => new THREE.ShaderMaterial(Object.assign({ vertexShader: VS, fragmentShader: 'varying vec2 vUv;\n' + f, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false }, o || {}));
  const main = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4, stencilBuffer: true }); main.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedInt248Type); main.depthTexture.format = THREE.DepthStencilFormat;
  const ao = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false }), ao2 = ao.clone(), DN = [0, 1, 2, 3, 4].map(() => new THREE.WebGLRenderTarget(4, 4, HF)), UP = [0, 1, 2, 3].map(() => new THREE.WebGLRenderTarget(4, 4, HF));
  const uD = { value: main.depthTexture }, uPI = { value: new THREE.Matrix4() }, uPR = { value: new THREE.Matrix4() }, uT = { value: new THREE.Vector2() }, tx = () => ({ value: null });
  const POS = 'uniform sampler2D tD; uniform mat4 uPI; vec3 vp(vec2 uv) { float d = texture2D(tD, uv).r; vec4 p = uPI * vec4(vec3(uv, d) * 2. - 1., 1.); return p.xyz / p.w; }\n';
  const mAO = mk(POS + `uniform mat4 uPR; uniform vec2 uT; void main() { float d0 = texture2D(tD, vUv).r; if (d0 > .99999) { gl_FragColor = vec4(1.); return; } vec3 P = vp(vUv);
    vec3 r = vp(vUv + vec2(uT.x, 0.)) - P, l = P - vp(vUv - vec2(uT.x, 0.)), u = vp(vUv + vec2(0., uT.y)) - P, d = P - vp(vUv - vec2(0., uT.y)); vec3 N = normalize(cross(abs(r.z) < abs(l.z) ? r : l, abs(u.z) < abs(d.z) ? u : d));
    float R = .62, n0 = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))), s = 0.; float pr = R * uPR[1][1] / -P.z * .5; float as = uT.x / uT.y;
    for (int i = 0; i < 14; i++) { float k = (float(i) + n0) / 14., a = 6.2832 * (float(i) * .381966 + n0), q = pr * k; vec2 o = vec2(cos(a) * as, sin(a)) * q; vec3 v = vp(vUv + o) - P; float vv = dot(v, v), vn = dot(v, N); float f = max(0., R * R - vv); s += f * f * f * max(0., (vn - .012 + P.z * .0012) / (vv + .004)); }
    float A = max(0., 1. - s * 5. / (pow(R, 6.) * 14.) * .5); gl_FragColor = vec4(A, 0., 0., 1.); }`, { tD: uD, uPI, uPR, uT });
  const mBL = mk(POS + `uniform sampler2D tA; uniform vec2 uS; void main() { float z = vp(vUv).z, s = 0., w = 0.; for (int i = -4; i <= 4; i++) { vec2 o = vUv + uS * float(i); float a = texture2D(tA, o).r, k = exp(-float(i * i) * .09) * max(0., 1. - abs(vp(o).z - z) * 5.); s += a * k; w += k; } gl_FragColor = vec4(w > 0. ? s / w : texture2D(tA, vUv).r); }`, { tD: uD, uPI, tA: tx(), uS: { value: new THREE.Vector2() } });
  const mDN = mk('uniform sampler2D tA; uniform vec2 uS; uniform float uF; vec3 g(vec2 o) { vec3 c = min(texture2D(tA, vUv + o * uS).rgb, vec3(24.)); if (uF > .5) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(1.5, 3.2, l) / (1. + l * .06); } return c; } void main() { gl_FragColor = vec4(g(vec2(0.)) * .25 + (g(vec2(-1., -1.)) + g(vec2(1., -1.)) + g(vec2(-1., 1.)) + g(vec2(1.))) * .125 + (g(vec2(-2., 0.)) + g(vec2(2., 0.)) + g(vec2(0., 2.)) + g(vec2(0., -2.))) * .0625, 1.); }', { tA: tx(), uS: { value: new THREE.Vector2() }, uF: { value: 0 } });
  const mUP = mk('uniform sampler2D tA, tB; uniform vec2 uS; void main() { vec3 c = vec3(0.); for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) c += texture2D(tA, vUv + vec2(x, y) * uS).rgb * (x == 0 ? 2. : 1.) * (y == 0 ? 2. : 1.); gl_FragColor = vec4(c / 16. + texture2D(tB, vUv).rgb, 1.); }', { tA: tx(), tB: tx(), uS: { value: new THREE.Vector2() } });
  const mEND = mk(`uniform sampler2D tC, tA, tB; uniform float uE, uTm; uniform vec2 uR;
    vec3 aces(vec3 c) { const mat3 I = mat3(.59719, .07600, .02840, .35458, .90834, .13383, .04823, .01566, .83777), O = mat3(1.60475, -.10208, -.00327, -.53108, 1.10813, -.07276, -.07367, -.00605, 1.07602); c = I * c; c = (c * (c + .0245786) - .000090537) / (c * (.983729 * c + .4329510) + .238081); return clamp(O * c, 0., 1.); }
    void main() { vec3 c = texture2D(tC, vUv).rgb; float a = texture2D(tA, vUv).r; vec3 k = min(c, vec3(1.)); c *= mix(vec3(1.), vec3(a) + (1. - a) * a * k * .9, smoothstep(3., 1., max(c.r, max(c.g, c.b))) * .92);
      c += texture2D(tB, vUv).rgb * .16; c = aces(c * uE * 1.22);
      float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(l), c, 1.07); c = mix(c, c * c * (3. - 2. * c), .16); c *= mix(vec3(.985, .995, 1.02), vec3(1.015, 1., .975), smoothstep(.1, .75, l)); vec2 q = (vUv - .5) * vec2(1., .8); c *= 1. - dot(q, q) * .42;
      c = mix(c * 12.92, 1.055 * pow(max(c, vec3(0.)), vec3(1. / 2.4)) - .055, step(.0031308, c)); c += (fract(52.9829189 * fract(dot(gl_FragCoord.xy + uTm, vec2(.06711056, .00583715)))) - .5) / 170.; gl_FragColor = vec4(c, 1.); }`, { tC: { value: main.texture }, tA: { value: ao.texture }, tB: { value: UP[0].texture }, uE: { value: 1 }, uTm: { value: 0 }, uR: { value: new THREE.Vector2() } });
  const S = new THREE.Vector2(); let W = 0, H = 0; const pass = (m, t) => { q.material = m; RN.setRenderTarget(t); RN.render(sc, oc); };
  return { expo: 1, main,
    size() { RN.getDrawingBufferSize(S); if (S.x === W && S.y === H) return; W = S.x; H = S.y; main.setSize(W, H); const w = Math.max(1, W >> 1), h = Math.max(1, H >> 1); ao.setSize(w, h); ao2.setSize(w, h); DN.forEach((t, i) => t.setSize(Math.max(2, W >> (i + 1)), Math.max(2, H >> (i + 1)))); UP.forEach((t, i) => t.setSize(DN[i].width, DN[i].height)); },
    draw() { this.size(); const au = RN.shadowMap.autoUpdate, inf = RN.info; inf.autoReset = false; inf.reset(); RN.setRenderTarget(main); RN.render(scene, cam); const st = { calls: inf.render.calls, triangles: inf.render.triangles }; RN.shadowMap.autoUpdate = false;
      uPI.value.copy(cam.projectionMatrixInverse); uPR.value.copy(cam.projectionMatrix); uT.value.set(1 / ao.width, 1 / ao.height); pass(mAO, ao); mBL.uniforms.tA.value = ao.texture; mBL.uniforms.uS.value.set(1 / ao.width, 0); pass(mBL, ao2); mBL.uniforms.tA.value = ao2.texture; mBL.uniforms.uS.value.set(0, 1 / ao.height); pass(mBL, ao);
      DN.forEach((t, i) => { const s = i ? DN[i - 1] : main; mDN.uniforms.tA.value = s.texture; mDN.uniforms.uS.value.set(1 / s.width, 1 / s.height); mDN.uniforms.uF.value = i ? 0 : 1; pass(mDN, t); }); for (let i = 3; i >= 0; i--) { const a = i === 3 ? DN[4] : UP[i + 1]; mUP.uniforms.tA.value = a.texture; mUP.uniforms.tB.value = DN[i].texture; mUP.uniforms.uS.value.set(1 / a.width, 1 / a.height); pass(mUP, UP[i]); }
      mEND.uniforms.uE.value = this.expo; mEND.uniforms.uTm.value = (TIME.value * 60 | 0) % 8; pass(mEND, null); RN.shadowMap.autoUpdate = au; this.stat = st; },
    dispose() { [main, ao, ao2, ...DN, ...UP].forEach(t => t.dispose()); main.depthTexture.dispose(); [mAO, mBL, mDN, mUP, mEND].forEach(m => m.dispose()); q.geometry.dispose(); } };
}
export function draw(dt) {
  if (!ground) { ground = around(); } if (ground.parent !== scene) scene.add(ground); ground.userData.clear(cam); TIME.value += dt; people(dt, cam); pets(dt); skyFit(); scene.environmentIntensity = (scene.userData.env || .6) * (hemi.intensity / base); FX.draw();
}
export const stats = () => ({ calls: FX && FX.stat ? FX.stat.calls : 0, tris: FX && FX.stat ? FX.stat.triangles : 0, texMB: +(MEM.tex / 1048576).toFixed(1), people: PPL.size, pets: PETS.size, busy: busy(), ok: [...PPL].filter(p => p.ok).length, fail: [...PPL].filter(p => p.fail).length });
export { settled };
