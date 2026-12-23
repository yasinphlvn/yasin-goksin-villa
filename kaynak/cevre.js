// Evin çevresi: dalgalı renkli arazi, sokak ve kaldırım, ağaçlar, çalılar ve uzaktaki komşu evler.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { yaprakGeo, O } from './ev.js';

let tohum = 11; const rnd = () => (tohum = (tohum * 16807) % 2147483647) / 2147483647;
const h2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const gur = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return (h2(i, j) * (1 - u) + h2(i + 1, j) * u) * (1 - v) + (h2(i, j + 1) * (1 - u) + h2(i + 1, j + 1) * u) * v; };
const fb = (x, y) => gur(x, y) * .55 + gur(x * 2.1 + 9, y * 2.1) * .3 + gur(x * 4.3, y * 4.3 + 5) * .15;
const boya = (g, f) => { const p = g.attributes.position, c = new Float32Array(p.count * 3), r = new THREE.Color(); for (let i = 0; i < p.count; i++) { f(r, p.getX(i), p.getY(i), p.getZ(i), i); c.set([r.r, r.g, r.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; };
const duzRenk = (g, k) => { const c = new THREE.Color(k); return boya(g.index ? g.toNonIndexed() : g, r => r.copy(c)); };

export function arazi() { // ortası parsel kadar boş, dışa doğru seyrekleşen ağ
  const A = 192, H = 46, p = [], uv = [], ix = [], R = 430;
  for (let j = 0; j <= H; j++) for (let i = 0; i <= A; i++) {
    const a = i / A * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), k = Math.min(O.SX / Math.max(1e-6, Math.abs(c)), (s > 0 ? O.SZ1 : -O.SZ0) / Math.max(1e-6, Math.abs(s))), u = j / H, d = k + (R - k) * Math.pow(u, 2.6); p.push(c * d, 0, s * d); uv.push(c * d, s * d);
  }
  for (let j = 0; j < H; j++) for (let i = 0; i < A; i++) { const a = j * (A + 1) + i, b = a + A + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
  const yes = new THREE.Color(0xb4b886), kuru = new THREE.Color(0xe0cf98), koyu = new THREE.Color(0x7d9467), t = new THREE.Color();
  return boya(g, (r, x, y, z) => { const n = fb(x * .035 + 40, z * .035 + 7), m = fb(x * .011 + 3, z * .011 + 60), d = Math.hypot(x, z); r.copy(yes).lerp(koyu, THREE.MathUtils.smoothstep(n, .42, .72)).lerp(kuru, THREE.MathUtils.smoothstep(m, .5, .62) * .75 * THREE.MathUtils.smoothstep(d, 22, 60)); t.copy(r).multiplyScalar(.86 + .28 * n); r.copy(t); });
}

function agacGeo(tip, n, k) { // 0 geniş yapraklı, 1 kavak, 2 zeytin
  const l = [], B = [[2.9, 5.4], [1.1, 9.5], [2.2, 3.8]][tip], [R, H] = B, yes = [[.21, .26, .10], [.25, .30, .12], [.34, .36, .26]][tip];
  const g0 = new THREE.CylinderGeometry(.09 * R ** .5, .17 * R ** .5, H * .6, 7, 1); g0.translate(0, H * .3, 0); l.push(duzRenk(g0, 0x5b4a3a));
  const kume = tip === 1 ? [0, 1, 2, 3, 4].map(i => [0, H * (.3 + i * .155), 0, R * [.8, 1, .95, .75, .45][i], 1.5]) : [[0, H * .8, 0, R * .62, .85], ...[0, 1, 2, 3, 4].map(i => [Math.cos(i * 1.257) * R * .5, H * (.56 + .09 * (i % 3)), Math.sin(i * 1.257) * R * .5, R * (.44 + .07 * (i % 2)), .85])];
  for (const [x, y, z, r, e] of kume) {
    const c = new THREE.IcosahedronGeometry(r * .66, 1); c.scale(1, e, 1); c.translate(x, y, z); l.push(boya(c, (k, X, Y) => k.setRGB(...yes).multiplyScalar(.2 + .16 * Math.max(0, (Y - y) / r))));
    const q = yaprakGeo(x, y, z, r, n, (tip === 1 ? .13 : .17) * k, e); l.push(boya(q, (k, X, Y, Z, i) => k.setRGB(...yes).multiplyScalar((.62 + .62 * h2(i / 6 | 0, 3)) * (.72 + .4 * THREE.MathUtils.clamp((Y - y) / r * .5 + .5, 0, 1)))));
  }
  for (const g of l) for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) g.deleteAttribute(k);
  return mergeGeometries(l);
}
function evGeo(renk, cati) { // uzaktan bakılacak sade komşu ev
  const l = [], k = (x0, x1, y0, y1, z0, z1, c) => { const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); l.push(duzRenk(g, c)); };
  k(-4.6, 4.6, 0, 5.6, -5, 5, renk); k(-4.7, 4.7, 0, .45, -5.1, 5.1, 0x6d6a65);
  const s = new THREE.Shape([[-4.6, 5.6], [4.6, 5.6], [0, 7.7]].map(q => new THREE.Vector2(...q))), u = new THREE.ExtrudeGeometry(s, { depth: 10, bevelEnabled: false }); u.translate(0, 0, -5); l.push(duzRenk(u, renk));
  for (const y of [-1, 1]) { const g = new THREE.BoxGeometry(5.75, .16, 11.2); g.rotateZ(-y * Math.atan(2.1 / 4.6)); g.translate(y * 2.5, 6.66, 0); l.push(duzRenk(g, cati)); }
  k(1.6, 2.2, 6.6, 8.2, -2, -1.3, renk);
  for (const z of [-5.03, 5.03]) for (const [x, y, w, h] of [[-2.6, 1, 1.5, 1.4], [2.6, 1, 1.5, 1.4], [-2.6, 3.9, 1.5, 1.3], [0, 3.9, 1.1, 1.3], [2.6, 3.9, 1.5, 1.3]]) { k(x - w / 2 - .07, x + w / 2 + .07, y - .07, y + h + .07, z - .02, z + .02, 0xf0efeb); k(x - w / 2, x + w / 2, y, y + h, z - .05, z + .05, 0x2c363d); }
  for (const x of [-4.63, 4.63]) for (const [z, y] of [[-2.6, 1], [2.4, 1], [-2.6, 3.9], [2.4, 3.9]]) { k(x - .02, x + .02, y - .07, y + 1.4, z - .72, z + .72, 0xf0efeb); k(x - .05, x + .05, y, y + 1.33, z - .65, z + .65, 0x2c363d); }
  k(-.55, .55, .3, 2.5, -5.08, -4.9, 0x4b3324);
  return mergeGeometries(l);
}

export function cevreKur({ doku, az }) {
  tohum = 11; const g = new THREE.Group(), G = O.KOT, M = new THREE.Matrix4(), q = new THREE.Quaternion(), E = new THREE.Euler();
  const koy = (kaynak, x, z, a, s, t) => { const c = kaynak.clone(); c.applyMatrix4(M.compose(new THREE.Vector3(x, G - .08, z), q.setFromEuler(E.set(0, a, 0)), new THREE.Vector3(s, s * (.9 + rnd() * .25), s))); if (t) { const k = c.attributes.color, f = [t * (.94 + rnd() * .12), t, t * (.9 + rnd() * .15)]; for (let i = 0; i < k.count; i++) k.setXYZ(i, k.getX(i) * f[0], k.getY(i) * f[1], k.getZ(i) * f[2]); } return c; };
  const doy = d => { const t = doku.al(d), y = {}; for (const k of ['map', 'normalMap']) { y[k] = t[k].clone(); y[k].repeat.set(1 / t.ext[0], 1 / t.ext[1]); y[k].needsUpdate = true; } return y; };
  const duz = (x0, x1, z0, z1, y, mat) => { const p = new THREE.PlaneGeometry(x1 - x0, z1 - z0); p.rotateX(-Math.PI / 2); p.translate((x0 + x1) / 2, y, (z0 + z1) / 2); const a = p.attributes; for (let i = 0; i < a.position.count; i++) a.uv.setXY(i, a.position.getX(i), a.position.getZ(i)); const m = new THREE.Mesh(p, mat); m.receiveShadow = true; g.add(m); return m; };
  const Z = O.SZ0, asf = new THREE.MeshStandardMaterial({ roughness: .94, ...doy({ pat: 'toprak', c1: '#6a6b6c', c2: '#55575a' }) }), kal = new THREE.MeshStandardMaterial({ roughness: .9, ...doy({ pat: 'kilit', c1: '#a5a29b', c2: '#8f8d88', c3: '#77756f', w: 20, h: 10, g: 4, ofs: .5 }) });
  duz(-190, 190, Z - 8.4, Z - 2.1, G - .035, asf); duz(-190, 190, Z - 2, Z - .12, G + .0, kal);
  const cz = []; { const b = (x0, x1, y0, y1, z0, z1, c) => { const k = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); k.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); cz.push(duzRenk(k, c)); }; for (let x = -60; x < 60; x += 1) b(x, x + .985, G - .1, G + .012, Z - 2.14, Z - 2, 0xb3b0a8); b(-190, 190, G - .1, G + .0, Z - 8.55, Z - 8.4, 0xa9a69e); for (let x = -90; x < 90; x += 6) b(x, x + 3, G - .06, G - .029, Z - 5.3, Z - 5.18, 0xe9e7e0); }
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85, side: THREE.DoubleSide }), yap = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .72, side: THREE.DoubleSide });
  const evler = [[-31, -34, .03, 0xe9e2d4, 0x8a4a35], [-9, -36, -.04, 0xd8d3c8, 0x4a4d50], [17, -35, .02, 0xefece6, 0x7a4333], [44, -37, -.05, 0xd9c9ae, 0x57504a], [-36, 6, 1.6, 0xefece6, 0x4a4d50], [38, 2, 1.52, 0xe3d8c5, 0x8a4a35]];
  for (const [x, z, a, r, c] of evler) cz.push(koy(evGeo(r, c), x, z, a, 1));
  g.add(Object.assign(new THREE.Mesh(mergeGeometries(cz), mat), { receiveShadow: true }));
  const dolu = (x, z, p) => Math.abs(x) < O.SX + p && z > Z - 1 - p && z < O.SZ1 + p || Math.abs(z - (Z - 5.2)) < 5 + p * .4 || evler.some(e => Math.hypot(e[0] - x, e[1] - z) < 7 + p);
  const tip = [0, 1, 2].map(t => agacGeo(t, az ? 45 : 70, 2.3)), sik = az ? null : [0, 1, 2].map(t => agacGeo(t, 300, 1.05)), ln = [], l = [], yer = [], n = az ? 46 : 104;
  for (let t = 0; t < 2600 && yer.length < n; t++) { const a = rnd() * 6.2832, d = 17 + Math.pow(rnd(), 1.35) * 105, x = Math.cos(a) * d, z = Math.sin(a) * d; if (dolu(x, z, 3.2) || fb(x * .03 + 20, z * .03) < .46 && rnd() < .8 || yer.some(y => Math.hypot(y[0] - x, y[1] - z) < 4.4)) continue; const k = rnd() < .62 ? 0 : rnd() < .5 ? 1 : 2, s = .75 + rnd() * .6; yer.push([x, z, (k === 1 ? 1.4 : 3) * s]); (sik && d < 48 ? ln : l).push(koy(sik && d < 48 ? sik[k] : tip[k], x, z, rnd() * 6, s, .8 + rnd() * .45)); }
  const cali = yaprakGeo(0, .5, 0, .8, az ? 60 : 120, .13, .8), cc = boya(cali, (r, x, y, z, i) => r.setRGB(.24, .29, .13).multiplyScalar(.6 + .7 * h2(i / 6 | 0, 8))); { const ic = new THREE.IcosahedronGeometry(.5, 1); ic.translate(0, .42, 0); const t = mergeGeometries([cc, duzRenk(ic, 0x1f2d10)]); for (let i = 0; i < (az ? 50 : 120); i++) { const a = rnd() * 6.2832, d = 14 + Math.pow(rnd(), 1.5) * 70, x = Math.cos(a) * d, z = Math.sin(a) * d; if (dolu(x, z, 1)) continue; l.push(koy(t, x, z, rnd() * 6, .5 + rnd() * .9, .8 + rnd() * .5)); } }
  const dil = {}; for (const [i, k] of [...l.map(k => ['', k]), ...ln.map(k => ['n', k])]) { k.computeBoundingBox(); const m = k.boundingBox.getCenter(new THREE.Vector3()); (dil[i + Math.floor((Math.atan2(m.z, m.x) + Math.PI) / Math.PI * 3.999)] ||= []).push(k); } for (const k in dil) g.add(new THREE.Mesh(mergeGeometries(dil[k]), yap)); // dilimler: görünmeyen yön çizilmez
  { // ağaç altı gölgesi
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 4, 32, 32, 32); gr.addColorStop(0, 'rgba(0,0,0,.62)'); gr.addColorStop(.6, 'rgba(0,0,0,.4)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
    const s = yer.map(([X, Zz, r]) => { const p = new THREE.PlaneGeometry(r * 2.5, r * 2.5); p.rotateX(-Math.PI / 2); p.translate(X, G - .025, Zz); return p; }), m = new THREE.Mesh(mergeGeometries(s), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); m.name = 'golge'; m.renderOrder = -1; g.add(m);
  }
  g.traverse(o => { if (o.isMesh) o.userData.aoYok = true; o.raycast = () => { }; }); return g;
}
