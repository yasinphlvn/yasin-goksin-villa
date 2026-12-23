// Fotoğraflardan ölçeklenen ikiz villa. Birim metre. -x: çit tarafı, +z: bahçe, -z: yol.
// Her parçanın geometrisi tek ağda toplanır; doku koordinatları gerçek ölçüdedir (1 birim = 1 m).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

import { alanKur, aynaRect, iceri, KN } from './alan.js';
import { yapiKur } from './yapi.js';
import { duzenle, bukum, aynala } from './duzen.js';
import { esyaKur, epid, roller } from './esya.js';

export const O = { W: 5, D: 5.2, U: 6.4, F1: 3.05, KOT: -.35, E: 5.55, EG: .36, SX: 9.2, SZ0: -15, SZ1: 19, EX: -7.575, EZ: -.85 }; // EX, EZ: mutfak eki dış yüzü (bahçe duvarı harpuştasına 1,5 m) ve başlangıcı
const { W, D, U, F1, KOT, E, EG, EX, EZ } = O;
export const cy = x => E + (W - Math.abs(x)) * EG;      // çatı alt kotu
const tv = x => cy(x) - .16;                            // iç tavan kotu
let tohum = 7; const rnd = () => (tohum = (tohum * 16807) % 2147483647) / 2147483647;

