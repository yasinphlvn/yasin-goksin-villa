// Sıfırdan çizim: duvar, kapı, pencere, boşluk, kolon, korkuluk. Birim metre.
import { KN, iceri, terasta } from './alan.js';
export const ARAC = {
  duvar: ['Duvar', 'Planda sürükleyerek duvar çizin. Uçlar yakındaki duvara kendiliğinden yapışır.'], oda: ['Boş oda', 'Köşeden köşeye sürükleyin, dört duvar birden örülür.'],
  kapi: ['Kapı', 'Çizdiğiniz bir duvarın üstüne dokunun.'], pencere: ['Pencere', 'Çizdiğiniz bir duvarın üstüne dokunun.'], bosluk: ['Boşluk', 'Kapısız geçiş için çizdiğiniz bir duvara dokunun.'],
  kolon: ['Kolon', 'Kolonun yerine dokunun.'], korkuluk: ['Korkuluk', 'Sürükleyerek korkuluk veya çit çizin.'], zemin: ['Zemin', 'Köşeden köşeye sürükleyerek zemin döşeyin.'], cati: ['Çatı', 'Köşeden köşeye sürükleyerek çatı veya tavan koyun.'],
  sec: ['Seç ve taşı', 'Parçaya dokunup seçin. Duvarı ucundan uzatın, ortasından taşıyın; kapı ve pencereyi duvar boyunca kaydırın.'],
};
const dis = ['discephe', 'icboya', 'tas', 'duvarkaro', 'karo'], num = (v, a, b, o) => Number.isFinite(+v) && v !== null && v !== '' ? Math.min(b, Math.max(a, +v)) : o;
export const ypid = (e, ek) => `Y${e.id}.${ek}`;
export const boy = e => Math.hypot(e.x1 - e.x0, e.z1 - e.z0);
export const ACT = { kapi: { ad: 'Kapı', w: [.6, 3, .9], h: [1.8, 3, 2.1], y: [0, 0, 0] }, pencere: { ad: 'Pencere', w: [.4, 4, 1.2], h: [.3, 2.6, 1.2], y: [0, 2, .9] }, bosluk: { ad: 'Boşluk', w: [.4, 4, 1.2], h: [.4, 3, 2.2], y: [0, 2, 0] } };
export const yapiAd = (e, l) => { const m = l.filter(o => o.tip === e.tip); return { duvar: 'Duvar', kolon: 'Kolon', korkuluk: 'Korkuluk' }[e.tip] + (m.length > 1 ? ' ' + (m.indexOf(e) + 1) : ''); };
const orta = e => e.tip === 'kolon' ? { x0: e.x0, x1: e.x0, z0: e.z0, z1: e.z0, kat: e.kat } : { x0: Math.min(e.x0, e.x1), x1: Math.max(e.x0, e.x1), z0: Math.min(e.z0, e.z1), z1: Math.max(e.z0, e.z1), kat: e.kat };
export const yIc = e => iceri(orta(e));
export const taban = e => { const o = orta(e), x = (o.x0 + o.x1) / 2, z = (o.z0 + o.z1) / 2; return e.kat === 1 ? KN.f1 : iceri(o) ? 0 : terasta({ x0: x - .05, x1: x + .05, z0: z - .05, z1: z + .05, kat: 0 }) && z < 8.33 + KN.s ? KN.ty : KN.kot; };
export function yapiParca(e) {
  const ic = yIc(e); if (e.tip === 'kolon') return [['kolon', 'Kolon kaplaması', ['discephe', 'icboya', 'tas', 'metal', 'deck'], ic ? 'b-kirikbeyaz' : 'c-grenbeyaz', 'alan']];
  if (e.tip === 'korkuluk') return [['profil', 'Dikme ve küpeşte', ['metal', 'deck', 'mobilya'], 'm-antrasit', 'adet'], ['dolgu', 'Dolgu', e.stil === 'cam' ? ['cam'] : ['metal', 'deck', 'cit'], e.stil === 'cam' ? 'g-standart' : e.stil === 'ahsap' ? 'q-iroko' : 'm-antrasit', 'yuz']];
  const v = ic ? 'b-kirikbeyaz' : 'c-grenbeyaz', p = [['yuzA', '1. yüz', dis, v, 'yuz'], ['yuzB', '2. yüz', dis, v, 'yuz']]; if (e.ac.some(a => a.tip === 'kapi' && a.stil !== 'cam')) p.push(['kapi', 'Kapı', ['kapi'], ic ? 'e-mese' : 'e-tezdoor', 'adet']); if (e.ac.some(a => a.tip === 'pencere' || a.stil === 'cam')) p.push(['dograma', 'Doğrama', ['dograma', 'metal'], 'w-antrasit', 'adet'], ['cam', 'Cam', ['cam'], 'g-solar7040', 'yuz']); return p;
}
// Boşluk duvarın dışına taşmaz ve başka boşluğa değmez; sığmıyorsa null döner.
export function acSigdir(e, a, no = -1) {
  const L = boy(e), T = ACT[a.tip], n = { ...a }; n.y = num(a.y, T.y[0], T.y[1], T.y[2]); n.h = num(a.h, T.h[0], T.h[1], T.h[2]); n.w = num(a.w, T.w[0], T.w[1], T.w[2]); if (n.y + n.h > e.h - .08) { n.h = e.h - .08 - n.y; if (n.h < T.h[0]) return null; } if (L < T.w[0] + .24) return null; n.w = Math.min(n.w, L - .24); n.t = Math.min(L - .12 - n.w / 2, Math.max(.12 + n.w / 2, a.t));
  const b = e.ac.filter((_, i) => i !== no); if (!b.some(o => Math.abs(o.t - n.t) < (o.w + n.w) / 2 + .06)) return n;
  const ad = b.flatMap(o => [o.t - (o.w + n.w) / 2 - .08, o.t + (o.w + n.w) / 2 + .08]).filter(t => t >= .12 + n.w / 2 - .001 && t <= L - .12 - n.w / 2 + .001 && !b.some(o => Math.abs(o.t - t) < (o.w + n.w) / 2 + .06)).sort((p, q) => Math.abs(p - n.t) - Math.abs(q - n.t)); return ad.length ? { ...n, t: ad[0] } : null;
}
export const duvarDuzelt = e => { if (e.tip !== 'duvar') return e; const n = { ...e, ac: [] }; for (const a of e.ac) { const s = acSigdir(n, a); if (s) n.ac.push(s); } return n; };
export function temizYapi(l) {
  const g = new Set(); return (Array.isArray(l) ? l : []).filter(e => e && ['duvar', 'kolon', 'korkuluk'].includes(e.tip) && Number.isInteger(e.id) && e.id > 0 && !g.has(e.id) && g.add(e.id) && [e.x0, e.z0].every(Number.isFinite) && (e.tip === 'kolon' || [e.x1, e.z1].every(Number.isFinite))).slice(0, 150).map(e => {
    const X = v => num(v, -KN.sx, KN.sx, 0), Z = v => num(v, KN.sz0, KN.sz1, 0), n = { id: e.id, tip: e.tip, kat: e.kat === 1 ? 1 : 0, x0: X(e.x0), z0: Z(e.z0) }; if (e.tip !== 'kolon') { n.x1 = X(e.x1); n.z1 = Z(e.z1); } n.b = num(e.b, -.4, 3.2, taban(n));
    if (e.tip === 'duvar') { n.h = num(e.h, .3, 6, 2.6); n.k = num(e.k, .08, .4, .15); n.ac = (Array.isArray(e.ac) ? e.ac : []).filter(a => a && ACT[a.tip] && Number.isFinite(a.t)).slice(0, 12).map(a => ({ tip: a.tip, t: a.t, w: a.w, h: a.h, y: a.y, ...(a.stil === 'cam' ? { stil: 'cam' } : {}), ...(a.ters ? { ters: true } : {}), ...(a.sag ? { sag: true } : {}) })); return duvarDuzelt(n); }
    if (e.tip === 'kolon') { n.w = num(e.w, .1, 1, .3); n.h = num(e.h, .3, 6, 2.6); if (e.yuvarlak) n.yuvarlak = true; } else { n.h = num(e.h, .4, 2.2, 1); n.stil = ['cam', 'cubuk', 'ahsap'].includes(e.stil) ? e.stil : 'cubuk'; } return n; }).filter(e => e.tip === 'kolon' || boy(e) > .15);
}
// Köşede küçük numaralı duvar dış yüze kadar uzar, öbürü onun iç yüzünde biter: çakışan yüzey kalmaz.
function uc(l, e, i) {
  const px = i ? e.x1 : e.x0, pz = i ? e.z1 : e.z0, L = boy(e), ux = (e.x1 - e.x0) / L, uz = (e.z1 - e.z0) / L, o = l.filter(d => d !== e && d.tip === 'duvar' && d.kat === e.kat && Math.abs(ux * (d.z1 - d.z0) - uz * (d.x1 - d.x0)) / boy(d) > .3), yk = (x, z) => Math.hypot(x - px, z - pz) < .03, k = o.filter(d => yk(d.x0, d.z0) || yk(d.x1, d.z1));
  if (k.length) { const m = Math.max(...k.map(d => d.k)) / 2; return e.id < Math.min(...k.map(d => d.id)) ? m : -m; } const t = o.find(d => { const q = izdusum(d, px, pz); return q.u > .03 && q.u < boy(d) - .03 && q.d < d.k / 2 + .01; }); return t ? -t.k / 2 : 0;
}
export const izdusum = (e, x, z) => { const L = boy(e) || 1, ux = (e.x1 - e.x0) / L, uz = (e.z1 - e.z0) / L, u = Math.min(L, Math.max(0, (x - e.x0) * ux + (z - e.z0) * uz)), X = e.x0 + ux * u, Z = e.z0 + uz * u; return { u, x: X, z: Z, d: Math.hypot(x - X, z - Z) }; };
export function yapiKur(l, K) {
  const { ekle, uvle, N, L: MT, THREE, kutu } = K;
  for (const e of l) {
    const q = ek => ypid(e, ek), b = e.b, alt = !yIc(e) ? KN.kot - .1 : b;
    if (e.tip === 'kolon') { const r = e.w / 2; if (e.yuvarlak) { const g = new THREE.CylinderGeometry(r, r, b + e.h - alt, 40); g.translate(e.x0, (alt + b + e.h) / 2, e.z0); ekle(q('kolon'), uvle(g, 'y')); } else kutu(q('kolon'), e.x0 - r, e.x0 + r, alt, b + e.h, e.z0 - r, e.z0 + r, { r: .004, kay: 0 }); N(q('kolon')); continue; }
    const L = boy(e), ux = (e.x1 - e.x0) / L, uz = (e.z1 - e.z0) / L, M = new THREE.Matrix4().set(ux, 0, -uz, e.x0, 0, 1, 0, 0, uz, 0, ux, e.z0, 0, 0, 0, 1), koy = (p, g, dam) => { const h = uvle(g, dam); h.applyMatrix4(M); ekle(q(p), h); };
    const kut = (p, u0, u1, y0, y1, n0, n1, d) => { if (u1 - u0 < .001 || y1 - y0 < .001) return; const g = new THREE.BoxGeometry(u1 - u0, y1 - y0, n1 - n0); g.translate((u0 + u1) / 2, (y0 + y1) / 2, (n0 + n1) / 2); koy(p, g, d || (u1 - u0 > y1 - y0 ? 'x' : 'y')); };
    if (e.tip === 'korkuluk') { const n = Math.max(1, Math.round(L / 1.2)), w = L / n, top = b + e.h, s = .022; for (let i = 0; i <= n; i++) kut('profil', i * w - s, i * w + s, alt, top, -s, s); kut('profil', -.03, L + .03, top, top + .035, -.032, .032); N(q('profil'), n + 1); for (let i = 0; i < n; i++) { const a = i * w + s, c = (i + 1) * w - s; if (e.stil === 'cam') kut('dolgu', a + .02, c - .02, b + .08, top - .05, -.006, .006); else if (e.stil === 'ahsap') { const m = Math.max(2, Math.floor((e.h - .1) / .13)); for (let j = 0; j < m; j++) kut('dolgu', a, c, b + .08 + j * (e.h - .1) / m, b + .08 + j * (e.h - .1) / m + .1, -.012, .012); } else { kut('dolgu', a, c, b + .08, b + .11, -.012, .012); const m = Math.max(2, Math.round((c - a) / .11)); for (let j = 1; j < m; j++) { const u = a + (c - a) * j / m; kut('dolgu', u - .007, u + .007, b + .11, top, -.007, .007); } } } MT(q('profil'), L); continue; }
    const a0 = -uc(l, e, 0), a1 = L + uc(l, e, 1), k2 = e.k / 2, top = b + e.h;
    for (const [p, n0] of [['yuzA', -k2], ['yuzB', 0]]) { const V = (u, y) => new THREE.Vector2(u, y), s = new THREE.Shape([V(a0, alt), V(a1, alt), V(a1, top), V(a0, top)]); for (const a of e.ac) { const m = a.t - a.w / 2, n = a.t + a.w / 2, y0 = b + Math.max(.001, a.y), y1 = b + a.y + a.h; s.holes.push(new THREE.Path([V(m, y0), V(n, y0), V(n, y1), V(m, y1)])); } const g = new THREE.ExtrudeGeometry(s, { depth: k2, bevelEnabled: false }); g.translate(0, 0, n0); koy(p, g, 'y'); }
    for (const a of e.ac) {
      const u0 = a.t - a.w / 2, u1 = a.t + a.w / 2, y0 = b + a.y, y1 = y0 + a.h, c = .045; if (a.tip === 'bosluk') continue; const es = a.tip === 'kapi' ? alt < b - .05 && b === KN.kot ? .065 : .008 : 0;
      const kanat = (w, cam) => { // menteşe kenarında döner kanat; aralık durur
        const h0 = y0 + es, h1 = y1 - c - .004, yon = (a.ters ? 1 : -1) * (a.sag ? -1 : 1), R = new THREE.Matrix4().makeRotationY(yon * .95).premultiply(new THREE.Matrix4().makeTranslation(a.sag ? u1 - c - .003 : u0 + c + .003, 0, 0)), kt = (ad, m, n, r, s, t, o) => { const [mm, nn] = a.sag ? [-n, -m] : [m, n]; let g = new THREE.BoxGeometry(nn - mm, s - r, o - t); g.translate((mm + nn) / 2, (r + s) / 2, (t + o) / 2); g = uvle(g, 'y'); g.applyMatrix4(R).applyMatrix4(M); ekle(ad, g); };
        if (cam) { const f = .07; kt(q('dograma'), 0, f, h0, h1, -.025, .025); kt(q('dograma'), w - f, w, h0, h1, -.025, .025); kt(q('dograma'), f, w - f, h0, h0 + f, -.025, .025); kt(q('dograma'), f, w - f, h1 - f, h1, -.025, .025); kt(q('cam'), f - .005, w - f + .005, h0 + f - .005, h1 - f + .005, -.008, .008); } else kt(q('kapi'), 0, w, h0, h1, -.02, .02);
        for (const t of [-1, 1]) { kt('kol', w - .16, w - .05, y0 + 1.0, y0 + 1.018, t * .05 - .008, t * .05 + .008); kt('kol', w - .066, w - .05, y0 + 1.0, y0 + 1.018, Math.min(t * .02, t * .05), Math.max(t * .02, t * .05)); } };
      if (a.tip === 'kapi') { const cam = a.stil === 'cam', p = cam ? 'dograma' : 'kapi', d = cam ? .035 : k2 + .012; kut(p, u0, u0 + c, y0 + .001, y1, -d, d); kut(p, u1 - c, u1, y0 + .001, y1, -d, d); kut(p, u0 + c, u1 - c, y1 - c, y1, -d, d); const ic = a.w - 2 * c - .006; if (a.w > 1.35) { const y = ic / 2 - .002; const sg = a.sag; a.sag = false; kanat(y, cam); a.sag = true; kanat(y, cam); if (sg) a.sag = true; else delete a.sag; } else kanat(ic, cam); N(q(p)); N('kol'); }
      else { const f = .055, n = Math.max(1, Math.round(a.w / .75)), w = a.w / n; kut('dograma', u0, u1, y0, y0 + f, -.035, .035); kut('dograma', u0, u1, y1 - f, y1, -.035, .035); for (let i = 0; i <= n; i++) { const m = Math.min(u1 - f, Math.max(u0, u0 + i * w - (i && i < n ? f / 2 : 0))); kut('dograma', m, m + f, y0 + f, y1 - f, -.035, .035); } kut('cam', u0 + .03, u1 - .03, y0 + .03, y1 - .03, -.01, .01); if (a.y > .2) kut('dograma', u0 - .03, u1 + .03, y0 - .02, y0 + .004, -k2 - .025, k2 + .025); N(q('dograma')); }
    }
  }
}
