// Işık dağılımı: evin içine seyrek bir nokta ağı kurulur, her noktadan ışın atılıp pencereden gelen gök ışığı,
// zemine vuran güneş ve duvarlardan seken renk ölçülür. Sonuç 3B dokuya yazılır ve iç mekân malzemeleri bunu okur.
import * as THREE from 'three';
import { MeshBVH } from 'three-mesh-bvh';

const ATLA = /^_|^(vida|civi|kol|kulp|priz|cali|agac|govde|bitki|batarya|cit|citTas|oluk|aplik|bahceMinder|deck)$/;
const ISIN = 72, ARA = .4;
export class Dagilim {
  constructor(az) {
    this.n = az ? 32 : ISIN; this.ara = az ? .5 : ARA; this.is = null; this.geoKirli = true; this.ref = {}; this.bvh = null;
    this.u = { giT: { value: new THREE.Data3DTexture(new Uint16Array(4), 1, 1, 1) }, giMin: { value: new THREE.Vector3() }, giBoy: { value: new THREE.Vector3(1, 1, 1) }, giK: { value: 0 } };
    this.yon = new Float32Array(this.n * 3); for (let i = 0; i < this.n; i++) { const y = 1 - 2 * (i + .5) / this.n, q = Math.sqrt(1 - y * y), a = i * 2.399963; this.yon.set([Math.cos(a) * q, y, Math.sin(a) * q], i * 3); }
  }
  refAl(z) { return this.ref[z] ||= { value: new THREE.Vector3(1, 1, 1) }; }
  // yalnız konutun kendi yarısı: ikiz, x ekseninde aynadır
  geometri(aglar) {
    const l = []; let n = 0; for (const o of Object.values(aglar)) { if (ATLA.test(o.name) || !o.visible || o.material?.userData?.cam || /\.(cicek|yesil|yaprak)$/.test(o.name)) continue; const p = o.geometry.attributes.position; l.push([o, p.array, o.geometry.index?.array]); n += o.geometry.index ? o.geometry.index.count : p.count; }
    const P = new Float32Array(n * 3), K = new Uint16Array(n / 3 | 0); this.ad = l.map(x => x[0].name); let k = 0;
    l.forEach(([, a, ix], m) => { const c = ix ? ix.length : a.length / 3; for (let i = 0; i + 2 < c; i += 3) { const u = ix ? ix[i] * 3 : i * 3, v = ix ? ix[i + 1] * 3 : i * 3 + 3, w = ix ? ix[i + 2] * 3 : i * 3 + 6; if (a[u] > .25 && a[v] > .25 && a[w] > .25) continue; const j = k * 9; P[j] = a[u]; P[j + 1] = a[u + 1]; P[j + 2] = a[u + 2]; P[j + 3] = a[v]; P[j + 4] = a[v + 1]; P[j + 5] = a[v + 2]; P[j + 6] = a[w]; P[j + 7] = a[w + 1]; P[j + 8] = a[w + 2]; K[k++] = m; } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P.slice(0, k * 9), 3)); this.bvh = new MeshBVH(g, { maxLeafTris: 8 }); this.ix = g.index.array; this.K = K; this.uc = k; this.geoKirli = false;
  }
  baslat({ aglar, renk, ic, KN, tepe, gunes, gok, noktalar, oda }) {
    if (this.geoKirli || !this.bvh) this.geometri(aglar); const A = this.ara, nx = Math.ceil(KN.ex / A) + 1, ny = Math.ceil(tepe / A) + 1, z0 = KN.cz0, nz = Math.ceil((KN.cz1 + 1 - z0) / A) + 1, N = nx * ny * nz;
    const s = this.is = { nx, ny, nz, N, z0, A, i: 0, gunes, gok, noktalar, oda, rk: this.ad.map(renk), l: [], rad: null }; // ic: nokta oda içinde mi
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (ic(-(i * A), j * A + .12, z0 + k * A)) s.l.push(i + nx * (j + ny * k));
    s.don = new Uint8Array(N); const m = s.l.length * this.n; s.E = new Float32Array(m * 3); s.hp = new Float32Array(m * 3); s.hm = new Int16Array(m).fill(-1);
  }
  adim(ms) {
    const s = this.is; if (!s) return false; const t0 = performance.now(), ray = new THREE.Ray(), g = new THREE.Ray(), n = this.n, Y = this.yon, G = s.gunes, IX = this.ix, K = this.K;
    while (s.i < s.l.length) {
      const id = s.l[s.i], x = -(id % s.nx) * s.A, y = (id / s.nx | 0) % s.ny * s.A + .12, z = s.z0 + (id / (s.nx * s.ny) | 0) * s.A; let arka = 0;
      for (let q = 0; q < n; q++) {
        const o = (s.i * n + q) * 3; ray.origin.set(x, y, z); ray.direction.set(Y[q * 3], Y[q * 3 + 1], Y[q * 3 + 2]); const h = this.bvh.raycastFirst(ray, THREE.DoubleSide);
        if (!h) { const u = Math.max(0, ray.direction.y), d = ray.direction.y < 0 ? .35 : 1; for (let c = 0; c < 3; c++) s.E[o + c] = s.gok[c] * d * (1.15 - .35 * u); continue; }
        const N1 = h.face.normal, nd = N1.dot(ray.direction); if (nd > 0) { arka++; N1.negate(); } const m = K[IX[h.faceIndex * 3] / 3 | 0], r = s.rk[m]; s.hm[s.i * n + q] = m; const p = h.point.addScaledVector(N1, .02); s.hp[o] = p.x; s.hp[o + 1] = p.y; s.hp[o + 2] = p.z;
        const L = G ? N1.dot(G.y) : 0; if (L > .02) { g.origin.copy(p); g.direction.copy(G.y); if (!this.bvh.raycastFirst(g, THREE.DoubleSide)) for (let c = 0; c < 3; c++) s.E[o + c] = r[c] * G.r[c] * L / Math.PI; }
      }
      if (arka > n * .22) s.don[id] = 2; else s.don[id] = 1; s.i++; if (performance.now() - t0 > ms) return false;
    }
    this.bitir(); return true;
  }
  bitir() { // sekmeler toplanır, duvar içindeki noktalar komşudan doldurulur, hafifçe yumuşatılır
    const s = this.is, n = this.n, { nx, ny, nz, N, A } = s, S = nx * ny; let V = new Float32Array(N * 3);
    const oku = (V, x, y, z, o) => { const i = Math.round(-x / A), j = Math.round((y - .12) / A), k = Math.round((z - s.z0) / A); if (i < 0 || j < 0 || k < 0 || i >= nx || j >= ny || k >= nz) return -1; const d = i + nx * (j + ny * k); return s.don[d] === 1 || o ? d * 3 : -1; };
    const doldur = V => { const d = Uint8Array.from(s.don, v => v === 1 ? 1 : 0); for (let t = 0; t < 4; t++) { const e = d.slice(); for (let i = 0; i < N; i++) { if (e[i]) continue; const x = i % nx, y = (i / nx | 0) % ny, z = i / S | 0; let c = 0, a = 0, b = 0, g = 0; for (const [v, k] of [[x > 0, -1], [x < nx - 1, 1], [y > 0, -nx], [y < ny - 1, nx], [z > 0, -S], [z < nz - 1, S]]) if (v && e[i + k]) { const j = (i + k) * 3; a += V[j]; b += V[j + 1]; g += V[j + 2]; c++; } if (c) { V[i * 3] = a / c; V[i * 3 + 1] = b / c; V[i * 3 + 2] = g / c; d[i] = 1; } } } return d; };
    let dl; for (let t = 0; t < 4; t++) { const Y = new Float32Array(N * 3); s.l.forEach((id, a) => { let R = 0, G = 0, B = 0; for (let q = 0; q < n; q++) { const w = a * n + q, o = w * 3, m = s.hm[w]; let r = s.E[o], g = s.E[o + 1], b = s.E[o + 2]; if (m >= 0) { const k = s.rk[m], j = oku(V, s.hp[o], s.hp[o + 1], s.hp[o + 2], t > 0); if (j >= 0) { r += V[j] * k[0]; g += V[j + 1] * k[1]; b += V[j + 2] * k[2]; } else if (s.hp[o] < -5.1 || s.hp[o + 2] < s.z0 || s.hp[o + 2] > 5.3) { r += s.gok[0] * k[0] * .55; g += s.gok[1] * k[1] * .55; b += s.gok[2] * k[2] * .55; } } R += r; G += g; B += b; } Y[id * 3] = R / n; Y[id * 3 + 1] = G / n; Y[id * 3 + 2] = B / n; }); V = Y; dl = doldur(V); }
    let Y = V; for (let t = 0; t < 2; t++) { const V = Y; Y = new Float32Array(V); for (let i = 0; i < N; i++) { if (!dl[i]) continue; const x = i % nx, y = (i / nx | 0) % ny, z = i / S | 0; let c = 2, a = V[i * 3] * 2, b = V[i * 3 + 1] * 2, g = V[i * 3 + 2] * 2; for (const [v, k] of [[x > 0, -1], [x < nx - 1, 1], [y > 0, -nx], [y < ny - 1, nx], [z > 0, -S], [z < nz - 1, S]]) if (v && s.don[i + k] === 1) { const j = (i + k) * 3; a += V[j]; b += V[j + 1]; g += V[j + 2]; c++; } Y[i * 3] = a / c; Y[i * 3 + 1] = b / c; Y[i * 3 + 2] = g / c; } }
    for (const [z, p] of Object.entries(s.noktalar)) { const j = oku(V, -Math.abs(p[0]), p[1], p[2], 1); if (j >= 0) this.refAl(z).value.set(Math.max(.01, Y[j]), Math.max(.01, Y[j + 1]), Math.max(.01, Y[j + 2])); }
    // kapalı odalar kendi ortalamasına bölünür (a=2): başka odayla ortak kumaşlar da o odanın ışığında kalır
    const O = new Array(N), T0 = {}; for (let i = 0; i < N; i++) { const x = -(i % nx) * A, y = (i / nx | 0) % ny * A + .12, z = s.z0 + (i / S | 0) * A, o = O[i] = s.oda(x, y, z); if (o && s.don[i] === 1) { const t = T0[o] ||= [0, 0, 0, 0]; for (let c = 0; c < 3; c++) t[c] += Y[i * 3 + c]; t[3]++; } }
    const kp = new Uint8Array(N).fill(1); for (let i = 0; i < N; i++) { const t = T0[O[i]]; if (!t) continue; kp[i] = 2; for (let c = 0; c < 3; c++) Y[i * 3 + c] /= Math.max(.002, t[c] / t[3]); }
    const H = new Uint16Array(N * 4), hf = THREE.DataUtils.toHalfFloat; for (let i = 0; i < N; i++) { H[i * 4] = hf(Y[i * 3]); H[i * 4 + 1] = hf(Y[i * 3 + 1]); H[i * 4 + 2] = hf(Y[i * 3 + 2]); H[i * 4 + 3] = hf(dl[i] ? kp[i] : 0); }
    const T = new THREE.Data3DTexture(H, nx, ny, nz); T.format = THREE.RGBAFormat; T.type = THREE.HalfFloatType; T.minFilter = T.magFilter = THREE.LinearFilter; T.unpackAlignment = 1; T.needsUpdate = true; this.u.giT.value.dispose(); this.u.giT.value = T;
    this.u.giMin.value.set(-A / 2, .12 - A / 2, s.z0 - A / 2); this.u.giBoy.value.set(nx * A, ny * A, nz * A);
    this.V = Y; this.bilgi = { nokta: s.l.length, ucgen: this.uc, ref: Object.fromEntries(Object.entries(this.ref).map(([k, v]) => [k, v.value.toArray().map(x => +x.toFixed(3))])) }; this.is = null;
  }
  uygula(m, z) { // z: malzemenin yansıma probu bölgesi; prob noktasında çarpan 1'dir
    const ref = this.refAl(z), ac = { value: z === 'd' ? 0 : 1 }; m.onBeforeCompile = s => { Object.assign(s.uniforms, this.u, { giRef: ref, giAc: ac }); // dış malzemeler aynı programı paylaşır, etkisi kapalıdır
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGi;').replace('#include <project_vertex>', '#include <project_vertex>\nvGi = (modelMatrix * vec4(transformed, 1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGi; uniform sampler3D giT; uniform vec3 giMin, giBoy, giRef; uniform float giK, giAc;').replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
        if (giK * giAc > 0.) { vec3 gw = vGi + inverseTransformDirection(nonPerturbedNormal, viewMatrix) * .24, gq = (vec3(abs(gw.x), gw.yz) - giMin) / giBoy;
          if (all(greaterThan(gq, vec3(0.))) && all(lessThan(gq, vec3(1.)))) { vec4 gt = textureLod(giT, gq, 0.); if (gt.a > .9) { vec3 gr = gt.rgb / mix(giRef, vec3(1.), clamp(gt.a - 1., 0., 1.)); gr = mix(vec3(dot(gr, vec3(.333))), gr, .35); gr = mix(vec3(1.), clamp(gr, .3, 2.), giK); irradiance *= gr; iblIrradiance *= gr; radiance *= mix(vec3(1.), gr, .55); } } }`); };
    m.customProgramCacheKey = () => 'gi1';
  }
}