export function evKur(sec) {
  tohum = 7;
  const P = {}, adet = {}, mt = {}; const pen = [], BK0 = bukum(sec.olcu); let ayna = false, say = 1, alanda = false;
  const AL = sec.alanlar || [], bosR = AL.filter(a => a.temizle !== false).flatMap(a => aynaRect(a).map(r => [...r, a.kat || 0])), disR = AL.filter(a => !iceri(a)), ust = (x, z, l, e = 0) => l.some(r => x > r[0] - e && x < r[1] + e && z > r[2] - e && z < r[3] + e);
  const agacYok = bosR.filter(r => !r[4]);
  const ekle = (part, g) => {
    if (g.index) { const n = g.toNonIndexed(); g.dispose(); g = n; }
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    g.clearGroups(); g.userData.birim = ayna; g.userData.alan = alanda; (P[part] ||= []).push(g);
  };
  const N = (part, n = 1) => { adet[part] = (adet[part] || 0) + n * (ayna ? 2 : 1); };
  const L = (part, n) => { mt[part] = (mt[part] || 0) + n * (ayna ? 2 : 1); };
  // dünya ölçekli UV: g = ahşap damar ekseni
  const uvle = (g, dam, kay = 0) => {
    const p = g.attributes.position, n = g.attributes.normal, idx = g.index, u = new Float32Array(p.count * 2), ox = kay ? rnd() * 5 : 0, oy = kay ? rnd() * 5 : 0;
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(); const T = idx ? idx.count : p.count;
    if (idx) { const h = g.toNonIndexed(); g.dispose(); return uvle(h, dam, kay); }
    for (let i = 0; i < T; i += 3) {
      a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a); b.cross(c); const X = Math.abs(b.x), Y = Math.abs(b.y), Z = Math.abs(b.z);
      const e = Y >= X && Y >= Z ? ['x', 'z'] : X >= Z ? ['z', 'y'] : ['x', 'y']; if (dam && e[1] === dam) e.reverse();
      for (let j = i; j < i + 3; j++) { a.fromBufferAttribute(p, j); u[j * 2] = a[e[0]] + ox; u[j * 2 + 1] = a[e[1]] + oy; }
    }
    g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); return g;
  };
  const kutu = (part, x0, x1, y0, y1, z0, z1, o = {}) => {
    const w = Math.abs(x1 - x0), h = Math.abs(y1 - y0), d = Math.abs(z1 - z0); if (w < 1e-4 || h < 1e-4 || d < 1e-4) return;
    const r = Math.min(o.r || 0, w / 2.02, h / 2.02, d / 2.02);
    const g = r > .0005 ? new RoundedBoxGeometry(w, h, d, o.seg || 2, r) : new THREE.BoxGeometry(w, h, d);
    const m = Math.max(w, h, d), dam = o.dam || (m === h ? 'y' : m === w ? 'x' : 'z');
    if (o.rot) g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...o.rot)));
    g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); ekle(part, uvle(g, dam, o.kay ?? (o.r ? 1 : 0)));
  };
  const kb = (part, cx, y0, cz, w, h, d, o) => kutu(part, cx - w / 2, cx + w / 2, y0, y0 + h, cz - d / 2, cz + d / 2, o);
  const sil = (part, a, b, r, o = {}) => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), l = d.length();
    const g = new THREE.CylinderGeometry(o.r2 ?? r, r, l, o.seg || 12, 1, !!o.acik); g.translate(0, l / 2, 0);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); g.translate(A.x, A.y, A.z); ekle(part, g);
  };
  const kure = (part, x, y, z, r, s = [1, 1, 1], seg = 16) => { const g = new THREE.SphereGeometry(r, seg, Math.max(6, seg * .6 | 0)); g.scale(...s); g.translate(x, y, z); ekle(part, g); };
  // düz duvar: eksen 'x' ise (u=x) yüzü z'ye, 'z' ise (u=z) yüzü x'e bakar. delik: [u0,u1,y0,y1] veya nokta dizisi
  const duvar = (part, eks, poz, kal, nok, delik = []) => {
    const s = new THREE.Shape(nok.map(p => new THREE.Vector2(...p)));
    for (const h of delik) { const q = Array.isArray(h[0]) ? h : [[h[0], h[2]], [h[1], h[2]], [h[1], h[3]], [h[0], h[3]]]; s.holes.push(new THREE.Path(q.map(p => new THREE.Vector2(...p)))); }
    const g = new THREE.ExtrudeGeometry(s, { depth: kal, bevelEnabled: false });
    if (eks === 'z') { g.applyMatrix4(new THREE.Matrix4().set(0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1)); const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i += 3) for (const t of [p, n]) for (const k of [0, 1, 2]) { const v = t.array[i * 3 + 3 + k]; t.array[i * 3 + 3 + k] = t.array[i * 3 + 6 + k]; t.array[i * 3 + 6 + k] = v; } g.translate(poz, 0, 0); } else g.translate(0, 0, poz);
    ekle(part, uvle(g, 'y'));
  };
  const dik = (u0, u1, y0, y1) => [[u0, y0], [u1, y0], [u1, y1], [u0, y1]];
  const egik = (x0, x1, y0, f) => [[x0, y0], [x1, y0], [x1, f(x1)], [x0, f(x0)]];
  const vida = (part, x, y, z, eks = 'y', r = .0045) => { const g = new THREE.CylinderGeometry(r, r, .003, 8); if (eks === 'z') g.rotateX(Math.PI / 2); if (eks === 'x') g.rotateZ(Math.PI / 2); g.translate(x, y, z); ekle(part, g); N(part); };

  /* ---------- doğrama ---------- */
  // eks 'x' cephe pencereleri. ic: iç yönü (+1/-1). n: kanat sayısı, tip: 'pen' | 'surme'
  const pencere = (x0, x1, y0, y1, z, ic, n, o = {}) => {
    const f = .065, d = .075, e = .055, ust = o.ust || (() => y1); const Z = z; if (!o.ust && ayna) pen.push({ x0, x1, y0, y1, z, ic });
    duvar('dograma', 'x', Z - d / 2, d, egik(x0, x1, y0, ust), [egik(x0 + f, x1 - f, y0 + f, x => ust(x) - f)]); N('dograma');
    const w = (x1 - x0 - 2 * f) / n; const trans = o.trans;
    for (let i = 0; i < n; i++) {
      const a = x0 + f + i * w, b = a + w, zz = Z + (o.surme ? (i % 2 ? .02 : -.02) : 0); const alt = trans && !o.ustbol ? trans : y0 + f, a1 = a + .003, b1 = b - .003; const u2 = x => ust(x) - f - .003;
      const parc = trans ? [[y0 + f + .003, () => trans - .003], [trans + .003, u2]] : [[y0 + f + .003, u2]];
      for (const [q0, q1] of parc) {
        const ka = o.sabit ? .028 : e; duvar('dograma', 'x', zz - .03, .06, egik(a1, b1, q0, q1), [egik(a1 + ka, b1 - ka, q0 + ka, x => q1(x) - ka)]);
        duvar('cam', 'x', zz - .003, .006, egik(a1 + ka - .004, b1 - ka + .004, q0 + ka - .004, x => q1(x) - ka + .004));
      }
      if (!o.sabit && (!o.surme || i % 2)) { const hx = i % 2 ? a + .032 : b - .032, hy = o.surme ? y0 + 1.05 : (y0 + y1) / 2; kutu('kol', hx - .012, hx + .012, hy - .035, hy + .035, zz + ic * .03, zz + ic * .042); kutu('kol', hx - .009, hx + .009, o.surme ? hy - .16 : hy - .12, o.surme ? hy + .16 : hy + .01, zz + ic * .058, zz + ic * .074, { r: .006 }); sil('kol', [hx, hy, zz + ic * .04], [hx, hy, zz + ic * .06], .007, { seg: 8 }); vida('vida', hx, hy + .026, zz + ic * .043, 'z', .004); vida('vida', hx, hy - .026, zz + ic * .043, 'z', .004); N('kol'); }
    }
  };
  /* ---------- korkuluk ---------- */
  const kork = (nok, h = .95) => {
    for (let i = 0; i < nok.length - 1; i++) {
      const A = new THREE.Vector3(...nok[i]), B = new THREE.Vector3(...nok[i + 1]), d = B.clone().sub(A), l = d.length(), yz = Math.hypot(d.x, d.z), ux = d.x / yz, uz = d.z / yz; L('korkuluk', l); L('kupeste', l);
      const g = new THREE.BoxGeometry(.045, .035, l + .03); g.applyQuaternion(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(B, A, new THREE.Vector3(0, 1, 0)))); g.translate((A.x + B.x) / 2, (A.y + B.y) / 2 + h, (A.z + B.z) / 2); ekle('kupeste', uvle(g, Math.abs(uz) > .5 ? 'z' : 'x', 1));
      if (sec.korkuluk !== 'cubuk') {
        const s = new THREE.Shape([[.02, .03], [yz - .02, d.y + .03], [yz - .02, d.y + h], [.02, h]].map(p => new THREE.Vector2(...p))); const G = new THREE.ExtrudeGeometry(s, { depth: .012, bevelEnabled: false }); G.translate(0, 0, -.006); G.rotateY(-Math.atan2(uz, ux)); G.translate(A.x, A.y, A.z); ekle('korkuluk', G);
        for (const t of [.14, .86]) { const x = A.x + d.x * t, y = A.y + d.y * t, z = A.z + d.z * t; sil('camVida', [x - uz * .022, y + .09, z + ux * .022], [x + uz * .022, y + .09, z - ux * .022], .021, { seg: 16 }); kutu('camVida', x - .025, x + .025, y - .02, y + .075, z - .025, z + .025, { r: .004 }); N('camVida'); }
      } else { const n = Math.max(1, Math.round(yz / .105)); for (let j = 0; j <= n; j++) { const t = j / n; sil('korkuluk', [A.x + d.x * t, A.y + d.y * t, A.z + d.z * t], [A.x + d.x * t, A.y + d.y * t + h, A.z + d.z * t], .007, { seg: 8 }); } }
    }
  };

  /* ================= BİR KONUT (x: -5 … 0) ================= */
  ayna = true;
  const rGar = [-3.7, -.95, 0, 2.5], yPen = [[-4.3, -3.1, .95, 2.35], [-1.95, -.75, .95, 2.35]], uYol = [[-4.65, -3.35, 4.05, 5.22], [-2.9, -.25, 4.05, 5.22]], uBah = x => cy(x) - .72, kapiZ = [-2.02, -.98], gec = [-.68, 1.12, .001, 2.35], ada = [1.55, 4.9, .001, 2.5], cat = x => 2.5 + (x - EX) * .163; // ada: salonla mutfak arasındaki Amerikan mutfak açıklığı, cat: cam tavan alt kotu
  // // gec: hol ile mutfak eki arasındaki açıklık
  // dış duvarlar (dış kabuk 16 cm + iç kabuk 9 cm)
  duvar('yanCephe', 'z', -W, .16, dik(-U, D, 0, F1 - .3), [[kapiZ[0], kapiZ[1], .001, 2.2], gec, ada]);
  duvar('yanCephe', 'z', -W, .16, dik(-U, U, F1 - .3, E));
  duvar('disCephe', 'x', -U, .16, dik(-W, 0, 0, F1 - .3), yPen); // zemin kat, üst kat çıkmasıyla hizalı
  duvar('disCephe', 'x', D - .16, .16, dik(-W, 0, 0, F1 - .3), [[rGar[0], rGar[1], .001, 2.5]]);
  duvar('disCephe', 'x', -U, .16, egik(-W, 0, F1 - .3, cy), uYol);
  duvar('disCephe', 'x', U - .16, .16, egik(-W, 0, F1 - .3, cy), [egik(-4.65, -.15, F1 + .08, uBah)]);
  duvar('subasman', 'z', -W - .025, .1, dik(-U - .025, EZ, KOT, .02), [[kapiZ[0] - .1, kapiZ[1] + .1, -.001, .019]]);
  for (const z of [-U - .025, D - .075]) duvar('subasman', 'x', z, .1, dik(-W - .025, 0, KOT, 0));
  // çıkma altları ve konsollar (fotoğraftaki sarkan kirişler)
  kutu('konsol', -W, 0, F1 - .305, F1 - .29, D, U - .16);
  for (const [a, b] of [[-W, -W + .32], [-.16, 0]]) {
    const s = new THREE.Shape([[D, F1 - .68], [D + .5, F1 - .68], [U - .001, F1 - .42], [U - .001, F1 - .3], [D, F1 - .3]].map(p => new THREE.Vector2(...p))); const g = new THREE.ExtrudeGeometry(s, { depth: b - a, bevelEnabled: false }); g.rotateY(-Math.PI / 2); g.translate(b, 0, 0); ekle('konsol', uvle(g, 'y'));
  }
  kutu('konsol', -W - .02, 0, F1 - .3, F1 - .02, U - .001, U + .025); kutu('konsol', -W - .02, 0, F1 - .3, F1 - .02, -U - .025, -U + .001);
  // pencereler
  for (const [a, b, c, d] of yPen) { pencere(a, b, c, d, -U + .07, 1, 2); kutu('denizlik', a - .05, b + .05, c - .035, c, -U - .05, -U + .3, { r: .006 }); }
  pencere(...uYol[0], -U + .07, 1, 2); pencere(...uYol[1], -U + .07, 1, 3); for (const [a, b, c] of uYol) kutu('denizlik', a - .05, b + .05, c - .035, c, -U - .05, -U + .3, { r: .006 });
  pencere(rGar[0], rGar[1], 0, 2.5, D - .08, -1, 2, { surme: 1 });
  pencere(-4.65, -.15, F1 + .08, 0, U - .08, -1, 4, { ust: uBah, sabit: 1, trans: F1 + 1.05 });
  // iç kabuk
  const ic = (part, z0, z1, y0, y1, del) => duvar(part, 'z', -W + .16, .09, dik(z0, z1, y0, y1), del);
  ic('salonDuvar', 1.4, D - .16, 0, F1 - .3, [ada]); ic('holDuvar', -2.65, 1.4, 0, F1 - .3, [[kapiZ[0], kapiZ[1], .001, 2.2], gec]); ic('erkekDuvar', -U + .16, -2.65, 0, F1 - .3);
  ic('salonDuvar', 1.4, U - .16, F1 - .3, E - .1); ic('banyoDuvar', -1.4, 1.4, F1, E - .1); ic('yatakDuvar', -U + .16, -2.6, F1, E - .1); ic('holDuvar', -2.6, -1.4, F1, E - .1);
  const par = (part, z0, z1, y0, y1) => kutu(part, -.1, 0, y0, y1, z0, z1);   // ortak duvar
  par('tvDuvar', 1.55, D - .16, 0, F1 - .3); par('salonDuvar', 1.4, U - .16, F1 - .3, tv(0)); par('salonDuvar', 1.4, 1.55, 0, F1 - .3); par('holDuvar', -2.65, 1.4, 0, tv(0)); par('kizVurgu', -U + .16, -2.65, 0, F1 - .3); par('yatakVurgu', -U + .16, -2.65, F1, tv(0));
  duvar('erkekDuvar', 'x', -U + .16, .09, dik(-W + .25, -2.4, 0, F1 - .3), [yPen[0]]); duvar('kizDuvar', 'x', -U + .16, .09, dik(-2.4, -.1, 0, F1 - .3), [yPen[1]]);
  duvar('salonDuvar', 'x', D - .25, .09, dik(-W + .25, -.1, 0, F1 - .3), [[rGar[0], rGar[1], .001, 2.5]]);
  duvar('yatakDuvar', 'x', -U + .16, .09, egik(-W + .25, -.1, F1, tv), uYol);
  duvar('salonDuvar', 'x', U - .25, .09, egik(-W + .25, -.1, F1, tv), [egik(-4.65, -.15, F1 + .08, uBah)]);
  // betonarme kirişler (fotoğraftaki galeri kirişi ve mutfak kirişi)
  kutu('tavan', -W + .25, -.1, 2.42, F1 - .02, 1.26, 1.5); kutu('tavan', -W + .25, -.1, 2.42, F1 - .3, -2.32, -2.12); kutu('salonDuvar', -W + .25, -W + .55, 0, 2.42, 1.26, 1.5); kutu('holDuvar', -W + .25, -W + .5, 0, 2.42, -2.32, -2.12); kutu('tavan', -W + .25, -.1, 2.5, F1 - .3, -D, -D + .2);
  kutu('tavan', -W + .25, -.1, 2.5, F1 - .02, 4.74, D - .25);
  // döşemeler
  const YH = [[-W + .25, -.1, -U + .25, -2.65], [-W + .25, -1.1, -2.65, 1.26]];
  for (const [a, b, c, d] of YH) kutu('tavan', a, b, F1 - .3, F1 - .02, c, d); kutu('tavan', -W + .25, -.1, F1 - .3, F1 - .02, D - .25, U - .16);
  kutu('salonZemin', -W + .25, -.1, -.03, 0, 1.4, D - .16); kutu('holZemin', -W + .16, -.1, -.03, 0, -2.65, 1.4); kutu('erkekZemin', -W + .25, -2.4, -.03, 0, -U + .25, -2.65); kutu('kizZemin', -2.4, -.1, -.03, 0, -U + .25, -2.65);
  kutu('yatakZemin', -W + .25, -.1, F1 - .02, F1, -U + .25, -2.62); kutu('ustHolZemin', -3.1, -1.1, F1 - .02, F1, -2.62, 1.45); kutu('ustHolZemin', -W + .25, -3.1, F1 - .02, F1, -2.62, -1.4); kutu('banyoZemin', -W + .25, -3.1, F1 - .02, F1, -1.4, 1.4); kutu('galeriPlaka', -W + .25, -.1, F1 - .02, F1, 4.74, U - .25);
  // mutfak eki: x[EX,-5], z[EZ,D]. Kış bahçesi: yan duvarın arkası ve yol yüzü dolu, kalan yüzler ve tavan cam
  { const X = EX + .25, Z0 = EZ + .16, zc = 1.45, sb = .9, ya = cat(EX), P1 = 'kisProfil';
    duvar('yanCephe', 'z', EX, .16, [[EZ, 0], [D, 0], [D, sb], [zc, sb], [zc, ya], [EZ, ya]]); duvar('mutfakDuvar', 'z', EX + .16, .09, [[Z0, 0], [D - .1, 0], [D - .1, sb], [zc, sb], [zc, ya], [Z0, ya]]);
    duvar('disCephe', 'x', EZ, .16, egik(EX, -W, 0, cat)); duvar('mutfakDuvar', 'x', Z0, .02, egik(X, -W, 0, cat)); duvar('mutfakDuvar', 'z', -W - .03, .03, dik(Z0, D - .1, 0, cat(-W)), [gec, ada]);
    duvar('subasman', 'z', EX - .025, .1, dik(EZ - .025, D + .025, KOT, 0)); duvar('subasman', 'x', EZ - .025, .1, dik(EX - .025, -W, KOT, 0)); duvar('subasman', 'x', D - .075, .1, dik(EX - .025, -W, KOT, 0));
    kutu('mutfakZemin', X, -W + .16, -.03, 0, Z0, D - .02); kutu('mutfakZemin', -W + .16, -W + .25, -.03, 0, ada[0], ada[1]);
    for (const [a, b, , u] of [gec, ada]) { for (const z of [a, b - .02]) kutu('icKapi', -W - .04, -W + .26, 0, u, z, z + .02); kutu('icKapi', -W - .04, -W + .26, u - .02, u, a, b); }
    kutu('denizlik', EX - .02, EX + .27, sb, sb + .035, zc, D - .12, { r: .006 });
    // yan cam
    const x = EX + .08, y0 = sb + .035, n = 4, w = (D - .07 - zc) / n; for (let i = 0; i <= n; i++) kutu(P1, x - .035, x + .035, i === n ? 0 : y0, ya, zc + i * w - (i ? .035 : 0), zc + i * w + (i ? .035 : .07)); kutu(P1, x - .035, x + .035, y0, y0 + .05, zc, D); kutu('kisCam', x - .012, x + .012, y0 + .04, ya - .02, zc + .05, D - .05); N(P1, n + 1); kutu(P1, x - .02, x + .02, 1.78, 1.82, zc, D - .05);
    // bahçe yüzü: ortada iki kanat sürme kapı
    const z = D - .07, xs = [EX + .08, EX + .72, -5.98, -W - .035]; for (const u of xs) kutu(P1, u - .035, u + .035, 0, cat(u), z - .035, z + .035); kutu(P1, EX + .045, -W, 0, .045, z - .035, z + .035); kutu(P1, EX + .045, -W, 2.2, 2.26, z - .035, z + .035); N(P1, 4); duvar('kisCam', 'x', z - .012, .024, [[EX + .1, .04], [xs[1], .04], [xs[1], 2.21], [EX + .1, 2.21]]); duvar('kisCam', 'x', z - .012, .024, egik(EX + .1, -W - .04, 2.25, u => cat(u) - .02)); duvar('kisCam', 'x', z - .012, .024, dik(xs[2], xs[3], .04, 2.21));
    for (const [a, b, o] of [[xs[1] + .03, xs[1] + .455, -.02], [xs[2] - .455, xs[2] - .03, .02]]) { duvar(P1, 'x', z + o - .02, .04, dik(a, b, .05, 2.195), [[a + .05, b - .05, .1, 2.145]]); kutu('kisCam', a + .045, b - .045, .095, 2.15, z + o - .008, z + o + .008); const k = o < 0 ? b - .025 : a + .025; for (const t of [-1, 1]) sil('kol', [k, .9, z + o + t * .045], [k, 1.2, z + o + t * .045], .009, { seg: 8 }); }
    // cam tavan
    const m = Math.round((D - EZ) / .86), q = (D - EZ - .06) / m; for (let i = 0; i <= m; i++) duvar(P1, 'x', EZ + i * q, .06, [[EX, cat(EX) - .03], [-W, cat(-W) - .03], [-W, cat(-W) + .07], [EX, cat(EX) + .07]]); duvar('kisTavan', 'x', EZ + .02, D - EZ - .04, [[EX - .02, cat(EX) + .07], [-W, cat(-W) + .07], [-W, cat(-W) + .094], [EX - .02, cat(EX) + .094]]); N(P1, m + 1);
    kutu(P1, EX - .06, EX + .1, ya - .06, ya + .1, EZ - .02, D + .02, { r: .006 }); kutu(P1, -W - .06, -W, cat(-W) - .05, cat(-W) + .15, EZ - .01, D + .01); kutu('oluk', EX - .03, EX + .03, KOT + .05, ya - .06, EZ + .06, EZ + .12, { r: .02 }); }
  // iç bölmeler (iki yüz ayrı malzeme)
  const b2 = (eks, p, on, ark, nok, del = []) => { duvar(ark, eks, p - .05, .05, nok, del); duvar(on, eks, p, .05, nok, del); };
  const kB = [-2.25, -1.4], kK = [-4.25, -3.45], kY = [-.95, -.2], KY = F1 + 2.1; const kd = ([a, b]) => [a, b, F1 + .001, KY];
  b2('x', 1.4, 'salonDuvar', 'banyoDuvar', egik(-W + .25, -3.1, F1, tv)); b2('x', 1.4, 'salonDuvar', 'holDuvar', egik(-2.1, -.1, F1, tv));
  duvar('salonDuvar', 'x', 1.35, .1, [[-3.1, KY + .15], [-2.1, KY + .15], [-2.1, tv(-2.1)], [-3.1, tv(-3.1)]]);
  b2('z', -3.1, 'holDuvar', 'banyoDuvar', dik(-1.4, 1.4, F1, tv(-3.1)), [kd(kY)]); b2('x', -1.4, 'banyoDuvar', 'holDuvar', egik(-W + .25, -3.1, F1, tv));
  b2('x', -2.65, 'holDuvar', 'yatakDuvar', egik(-W + .25, -.1, F1, tv), [kd(kB), kd(kK)]); b2('z', -3.1, 'yatakDuvar', 'yatakDuvar', dik(-U + .25, -2.7, F1, tv(-3.1)));
  // zemin kat çocuk odaları: erkek x[-4.75,-2.45], kız x[-2.35,-0.1], z[-6.15,-2.7]
  const kE = [-3.4, -2.55], kZ = [-2.22, -1.37], zk = ([a, b]) => [a, b, .001, 2.1];
  b2('x', -2.65, 'holDuvar', 'erkekDuvar', dik(-W + .25, -2.4, 0, F1 - .3), [zk(kE)]); b2('x', -2.65, 'holDuvar', 'kizDuvar', dik(-2.4, -.1, 0, F1 - .3), [zk(kZ)]); b2('z', -2.4, 'kizDuvar', 'erkekDuvar', dik(-U + .25, -2.7, 0, F1 - .3));
  // kapılar
  const kapi = (eks, p, [a, b], y0, y1, aci = 0) => {
    const c = .07, t = .13; const M = (u0, u1, v0, v1, d0, d1, part, o) => eks === 'x' ? kutu(part, u0, u1, v0, v1, p + d0, p + d1, o) : kutu(part, p + d0, p + d1, v0, v1, u0, u1, o);
    for (const s of [-1, 1]) { const d0 = s * .05, d1 = s * .066, q = [Math.min(d0, d1), Math.max(d0, d1)]; M(a - c + .02, a + .02, y0, y1 + c - .02, ...q, 'icKapi'); M(b - .02, b + c - .02, y0, y1 + c - .02, ...q, 'icKapi'); M(a - c + .02, b + c - .02, y1 - .02, y1 + c - .02, ...q, 'icKapi', { dam: eks }); }
    M(a, a + .02, y0, y1, -.05, .05, 'icKapi'); M(b - .02, b, y0, y1, -.05, .05, 'icKapi'); M(a, b, y1 - .02, y1, -.05, .05, 'icKapi');
    M(a + .022, b - .022, y0 + .008, y1 - .024, -.02, .02, 'icKapi', { r: .002, dam: 'y' }); N('icKapi');
    for (const s of [-1, 1]) { const u = b - .085, y = y0 + 1.02; M(u - .026, u + .026, y - .026, y + .026, s > 0 ? .02 : -.028, s > 0 ? .028 : -.02, 'kol'); M(u - .13, u + .01, y - .01, y + .01, s > 0 ? .055 : -.073, s > 0 ? .073 : -.055, 'kol', { r: .005 }); const w = eks === 'x' ? [[u, y, p + s * .02], [u, y, p + s * .06]] : [[p + s * .02, y, u], [p + s * .06, y, u]]; sil('kol', ...w, .009, { seg: 10 }); } N('kol');
    for (const y of [y0 + .2, y0 + 1, y1 - .25]) M(a + .012, a + .034, y, y + .09, .018, .03, 'kol', { r: .004 });
  };
  kapi('x', -2.65, kE, 0, 2.1); kapi('x', -2.65, kZ, 0, 2.1); kapi('x', -2.65, kB, F1, KY); kapi('x', -2.65, kK, F1, KY); kapi('z', -3.1, kY, F1, KY);
  // dış kapı
  { const [a, b] = kapiZ, x = -W; kutu('dograma', x + .02, x + .2, 0, 2.2, a, a + .06); kutu('dograma', x + .02, x + .2, 0, 2.2, b - .06, b); kutu('dograma', x + .02, x + .2, 2.14, 2.2, a, b);
    kutu('disKapi', x + .05, x + .13, .015, 2.135, a + .065, b - .065, { r: .004, dam: 'y' }); for (let i = 1; i < 6; i++) kutu('kol', x + .0475, x + .051, .35 * i, .35 * i + .008, a + .2, b - .07); N('disKapi');
    sil('kol', [x - .02, .55, b - .16], [x - .02, 1.75, b - .16], .015); for (const y of [.7, 1.6]) sil('kol', [x - .02, y, b - .16], [x + .06, y, b - .16], .009); kutu('kol', x + .13, x + .138, .95, 1.15, b - .2, b - .12); N('kol');
    kutu('holZemin', -W - .01, -W + .3, -.028, .012, a, b); kutu('sacak', -W - 1.1, -W + .02, 2.52, 2.6, a - .35, b + .1, { r: .01 }); for (const z of [a - .25, b]) sil('sacak', [-W - 1, 2.6, z], [-W, 3.05, z], .012); N('sacak'); }
  // çatı kirişleri (açık ahşap) ve tavan
  { const q = [[-W + .2, tv(-W + .2)], [0, tv(0)], [0, tv(0) + .05], [-W + .2, tv(-W + .2) + .05]]; duvar('ustTavan', 'x', -U + .16, 2 * U - .32, q);
    const th = Math.atan(EG); for (const z of [-5.4, -4.2, 2.3, 3.4, 4.5, 5.6]) { const g = new THREE.BoxGeometry((W - .3) / Math.cos(th), .16, .08); g.rotateZ(th); const cx = -(W - .05) / 2 - .05; g.translate(cx, tv(cx) - .085, z); ekle('kiris', uvle(g, 'x', 1)); L('kiris', 5); } kutu('kiris', -.18, -.1, tv(0) - .34, tv(0) - .1, 1.45, U - .25); kutu('kiris', -.18, -.1, tv(0) - .34, tv(0) - .1, -U + .25, -2.7); }

  /* ---------- merdiven: 17 rıht, iki dönüş ---------- */
  { const rh = F1 / 17, m = [], x0 = -1.1, x1 = -.1, za = .2, zb = 1.2, t = .3; let k = 1;
    for (let i = 0; i < 4; i++) m.push({ n: [[-2.3 + i * t, za], [-2.3 + (i + 1) * t, za], [-2.3 + (i + 1) * t, zb], [-2.3 + i * t, zb]], y: k++ * rh });
    const w1 = [[x0, zb], [x0 + .577, zb], [x1, zb], [x1, zb - .423], [x1, za]]; const pv = [x0, za];
    m.push({ n: [pv, [x0, zb], [x0 + .577, zb]], y: k++ * rh }, { n: [pv, [x0 + .577, zb], [x1, zb], [x1, zb - .423]], y: k++ * rh }, { n: [pv, [x1, zb - .423], [x1, za]], y: k++ * rh });
    for (let i = 0; i < 6; i++) m.push({ n: [[x0, za - i * .29], [x1, za - i * .29], [x1, za - (i + 1) * .29], [x0, za - (i + 1) * .29]], y: k++ * rh });
    const zc = za - 6 * .29, p2 = [x0, zc]; m.push({ n: [p2, [x1, zc], [x1, zc - .577]], y: k++ * rh }, { n: [p2, [x1, zc - .577], [x1, zc - 1], [x1 - .423, zc - 1]], y: k++ * rh }, { n: [p2, [x1 - .423, zc - 1], [x0, zc - 1]], y: k++ * rh });
    for (const b of m) {
      const yap = (part, y0, y1, pay) => { let q = b.n.map(p => new THREE.Vector2(p[0], -p[1])); if (THREE.ShapeUtils.area(q) < 0) q.reverse(); const g = new THREE.ExtrudeGeometry(new THREE.Shape(q), { depth: y1 - y0, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, y0, 0); ekle(part, uvle(g, b.n.length === 4 && b.n[0][1] === za ? 'z' : 'x', 1)); };
      yap('rihtGovde', Math.max(0, b.y - rh - .17), b.y - .03); yap('basamak', b.y - .03, b.y); N('basamak');
    }
    const yol = [[-2.28, rh, 1.17], [-1.1, 4.4 * rh, 1.17], [-.14, 6.2 * rh, 1.17]]; kork(yol, .92); kork([[-2.28, rh, .23], [-1.07, 4.6 * rh, .23]], .92); kork([[-1.07, 7.6 * rh, .1], [-1.07, 13.4 * rh, zc + .05]], .92);
    kork([[-1.12, F1, 1.32], [-1.12, F1, zc + .03]], 1); }
  if (sec.kopru) { kutu('galeriPlaka', -3.1, -2.1, F1 - .02, F1, 1.44, 4.76); kutu('tavan', -3.1, -2.1, F1 - .16, F1 - .02, 1.5, 4.76); kork([[-3.07, F1, 1.5], [-3.07, F1, 4.72]], 1); kork([[-2.13, F1, 1.5], [-2.13, F1, 4.72]], 1); kork([[-4.72, F1, 4.79], [-3.07, F1, 4.79]], 1); kork([[-2.13, F1, 4.79], [-.13, F1, 4.79]], 1); }
  else { kork([[-3.07, F1, 1.42], [-2.13, F1, 1.42]], 1); kork([[-4.72, F1, 4.79], [-.13, F1, 4.79]], 1); }

  /* ---------- süpürgelik, priz ---------- */
  const sp = (x0, x1, z0, z1, y) => { kutu('supurgelik', x0, x1, y, y + .08, z0, z1); L('supurgelik', Math.max(x1 - x0, z1 - z0)); };
  sp(-W + .25, -3.7, D - .265, D - .25, 0); sp(-.95, -.1, D - .265, D - .25, 0); sp(-W + .25, -W + .265, gec[1], 1.26, 0); sp(-.115, -.1, -2.1, .2, 0);
  sp(-W + .25, -W + .265, -U + .25, -2.7, F1); sp(-.115, -.1, -U + .25, -2.7, F1); sp(-W + .25, -.1, -U + .25, -U + .265, F1); sp(-3.05, -kB[0] * -1, -2.715, -2.7, F1); sp(-3.05, -3.035, -U + .25, -2.7, F1); sp(-W + .25, -.1, U - .265, U - .25, F1);
  for (const [a, b] of [[-W + .25, -2.45], [-2.35, -.1]]) { sp(a, b, -U + .25, -U + .265, 0); sp(a, a + .015, -U + .25, -2.7, 0); sp(b - .015, b, -U + .25, -2.7, 0); }
  const priz = (x, y, z, eks, s, n = 1) => { for (let i = 0; i < n; i++) { const o = i * .083; if (eks === 'x') { kutu('priz', x + (s > 0 ? 0 : -.01), x + (s > 0 ? .01 : 0), y, y + .08, z + o, z + o + .08, { r: .003 }); sil('kol', [x + s * .0095, y + .04, z + o + .04], [x + s * .0105, y + .04, z + o + .04], .018, { seg: 16 }); } else { kutu('priz', x + o, x + o + .08, y, y + .08, z + (s > 0 ? 0 : -.01), z + (s > 0 ? .01 : 0), { r: .003 }); sil('kol', [x + o + .04, y + .04, z + s * .0095], [x + o + .04, y + .04, z + s * .0105], .018, { seg: 16 }); } N('priz'); } };
  priz(-.1, .32, 2.05, 'x', -1, 3); priz(-4.45, .32, 1.31, 'x', 1, 2); priz(EX + .25, 1.12, .95, 'x', 1, 3); priz(-2.45, .32, -5.4, 'x', -1, 2); priz(-2.35, 1.1, -5.4, 'x', 1, 1); priz(-.1, F1 + .55, -5.9, 'x', -1, 2); priz(-.1, F1 + .55, -3.2, 'x', -1, 2); priz(-1.28, F1 + 1.05, -2.7, 'z', -1, 1); priz(-3.05, F1 + 1.05, -.1, 'x', 1, 1);

  if (sec.esya) {
    /* ---------- salon ---------- */
    const yuv = (part, x0, x1, y0, y1, z0, z1, r = .05) => kutu(part, x0, x1, y0, y1, z0, z1, { r, seg: 4, kay: 1 });
    // kanepe (sırtı mutfağa, yüzü TV'ye)
    const kaydir = (dx, dy, f) => { const o = Object.fromEntries(Object.entries(P).map(([k, l]) => [k, l.length])); f(); for (const [k, l] of Object.entries(P)) for (const g of l.slice(o[k] || 0)) g.translate(dx, dy, 0); };
    kaydir(.74, 0, () => { // oturma grubu ada mutfağa yer açmak için içeri alındı
    yuv('kanepe', -4.66, -3.72, .1, .34, 1.95, 4.55, .04); yuv('kanepe', -4.68, -4.44, .12, .8, 1.95, 4.55, .07); yuv('kanepe', -4.66, -3.72, .12, .6, 1.72, 1.95, .06); yuv('kanepe', -4.66, -3.72, .12, .6, 4.55, 4.78, .06);
    for (let i = 0; i < 3; i++) { const z = 1.965 + i * .862; yuv('kanepe', -4.44, -3.68, .33, .49, z, z + .852, .055); yuv('kanepe', -4.47, -4.24, .47, .86, z + .02, z + .832, .08); } for (const z of [1.85, 4.65]) for (const x of [-4.58, -3.8]) sil('kol', [x, 0, z], [x, .11, z], .018); N('kanepe');
    for (const [z, a, r] of [[2.2, .25, .42], [2.52, .1, .38], [4.28, -.2, .44]]) yastik('kirlent', -4.16, .49 + r / 2, z, .17, r * 1.08, r * 1.08, .3), N('kirlent');
    kutu('hali', -3.95, -1.35, 0, .014, 1.85, 4.65, { r: .006 });
    kutu('sehpa', -3.1, -2.3, .3, .345, 2.7, 3.9, { r: .012, kay: 1 }); for (const [x, z] of [[-3.02, 2.78], [-2.38, 2.78], [-3.02, 3.82], [-2.38, 3.82]]) sil('kol', [x, .014, z], [x, .3, z], .012); kutu('sehpa', -3.0, -2.4, .12, .14, 2.8, 3.8); N('sehpa');
    kutu('kirlent', -2.88, -2.62, .345, .37, 3.0, 3.36, { r: .004 }); sil('saksi', [-2.62, .345, 3.6], [-2.62, .52, 3.6], .05, { r2: .035, seg: 24 });
    });
    kutu('sehpa', -.55, -.1, .22, .56, 2.0, 4.6, { r: .006, kay: 1 }); for (let i = 1; i < 4; i++) kutu('kulp', -.5515, -.549, .22, .56, 2 + i * .65 - .002, 2 + i * .65 + .002); N('sehpa'); kutu('ankastre', -.16, -.115, .95, 1.86, 2.5, 4.12, { r: .006 });
    // tek kişilik berjer
    kaydir(.74, 0, () => {
    yuv('kirlent', -3.1, -2.4, .3, .46, 4.28, 4.9, .06); yuv('kirlent', -3.1, -2.4, .42, .86, 4.78, 4.93, .06); yuv('kirlent', -3.14, -3.04, .3, .64, 4.3, 4.9, .04); yuv('kirlent', -2.46, -2.36, .3, .64, 4.3, 4.9, .04); for (const x of [-3.02, -2.48]) for (const z of [4.36, 4.84]) sil('sehpa', [x, 0, z], [x, .31, z], .014);
    });
    // tablo + çivi: mutfak açıklığının üstündeki duvarda
    kaydir(0, 1.95, () => {
    kutu('sehpa', -W + .25, -W + .28, 1.25, 2.15, 2.6, 3.95); kutu('tablo', -W + .278, -W + .284, 1.28, 2.12, 2.63, 3.92); N('tablo'); sil('civi', [-W + .24, 2.31, 3.275], [-W + .29, 2.325, 3.275], .003, { seg: 8 }); sil('civi', [-W + .288, 2.3245, 3.275], [-W + .291, 2.3255, 3.275], .008, { seg: 12 }); for (const z of [2.95, 3.6]) sil('civi', [-W + .286, 2.318, 3.275], [-W + .27, 2.15, z], .0012, { seg: 5 }); N('civi'); });
    // galeri sarkıtları
    const sark = (x, y, z, ust, r = .19) => { const g = new THREE.CylinderGeometry(.035, r, r * 1.05, 40, 1, true); g.translate(x, y + r * .52, z); ekle('sarkit', g); const g2 = new THREE.CylinderGeometry(.031, r - .005, r * 1.02, 40, 1, true); g2.translate(x, y + r * .52, z); const id = g2.index.array; for (let i = 0; i < id.length; i += 3) { const t = id[i]; id[i] = id[i + 1]; id[i + 1] = t; } const nn = g2.attributes.normal; for (let i = 0; i < nn.count * 3; i++) nn.array[i] *= -1; ekle('_isik2', g2); sil('sarkit', [x, y + r, z], [x, ust, z], .003, { seg: 6 }); sil('sarkit', [x, ust - .03, z], [x, ust, z], .05, { seg: 24 }); kure('_isik', x, y + r * .45, z, .045); N('sarkit'); };
    sark(-2.95, 3.75, 3.0, tv(-2.95) + .01); sark(-2.45, 3.2, 3.45, tv(-2.45) + .01); sark(-2.75, 4.35, 3.75, tv(-2.75) + .01);
    // galeri plakasında saksılar ve perdeler
    const perde = (x0, x1, y0, y1, z, dal = .085) => { const n = Math.max(8, Math.round((x1 - x0) / .016)), g = new THREE.PlaneGeometry(x1 - x0, y1 - y0, n, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) / dal * 6.283) * .028 + Math.sin(p.getX(i) * 23) * .008); g.computeVertexNormals(); g.translate((x0 + x1) / 2, (y0 + y1) / 2, z); ekle('perde', uvle(g, 'y')); };
    perde(-4.68, -3.9, .02, 2.62, D - .34); perde(-.82, -.14, .02, 2.62, D - .34); sil('kol', [-4.72, 2.64, D - .34], [-.12, 2.64, D - .34], .013); perde(-4.7, -4.35, F1 + .02, F1 + 2.32, -U + .36); perde(-3.6, -3.16, F1 + .02, F1 + 2.32, -U + .36); perde(-3.02, -2.55, F1 + .02, F1 + 2.32, -U + .36); perde(-.62, -.14, F1 + .02, F1 + 2.32, -U + .36); sil('kol', [-3.03, F1 + 2.34, -U + .36], [-.12, F1 + 2.34, -U + .36], .012); sil('kol', [-4.74, F1 + 2.34, -U + .36], [-3.16, F1 + 2.34, -U + .36], .012);
    /* ---------- mutfak: kış bahçesi tarzı ek bölüm, salona ada tezgâhla açılır ---------- */
    { const X = EX + .25, on = X + .58; // dolap ön yüzü
      const kapakX = (y0, y1, z0, z1, ky, dik_) => { kutu('mutfakDolap', on, on + .02, y0 + .002, y1 - .002, z0 + .002, z1 - .002, { r: .0015, dam: 'y', kay: 1 }); if (dik_) kutu('kulp', on + .038, on + .048, ky, ky + .3, z1 - .05, z1 - .04, { r: .003 }); else kutu('kulp', on + .038, on + .048, ky, ky + .01, (z0 + z1) / 2 - .07, (z0 + z1) / 2 + .07, { r: .003 }); N('mutfakDolap'); N('kulp'); };
      const z0 = EZ + .17, z1 = z0 + .62, z2 = z1 + .62, z3 = 3.3, n = 5, zc = 1.45, w = (z3 - z2) / n;
      kutu('mutfakDolap', X, on, .1, 2.35, z0, z2, { dam: 'y' }); kutu('ankastre', X, on - .06, 0, .1, z0, z3 - .05); kapakX(.1, .85, z0, z1, .52, 1); kapakX(.85, 2.35, z0, z1, .95, 1); // buzdolabı
      kapakX(.1, .58, z1, z2, .5); kapakX(1.72, 2.35, z1, z2, 1.76); kutu('ankastre', on, on + .025, .6, 1.18, z1 + .01, z2 - .01, { r: .004 }); kutu('ankastre', on, on + .025, 1.2, 1.7, z1 + .01, z2 - .01, { r: .004 }); sil('kulp', [on + .06, 1.1, z1 + .06], [on + .06, 1.1, z2 - .06], .008); N('ankastre'); // fırın, mikrodalga
      kutu('mutfakDolap', X, on, .1, .86, z2, z3); for (let i = 0; i < n; i++) kapakX(.1, .86, z2 + i * w, z2 + (i + 1) * w, .8); kutu('tezgah', X, on + .04, .86, .9, z2, z3 + .02, { r: .003 });
      kutu('mutfakArasi', X, X + .012, .9, 1.62, z2, zc); kutu('ankastre', X + .012, X + .3, 1.62, 1.68, .7, 1.34, { r: .004 }); kutu('ankastre', X + .012, X + .22, 1.68, 2.3, .87, 1.17, { r: .004 }); kutu('_isik', X + .1, X + .12, 1.617, 1.62, .8, 1.25); N('ankastre'); // davlumbaz
      kutu('mutfakArasi', X - .001, X + .012, .9, .936, zc, z3);
      // ada: mutfak yüzü çekmeceli, salon yüzünde üç tabure
      { const a0 = -5.82, a1 = -5.2, c0 = 1.72, c1 = 3.62, m = 3, q = (c1 - c0) / m; kutu('ankastre', a0 + .06, a1 - .04, 0, .1, c0 + .04, c1 - .04); kutu('mutfakDolap', a0, a1, .1, .86, c0, c1, { dam: 'y' }); for (let i = 0; i < m; i++) for (const [u, v] of [[.1, .48], [.48, .86]]) { kutu('mutfakDolap', a0 - .02, a0, u + .002, v - .002, c0 + i * q + .002, c0 + (i + 1) * q - .002, { r: .0015, kay: 1 }); kutu('kulp', a0 - .048, a0 - .038, v - .06, v - .05, c0 + (i + .5) * q - .09, c0 + (i + .5) * q + .09, { r: .003 }); N('kulp'); } N('mutfakDolap', m);
        kutu('tezgah', a0 - .04, -4.86, .86, .9, c0 - .04, c1 + .04, { r: .003 }); kutu('tezgah', a0 - .04, -4.86, 0, .86, c1, c1 + .04, { r: .003 }); kutu('tezgah', a0 - .04, -4.86, 0, .86, c0 - .04, c0, { r: .003 });
        for (let i = 0; i < 3; i++) { const z = c0 + (i + .5) * q, x = -4.72; kutu('sandalye', x - .19, x + .19, .62, .68, z - .19, z + .19, { r: .028, seg: 3 }); kutu('sandalye', x + .15, x + .19, .68, .9, z - .18, z + .18, { r: .018, seg: 3 }); for (const p of [-1, 1]) for (const t of [-1, 1]) sil('kol', [x + p * .2, 0, z + t * .2], [x + p * .15, .63, z + t * .15], .011, { seg: 8 }); for (const t of [-1, 1]) sil('kol', [x - .19, .24, z + t * .185], [x + .19, .24, z + t * .185], .008, { seg: 8 }); N('sandalye'); }
        for (const z of [2.1, 2.67, 3.24]) sark(-5.35, 1.62, z, cat(-5.35), .13); sil('saksi', [-5.4, .9, 1.95], [-5.4, .96, 1.95], .1, { r2: .15, seg: 32 }); for (let i = 0; i < 5; i++) kure('oyuncakA', -5.4 + Math.cos(i * 1.26) * .07, .985, 1.95 + Math.sin(i * 1.26) * .07, .036, [1, 1, 1], 14); }
      kutu('ankastre', X + .06, X + .54, .9, .906, .72, 1.32, { r: .002 }); // ocak
      kutu('evye', X + .1, X + .52, .9005, .904, 1.95, 2.75, { r: .0015 }); kutu('ankastre', X + .15, X + .47, .9045, .9055, 2.0, 2.45); sil('batarya', [X + .07, .9, 2.22], [X + .07, 1.2, 2.22], .012); sil('batarya', [X + .07, 1.19, 2.22], [X + .27, 1.19, 2.22], .011); sil('batarya', [X + .26, 1.195, 2.22], [X + .26, 1.12, 2.22], .012); N('evye'); N('batarya');
      sil('saksi', [X + .14, .9, 3.05], [X + .14, 1.02, 3.05], .055, { r2: .065, seg: 24 }); yaprakTop('cali', X + .14, 1.12, 3.05, .12, 120, .03);
      // yemek köşesi: duvara yaslı sedir, masa, iki sandalye
      kutu('mutfakDolap', X, X + .42, .06, .42, 3.4, 4.78, { r: .004, dam: 'z' }); kutu('sandalye', X, X + .44, .42, .48, 3.4, 4.78, { r: .025, seg: 3 }); kutu('sandalye', X + .01, X + .1, .5, .86, 3.42, 4.76, { r: .035, seg: 3 });
      { const x = X + .84, z = 4.08, my = .75; kutu('yemekMasa', x - .38, x + .38, my - .035, my, z - .62, z + .62, { r: .012, kay: 1 }); for (const a of [-.3, .3]) for (const b of [-.54, .54]) kutu('yemekMasa', x + a - .025, x + a + .025, 0, my - .035, z + b - .025, z + b + .025, { r: .008, kay: 1 }); N('yemekMasa');
        for (const q of [-.3, .3]) { const cx = x + .5, cz = z + q; kutu('sandalye', cx - .21, cx + .21, .43, .49, cz - .21, cz + .21, { r: .028, seg: 3 }); kutu('sandalye', cx + .17, cx + .21, .5, .84, cz - .2, cz + .2, { r: .019, seg: 3, rot: [0, 0, -.13] }); for (const p of [-.18, .18]) for (const t of [-.17, .17]) sil('kol', [cx + p * 1.08, 0, cz + t * 1.08], [cx + p, .44, cz + t], .01, { seg: 8 }); N('sandalye'); }
        sark(x, 1.6, z, cat(x), .19); sil('saksi', [x, my, z], [x, my + .07, z], .09, { r2: .14, seg: 32 }); } }
    cocukOdalari(sark, perde);
    /* ---------- yatak odaları ---------- */
    const yatak = (x0, z0, en, boy, yon) => { // başlık x0 tarafında, yon: +1 → x artar
      const X = (a, b) => yon > 0 ? [x0 + a, x0 + b] : [x0 - b, x0 - a]; const k = (part, a, b, y0, y1, z0_, z1_, o) => kutu(part, ...X(a, b), F1 + y0, F1 + y1, z0_, z1_, o);
      k('yatak', 0, .1, .05, 1.15, z0 - .06, z0 + en + .06, { r: .04, seg: 4 }); k('yatak', .08, boy + .1, .08, .32, z0, z0 + en, { r: .03, seg: 3 }); k('nevresim', .1, boy + .07, .32, .5, z0 + .02, z0 + en - .02, { r: .06, seg: 4 }); k('nevresim', .62, boy + .12, .42, .56, z0 - .05, z0 + en + .05, { r: .055, seg: 4 }); k('kirlent', boy - .5, boy + .13, .43, .57, z0 - .06, z0 + en + .06, { r: .055, seg: 4 });
      const n = en > 1.3 ? 2 : 1, w = en / n; for (let i = 0; i < n; i++) { const [q0, q1] = X(.12, .58); yastik('nevresim', (q0 + q1) / 2, F1 + .59, z0 + (i + .5) * w, .2, q1 - q0, w - .06, yon * .16, 'y'); } N('yatak'); };
    yatak(-.13, -5.35, 1.6, 2.0, -1); for (const z of [-5.85, -3.68]) { kutu('gardrop', -.55, -.13, F1 + .12, F1 + .5, z, z + .42, { r: .005, kay: 1 }); kutu('kulp', -.565, -.55, F1 + .3, F1 + .31, z + .14, z + .28); sil('sarkit', [-.34, F1 + .5, z + .21], [-.34, F1 + .72, z + .21], .05, { r2: .012, seg: 20 }); { const g = new THREE.CylinderGeometry(.075, .11, .16, 32, 1, true); g.translate(-.34, F1 + .82, z + .21); ekle('_isik2', g); } N('gardrop'); }
    kutu('hali', -2.75, -.6, F1, F1 + .012, -5.7, -3.4, { r: .005 });
    kutu('gardrop', -3.05, -2.45, F1, F1 + 2.2, -4.75, -2.75 - .0, { dam: 'y' }); for (let i = 0; i < 4; i++) { kutu('gardrop', -2.45, -2.43, F1 + .03, F1 + 2.18, -4.75 + i * .5 + .002, -4.75 + (i + 1) * .5 - .002, { r: .0015, dam: 'y', kay: 1 }); kutu('kulp', -2.428, -2.416, F1 + .95, F1 + 1.25, -4.75 + i * .5 + (i % 2 ? .04 : .45), -4.75 + i * .5 + (i % 2 ? .05 : .46), { r: .003 }); N('kulp'); } N('gardrop');
    yatak(-W + .28, -5.98, .95, 1.4, 1); kutu('gardrop', -W + .26, -W + .8, F1, F1 + .74, -4.55, -3.45, { r: .004 }); N('gardrop'); kutu('sandalye', -4.1, -3.7, F1 + .43, F1 + .49, -4.2, -3.8, { r: .028, seg: 3 }); for (const p of [-4.06, -3.74]) for (const q of [-4.16, -3.84]) sil('kol', [p, F1, q], [p, F1 + .44, q], .01, { seg: 8 });
    /* ---------- banyo x[-4.75,-3.15] z[-1.35,1.35] ---------- */
    const bx = -W + .25; kutu('banyoDolap', bx, bx + .46, F1 + .38, F1 + .8, -.3, .6, { r: .004, dam: 'z' }); kutu('kulp', bx + .459, bx + .462, F1 + .585, F1 + .592, -.29, .59); kutu('tezgah', bx, bx + .48, F1 + .8, F1 + .825, -.31, .61, { r: .003 }); { const g = new THREE.CylinderGeometry(.2, .16, .12, 48); g.translate(bx + .24, F1 + .885, .15); ekle('vitrifiye', g); const t = new THREE.TorusGeometry(.192, .008, 10, 48); t.rotateX(Math.PI / 2); t.translate(bx + .24, F1 + .945, .15); ekle('vitrifiye', t); } N('banyoDolap'); N('vitrifiye', 2);
    sil('batarya', [bx + .05, F1 + .825, .15], [bx + .05, F1 + 1.1, .15], .013); sil('batarya', [bx + .05, F1 + 1.09, .15], [bx + .2, F1 + 1.07, .15], .011); N('batarya'); kutu('ayna', bx, bx + .02, F1 + 1.15, F1 + 1.95, -.3, .6, { r: .004 }); kutu('_isik', bx, bx + .008, F1 + 1.13, F1 + 1.97, -.32, .62);
    kutu('banyoDuvar', bx, bx + .16, F1, F1 + 1.12, -1.33, -.55); { const g = new RoundedBoxGeometry(.52, .32, .36, 6, .12); g.translate(bx + .42, F1 + .25, -.94); ekle('vitrifiye', g); const h = new RoundedBoxGeometry(.46, .035, .37, 4, .016); h.translate(bx + .42, F1 + .428, -.94); ekle('vitrifiye', h); } kutu('batarya', bx + .16, bx + .168, F1 + .86, F1 + 1.02, -1.06, -.82, { r: .003 });
    kutu('banyoZemin', bx, -3.15, F1, F1 + .02, .72, 1.35); kutu('dusCam', bx + .55, -3.17, F1 + .02, F1 + 2.02, .715, .723); for (const y of [.25, 1.8]) kutu('kol', -3.2, -3.15, F1 + y, F1 + y + .05, .7, .74); sil('batarya', [bx + .4, F1 + 2.12, 1.34], [bx + .4, F1 + 2.12, 1.05], .011); sil('batarya', [bx + .4, F1 + 2.12, 1.05], [bx + .4, F1 + 2.1, 1.05], .115, { seg: 40 }); sil('batarya', [bx + .4, F1 + .98, 1.33], [bx + .4, F1 + 2.12, 1.33], .01); kutu('batarya', bx + .28, bx + .52, F1 + 1, F1 + 1.045, 1.28, 1.34, { r: .012 }); N('batarya');
  }
  if (sec.esya && sec.dekor) dekor();
  // tavan spotları
  for (const [x, z] of [[-3.9, .7], [-3.9, -.6], [-2.6, -.8], [-3.9, -3.6], [-1.6, -3.6], [-3.9, 5.05], [-2.4, 5.05], [-.9, 5.05], ]) { const y = z > 4 ? 2.5 : F1 - .3; sil('_isik', [x, y - .004, z], [x, y, z], .038, { seg: 24 }); sil('priz', [x, y - .003, z], [x, y + .001, z], .05, { seg: 24 }); }

  /* ---------- teras, yol, dış aydınlatma (konut başına) ---------- */
  const TY = -.05, tz0 = D + .03, tz1 = 8.3; kutu('teras', -W, -.06, TY - .03, TY, tz0, tz1); kutu('bordur', -W - .05, -.0, KOT - .1, TY - .03, tz0, tz1 + .0); kutu('teras', -W, -.06, KOT - .05, -.21, tz1, tz1 + .34); kutu('bordur', -W, -.06, KOT - .1, -.24, tz1, tz1 + .33);
  if (sec.deckVida) for (let zz = 0; tz0 + zz < tz1 - .1; zz += .146) for (let x = -W + .15; x < -.1; x += .595) for (const q of [.035, .11]) vida('vida', x, TY + .0006, tz0 + zz + q, 'y', .0045);
  for (const [x, z, s] of [[-4.35, D + .02, 1], [-.5, D + .02, 1], [-2.5, -U - .02, -1]]) { kutu('aplik', x - .045, x + .045, 1.85, 2.1, z + (s > 0 ? 0 : -.09), z + (s > 0 ? .09 : 0), { r: .006 }); kutu('_isik', x - .035, x + .035, 1.845, 1.85, z + (s > 0 ? .015 : -.08), z + (s > 0 ? .08 : -.015)); kutu('_isik', x - .035, x + .035, 2.1, 2.105, z + (s > 0 ? .015 : -.08), z + (s > 0 ? .08 : -.015)); N('aplik'); }
  kutu('aplik', -W - .1, -W, 1.85, 2.1, -2.5, -2.41, { r: .006 }); kutu('_isik', -W - .09, -W - .015, 1.845, 1.85, -2.49, -2.42); N('aplik');
  const SX = O.SX; kutu('yol', -7.0, -W - .03, KOT - .1, -.17, -2.4, EZ - .03); kutu('bordur', -W - .35, -W - .03, KOT, -.03, -2.15, EZ - .03, { r: .006 }); kutu('yol', -7.0, -5.7, KOT - .1, KOT + .02, O.SZ0, -2.4); kutu('yol', -9.1, -7.0, KOT - .1, KOT + .02, -2.4, EZ - .03); kutu('yol', -9.1, EX - .03, KOT - .1, KOT + .02, EZ - .03, 6.8); kutu('yol', EX - .03, -W - .05, KOT - .1, KOT + .02, D + .03, 6.8); kutu('teras', -W - .38, -W - .05, KOT - .05, -.2, D + .1, 6.7); kutu('yol', -5.7, -.6, KOT - .1, KOT + .02, O.SZ0, -9.2); kutu('bordur', -9.1, -W - .05, KOT - .1, KOT + .05, 6.8, 6.86); kutu('bordur', -5.7, -.55, KOT - .1, KOT + .05, -9.2, -9.12); L('bordur', 25);
  if (sec.bahce) {
    const yuv = (p, a, b, c, d, e, f, r = .04) => kutu(p, a, b, TY + c, TY + d, e, f, { r, seg: 3, kay: 1 });
    // köşe oturma grubu
    kutu('bahceMob', -4.5, -3.7, TY + .12, TY + .2, 5.9, 7.9, { r: .01 }); kutu('bahceMob', -4.52, -4.46, TY + .12, TY + .62, 5.9, 7.9, { r: .01 }); kutu('bahceMob', -4.5, -2.2, TY + .12, TY + .2, 7.12, 7.92, { r: .01 }); kutu('bahceMob', -4.5, -2.2, TY + .12, TY + .62, 7.9, 7.96, { r: .01 }); for (const [x, z] of [[-4.46, 5.94], [-3.76, 5.94], [-4.46, 7.9], [-2.26, 7.18], [-2.26, 7.9]]) kutu('bahceMob', x - .025, x + .025, TY, TY + .13, z - .025, z + .025);
    yuv('bahceMinder', -4.44, -3.7, .2, .36, 5.92, 7.1, .05); yuv('bahceMinder', -4.44, -3.7, .2, .36, 7.12, 7.88, .05); yuv('bahceMinder', -3.68, -2.95, .2, .36, 7.12, 7.88, .05); yuv('bahceMinder', -2.93, -2.2, .2, .36, 7.12, 7.88, .05); yuv('bahceMinder', -4.46, -4.28, .35, .74, 5.94, 6.5, .06); yuv('bahceMinder', -4.46, -4.28, .35, .74, 6.52, 7.08, .06); yuv('bahceMinder', -3.66, -2.97, .35, .74, 7.74, 7.9, .06); yuv('bahceMinder', -2.91, -2.22, .35, .74, 7.74, 7.9, .06); yuv('kirlent', -4.3, -4.18, .36, .72, 7.2, 7.6, .055); kutu('bahceMob', -3.3, -2.4, TY + .28, TY + .31, 6.0, 6.7, { r: .008 }); for (const x of [-3.24, -2.46]) for (const z of [6.06, 6.64]) kutu('bahceMob', x - .02, x + .02, TY, TY + .28, z - .02, z + .02); N('bahceMob'); N('bahceMinder', 8);
    // saksılar
    for (const [x, z, h, y] of [[-4.72, 5.55, .5, TY], [-.4, 5.5, .6, TY], [-.4, 8.0, .45, TY], [-5.32, -2.95, .55, KOT]]) { const g = new THREE.CylinderGeometry(h * .42, h * .3, h, 40, 1); g.translate(x, y + h / 2, z); ekle('saksi', uvle(g)); N('saksi'); sil('_toprak', [x, y + h, z], [x, y + h + .004, z], h * .38, { seg: 24 }); yaprakTop('cali', x, y + h + h * .55, z, h * .62, 420, .05); sil('govde', [x, y + h, z], [x, y + h * 1.5, z], .014); }
    // duvar dibi çalıları
    for (let i = 0; i < 9; i++) { const z = -12.6 + i * 3.35 + rnd() * .8, r = .38 + rnd() * .3; if (z < -3 || z > 7.4) { yaprakTop('cali', -SX + .75, KOT + r * .75, z, r, 520, .055); N('cali'); } } for (let i = 0; i < 4; i++) { const r = .3 + rnd() * .12; yaprakTop('cali', -4.5 + i * 1.15, KOT + r * .8, -U - .62, r, 420, .045); N('cali'); }
  }
  function cocukOdalari(sark, perde) {
    const Y = -U + .25, disk = (part, x, y, z, r, h, seg = 48) => { const g = new THREE.CylinderGeometry(r, r, h, seg); g.translate(x, y + h / 2, z); ekle(part, uvle(g)); };
    const yuv = (part, x0, x1, y0, y1, z0, z1, r = .04) => kutu(part, x0, x1, y0, y1, z0, z1, { r, seg: 4, kay: 1 });
    // gardırop: s=+1 kapak +x'e bakar
    const dolap = (part, x0, x1, z0, z1, h, n, s) => { kutu(part, x0, x1, 0, h, z0, z1, { dam: 'y' }); const f = s > 0 ? x1 : x0, w = (z1 - z0) / n; for (let i = 0; i < n; i++) { const a = z0 + i * w; for (const [y0, y1] of [[.03, .3], [.304, h - .02]]) { kutu(part, Math.min(f, f + s * .02), Math.max(f, f + s * .02), y0, y1, a + .002, a + w - .002, { r: .0015, dam: 'y', kay: 1 }); kure('kulp', f + s * .032, y0 > .1 ? .95 : .17, y0 > .1 ? (i % 2 ? a + .06 : a + w - .06) : a + w / 2, .014, [1, 1, 1], 14); N('kulp'); } } N(part); };
    // kutulu oyuncak rafı
    const raf = (part, x0, x1, z0, z1, s, renk) => { const h = .74, n = 3, w = (z1 - z0) / n; kutu(part, x0, x1, h, h + .02, z0, z1); kutu(part, x0, x1, .02, .04, z0, z1); kutu(part, s > 0 ? x0 : x1 - .008, s > 0 ? x0 + .008 : x1, .02, h, z0, z1); for (let i = 0; i <= n; i++) kutu(part, x0, x1, 0, h, Math.min(z1 - .018, Math.max(z0, z0 + i * w - .009)), Math.min(z1, Math.max(z0 + .018, z0 + i * w + .009))); for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) kutu(renk[(i + j) % renk.length], x0 + .02, x1 - .012 + (s > 0 ? .02 : 0), .07 + j * .34, .3 + j * .34, z0 + i * w + .03, z0 + (i + 1) * w - .03, { r: .02, seg: 3 }); N(part); };
    const ayi = (part, x, y, z, k = 1) => { kure(part, x, y + .1 * k, z, .1 * k, [1, 1.1, .9]); kure(part, x, y + .27 * k, z, .078 * k); for (const s of [-1, 1]) { kure(part, x + s * .06 * k, y + .335 * k, z, .028 * k); kure(part, x + s * .1 * k, y + .15 * k, z - .03 * k, .036 * k, [1, 1.5, 1]); kure(part, x + s * .07 * k, y + .04 * k, z - .1 * k, .042 * k, [1, 1, 1.5]); } kure('erkekDolap', x, y + .255 * k, z - .066 * k, .032 * k, [1, .8, .8]); };
    const sandalye = (part, cx, cz, s) => { kutu(part, cx - .15, cx + .15, .27, .295, cz - .14, cz + .14, { r: .01, kay: 1 }); kutu(part, cx - .15, cx + .15, .42, .55, cz + s * .13 - .009, cz + s * .13 + .009, { r: .008, kay: 1 }); for (const p of [-.13, .13]) for (const q of [-.12, .12]) sil(part, [cx + p, 0, cz + q], [cx + p, q * s > 0 ? .55 : .28, cz + q], .012, { seg: 10 }); };

    /* ----- kız odası, 3 yaş: yere yakın çatılı yatak ----- */
    { const a = -1.08, b = -.14, z0 = -6.02, z1 = -4.06, P = 'kizYatak', d = .045, H = 1.2, tepe = 1.68, m = (a + b) / 2;
      kutu(P, a, b, .06, .2, z0, z1, { r: .01, kay: 1 }); yuv('nevresim', a + .05, b - .05, .2, .34, z0 + .05, z1 - .05, .045); yuv('kizTekstil', a + .03, b - .03, .3, .385, z0 + .62, z1 - .04, .04); yuv('nevresim', a + .14, b - .14, .34, .44, z0 + .09, z0 + .48, .05);
      for (const z of [z0, z1 - d]) { for (const x of [a, b - d]) kutu(P, x, x + d, 0, H, z, z + d, { r: .004 }); for (const s of [-1, 1]) { const g = new THREE.BoxGeometry(d, Math.hypot(m - a, tepe - H) + .03, d), t = Math.atan2(m - a, tepe - H); g.rotateZ(s * t); g.translate(m + s * (m - a) / 2 - s * d / 4, (H + tepe) / 2, z + d / 2); ekle(P, uvle(g, 'y')); } kutu(P, a, b, .42, .42 + d, z, z + d, { r: .004 }); }
      kutu(P, m - d / 2, m + d / 2, tepe - d, tepe, z0, z1, { r: .004 }); for (const x of [a, b - d]) kutu(P, x, x + d, H - d, H, z0, z1, { r: .004 });
      kutu(P, a, a + .02, .42, .5, z0, -5.0, { r: .006 }); for (let z = z0 + .12; z < -5.0; z += .115) sil(P, [a + .012, .2, z], [a + .012, .43, z], .009, { seg: 10 }); kutu(P, a, a + d, .2, .5, -5.03, -4.99, { r: .004 }); N(P);
      for (let i = 0; i < 15; i++) { const t = i / 14, z = z0 + .05 + t * (z1 - z0 - .1), y = H - .06 - Math.sin(t * Math.PI * 3) ** 2 * .1; kure('_isik', a + .02, y, z, .014, [1, 1, 1], 8); }
      ayi('oyuncakA', -.62, .385, -4.45, .9); yuv('kizTekstil', -.45, -.3, .4, .68, -5.72, -5.4, .06); N('oyuncakA');
      // gökkuşağı duvar çıkartması
      const bul = (z, y, k) => { for (const [p, q, r] of [[0, 0, .1], [.12, .03, .13], [.25, 0, .1]]) { const c = []; for (let i = 0; i < 24; i++) c.push([z + p * k + Math.cos(i / 12 * Math.PI) * r * k, y + q * k + Math.sin(i / 12 * Math.PI) * r * k * .85]); duvar('kizDuvar', 'z', -.104, .003, c); } };
      const yay = (part, r0, r1) => { const n = 28, q = [], zz = -5.05, yy = 1.78; for (let i = 0; i <= n; i++) q.push([zz + Math.cos(Math.PI * i / n) * r1, yy + Math.sin(Math.PI * i / n) * r1]); for (let i = n; i >= 0; i--) q.push([zz + Math.cos(Math.PI * i / n) * r0, yy + Math.sin(Math.PI * i / n) * r0]); duvar(part, 'z', -.104, .003, q); };
      yay('kizTekstil', .46, .56); yay('oyuncakA', .34, .44); yay('oyuncakB', .22, .32); bul(-5.68, 1.76, 1); bul(-4.68, 1.76, 1); bul(-4.1, 2.25, .8);
      dolap('kizDolap', -.68, -.1, -3.86, -2.76, 1.81, 2, -1); raf('kizDolap', -2.33, -1.97, -4.5, -3.42, 1, ['kizTekstil', 'oyuncakA', 'kizDuvar']); ayi('kizTekstil', -2.14, .76, -3.7, .8); for (let i = 0; i < 4; i++) disk('oyuncakA', -2.15, .76 + i * .035, -4.2, .075 - i * .015, .03, 24);
      disk('kizHali', -1.6, 0, -4.35, .52, .014); kutu('kizDolap', -2.2, -1.6, .46, .485, -5.72, -5.12, { r: .012 }); for (const x of [-2.15, -1.65]) for (const z of [-5.67, -5.17]) sil('kizYatak', [x, 0, z], [x, .46, z], .018); sandalye('kizYatak', -1.9, -4.93, 1); sandalye('kizYatak', -1.9, -5.9, -1); N('kizDolap');
      sil('oyuncakA', [-1.8, .485, -5.55], [-1.8, .57, -5.55], .035, { seg: 20 }); for (let i = 0; i < 6; i++) sil(i % 2 ? 'oyuncakB' : 'kizTekstil', [-1.8 + Math.cos(i) * .016, .5, -5.55 + Math.sin(i) * .016], [-1.8 + Math.cos(i) * .04, .65, -5.55 + Math.sin(i) * .04], .004, { seg: 6 }); kutu('nevresim', -2.12, -1.88, .486, .488, -5.5, -5.25);
      for (const [x, z, p] of [[-1.42, -4.2, 'oyuncakB'], [-1.35, -4.27, 'oyuncakA'], [-1.4, -4.32, 'kizTekstil']]) kutu(p, x - .03, x + .03, .014, .074, z - .03, z + .03, { r: .005, rot: [0, x * 9, 0] }); kutu('oyuncakA', -1.41, -1.35, .074, .134, -4.28, -4.22, { r: .005, rot: [0, .5, 0] });
      sark(-1.55, 2.0, -4.4, F1 - .3, .17); perde(-2.3, -1.97, .02, 2.52, Y + .1); perde(-.73, -.28, 1.72, 2.52, Y + .1); sil('kol', [-2.32, 2.54, Y + .1], [-.14, 2.54, Y + .1], .012); }

    /* ----- erkek odası, 5 yaş: uzayan karyola, çalışma masası, tırmanma duvarı ----- */
    { const a = -4.73, b = -3.87, z0 = -6.0, z1 = -4.02, P = 'erkekYatak'; kutu(P, a, b, .14, .3, z0 + .04, z1 - .04, { r: .008, kay: 1 }); for (const [z, h] of [[z0, .62], [z1 - .04, .86]]) { for (const x of [a, b - .045]) kutu(P, x, x + .045, 0, h, z, z + .045, { r: .006 }); kutu(P, a, b, h - .07, h, z + .005, z + .04, { r: .008 }); kutu(P, a, b, .3, .37, z + .005, z + .04, { r: .006 }); for (let i = 1; i < 8; i++) kutu(P, a + i * .107 - .015, a + i * .107 + .015, .36, h - .06, z + .012, z + .03, { r: .004 }); }
      yuv('nevresim', a + .04, b - .04, .3, .46, z0 + .06, z1 - .06, .05); yuv('erkekTekstil', a + .02, b - .015, .41, .5, z0 + .05, z1 - .66, .04); yuv('nevresim', a + .13, b - .13, .46, .57, z1 - .52, z1 - .1, .05); yuv('oyuncakA', a + .04, a + .16, .5, .78, z1 - .98, z1 - .66, .05); kutu(P, b - .02, b, .42, .52, -5.05, z1 - .04, { r: .006 }); N(P);
      kutu(P, a + .06, b + .01, .02, .135, z0 + .2, -5.06, { r: .006 }); kutu(P, a + .06, b + .01, .02, .135, -5.04, z1 - .2, { r: .006 }); for (const z of [-5.4, -4.62]) kure('kulp', b + .02, .08, z, .014, [1, 1, 1], 14);
      // dağ silüeti
      const X = -W + .25; duvar('erkekVurgu', 'z', X, .004, [[Y, .0], [-2.7, .0], [-2.7, 1.15], [-3.15, 1.52], [-3.55, 1.2], [-4.2, 1.86], [-4.75, 1.32], [-5.25, 1.72], [-5.75, 1.25], [Y, 1.5]]); for (const [z, y, k] of [[-4.2, 1.86, .24], [-5.25, 1.72, .18], [-3.15, 1.52, .15]]) duvar('erkekDolap', 'z', X + .001, .006, [[z - k * .9, y - k * .84], [z - k * .4, y - k * .62], [z - k * .1, y - k * .95], [z + k * .35, y - k * .6], [z + k * .95, y - k * .96], [z, y]]);
      { const c = []; for (let i = 0; i < 36; i++) c.push([-4.86 + Math.cos(i / 18 * Math.PI) * .15, 2.12 + Math.sin(i / 18 * Math.PI) * .15]); duvar('oyuncakA', 'z', X, .004, c); }
      dolap('erkekDolap', X + .01, X + .58, -3.88, -2.78, 1.81, 2, 1); raf('erkekDolap', -2.83, -2.47, -3.9, -2.82, -1, ['erkekTekstil', 'oyuncakA', 'oyuncakB']);
      // masa, sandalye, küre
      kutu(P, -3.72, -2.5, .56, .585, Y + .02, Y + .55, { r: .008 }); for (const x of [-3.68, -2.54]) for (const z of [Y + .06, Y + .51]) kutu(P, x - .02, x + .02, 0, .56, z - .02, z + .02, { r: .004 }); sandalye(P, -3.1, Y + .72, 1); kure('erkekTekstil', -2.72, .78, Y + .26, .11, [1, 1, 1], 28); sil('erkekDolap', [-2.72, .585, Y + .26], [-2.72, .6, Y + .26], .07, { seg: 24 }); sil('erkekDolap', [-2.72, .6, Y + .26], [-2.72, .68, Y + .26], .01); for (let i = 0; i < 6; i++) kutu(['oyuncakA', 'erkekTekstil', 'oyuncakB'][i % 3], -3.66 + i * .035, -3.63 + i * .035, .585, .76 + (i % 3) * .02, Y + .06, Y + .22, { r: .002 }); kutu('nevresim', -3.24, -2.98, .586, .588, Y + .2, Y + .4);
      // ahşap tırmanma duvarı (İsveç duvarı)
for (const z of [-4.94, -4.24]) kutu('tirmanma', -2.59, -2.45, 0, 2.2, z - .018, z + .018, { r: .006, dam: 'y' }); for (let i = 0; i < 11; i++) sil('tirmanma', [-2.56, .16 + i * .19, -4.94], [-2.56, .16 + i * .19, -4.24], .016, { seg: 14 }); N('tirmanma');
      disk('erkekHali', -3.4, 0, -4.7, .55, .014);
      const araba = (part, x, y, z, k, yon) => { const q = (a0, b0, c0, d0, e, f, p) => kutu(p, x + Math.min(a0 * yon, b0 * yon) * k, x + Math.max(a0 * yon, b0 * yon) * k, y + c0 * k, y + d0 * k, z + e * k, z + f * k, { r: .008 * k, seg: 3 }); q(-.1, .1, .025, .065, -.045, .045, part); q(-.06, .045, .06, .1, -.038, .038, 'erkekDolap'); for (const u of [-.06, .06]) for (const v of [-.045, .045]) sil('kulp', [x + u * k, y + .025 * k, z + (v - .008) * k], [x + u * k, y + .025 * k, z + (v + .008) * k], .025 * k, { seg: 18 }); };
      araba('oyuncakB', -3.5, .014, -4.55, 1.2, 1); araba('oyuncakA', -3.2, .014, -4.85, 1.2, -1); araba('erkekTekstil', -2.65, .76, -3.5, 1, 1); for (const [x, y, z, p] of [[-3.55, .014, -4.95, 'oyuncakA'], [-3.48, .014, -4.95, 'oyuncakB'], [-3.515, .074, -4.95, 'erkekTekstil']]) kutu(p, x - .03, x + .03, y, y + .06, z - .03, z + .03, { r: .005 }); kure('oyuncakB', -3.75, .11, -4.0, .11, [1, 1, 1], 28); N('oyuncakB', 2);
      sark(-3.45, 2.0, -4.6, F1 - .3, .17); perde(-4.7, -4.33, .66, 2.52, Y + .1); perde(-3.07, -2.7, .66, 2.52, Y + .1); sil('kol', [-4.72, 2.54, Y + .1], [-2.6, 2.54, Y + .1], .012); }
  }
  // dolgun yastık: kenarı dikişli, ortası şişkin. w kalınlık, h yükseklik, d en
  function yastik(part, x, y, z, w, h, d, rot = 0, eks = 'x') {
    const m = 14, p = [], ix = []; for (const s of [1, -1]) { const b = p.length / 3; for (let i = 0; i <= m; i++) for (let j = 0; j <= m; j++) { const a = i / m * 2 - 1, c = j / m * 2 - 1, t = Math.pow(Math.max(0, (1 - a * a) * (1 - c * c)), .4), A = a * (1 - .07 * (1 - c * c)), C = c * (1 - .07 * (1 - a * a)); p.push(s * (t * w / 2 + .003), A * h / 2, C * d / 2); } for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) { const q = b + i * (m + 1) + j, u = [q, q + m + 1, q + 1, q + 1, q + m + 1, q + m + 2]; if (s < 0) u.reverse(); ix.push(...u); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); if (eks === 'y') g.rotateZ(Math.PI / 2); g.rotateZ(rot); g.computeVertexNormals(); g.translate(x, y, z); ekle(part, uvle(g, 0, 1));
  }
  // iri yapraklı salon bitkisi
  function saksiBitki(x, y, z, h, n, tur = 0) {
    const r = h * .13; if (!tur) { sil('hasir', [x, y, z], [x, y + r * 1.7, z], r * .82, { r2: r, seg: 28 }); sil('_toprak', [x, y + r * 1.7, z], [x, y + r * 1.72, z], r * .92, { seg: 20 }); N('hasir'); }
    const y0 = tur ? y : y + r * 1.7, H = h - (tur ? 0 : r * 1.7), P1 = []; for (let i = 0; i < n; i++) { const a = i * 2.4 + rnd() * .5, k = tur ? 1 : .35 + .65 * (i + 1) / n, yk = y0 + H * k * (.72 + rnd() * .1), eg = (tur ? .16 : .1) * H * (1.3 - k * .6), bx = x + Math.cos(a) * eg, bz = z + Math.sin(a) * eg; sil('govde', [x + Math.cos(a) * r * (tur ? .05 : .2), y0, z + Math.sin(a) * r * (tur ? .05 : .2)], [bx, yk, bz], .0035 + (tur ? 0 : .004), { r2: .003, seg: 5 }); P1.push([bx, yk, bz, a, tur ? .11 : .24 + rnd() * .1]); if (!tur) for (let t = 1; t < 3; t++) { const v = t / 3 + .1, q = a + (t % 2 ? 1.9 : -1.9); P1.push([x + (bx - x) * v, y0 + (yk - y0) * v, z + (bz - z) * v, q, .18 + rnd() * .08]); } }
    for (const [bx, by, bz, a, L] of P1) { const g = new THREE.PlaneGeometry(1, 1, 4, 7), p = g.attributes.position, en = L * (tur ? .3 : .46), dk = (tur ? .9 : .35) + rnd() * .5, ca = Math.cos(a), sa = Math.sin(a); for (let i = 0; i < p.count; i++) { const v = p.getY(i) + .5, u = p.getX(i) * 2, w = en / 2 * Math.pow(Math.sin(Math.PI * Math.min(1, v * .93 + .05)), .75), ile = L * v * Math.cos(dk * (1 - v * .9)), yuk = L * (Math.sin(dk) * v - v * v * .62) + Math.abs(u) * w * .32; p.setXYZ(i, bx + ca * ile - sa * u * w, by + yuk, bz + sa * ile + ca * u * w); } g.computeVertexNormals(); ekle('bitki', uvle(g)); } N('bitki');
  }
  function vazo(x, y, z, h, r, pr = [.62, .95, 1, .8, .5, .42, .5]) { const g = new THREE.LatheGeometry([[0, 0], ...pr.map((k, i) => [k * r, h * i / (pr.length - 1)]), ...pr.map((k, i) => [Math.max(0, k * r - Math.min(.008, r * .12)), Math.max(Math.min(.006, h * .4), h * i / (pr.length - 1))]).reverse(), [0, Math.min(.006, h * .4)]].map(q => new THREE.Vector2(...q)), 36); g.translate(x, y, z); ekle('seramik', uvle(g)); N('seramik'); }
  function kitaplar(x, y, z, l, eks = 'x') { let k = y; l.forEach(([w, d, h, part, s = 0]) => { const W2 = (eks === 'x' ? w : d) / 2, D2 = (eks === 'x' ? d : w) / 2; kutu(part, x - W2 + s, x + W2 + s, k, k + h, z - D2, z + D2, { r: .003 }); kutu('nevresim', x - W2 + s + .004, x + W2 + s + .003, k + .004, k + h - .004, z - D2 + .004, z + D2 + .0008, {}); k += h; }); N('kitap', l.length); return k; }
  function dekor() {
    // salon
    { const y = kitaplar(-.33, .56, 4.36, [[.3, .22, .032, 'kitap'], [.27, .2, .026, 'kirlent', .01], [.23, .17, .022, 'kitap', -.01]], 'z'); vazo(-.33, y, 4.36, .1, .055, [.9, 1, 1, .95, .85]); }
    vazo(-.33, .56, 2.24, .27, .085); saksiBitki(-.33, .8, 2.24, .42, 7, 1); saksiBitki(-.42, 0, 1.62, 1.45, 7);
    kitaplar(-1.86, .345, 3.64, [[.31, .24, .03, 'kitap'], [.26, .2, .026, 'ortu', .01]], 'z'); vazo(-2.1, .345, 2.92, .06, .13, [.3, .55, .8, .95, 1]);
    // kanepe koluna atılmış şal
    for (const [a, b, c, d, e, f] of [[-3.72, -3.3, .6, .612, 1.715, 1.955], [-3.72, -3.3, .27, .606, 1.708, 1.72], [-3.7, -3.32, .5, .606, 1.948, 1.96], [-3.69, -3.3, .492, .504, 1.95, 2.3]]) kutu('ortu', a, b, c, d, e, f, { r: .005, kay: 1 }); for (let i = 0; i < 15; i++) sil('ortu', [-3.705 + i * .028, .27, 1.714], [-3.705 + i * .028, .225, 1.712], .0032, { seg: 4 }); N('ortu');
    // mutfak
    { const X = EX + .25; for (const [i, h] of [[0, .3], [1, .24]]) kutu('sehpa', X + .03 + i * .026, X + .05 + i * .026, .9, .9 + h, 1.5 + i * .1, 1.72 + i * .08, { r: .008 }); vazo(X + .16, .9, 1.4, .15, .055, [.95, 1, 1, 1]); for (const [i, a] of [[0, .2], [1, 1.9], [2, 3.9]]) sil('sehpa', [X + .16, .92, 1.4], [X + .16 + Math.cos(a) * .05, 1.2 + i * .02, 1.4 + Math.sin(a) * .05], .006, { seg: 6 });
      vazo(-5.4, .9, 3.0, .2, .07); saksiBitki(-5.4, 1.08, 3.0, .32, 6, 1);
      for (const [a, b] of [[.2, -.3], [.2, .3]]) { const x = X + .84 + a, z = 4.08 + b; kutu('ortu', x - .15, x + .15, .75, .753, z - .2, z + .2, { r: .001 }); vazo(x, .753, z, .014, .125, [.6, .8, 1]); vazo(x, .765, z, .045, .07, [.4, .75, 1]); } }
    // yatak odası: başlık üstünde iki çerçeve, komodinde kitap
    for (const z of [-4.95, -4.15]) { kutu('sehpa', -.125, -.1, F1 + 1.42, F1 + 2.02, z - .24, z + .24, { r: .003 }); kutu('nevresim', -.1275, -.124, F1 + 1.44, F1 + 2.0, z - .22, z + .22); kutu('tablo', -.129, -.127, F1 + 1.53, F1 + 1.91, z - .14, z + .14); N('tablo'); }
    kitaplar(-.42, F1 + .5, -3.38, [[.2, .15, .024, 'kitap'], [.18, .13, .02, 'ortu']], 'z'); saksiBitki(-2.12, F1, -5.66, 1.05, 5);
    // yatağa atılmış şal, banyo havluları
    { const bx = -W + .25; for (let i = 0; i < 3; i++) kutu(i === 1 ? 'nevresim' : 'ortu', bx + .1, bx + .36, F1 + .825 + i * .05, F1 + .873 + i * .05, .4, .58, { r: .02, seg: 3, kay: 1 }); N('ortu'); vazo(bx + .12, F1 + .825, -.2, .15, .032, [1, 1, 1, .95, .4, .3]); }
    // galeri plakası
    saksiBitki(-4.35, F1, 4.95, 1.0, 5);
  }
  function yaprakTop(part, X, Y, Zz, R, n, s, ez = 1) { ekle(part, yaprakGeo(X, Y, Zz, R, n, s, ez)); }

  /* ================= ORTAK (aynalanmaz) ================= */
  ayna = false;
  // çatı: gerçek kabartmalı kaplama
  { const geo = sec.catiGeo || 'kiremit', X = W + .55, Z1 = U + .55, th = Math.atan(EG), len = X / Math.cos(th); const yUst = s => cy(0) + .13 - s * Math.sin(th);
    for (const yon of [-1, 1]) {
      const p = [], ix = [], uv = []; const kir = geo === 'kiremit', nr = kir ? Math.round(len / .34) : geo === 'duz' ? 40 : 1, zs = []; if (kir) { const n = Math.round(2 * Z1 / .3) * 8; for (let i = 0; i <= n; i++) zs.push(-Z1 + 2 * Z1 * i / n); } else if (geo === 'kenet') { const n = Math.round(2 * Z1 / .45); for (let i = 0; i < n; i++) { const a = -Z1 + 2 * Z1 * i / n, w = 2 * Z1 / n; zs.push(a, a + .012, a + .0121, a + .035, a + .0351, a + w - .0001); } zs.push(Z1); } else zs.push(-Z1, Z1);
      const kab = (z, i) => { if (kir) { const f = ((z + Z1) / .3) % 1; return Math.pow(Math.max(0, Math.sin(f * Math.PI)), .8) * .045; } if (geo === 'kenet') { const w = 2 * Z1 / Math.round(2 * Z1 / .45), f = (z + Z1) % w; return f > .012 && f < .035 ? .032 : 0; } return 0; };
      const satir = []; for (let r = 0; r < nr; r++) for (const e of [0, 1]) satir.push([len * (r + e) / nr, e ? .024 : 0]);
      satir.forEach(([s, h], r) => zs.forEach((z, i) => { const k = kab(z, i) + (nr > 1 ? h * (geo === 'duz' ? .3 : 1) : 0); p.push(yon * (s * Math.cos(th) + k * Math.sin(th)), yUst(s) + k * Math.cos(th), z); uv.push(z, s); }));
      const n = zs.length; for (let r = 0; r < satir.length - 1; r++) for (let i = 0; i < n - 1; i++) { const a = r * n + i, b = a + 1, c = a + n, d = c + 1; yon > 0 ? ix.push(a, b, c, b, d, c) : ix.push(a, c, b, b, c, d); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); ekle('cati', g);
      // alın tahtası, saçak altı, oluk
      const kesit = new THREE.Shape([[0, cy(0) + .125], [yon * X, cy(0) + .125 - X * EG], [yon * X, cy(0) - .07 - X * EG], [0, cy(0) - .07]].map(q => new THREE.Vector2(...q))); for (const z of [-Z1 - .02, Z1 - .02]) { const a = new THREE.ExtrudeGeometry(kesit, { depth: .04, bevelEnabled: false }); a.translate(0, 0, z); ekle('alinlik', uvle(a, 'x')); }
      const alt = new THREE.Shape([[0, cy(0) + .03], [yon * X, cy(0) + .03 - X * EG], [yon * X, cy(0) - .0 - X * EG], [0, cy(0) - .0]].map(q => new THREE.Vector2(...q))); const a2 = new THREE.ExtrudeGeometry(alt, { depth: 2 * Z1, bevelEnabled: false }); a2.translate(0, 0, -Z1); ekle('alinlik', uvle(a2, 'z'));
      const ox = yon * (X + .05), oy = cy(0) + .05 - X * EG; const ol = new THREE.CylinderGeometry(.065, .065, 2 * Z1, 24, 1, true, 0, Math.PI); ol.rotateX(Math.PI / 2); ol.rotateZ(yon > 0 ? 0 : 0); const r2 = ol.clone(); r2.scale(.93, .93, 1); for (const q of [ol, r2]) { q.rotateZ(Math.PI / 2); q.rotateZ(Math.PI / 2 * 0); q.translate(ox, oy, 0); } ekle('oluk', ol); ekle('oluk', r2); L('oluk', 2 * Z1);
      for (const z of [-U + .15, U - .15]) { const wx = yon * (W + .05), iz = z < 0 ? z : D + .1; sil('oluk', [ox, oy - .06, z], [ox, oy - .14, z], .035); sil('oluk', [ox, oy - .14, z], [wx, oy - .5, z], .035); sil('oluk', [wx, oy - .5, z], [wx, F1 - .1, z], .035); if (iz !== z) sil('oluk', [wx, F1 - .1, z], [wx, F1 - .75, iz], .035); else sil('oluk', [wx, F1 - .1, z], [wx, F1 - .75, z], .035); sil('oluk', [wx, F1 - .75, iz], [wx, KOT, iz], .035); L('oluk', 6.2); }
    }
    if (geo !== 'kenet') { const m = new THREE.CylinderGeometry(.13, .13, 2 * Z1, 20, 1, false, 0, Math.PI); m.rotateX(-Math.PI / 2); m.rotateZ(Math.PI / 2); m.rotateZ(-Math.PI / 2); m.translate(0, 0, 0); const mm = new THREE.CylinderGeometry(.13, .13, 2 * Z1, 20, 40, false); mm.rotateX(Math.PI / 2); mm.scale(1, .75, 1); mm.translate(0, cy(0) + .13, 0); ekle('cati', uvle(mm)); } else kutu('cati', -.12, .12, cy(0) + .11, cy(0) + .175, -Z1, Z1); }
  // teras ara bölmesi: ahşap lameller
  if (sec.bahce) for (let i = 0; i < 20; i++) kutu('alinlik', -.035, .035, TY, TY + 1.9, D + .12 + i * .15, D + .2 + i * .15, { kay: 1 });
  // arsa
  const S = O; { const deliksiz = new THREE.Shape(dik(-S.SX, S.SX, -S.SZ1, -S.SZ0).map(p => new THREE.Vector2(...p))); if (sec.havuz) deliksiz.holes.push(new THREE.Path(dik(-3.6, 3.6, -15.2, -11.4).map(p => new THREE.Vector2(...p)))); for (const a of disR) if (a.tur === 'havuz') for (const [m, n, p, q] of aynaRect(a)) deliksiz.holes.push(new THREE.Path(dik(m, n, -q, -p).map(v => new THREE.Vector2(...v)))); const g = new THREE.ShapeGeometry(deliksiz); g.rotateX(-Math.PI / 2); g.translate(0, KOT, 0); ekle('cim', uvle(g)); }
  if (sec.havuz) { const [a, b, c, d] = [-3.6, 3.6, 11.4, 15.2], y = KOT - 1.4; kutu('havuz', a, b, y - .1, y, c, d); kutu('havuz', a - .1, a, y, KOT, c, d); kutu('havuz', b, b + .1, y, KOT, c, d); kutu('havuz', a, b, y, KOT, c - .1, c); kutu('havuz', a, b, y, KOT, d, d + .1); for (const q of [[a - .5, b + .5, c - .5, c], [a - .5, b + .5, d, d + .5], [a - .5, a, c, d], [b, b + .5, c, d]]) kutu('bordur', q[0], q[1], KOT - .05, KOT + .04, q[2], q[3], { r: .008 }); const g = new THREE.PlaneGeometry(b - a, d - c); g.rotateX(-Math.PI / 2); g.translate(0, KOT - .12, (c + d) / 2); ekle('_su', uvle(g)); }
  if (sec.cit) {
    const ta = (x0, x1, z0, z1) => { kutu('citTas', x0, x1, KOT - .1, KOT + .5, z0, z1); const o = .025; kutu('bordur', x0 - o, x1 + o, KOT + .5, KOT + .55, z0 - o, z1 + o, { r: .008 }); };
    const hat = (eks, sab, a, b, cap = 1) => { const l = b - a, n = Math.max(1, Math.round(l / 2.45)), w = l / n; if (eks === 'z') ta(sab - .1, sab + .1, a, b); else ta(a, b, sab - .1, sab + .1); L('cit', l);
      for (let i = 0; i <= n; i++) { const u = a + i * w; const q = eks === 'z' ? [sab, u] : [u, sab]; kutu('cit', q[0] - .04, q[0] + .04, KOT + .55, KOT + 1.72, q[1] - .04, q[1] + .04, { r: .004 }); if (i % 2 === 0) { kutu('aplik', q[0] - .075, q[0] + .075, KOT + 1.72, KOT + 1.75, q[1] - .075, q[1] + .075); kutu('_isik', q[0] - .05, q[0] + .05, KOT + 1.75, KOT + 1.87, q[1] - .05, q[1] + .05); kutu('aplik', q[0] - .08, q[0] + .08, KOT + 1.87, KOT + 1.89, q[1] - .08, q[1] + .08); } if (i === n) break;
        for (let k = 0; k < 9; k++) { const y = KOT + .66 + k * .117; if (eks === 'z') kutu('cit', sab - .02, sab + .02, y, y + .088, u + .04, u + w - .04, { rot: [0, 0, -.32] }); else kutu('cit', u + .04, u + w - .04, y, y + .088, sab - .02, sab + .02, { rot: [.32, 0, 0] }); } } };
    hat('z', -S.SX, S.SZ0, S.SZ1); hat('z', S.SX, S.SZ0, S.SZ1); hat('x', S.SZ1, -S.SX, S.SX); hat('x', S.SZ0, -S.SX, -7.0); hat('x', S.SZ0, 7.0, S.SX); hat('x', S.SZ0, -.6, .6);
    for (const s of [-1, 1]) { const x0 = s < 0 ? -6.95 : .65, x1 = x0 + 6.3; for (let k = 0; k < 13; k++) kutu('cit', x0, x1, KOT + .1 + k * .125, KOT + .195 + k * .125, S.SZ0 - .02, S.SZ0 + .02); for (const x of [x0, x0 + 1.25, x1 - .06]) kutu('cit', x, x + .06, KOT + .05, KOT + 1.72, S.SZ0 - .03, S.SZ0 + .03); kutu('kol', x0 + 1.1, x0 + 1.13, KOT + .8, KOT + 1.1, S.SZ0 - .08, S.SZ0 - .05); }
  }
  if (sec.agac) {
    const agac = (x, z, h, R) => { if (ust(x, z, agacYok, .55)) return; const G = KOT; sil('govde', [x, G - .05, z], [x + .06, G + h * .55, z + .04], .13 * h / 5, { r2: .075 * h / 5, seg: 14 }); const c = [x + .06, G + h * .72, z + .04]; for (let i = 0; i < 9; i++) { const a = i * 2.4 + rnd(), e = .25 + rnd() * .9, r = R * (.55 + rnd() * .3); const t = [c[0] + Math.cos(a) * Math.cos(e) * r, c[1] + Math.sin(e) * r * .9 - R * .2, c[2] + Math.sin(a) * Math.cos(e) * r]; sil('govde', [x + .05, G + h * (.38 + .18 * i / 9), z + .03], t, .035, { r2: .012, seg: 7 }); yaprakTop('agac', ...t, R * .5, sec.az ? 380 : 900, .075, .82); } yaprakTop('agac', c[0], c[1] + R * .25, c[2], R * .62, sec.az ? 600 : 1500, .075, .85); N('agac'); N('govde'); };
    agac(-7.4, 12.2, 5.6, 1.75); agac(7.6, 13.6, 6.2, 1.9); agac(-8.0, -11.2, 5.2, 1.5); agac(8.0, -10.8, 5.4, 1.6); agac(.0, 16.9, 5.4, 1.7); agac(8.1, 4.6, 4.2, 1.15);
    for (let i = 0; i < 16; i++) { yaprakTop('cali', 0, KOT + .45, 9.1 + i * .5 * (sec.havuz ? .28 : 1), .42, 330, .045, 1.05); } N('cali', 16);
  }
  /* ================= KULLANICI ALANLARI ================= */
  alanda = true; for (const a of AL) { ayna = !!a.ayna; alanKur(a, { duvar, kutu, sil, kure, ekle, uvle, yaprak: yaprakTop, N, L, rnd, THREE, az: sec.az }); }
  { const YP = sec.yapilar || [], A = sec.yapiAyna ? YP.filter(e => (e.x1 ?? e.x0) * e.x0 >= 0) : []; for (const [l, m] of [[A, true], [YP.filter(e => !A.includes(e)), false]]) { ayna = m; yapiKur(l, { ekle, uvle, N, L, THREE, kutu }); } } ayna = false; alanda = false;
  const cimsiz = disR.filter(a => !['bos', 'agac', 'cati'].includes(a.tur)).flatMap(a => aynaRect(a).map(r => a.tur === 'havuz' ? [r[0] - .45, r[1] + .45, r[2] - .45, r[3] + .45] : r));
  if (sec.cimBicak) { // çim bıçakları
    const n = sec.az ? 26000 : 120000, p = new Float32Array(n * 9), nr = new Float32Array(n * 9), uv = new Float32Array(n * 6); let k = 0;
    const dolu = (x, z) => { const a = Math.abs(x); if (a < 5.12 && z > -6.55 && z < 8.75) return 1; if (a > 5.62 && a < 7.12 && z < -2.3) return 1; if (z > -2.45 && z < 6.92) return 1; if (a < 5.8 && a > .5 && z < -9.05) return 1; if (a > S.SX - .16) return 1; if (sec.havuz && a < 4.15 && z > 10.85 && z < 15.75) return 1; return 0; };
    for (let t = 0; t < n * 2 && k < n; t++) { const x = (rnd() * 2 - 1) * S.SX, z = S.SZ0 + .2 + rnd() * (S.SZ1 - S.SZ0 - .4); if (BK0.var ? dolu(BK0.ix(x, BK0.iz(z)), BK0.iz(z)) : dolu(x, z)) continue; if (cimsiz.length && ust(x, z, cimsiz)) continue; const h = .035 + rnd() * .05, a = rnd() * 6.283, w = .0045 + rnd() * .004, lx = (rnd() - .5) * h, lz = (rnd() - .5) * h, i = k * 9; p.set([x - Math.cos(a) * w, KOT, z - Math.sin(a) * w, x + Math.cos(a) * w, KOT, z + Math.sin(a) * w, x + lx, KOT + h, z + lz], i); for (let j = 0; j < 3; j++) { nr[i + j * 3] = lx * 4; nr[i + j * 3 + 1] = 1; nr[i + j * 3 + 2] = lz * 4; } const u = rnd() * 3, v = rnd() * 3; uv.set([u, v, u, v, u, v], k * 6); k++; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p.slice(0, k * 9), 3)); g.setAttribute('normal', new THREE.BufferAttribute(nr.slice(0, k * 9), 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv.slice(0, k * 6), 2)); ekle('_cimen', g);
  }

  /* ================= birleştir + aynala ================= */
  const son = {}, alan = {}, yer = {}, { cik, par: parKay, W: BK } = duzenle(P, { adet, bosR, ed: sec.duzen, ks: sec.kesim, ol: sec.olcu, F1 });
  for (const [part, l] of Object.entries(cik)) {
    const g = son[part] = mergeGeometries(l.map(o => o.g)); const bas = new Uint32Array(l.length), key = []; let v = 0; l.forEach((o, i) => { bas[i] = v; key.push(o.key); v += o.g.attributes.position.count; o.g.dispose(); }); yer[part] = { bas, key }; alan[part] = yuzey(g);
  }
  const pencereler = pen.flatMap(p => [1, -1].map(s => ({ ...p, x0: s > 0 ? p.x0 : -p.x1, x1: s > 0 ? p.x1 : -p.x0, z: BK.z(p.z) })));
  return { geo: son, alan, adet, mt, yer, par: parKay, pen: pencereler, W: BK };
}
export function yuzey(g) { const p = g.attributes.position.array; let us = 0, to = 0; for (let i = 0; i < p.length; i += 9) { const ax = p[i + 3] - p[i], ay = p[i + 4] - p[i + 1], az = p[i + 5] - p[i + 2], bx = p[i + 6] - p[i], by = p[i + 7] - p[i + 1], bz = p[i + 8] - p[i + 2]; const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, A = Math.hypot(nx, ny, nz) / 2; to += A; if (ny / 2 > A * .7) us += A; } return { ust: us, yuz: to / 2, alan: to }; }
export const parcaBul = (yer, v) => { if (!yer) return null; let a = 0, b = yer.bas.length - 1; while (a < b) { const m = (a + b + 1) >> 1; yer.bas[m] <= v ? a = m : b = m - 1; } return yer.key[a]; };

