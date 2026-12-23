// Gerçek ölçekli (metre cinsinden) yüzey dokularını GPU'da üretir: renk, normal, pürüzlülük.
import * as THREE from 'three';

export const DESEN = {
  duz: 0, siva: 1, mermer: 2, beton: 3, traverten: 4, sirli: 5, parke: 6, baliksirti: 7, ahsap: 8,
  kiremit: 9, singil: 10, kenet: 11, tas: 12, tugla: 13, kumas: 14, cim: 15, cakil: 16, kilit: 17,
  deck: 18, metal: 19, kuvars: 20, hali: 21, mozaik: 22, lambri: 23, yaprak: 24, toprak: 25, tirtil: 26, soyut: 27,
};

const FRAG = /* glsl */`
precision highp float; precision highp int;
in vec2 vUv; out vec4 o;
uniform vec3 c1, c2, c3; uniform vec2 sz, ext, cnt; uniform float gw, ofs, ro, hk, px; uniform int mode, pass;

uint hu(uvec2 v){ v = v*1664525u+1013904223u; v.x+=v.y*1664525u; v.y+=v.x*1664525u; v^=v>>16u; v.x+=v.y*1664525u; v.y+=v.x*1664525u; v^=v>>16u; return v.x; }
float hs(vec2 p){ return float(hu(uvec2(ivec2(floor(p))+ivec2(70000))) & 0xffffffu)/16777215.; }
vec2 hs2(vec2 p){ return vec2(hs(p), hs(p+vec2(311.,177.))); }
float ns(vec2 p, vec2 per){ vec2 i=floor(p), f=p-i; f=f*f*f*(f*(f*6.-15.)+10.);
  vec2 a=mod(i,per), b=mod(i+1.,per);
  return mix(mix(hs(a),hs(vec2(b.x,a.y)),f.x), mix(hs(vec2(a.x,b.y)),hs(b),f.x), f.y); }
float fb(vec2 p, vec2 per, int n){ float s=0.,a=.5,t=0.; for(int i=0;i<8;i++){ if(i>=n) break; s+=a*ns(p,per); t+=a; p*=2.; per*=2.; a*=.5; } return s/t; }
const vec2 BIG=vec2(8192.);
float fb(vec2 p,int n){ return fb(p+500.,BIG,n); }
// periyodik gürültü: f = metredeki frekans
float pn(vec2 p,float f,int n){ vec2 per=max(vec2(1.),floor(ext*f+.5)); return fb(p/ext*per,per,n); }

void tile(vec2 p, out vec2 id, out vec2 q, out float e){
  float row=floor(p.y/sz.y), rm=mod(row,cnt.y);
  float off = ofs<0. ? hs(vec2(rm,9.))*sz.x : fract(rm*ofs)*sz.x;
  float x=p.x+off, col=floor(x/sz.x);
  id=vec2(mod(col,cnt.x),rm); q=vec2(x-col*sz.x,p.y-row*sz.y);
  e=min(min(q.x,sz.x-q.x),min(q.y,sz.y-q.y));
}
float vor(vec2 p, vec2 per, out vec2 id, out float d2){ vec2 i=floor(p); float d=9.; d2=9.; id=vec2(0);
  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=i+vec2(x,y), m=mod(g,per); vec2 r=g+.15+.7*hs2(m)-p; float l=length(r); if(l<d){d2=d;d=l;id=m;} else if(l<d2) d2=l; }
  return d; }
vec3 wood(vec2 q, float s, out float h, out float r){
  vec2 w=q+vec2(s*37.,s*91.);
  float big=fb(vec2(w.x*.9,w.y*7.),4);
  float ring=.5+.5*sin((w.y*26.+fb(vec2(w.x*.8,w.y*5.),3)*7.)*5.5);
  float fib=fb(vec2(w.x*7.,w.y*260.),3);
  float pore=smoothstep(.62,.8,ns(vec2(w.x*22.,w.y*700.)+300.,BIG));
  vec3 c=mix(c1,c2,clamp(big*.75+ring*.28*big+(fib-.5)*.7-.12,0.,1.));
  c*=1.-pore*.2; c*=.9+.2*hs(vec2(s*977.,3.));
  h=(fib-.5)*.00022-pore*.00016; r=ro+(fib-.5)*.16+pore*.1; return c; }
float vein(vec2 p,float f,float w,float s){ float a=.62+s*.5; vec2 q=mat2(cos(a),sin(a),-sin(a),cos(a))*p*f; q=q*vec2(.55,1.7)+s*50.; float d=(fb(q*.9+7.,3)-.5)*.9+(fb(q*3.1+31.,3)-.5)*.16; float n=fb(vec2(q.x*.35,q.y*.8+d),2); float k=smoothstep(.36,.66,fb(q*.8+90.,3)); return (1.-smoothstep(0.,w*(.35+k),abs(n-.5)))*k; }

vec4 surf(vec2 p, out float h, out float r){
  vec3 c=c1; h=0.; r=ro; vec2 id=vec2(0),q=p; float e=1.; bool gr=false;
  if(mode==0){ float n=pn(p,260.,2); h=(n-.5)*.00016; c=c1*(.985+.03*pn(p,2.,3)); r=ro+(n-.5)*.05; }
  else if(mode==1||mode==26){ float n=mode==1? pn(p,170.,4) : pn(p*vec2(1.,1.),90.,3); float m=pn(p,28.,3);
    float g= mode==1? smoothstep(.35,.8,n) : smoothstep(.46,.56,pn(p*vec2(1.)+vec2(0.,(m-.5)*.02),70.,2)*.55+pn(p,38.,2)*.45);
    h=g*(mode==1?.0013:.0019); c=mix(c1*.955,c1*1.02,g)*(.97+.06*pn(p,1.,4)); r=ro; }
  else if(mode==2||mode==3||mode==4||mode==5||mode==20){
    if(mode!=20){ tile(p,id,q,e); gr=true; }
    float s=hs(id+5.); vec2 l=q+(id+1.)*7.3;
    if(mode==2||mode==20&&sz.x>.5){ float cl=fb(l*1.6+s*20.,5);
      float v=vein(l,1.5,.035,s)*.95+vein(l,1.5,.2,s)*.3+vein(l,3.6,.03,s*.3+.12)*.5;
      c=mix(c1,c1*.95+c2*.05,smoothstep(.4,.7,cl)); c=mix(c,c2,clamp(v,0.,1.)*.8); }
    else if(mode==20){ float n=ns(p/ext*floor(ext*420.),floor(ext*420.)); float m=ns(p/ext*floor(ext*160.)+0.,floor(ext*160.)); c=mix(c1,c2,smoothstep(.72,.9,n)*.6+smoothstep(.8,.93,m)*.7); }
    else if(mode==3){ float a=fb(l*2.2,6), b=fb(l*14.,4); c=mix(c1,c2,smoothstep(.25,.75,a*.75+b*.25)); float po=smoothstep(.8,.88,ns(l*150.,BIG)); c*=1.-.12*po; h=-(po*.0003)+(b-.5)*.0002; r=ro+(a-.5)*.18; }
    else if(mode==4){ float a=fb(vec2(l.x*1.,l.y*16.)+fb(l*2.,3)*1.6,5); float b=fb(vec2(l.x*3.,l.y*70.),3); c=mix(c1,c2,smoothstep(.28,.74,a*.72+b*.28)); float po=smoothstep(.66,.75,fb(vec2(l.x*38.,l.y*150.),2))*smoothstep(.45,.6,a); c*=1.-.2*po; h=-po*.0007; r=ro+po*.2; }
    else { c=mix(c1,c2,(s-.5)*.5+.25+(fb(l*9.,3)-.5)*.5); h=(fb(l*11.,2)-.5)*.0011; }
    if(gr) c*=.985+.03*s;
  }
  else if(mode==6){ tile(p,id,q,e); c=wood(q,hs(id+3.),h,r); gr=true; }
  else if(mode==7){ float W=sz.y, k=floor(sz.x/sz.y+.5), N=cnt.x; vec2 g=floor(p/W); float d=mod(g.x-g.y,2.*k); vec2 a;
    if(d<k){ a=vec2(g.x-d,g.y); q=p-a*W; } else { a=vec2(g.x,g.y-(2.*k-1.-d)); q=(p-a*W).yx; }
    id=mod(a,N)+vec2(d<k?0.:N+3.,0.); e=min(min(q.x,k*W-q.x),min(q.y,W-q.y)); c=wood(q,hs(id+3.),h,r)*(d<k?1.:.95); gr=true; }
  else if(mode==8){ c=wood(p,.37,h,r); }
  else if(mode==18||mode==23){ tile(p,id,q,e); c=wood(q,hs(id+3.),h,r); float t=q.y/sz.y; if(mode==18){ h+=-.0012*smoothstep(.2,.8,.5+.5*cos(q.y*6.2832/.0135)); c*=.93+.07*smoothstep(.0,.6,.5-.5*cos(q.y*6.2832/.0135)); } else h+=.012*(1.-smoothstep(0.,.006,.0)); 
    float gp=smoothstep(gw*.5,gw*.5+.002,min(q.y,sz.y-q.y)); float ge=smoothstep(.0008,.002,min(q.x,sz.x-q.x)); c*=mix(.12,1.,gp)*mix(.35,1.,ge); h+=gp*.006; }
  else if(mode==9){ c=mix(c1,c2,fb(p*1.,3)*.0+pn(p,3.,4)); tile(p,id,q,e); c*=.86+.28*hs(id); float n=pn(p,240.,3); h=(n-.5)*.0008; c*=.93+.14*n; }
  else if(mode==10){ tile(p,id,q,e); float n=pn(p,420.,2); float s=hs(id+2.); c=mix(c1,c2,s*.8+(n-.5)*1.1); float ed=smoothstep(0.,.004,min(q.x,sz.x-q.x)); float sh=smoothstep(0.,.02,sz.y-q.y); c*=mix(.4,1.,ed)*mix(.45,1.,sh); h=n*.0012+q.y*-.02+.002*ed; }
  else if(mode==11){ h=(pn(p,3.,3)-.5)*.0012; c=c1*(.97+.06*pn(p,2.,3)); r=ro+(pn(p,40.,2)-.5)*.1; }
  else if(mode==12){ float row=floor(p.y/sz.y), rm=mod(row,cnt.y); float o1=hs(vec2(rm,2.))*sz.x; float x=p.x+o1, col=floor(x/sz.x); float cm=mod(col,cnt.x);
    float sp=.3+.4*hs(vec2(cm,rm)+20.); float lx=x/sz.x-col; bool L=lx<sp; id=vec2(cm*2.+(L?0.:1.),rm); float w0=(L?0.:sp)*sz.x,w1=(L?sp:1.)*sz.x; q=vec2(x-col*sz.x-w0,p.y-row*sz.y); float ww=w1-w0;
    float wb=(pn(p,24.,3)-.5)*.012; e=min(min(q.x,ww-q.x),min(q.y,sz.y-q.y))+wb; float s=hs(id+8.); vec2 l=q+id*3.7;
    float f=fb(l*vec2(9.,15.),5); c=mix(c1,c2,clamp(s*.75+(f-.5)*.9,0.,1.)); float b=smoothstep(gw*.5,gw*.5+.018,e); h=b*(.012+.016*s)+f*.012*b; float jt=smoothstep(gw*.5+.003,gw*.5,e); c=mix(c,c3,jt); c*=.75+.5*f; r=ro; }
  else if(mode==13){ tile(p,id,q,e); float s=hs(id+4.); float n=pn(p,120.,3); c=mix(c1,c2,s*.8+(n-.5)*.7); h=(n-.5)*.0014; gr=true; e+=(n-.5)*.004; }
  else if(mode==14||mode==21){ float f=mode==14?460.:170.; vec2 per=floor(ext*f/2.)*2.; vec2 u=p/ext*per; vec2 g=floor(u), m=fract(u)-.5; bool ov=mod(g.x+g.y,2.)<1.; float a=ov?cos(m.x*2.6)*.6+cos(m.y*3.1)*.4:cos(m.y*2.6)*.6+cos(m.x*3.1)*.4; float s=hs(mod(g,per)); float sl=pn(p*vec2(1.,1.),60.,2);
    if(mode==21) a=.55*a+.45*s; h=a*(mode==14?.0005:.0024); c=mix(c1,c2,s*.55+(ov?.0:.18)+(sl-.5)*.4); c*=.72+.36*a; r=ro; }
  else if(mode==15){ float a=pn(p,2.,4), b=pn(p*vec2(1.),70.,3), d=pn(p,300.,2); c=mix(c1,c2,smoothstep(.25,.75,a*.5+b*.5)); c=mix(c,c3,smoothstep(.62,.8,b)*.35); c*=.6+.75*d; h=(b*.6+d*.4)*.02; }
  else if(mode==25){ float a=pn(p,3.,5), d=pn(p,130.,3); c=mix(c1,c2,a)*(.7+.6*d); h=d*.008; }
  else if(mode==16){ vec2 per=floor(ext/sz.x); vec2 i; float d2; float d=vor(p/ext*per,per,i,d2); float s=hs(i+6.); float b=smoothstep(0.,.35,d2-d); c=mix(c1,c2,s); c*=.45+.6*b; c*=.9+.2*pn(p,150.,2); h=b*sz.x*.35; }
  else if(mode==17){ tile(p,id,q,e); float s=hs(id+4.), n=pn(p,140.,3); c=mix(c1,c2,s*.7+(n-.5)*.8); h=(n-.5)*.0016; gr=true; }
  else if(mode==19){ float n=fb(vec2(p.x*2.,p.y*1400.),2); c=c1*(.94+.1*n); h=(n-.5)*.00003; r=ro+(n-.5)*.12; }
  else if(mode==22){ tile(p,id,q,e); float s=hs(id+4.); c=mix(c1,c2,s); h=(s-.5)*.0003; gr=true; }
  else if(mode==24){ float a=pn(p,5.,3),b=pn(p,40.,3); c=mix(c1,c2,smoothstep(.2,.8,a*.45+b*.55)); }
  else if(mode==27){ float a=fb(p*vec2(1.3,2.2)+3.,5), b=fb(p*vec2(2.,3.5)+vec2(a*3.,9.),5), g=fb(p*vec2(5.,60.),3); float y=p.y+(a-.5)*.55; c=mix(c1,c2,smoothstep(.30,.36,fract(y*1.35)+(b-.5)*.5)); c=mix(c,c3,smoothstep(.70,.73,fract(y*1.35+.1)+(b-.5)*.6)); c=mix(c,c1,smoothstep(.62,.66,b)*.7); c*=.86+.26*g; h=(g-.5)*.002; }
  if(gr){ float bw= mode==17?.006:(mode==13?.004:(mode==5||mode==22?.0025:.0012)); float g0=gw*.5; float a=smoothstep(g0-px*.5,g0+px*.75,e); float b=smoothstep(g0,g0+bw,e);
    h+= b*(mode==13?.006:(mode==17?.005:(gw<.0012?.0005:.0013))); vec3 gc=c3*(.93+.14*pn(p,200.,2)); c=mix(gc,c,a); r=mix(.92,r,a); }
  return vec4(clamp(c,0.,1.),1.);
}
void main(){
  vec2 p=vUv*ext; float h,r; vec4 c=surf(p,h,r);
  if(pass==0){ o=vec4(c.rgb,1.); return; }
  if(pass==2){ o=vec4(1.,clamp(r,.03,1.),1.,1.); return; }
  float hx,hy,t; surf(p+vec2(px,0.),hx,t); surf(p+vec2(0.,px),hy,t);
  vec3 n=normalize(vec3(-(hx-h)/px*hk,-(hy-h)/px*hk,1.));
  if(pass==1){ o=vec4(n*.5+.5,1.); return; }
  vec3 L=normalize(vec3(-.45,.6,.75)); float d=max(dot(n,L),0.)/L.z; float s=pow(max(dot(n,normalize(L+vec3(0,0,1))),0.),mix(120.,8.,r))*(1.-r)*.35;
  o=vec4(clamp(c.rgb*(.25+.75*d)+s,0.,1.),1.);
}`;

