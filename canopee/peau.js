// Silverdread — la peau des monstres : chair mouillée, os, sang ; lumière du niveau, néons, lampes de poche, reflets du plafond
import * as T from './lib/three.module.js';
import { LUM, NIVEAUX } from './niveau.js';
import { rayon } from './monde.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), a0 = V(), b0 = V(), c0 = V(), NL = 3;
const VS = `uniform float uTe0,uTe1;varying vec2 u;varying vec3 P,N;varying float vT;
#ifdef CHEV
attribute vec4 aH;varying vec4 vH;
#endif
#include <common>
#include <skinning_pars_vertex>
#include <fog_pars_vertex>
void main(){u=uv;
#ifdef CHEV
vH=aH;
#endif
#include <skinbase_vertex>
#include <begin_vertex>
#include <beginnormal_vertex>
#include <skinnormal_vertex>
#include <skinning_vertex>
P=transformed;N=objectNormal;vT=0.;
#ifdef USE_SKINNING
vT=(abs(skinIndex.x-uTe0)<.5||abs(skinIndex.x-uTe1)<.5)?1.:0.;
#endif
vec4 mvPosition=viewMatrix*vec4(P,1.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`;
const FS = `uniform sampler2D map,nor,orm,uPl;uniform vec3 uAmb,uL[${NL}],uC[${NL}],uTeinte;uniform vec4 uTp[2],uTd[2],uA;uniform float uLum,uYe,uH,uGl,uK,uSg,uEc,uMe;uniform vec3 uEp;varying vec2 u;varying vec3 P,N;varying float vT;
#include <common>
#include <fog_pars_fragment>
vec3 D,S,Ve,N1,F0;float r,a2,nv,sc;
void eclat(vec3 l,vec3 c){float d=dot(N1,l);vec3 w=vec3(.42,.10,.07)*sc,k=clamp((d+w)/(1.+w),0.,1.);D+=c*mix(k,k*k*(3.-2.*k),.35);if(d>0.){vec3 h=normalize(l+Ve);float nh=clamp(dot(N1,h),0.,1.),lh=clamp(dot(l,h),.08,1.),q=nh*nh*(a2-1.)+1.;S+=c*min(d*a2/(q*q*max(.1,lh*lh)*(r*4.+2.)),7.)*(F0+(1.-F0)*pow(1.-lh,5.));}}
#ifdef CHEV
/* cheveux : chaque nappe est découpée en brins de longueurs différentes ; reflets dans le sens du cheveu, comme mouillé */
varying vec4 vH;uniform float uA0;vec3 Ts,Ts2;float oD;
float h1(float n){return fract(sin(n*12.9898+4.1)*43758.5453);}
void brin(vec3 l,vec3 c){float d=dot(N1,l),w=clamp(d*.62+.38,0.,1.);D+=c*w*w*oD;vec3 h=normalize(l+Ve);float a=dot(Ts,h),b=dot(Ts2,h);S+=c*(pow(max(0.,1.-a*a),52.)*.17+pow(max(0.,1.-b*b),10.)*.022)*smoothstep(-.10,.45,d)*oD;}
void main(){float v=vH.y,sd=floor(vH.z*255.+.5),x=vH.x*19.+sin(v*6.+sd)*1.2*v+sin(v*21.+sd*2.3)*.32*v,fw=max(fwidth(x),1e-4),c_=floor(x),f=x-c_-.5,r1=h1(c_+sd*31.7),r2=h1(c_*1.71+sd*17.3+3.),L=mix(.50,1.02,r1),th=mix(.26,.60,r2)*smoothstep(L,L-.40,v);
th=mix(.75,th*mix(.35,1.,smoothstep(0.,.10,min(vH.x,1.-vH.x))),smoothstep(.03,.24,v));th*=smoothstep(r2*.030,r2*.030+.022,v);float pr=1.-smoothstep(.45,1.15,fw),a=mix(clamp(th*2.9-.12,0.,1.),clamp((th-abs(f))/fw+.5,0.,1.),pr);
vec3 N0=normalize(N);if(!gl_FrontFacing)N0=-N0;vec3 p1=dFdx(P),p2=dFdy(P);vec2 t1=dFdx(vH.xy),t2=dFdy(vH.xy);vec3 q1=cross(p2,N0),q2=cross(N0,p1),Ta=normalize(q1*t1.x+q2*t2.x+vec3(1e-9)),Tl=normalize(q1*t1.y+q2*t2.y+vec3(1e-9));if(a<uA0)discard;
N1=normalize(N0+Ta*f*1.6*pr);Ve=normalize(cameraPosition-P);Ts=normalize(Tl+N1*(.14+.34*(r2-.5)));Ts2=normalize(Tl-N1*(.20-.30*(r2-.5)));oD=vH.w*(.50+.50*smoothstep(0.,.22,v))*(1.-.35*smoothstep(.2,.5,abs(f))*pr);
vec3 al=mix(vec3(.0060,.0056,.0072),vec3(.036,.027,.024),r1*r1)*uTeinte;al=mix(al,vec3(.055,.0055,.0045),step(.88,h1(sd*3.1+floor(x*.22)))*smoothstep(.30,.85,v)*.85);D=uAmb*(.42+.40*N1.y+.10*N1.y*N1.y)*oD;S=uAmb*.030*oD*(1.-abs(dot(Tl,Ve)));
for(int i=0;i<${NL};i++)brin(uL[i],uC[i]);
for(int i=0;i<2;i++){if(uTp[i].w<=0.)continue;vec3 d=uTp[i].xyz-P;float k=dot(d,d),q=sqrt(k);d/=q;float c=dot(-d,uTd[i].xyz),s=smoothstep(uTd[i].w,1.,c);brin(d,vec3(1.,.93,.80)*uTp[i].w*(s*s*(.55+.45*smoothstep(.955,.985,c))+.02)*.82/(1.+k*.18));}
gl_FragColor=vec4((al*D+S)*uK,a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}
#else
void main(){vec4 te=texture2D(map,u);vec3 o=texture2D(orm,u).rgb;vec3 N0=normalize(N);if(!gl_FrontFacing)N0=-N0;vec3 nt=texture2D(nor,u).xyz*2.-1.;vec3 p1=dFdx(P),p2=dFdy(P);vec2 t1=dFdx(u),t2=dFdy(u);vec3 q1=cross(p2,N0),q2=cross(N0,p1),Tg=q1*t1.x+q2*t2.x,Bg=q1*t1.y+q2*t2.y;float iv=inversesqrt(max(max(dot(Tg,Tg),dot(Bg,Bg)),1e-12));N1=normalize(Tg*iv*nt.x*1.15+Bg*iv*nt.y*1.15+N0*max(nt.z,.25));
Ve=normalize(cameraPosition-P);r=clamp(o.r,.13,1.);vec3 al=mix(vec3(dot(te.rgb,vec3(.30,.59,.11))),te.rgb,.86)*uTeinte;float me=uMe*smoothstep(.34,.10,o.b);sc=uMe>0.?smoothstep(.55,.95,o.b):o.b;F0=mix(vec3(.045),al*1.5,me);nv=clamp(dot(N1,Ve),0.,1.);a2=r*r*r*r;D=vec3(0.);S=vec3(0.);float ao=o.g;
D+=uAmb*(.42+.40*N1.y+.10*N1.y*N1.y)*(.30+.70*ao);
for(int i=0;i<${NL};i++)eclat(uL[i],uC[i]*(.45+.55*ao));
for(int i=0;i<2;i++){if(uTp[i].w<=0.)continue;vec3 d=uTp[i].xyz-P;float k=dot(d,d),q=sqrt(k);d/=q;float c=dot(-d,uTd[i].xyz),s=smoothstep(uTd[i].w,1.,c);eclat(d,vec3(1.,.93,.80)*uTp[i].w*(s*s*(.55+.45*smoothstep(.955,.985,c))+.02)*.82/(1.+k*.18));}
if(uEc>0.){vec3 d=uEp-P;float k=dot(d,d);eclat(d/sqrt(k),vec3(.28,.80,1.)*uEc/(.25+k));}
vec3 R=reflect(-Ve,N1);vec3 f=F0*.9+(.60*pow(1.-nv,5.)*(1.-r));if(uGl>0.&&R.y>.03){float h=(uH-P.y)/R.y;vec3 e=texture2D(uPl,(P.xz+R.xz*h-uA.xy)*uA.zw,r*6.5).rgb;S+=e*e*uGl*f*exp(-h*.10)*ao*1.6;}S+=uAmb*f*(.35+.65*max(R.y,0.))*ao;
al=mix(al,al*vec3(.42,.05,.05),uSg);vec3 c=al*D*(1.-me*.72)+S;float lu=clamp((1.-te.a)*1.28,0.,1.);c+=te.rgb*lu*(vT>.5?uYe:uLum);
gl_FragColor=vec4(c*uK,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}
#endif`;
let vide; const rien = () => { if (!vide) { vide = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); vide.needsUpdate = true; } return vide; };
/** t0, t1 : numéros des os de la tête (leurs lueurs — les yeux — ne faiblissent jamais) */
export function peau({ d, n, o }, t0 = -1, t1 = -1) {
  const U = { ...T.UniformsUtils.clone(T.UniformsLib.fog), map: { value: d }, nor: { value: n }, orm: { value: o }, uPl: { value: rien() }, uAmb: { value: V(.1, .1, .1) }, uL: { value: Array.from({ length: NL }, () => V(0, 1, 0)) }, uC: { value: Array.from({ length: NL }, () => V()) }, uTeinte: { value: V(1, 1, 1) }, uTp: LUM.uTp, uTd: LUM.uTd, uA: { value: new T.Vector4(0, 0, 1, 1) }, uLum: { value: 1 }, uYe: { value: 2 }, uH: { value: 3 }, uGl: { value: 0 }, uK: { value: 1 }, uSg: { value: 0 }, uEc: { value: 0 }, uEp: { value: V() }, uMe: { value: 0 }, uTe0: { value: t0 }, uTe1: { value: t1 }, uA0: { value: .10 } };
  return new T.ShaderMaterial({ uniforms: U, vertexShader: VS, fragmentShader: FS, fog: true });
}
/** la chevelure partage la lumière de la peau ; bords fondus par l'anticrénelage, sans jamais trouer l'image (réalité mixte) */
export function chevelure(mat) {
  const m = new T.ShaderMaterial({ uniforms: mat.uniforms, vertexShader: VS, fragmentShader: FS, fog: true, side: T.DoubleSide, defines: { CHEV: 1 }, transparent: true, depthWrite: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.ZeroFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor }); m.alphaToCoverage = true; return m;
}
/** choisit les lampes qui voient vraiment le monstre et répartit la lumière mesurée à cet endroit */
export class Eclairage {
  constructor() { this.t = 0; this.l = []; this.w = new Map(); this.am = V(.05, .05, .05); this.prem = 1; }
  maj(U, p, zone, dt, sec) {
    const n = NIVEAUX[zone], L = n ? n.lampes : sec?.lampes || [], am = a0; if (n) { const l = n.lumiere(p.x, p.z); am.set(l.r, l.g, l.b); } else am.set(...(sec?.amb || [.10, .12, .14]));
    if ((this.t -= dt) < 0 || this.prem || this.z !== zone) { this.t = .22; this.z = zone; const c = []; for (const q of L) { b0.set(q.x - p.x, q.y - p.y, q.z - p.z); const d2 = b0.lengthSq(); if (d2 > 120) continue; c.push({ q, d2 }); } c.sort((a, b) => a.d2 - b.d2); c.length = Math.min(c.length, 7); const vu = new Map(); let k = 0; for (const e of c) { const d = Math.sqrt(e.d2) || .01; b0.set(e.q.x - p.x, e.q.y - p.y, e.q.z - p.z).divideScalar(d); if (d > 1.2 && rayon(p, b0, d - .25) < d - .5) continue; vu.set(e.q, (e.q.fl ? LUM.uFl.value : 1) * Math.max(e.q.c.r, e.q.c.g, e.q.c.b) / (.6 + e.d2)); if (++k >= NL) break; } this.vu = vu; }
    const r = this.prem ? 1 : 1 - Math.exp(-dt * 5); for (const q of this.vu.keys()) if (!this.w.has(q)) this.w.set(q, 0); let T_ = 0; for (const [q, w] of this.w) { const v = w + ((this.vu.get(q) || 0) - w) * r; if (v < 1e-4 && !this.vu.has(q)) this.w.delete(q); else { this.w.set(q, v); T_ += v; } }
    this.am.lerp(am, this.prem ? 1 : 1 - Math.exp(-dt * 8)); this.prem = 0; const A = this.am, S_ = [...this.w].sort((a, b) => b[1] - a[1]).slice(0, NL), T1 = S_.reduce((a, b) => a + b[1], 0); U.uAmb.value.copy(A).multiplyScalar(T1 > 0 ? .80 : 1.15).addScalar(.006);
    for (let i = 0; i < NL; i++) { const s = S_[i], c = U.uC.value[i], l = U.uL.value[i]; if (!s) { c.set(0, 0, 0); l.set(0, 1, 0); continue; } const q = s[0], m = Math.max(q.c.r, q.c.g, q.c.b) || 1; l.set(q.x - p.x, q.y - p.y, q.z - p.z).normalize(); if (n) c.set(q.c.r / m * .5 + .5, q.c.g / m * .5 + .5, q.c.b / m * .5 + .5).multiply(A).multiplyScalar(2.0 * s[1] / T1); else c.set(q.c.r, q.c.g, q.c.b).multiplyScalar(1.5 * s[1] / m); }
    if (n?.plaf) { U.uPl.value = n.plaf.t; U.uA.value.copy(n.plaf.a); U.uH.value = n.plaf.h; U.uGl.value = 1; } else U.uGl.value = 0; U.uK.value = n ? n.k.value : 1;
  }
}