/* ---- eşya kütüphanesindeki ürünler: evden ayrı kurulur, ekleyip taşırken ev yeniden örülmez ---- */
// yerY: ürünün oturduğu kot, tavanY: üstündeki tavan kotu
export function esyaEv(liste, az) {
  const P = {}, adet = {}; tohum = 11; const uvle = (g, dam) => { if (g.index) { const h = g.toNonIndexed(); g.dispose(); g = h; } const p = g.attributes.position.array, u = new Float32Array(p.length / 3 * 2); for (let i = 0; i < p.length; i += 9) { const ax = p[i + 3] - p[i], ay = p[i + 4] - p[i + 1], az = p[i + 5] - p[i + 2], bx = p[i + 6] - p[i], by = p[i + 7] - p[i + 1], bz = p[i + 8] - p[i + 2], X = Math.abs(ay * bz - az * by), Y = Math.abs(az * bx - ax * bz), Z = Math.abs(ax * by - ay * bx); let e = Y >= X && Y >= Z ? [0, 2] : X >= Z ? [2, 1] : [0, 1]; if (dam && e[1] === 'xyz'.indexOf(dam)) e = [e[1], e[0]]; for (let k = 0; k < 3; k++) { u[i / 9 * 6 + k * 2] = p[i + k * 3 + e[0]]; u[i / 9 * 6 + k * 2 + 1] = p[i + k * 3 + e[1]]; } } g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); return g; };
  for (const e of liste) for (const s of e.ayna ? [1, -1] : [1]) {
    const aci = (e.don || 0) * Math.PI / 180, M = new THREE.Matrix4().makeTranslation(e.x, e.taban + (e.y || 0), e.z).multiply(new THREE.Matrix4().makeRotationY(aci)), ekle = (part, g) => { if (g.index) { const h = g.toNonIndexed(); g.dispose(); g = h; } for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); g.clearGroups(); g.applyMatrix4(M); if (s < 0) { const m = aynala(g); g.dispose(); g = m; } g.userData.no = e.id; const p = part[0] === '_' ? part + '#' : part; (P[p] ||= []).push(g); };
    esyaKur(e, { THREE, uvle, RoundedBoxGeometry, ekle, yaprakTop: (p, x, y, z, r, n, b) => ekle(p, yaprakGeo(x, y, z, r, az ? n * .6 | 0 : n, b)), T: Math.max(.05, e.tavan - e.taban - (e.y || 0)) }); for (const r of roller(e)) adet[epid(e, r)] = (adet[epid(e, r)] || 0) + 1;
  }
  const geo = {}, alan = {}; for (const [p, l] of Object.entries(P)) { geo[p] = mergeGeometries(l); alan[p] = yuzey(geo[p]); l.forEach(g => g.dispose()); } return { geo, alan, adet };
}
export function yaprakGeo(X, Y, Zz, R, n, s, ez = 1) {
    const p = [], nr = [], u = []; const v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), q = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      v.set(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1).normalize(); const rr = R * (.55 + .5 * Math.cbrt(rnd())); q.set(X + v.x * rr, Y + v.y * rr * ez, Zz + v.z * rr);
      a.set(rnd() - .5, rnd() - .5, rnd() - .5).normalize(); b.crossVectors(a, v).normalize(); a.addScaledVector(v, .25).normalize(); const S = s * (.65 + rnd() * .8), T = S * .42, uu = rnd() * 9, vv = rnd() * 9; v.y += .35; v.normalize();
      const K = [q.clone().addScaledVector(a, -S), q.clone().addScaledVector(b, T).addScaledVector(v, .1 * S), q.clone().addScaledVector(a, S), q.clone().addScaledVector(b, -T).addScaledVector(v, .1 * S)];
      for (const j of [0, 1, 2, 0, 2, 3]) { p.push(K[j].x, K[j].y, K[j].z); nr.push(v.x, v.y, v.z); u.push(uu + (j & 1) * .03, vv + j * .01); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nr, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); return g;
}