const say = (hex) => { const n = parseInt(hex.slice(1), 16); return new THREE.Vector3((n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); };

export class DokuMotoru {
  constructor(renderer, boyut = 1024) {
    this.r = renderer; this.boyut = boyut; this.cache = new Map(); this.minik = new Map(); this.foto = new Map();
    this.m = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, fragmentShader: FRAG,
      vertexShader: 'out vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }',
      uniforms: Object.fromEntries(['c1', 'c2', 'c3', 'sz', 'ext', 'cnt', 'gw', 'ofs', 'ro', 'hk', 'px', 'mode', 'pass'].map(k => [k, { value: 0 }])),
    });
    this.s = new THREE.Scene(); const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.m); q.frustumCulled = false; this.s.add(q);
    this.cam = new THREE.Camera(); this.rts = {};
  }
  rt(n) { return this.rts[n] ||= new THREE.WebGLRenderTarget(n, n, { depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); }
  // d: {pat,c1,c2,c3,w,h (cm),g (mm),ofs,r,hk}
  olcu(d) {
    const w = (d.w || 60) / 100, h = (d.h || 60) / 100, m = d.pat;
    if (m === 'baliksirti') { const k = Math.round(w / h), n = 2 * k * Math.max(1, Math.round(1.9 / (2 * k * h))); return { sz: [k * h, h], cnt: [n, n], ext: [n * h, n * h] }; }
    const hedef = { duz: 1, siva: 1.2, tirtil: 1.2, kumas: .5, hali: .9, metal: 1, kuvars: 1.6, cim: 3, ahsap: 2.4, yaprak: 1, soyut: 2.6, toprak: 2, kenet: 2, cakil: .9 }[m];
    if (hedef) return { sz: [m === 'cakil' ? w : m === 'kuvars' && !d.ince ? 1 : w, h], cnt: [1, 1], ext: [hedef, hedef] };
    const T = w > .9 || h > .9 ? 2.4 : Math.max(w, h) < .12 ? .8 : 1.8;
    const nx = Math.max(m === 'parke' ? 2 : 1, Math.round(T / w)); let ny = Math.max(1, Math.round(T / h));
    const of = d.ofs || 0; if (of > 0) { const k = Math.round(1 / of) || 1; ny = Math.max(k, Math.round(ny / k) * k); }
    if (of < 0) ny = Math.max(4, ny);
    return { sz: [w, h], cnt: [nx, ny], ext: [nx * w, ny * h] };
  }
  kur(d, o, n) {
    const u = this.m.uniforms; u.c1.value = say(d.c1); u.c2.value = say(d.c2 || d.c1); u.c3.value = say(d.c3 || '#b9b6af');
    u.sz.value = new THREE.Vector2(...o.sz); u.ext.value = new THREE.Vector2(...o.ext); u.cnt.value = new THREE.Vector2(...o.cnt);
    u.gw.value = (d.g ?? 2) / 1000; u.ofs.value = d.ofs || 0; u.ro.value = d.r ?? .6; u.hk.value = d.hk ?? 1; u.px.value = Math.max(...o.ext) / n; u.mode.value = DESEN[d.pat] ?? 0;
  }
  oku(pass, n) {
    const r = this.r, t = this.rt(n), eski = r.getRenderTarget(), tm = r.toneMapping, cl = r.clippingPlanes; r.toneMapping = THREE.NoToneMapping; r.clippingPlanes = [];
    this.m.uniforms.pass.value = pass; r.setRenderTarget(t); r.render(this.s, this.cam);
    const b = new Uint8Array(n * n * 4); r.readRenderTargetPixels(t, 0, 0, n, n, b); r.setRenderTarget(eski); r.toneMapping = tm; r.clippingPlanes = cl; return b;
  }
  doku(b, n, srgb) {
    const t = new THREE.DataTexture(b, n, n, THREE.RGBAFormat, THREE.UnsignedByteType); t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
    t.anisotropy = Math.min(8, this.r.capabilities.getMaxAnisotropy()); t.needsUpdate = true; return t;
  }
  al(d) {
    const k = JSON.stringify([d.pat, d.c1, d.c2, d.c3, d.w, d.h, d.g, d.ofs, d.r, d.hk, d.ince, d.foto?.length]);
    let v = this.cache.get(k); if (v) return v;
    if (d.pat === 'foto') { const t = new THREE.TextureLoader().load(d.foto, () => this.hazir?.()); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; v = { map: t, ext: [(d.w || 60) / 100, (d.h || 60) / 100] }; }
    else {
      const o = this.olcu(d), n = ['duz', 'metal', 'kumas', 'yaprak', 'kenet', 'toprak'].includes(d.pat) ? this.boyut / 2 : this.boyut; this.kur(d, o, n);
      v = { map: this.doku(this.oku(0, n), n, true), normalMap: this.doku(this.oku(1, n), n), roughnessMap: this.doku(this.oku(2, n), n), ext: o.ext };
    }
    this.cache.set(k, v); return v;
  }
  resim(d, n = 112) { // ürün küçük resmi
    if (d.pat === 'foto') return d.foto;
    const k = JSON.stringify(d); let v = this.minik.get(k); if (v) return v;
    const o = this.olcu(d), e = Math.min(...o.ext, Math.max(o.sz[0] * 1.15, o.sz[1] * 2.3, .22)); const f = { ...o, ext: o.ext };
    this.kur(d, f, n);
    const N = n * 2; const u = this.m.uniforms; u.px.value = e / N * 1.4;
    const g = this.s.children[0].geometry.attributes.uv, eski = g.array.slice(); const sx = e / o.ext[0], sy = e / o.ext[1];
    for (let i = 0; i < g.count; i++) g.setXY(i, eski[i * 2] * sx, eski[i * 2 + 1] * sy); g.needsUpdate = true;
    const b = this.oku(3, N); g.array.set(eski); g.needsUpdate = true;
    const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), im = x.createImageData(N, N);
    for (let y = 0; y < N; y++) im.data.set(b.subarray((N - 1 - y) * N * 4, (N - y) * N * 4), y * N * 4); x.putImageData(im, 0, 0);
    v = c.toDataURL('image/jpeg', .85); this.minik.set(k, v); return v;
  }
}

