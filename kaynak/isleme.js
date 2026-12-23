// Görüntü işleme: kamera durunca kareler üst üste toplanır (kenar yumuşatma, yumuşak güneş gölgesi, pürüzsüz köşe gölgesi), sonra renk tonlanır.
import * as THREE from 'three';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

// fotoğraf tonu: hafif kontrast, canlılık ve köşe karartması. Gerçek zamanlı ve ışın izlemeli kip aynı tonu kullanır.
export const TON = /* glsl */`
vec3 ton(vec3 c, vec2 uv, float kon, float doy, float kose){
  c = clamp(c, 0., 1.); vec3 s = c * c * (3. - 2. * c); c = mix(c, s, kon);
  float l = dot(c, vec3(.2126, .7152, .0722)); float cs = max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b)); c = mix(vec3(l), c, 1. + doy * (1. - cs));
  vec2 q = uv - .5; c *= 1. - kose * smoothstep(.18, .62, dot(q, q) * 1.35);
  return clamp(c, 0., 1.); }`;
export const tonU = { kon: { value: .5 }, doy: { value: .24 }, kose: { value: .16 } };

const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const hal = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };

export class Birikim extends Pass {
  constructor(hedef) {
    super(); this.hedef = hedef; this.n = 0; this.needsSwap = false;
    this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
    this.topla = new FullScreenQuad(new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: true, toneMapped: false, uniforms: { t: { value: null }, a: { value: 1 } }, vertexShader: VS, fragmentShader: 'varying vec2 vUv; uniform sampler2D t; uniform float a; void main(){ gl_FragColor = vec4(texture2D(t, vUv).rgb, a); }' }));
    this.goster = new FullScreenQuad(new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, blending: THREE.NoBlending, toneMapped: false, uniforms: { t: { value: this.rt.texture }, isik: { value: 1 }, ...tonU }, vertexShader: VS, fragmentShader: `varying vec2 vUv; uniform sampler2D t; uniform float kon, doy, kose, isik; ${TON}
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){ vec3 c = ton(texture2D(t, vUv).rgb, vUv, kon, doy, kose); gl_FragColor = vec4(c * isik + (h(gl_FragCoord.xy) - .5) / 255., 1.); }` }));
  }
  setSize(w, h) { this.rt.setSize(w, h); this.n = 0; }
  sifir() { this.n = 0; }
  render(r, yaz, oku) {
    const ac = r.autoClear; r.autoClear = false; const u = this.topla.material.uniforms; u.t.value = oku.texture; u.a.value = 1 / (this.n + 1);
    r.setRenderTarget(this.rt); if (!this.n) r.clear(); this.topla.render(r); this.n++;
    r.setRenderTarget(this.renderToScreen ? null : yaz); this.goster.render(r); r.autoClear = ac;
  }
}

// Bir ek örnek: kamera piksel içinde, güneş kendi diskinde oynatılır; köşe gölgesinin gürültü deseni kaydırılır.
export function ornekle({ r, bes, ao, kam, gunes, pas, golge = true }) {
  const n = pas.n, b = r.getDrawingBufferSize(new THREE.Vector2()), p = gunes.position.clone();
  kam.setViewOffset(b.x, b.y, hal(n + 1, 2) - .5, hal(n + 1, 3) - .5, b.x, b.y);
  if (golge && gunes.visible) { const y = p.clone().normalize(), a = new THREE.Vector3(0, 1, 0).cross(y); if (a.lengthSq() < .01) a.set(1, 0, 0); a.normalize(); const c = y.clone().cross(a), q = Math.sqrt(hal(n + 1, 5)) * .62, t = hal(n + 1, 7) * 6.2832; gunes.position.addScaledVector(a, Math.cos(t) * q).addScaledVector(c, Math.sin(t) * q); r.shadowMap.needsUpdate = true; }
  gurultu(ao, n); bes.render(); kam.clearViewOffset(); if (golge && gunes.visible) { gunes.position.copy(p); }
}
export function gurultu(ao, n) { const t = ao.gtaoNoiseTexture; if (!t) return; const d = t.image.data; t.userData.ilk ||= d.slice(); const o = t.userData.ilk, L = o.length / 4; for (let i = 0; i < L; i++) for (let k = 0; k < 4; k++) d[i * 4 + k] = o[((i + n * 7) % L) * 4 + k]; t.needsUpdate = true; }
