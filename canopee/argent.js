// Hard Monkey — l'argent liquide : ses reflets, le ciel qu'on voit de l'autre côté, et le bras qui sort des murs et des plafonds
import * as T from './lib/three.module.js';
import { donnees, desc } from './charge.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), clamp = T.MathUtils.clamp, vue = (b, e, C) => new C(b, e[0], e[1]); export const uT = { value: 0 };
export const BRUIT = 'float h_(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h_(i),h_(i+vec2(1,0)),f.x),mix(h_(i+vec2(0,1)),h_(i+vec2(1,1)),f.x),f.y);}float fb_(vec2 p){return n_(p)*.5+n_(p*2.1+3.)*.27+n_(p*4.3+9.)*.15+n_(p*8.7+5.)*.08;}';
/* ---------- ce que l'argent reflète : un ciel pâle, un horizon qui brûle, un sol noir ---------- */
let ENV = null; export function reflets(R) {
  if (ENV) return ENV; const s = new T.Scene(), m = new T.Mesh(new T.SphereGeometry(5, 48, 32), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 p;${BRUIT}void main(){vec3 d=normalize(p);float a=atan(d.z,d.x),b=fb_(vec2(a*1.9,d.y*3.));vec3 c=mix(vec3(.045,.050,.060),vec3(.16,.19,.24),smoothstep(-.1,1.,d.y+.5*(b-.5)));c+=vec3(.55,.60,.70)*exp(-pow((d.y+.62-.3*(b-.5))*8.,2.));c+=vec3(.75,.86,1.05)*exp(-pow((d.y-.08-.16*(b-.5))*11.,2.));for(int i=0;i<5;i++){float w=float(i)*1.27+.4;vec3 q=normalize(vec3(cos(w),.45+.4*sin(w*2.3),sin(w)));c+=vec3(2.1,2.25,2.5)*smoothstep(.968,.988,dot(d,q));}c*=.55+.9*smoothstep(.35,.65,fract(b*4.));gl_FragColor=vec4(c,1.);}` })); s.add(m);
  const g = new T.PMREMGenerator(R); ENV = g.fromScene(s, .012, .1, 20).texture; g.dispose(); m.geometry.dispose(); m.material.dispose(); return ENV;
}
/** une matière d'argent qui ondule ; k : la lumière du lieu */
export function matArgent(R, o = {}) {
  const m = new T.MeshStandardMaterial({ color: '#e4eaf0', metalness: 1, roughness: o.rug ?? .10, envMap: reflets(R), envMapIntensity: 1, side: o.side ?? T.FrontSide, fog: false }); m.onBeforeCompile = s => { s.uniforms.uT = uT; Object.assign(s.uniforms, o.uniforms || {}); s.vertexShader = 'varying vec3 vMo;' + (o.tete || '') + '\n' + s.vertexShader.replace('#include <beginnormal_vertex>', o.normale || '#include <beginnormal_vertex>').replace('#include <begin_vertex>', o.sommet || '#include <begin_vertex>').replace('#include <project_vertex>', '#include <project_vertex>\nvMo=(modelMatrix*vec4(transformed,1.)).xyz;'); s.fragmentShader = `varying vec3 vMo;uniform float uT;\n` + s.fragmentShader.replace('#include <lights_fragment_begin>', '#include <lights_fragment_begin>\nirradiance=vec3(0.);radiance=vec3(0.);').replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{vec3 q=vMo*${(o.maille ?? 7).toFixed(1)};float t=uT*${(o.vite ?? 1.6).toFixed(1)};vec3 e=vec3(sin(q.y*1.7+t+sin(q.z*1.3+t*.7)*1.6),sin(q.z*1.9-t*1.1+sin(q.x*1.1+t*.5)*1.6),sin(q.x*2.1+t*.9+sin(q.y*1.5-t*.6)*1.6));normal=normalize(normal+(viewMatrix*vec4(e,0.)).xyz*${(o.onde ?? .13).toFixed(3)});}`); }; m.customProgramCacheKey = () => 'argent' + (o.cle || '') + (o.maille ?? '') + (o.onde ?? '') + (o.vite ?? ''); return m;
}
/* ---------- l'autre côté : un ciel d'argent, des rochers sans sol, un temple la tête en bas ---------- */
const CIEL = `${BRUIT}
vec3 ciel(vec3 d){float e=d.y,a=atan(d.x,-d.z);vec2 q=vec2(a*1.3,e*2.2);float f=fb_(q*1.6+vec2(uT*.02,uT*.012)),g=fb_(q*3.7-vec2(uT*.03,0.)+f*1.8);vec3 c=mix(vec3(.020,.026,.040),vec3(.27,.32,.40),smoothstep(-.55,.75,e*.55+(g-.45)*1.7));c+=vec3(.62,.72,.88)*pow(smoothstep(.56,.84,g),2.)*.75;
/* les rochers, de plus en plus pâles avec la distance */for(int i=0;i<9;i++){float w=float(i),l=1.-w*.085;vec2 p=vec2(a-(h_(vec2(w,3.))-.5)*2.7,e-(h_(vec2(w,7.))-.5)*1.3-.03*sin(uT*.23+w*2.));float r=.045+.11*h_(vec2(w,1.))*l;p.y*=p.y<0.?.46:1.35;float rg=fb_(p*22.+w*5.),k=length(p)/r+(fb_(p*9.+w*5.)-.5)*1.1+(rg-.5)*.35;float m=smoothstep(1.02,.97,k);vec3 o=mix(vec3(.008,.010,.014),vec3(.20,.24,.31),w*.07+.03+(.5*rg+.3)*smoothstep(-.3*r,.55*r,p.y)*(.35+.65*fract(rg*5.)));c=mix(c,o,m);}
/* le temple, renversé */{float y=(.60-e)*2.6;float s=floor(y*7.)/7.;float L=.44-.37*s;float m=step(abs(a),L)*step(0.,y)*step(y,1.);float o=step(abs(abs(a)-.0),.035)*step(.1,y);c=mix(c,mix(vec3(.012,.015,.021),vec3(.085,.10,.13),fract(y*7.)*.8+.2*o),m);}return c;}`;
/** le voile du passage : on voit loin derrière ; k : ouverture de 0 à 1 ; r : sa forme (rond ou rectangle) */
export function matVoile(o = {}) {
  return new T.ShaderMaterial({ side: T.DoubleSide, fog: false, transparent: !!o.bord, uniforms: { uT, k: { value: 0 }, cou: { value: 0 } }, vertexShader: 'varying vec3 w;varying vec2 u;void main(){u=uv*2.-1.;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}', fragmentShader: `varying vec3 w;varying vec2 u;uniform float uT,k,cou;${CIEL}
void main(){vec3 d=normalize(w-cameraPosition);${o.rond ? 'float r=length(u);' : 'float r=max(abs(u.x),abs(u.y));'}float t=fb_(u*3.+vec2(uT*.4,-uT*.6)),e=1.-r;d=normalize(d+vec3(t-.5,fb_(u*4.-uT*.5)-.5,0.)*(.10+.5*smoothstep(.35,0.,e)));vec3 c=ciel(d);float b=exp(-e*9.)*(.6+t);c+=vec3(.72,.86,1.1)*b*1.1;c=mix(c,vec3(1.6,1.75,2.),cou);float ou=smoothstep(k*1.25,k*1.25-.18,r+(t-.5)*.25);${o.bord ? 'float al=ou;' : 'if(ou<.02)discard;float al=1.;c=mix(vec3(1.5,1.6,1.8),c,smoothstep(.0,.6,ou));'}gl_FragColor=vec4(c,al);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
}
/* ---------- le bras : une courbe, une main au bout ---------- */
let DB = null; const chargerB = () => DB ||= Promise.all([desc('bras.json'), donnees('bras.bin')]).catch(e => { DB = null; throw e; });
export class Bras {
  constructor(S, R) { this.S = S; this.R = R; this.u = { P0: { value: V() }, P1: { value: V() }, P2: { value: V() }, P3: { value: V() }, uH: { value: V(0, 1, 0) }, uS: { value: V(1, 1, 0) } }; this.g = new T.Group(); this.g.visible = false; S.add(this.g); this.f = 0; }
  async charger() {
    const [m, b] = await chargerB(), e = m.ent, g = new T.BufferGeometry(); this.z = m.z; this.l = m.l; g.setAttribute('position', new T.BufferAttribute(vue(b, e.p, Float32Array), 3)); g.setAttribute('normal', new T.BufferAttribute(vue(b, e.n, Int8Array), 4, true)); g.setAttribute('a', new T.BufferAttribute(vue(b, e.a, Uint8Array), 4, true)); g.setIndex(new T.BufferAttribute(vue(b, e.i, Uint16Array), 1));
    const [, Z2, Z3] = m.z, f = x => x.toFixed(4); const mat = this.mat = matArgent(this.R, { cle: 'bras', maille: 9, onde: .10, vite: 2.4, uniforms: this.u, tete: `attribute vec4 a;uniform vec3 P0,P1,P2,P3,uH,uS;uniform float uT;
void plier(inout vec3 p,inout vec3 n){/* uS : grosseur, longueur de la main, doigts fermés */float t=max(0.,p.z-${f(Z3)})/${f(m.l)};float w=uS.z*a.y;float an=w*(t*2.1),r=${f(m.l)}/max(.001,w*2.1);if(w>.01){float y0=-.028;vec2 q=vec2(p.y-y0,0.);float c=cos(an),s=sin(an);if(t>0.){p.z=${f(Z3)}+s*(r+q.x);p.y=y0-r+c*(r+q.x);n.yz=vec2(n.y*c-n.z*s,n.y*s+n.z*c);}}
float th=uS.z*a.x*.9;{float c=cos(th),s=sin(th);vec3 q=p-vec3(.045,-.03,${f(Z2 + .03)});q.xy=vec2(q.x*c+q.y*s,-q.x*s+q.y*c);p=q+vec3(.045,-.03,${f(Z2 + .03)});n.xy=vec2(n.x*c+n.y*s,-n.x*s+n.y*c);}
float s=clamp(p.z/${f(Z2)},0.,1.),i=1.-s;vec3 c=P0*i*i*i+P1*3.*i*i*s+P2*3.*i*s*s+P3*s*s*s,T_=normalize((P1-P0)*i*i+(P2-P1)*2.*i*s+(P3-P2)*s*s+1e-5),X=normalize(cross(uH,T_)),Y=cross(T_,X);float ma=smoothstep(${f(Z2 - .06)},${f(Z2)},p.z),g=mix(1.35+.10*sin(s*19.-uT*6.)+.5*pow(1.-s,3.),1.,ma)*uS.x;p=c+(X*p.x+Y*p.y)*g+T_*max(0.,p.z-${f(Z2)})*uS.y*uS.x;n=normalize(X*n.x+Y*n.y+T_*n.z);}\n`, normale: 'vec3 pB=position,nB=normal;plier(pB,nB);vec3 objectNormal=nB;', sommet: 'vec3 transformed=pB;' });
    this.m = new T.Mesh(g, mat); this.m.frustumCulled = false; this.g.add(this.m); return this;
  }
  /** de a, dans la direction da, jusqu'au poignet b, main tournée vers db ; h : le dos de la main ; fer : doigts fermés ; k : grosseur */
  poser(a, da, b, db, h, fer = 0, k = 1.35) { const L = a.distanceTo(b); this.u.P0.value.copy(a); this.u.P1.value.copy(a).addScaledVector(da, L * .42); this.u.P2.value.copy(b).addScaledVector(db, -L * .36); this.u.P3.value.copy(b); this.u.uH.value.copy(h); this.u.uS.value.set(k, 1.15, fer); this.g.visible = true; }
  cacher() { this.g.visible = false; }
}
/** la flaque d'où il sort */
export function flaque(R) { const g = new T.CircleGeometry(1, 48, 0, 6.2832), m = new T.Mesh(g, matArgent(R, { cle: 'flaque', maille: 8, onde: .34, vite: 2.2, side: T.DoubleSide, sommet: 'vec3 transformed=position;{float a=atan(position.y,position.x);transformed.xy*=.86+.07*sin(a*3.+uT*1.3)+.05*sin(a*5.-uT*1.9)+.03*sin(a*9.+uT*2.7);}', tete: 'uniform float uT;' })); m.visible = false; return m; }