// Gökyüzü: saat, bulut ve ufuktaki tepelerle birlikte HDR panorama
const GOK = /* glsl */`
precision highp float; in vec2 vUv; out vec4 o; uniform vec3 sun; uniform float bulut, gece, doy;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float f(vec2 p){ float s=0.,a=.5; for(int i=0;i<6;i++){ s+=a*n(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; } return s; }
void main(){ float ph=(vUv.x-.5)*6.2831853, th=(vUv.y-.5)*3.14159265; vec3 d=vec3(cos(th)*cos(ph),sin(th),cos(th)*sin(ph));
  float e=max(d.y,0.), se=sun.y, mu=max(dot(d,sun),0.); float gun=smoothstep(-.12,.22,se), aks=smoothstep(-.18,.02,se)*(1.-smoothstep(.02,.38,se));
  vec3 zen=mix(vec3(.006,.010,.028),vec3(.13,.29,.62),gun), ufk=mix(vec3(.018,.024,.05),vec3(.74,.84,.95),gun);
  ufk=mix(ufk,vec3(1.35,.55,.22),aks*(.35+.65*pow(mu*.5+.5,3.))); vec3 c=mix(ufk,zen,pow(e,.48));
  c+=vec3(1.,.82,.55)*(pow(mu,8.)*.35+pow(mu,90.)*1.6)*max(gun,aks);
  if(d.y>.01){ vec2 q=d.xz/(d.y+.14)*.9; float k=f(q*1.1+f(q*.7)*.8+3.); float m=smoothstep(1.-bulut*.72,1.18-bulut*.5,k+.17); float ic=f(q*2.3+9.);
    vec3 ay=mix(vec3(.03,.035,.05),vec3(1.25),gun)+vec3(1.1,.5,.25)*aks; vec3 go=mix(vec3(.012,.015,.025),vec3(.42,.48,.58),gun); vec3 bc=mix(go,ay,smoothstep(.3,.75,ic+.25*mu)); c=mix(c,bc,m*smoothstep(.01,.12,d.y)); }
  if(gece>.01){ float s=h(floor(vec2(ph*320.,th*320.))); c+=step(.9992,s)*fract(s*7919.)*gece*.3*smoothstep(.05,.3,d.y); }
  for(int i=0;i<3;i++){ float fi=float(i); float r=.085-.026*fi; float hh=r*(.35+.9*n(vec2(cos(ph),sin(ph))*(2.+fi*1.7)+fi*7.))+.012*f(vec2(cos(ph),sin(ph))*(22.+fi*20.)); 
    float w=smoothstep(hh+.0025,hh-.0025,th); vec3 g=mix(vec3(.16,.25,.36),mix(vec3(.17,.24,.10),vec3(.25,.23,.11),f(vec2(ph*30.,th*160.))),fi*.5)*(.55+.45*f(vec2(ph*70.,th*400.))); g=mix(g,ufk*.55,.42-.18*fi); c=mix(c,g*(gun*.95+.02)+g*vec3(.5,.25,.1)*aks,w); }
  if(d.y<0.) c=mix(c,vec3(.105,.125,.05)*(gun+.02),smoothstep(0.,-.02,d.y));
  c=mix(c,vec3(dot(c,vec3(.3,.55,.15)))*vec3(1.02,1.,.97),doy);
  o=vec4(c,1.); }`;

export class Gok {
  constructor(renderer) {
    this.r = renderer; this.pm = new THREE.PMREMGenerator(renderer);
    this.m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, fragmentShader: GOK, vertexShader: 'out vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }', uniforms: { sun: { value: new THREE.Vector3() }, bulut: { value: .4 }, gece: { value: 0 }, doy: { value: 0 } } });
    this.s = new THREE.Scene(); const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.m); q.frustumCulled = false; this.s.add(q); this.cam = new THREE.Camera();
  }
  tek(W) {
    const H = W / 2, r = this.r, t = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, depthBuffer: false }); r.setRenderTarget(t); r.render(this.s, this.cam); const b = new Uint16Array(W * H * 4); r.readRenderTargetPixels(t, 0, 0, W, H, b); r.setRenderTarget(null); t.dispose();
    const e = new THREE.DataTexture(b, W, H, THREE.RGBAFormat, THREE.HalfFloatType); e.mapping = THREE.EquirectangularReflectionMapping; e.minFilter = e.magFilter = THREE.LinearFilter; e.wrapS = THREE.RepeatWrapping; e.needsUpdate = true; return e;
  }
  // equi: görünen gökyüzü. isik: aydınlatma için doygunluğu azaltılmış (beyaz ayarlı) kopya
  uret(sun, bulut, W = 2048) {
    const r = this.r, u = this.m.uniforms; u.sun.value.copy(sun); u.bulut.value = bulut; u.gece.value = THREE.MathUtils.smoothstep(-sun.y, .02, .2);
    const tm = r.toneMapping, cl = r.clippingPlanes; r.toneMapping = THREE.NoToneMapping; r.clippingPlanes = []; this.equi?.dispose(); this.isik?.dispose(); this.env?.dispose();
    u.doy.value = 0; this.equi = this.tek(W); u.doy.value = .6; this.isik = this.tek(512); r.toneMapping = tm; r.clippingPlanes = cl;
    this.env = this.pm.fromEquirectangular(this.isik); return { equi: this.equi, isik: this.isik, env: this.env.texture };
  }
}
