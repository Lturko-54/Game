// Hard Monkey — décor vivant de l'histoire : une matière éclairée comme les cartes (lumière mesurée sur place, lampes de poche, feux), des écritures, et les portes de la carte qui bougent
import * as T from './lib/three.module.js';
import { mergeGeometries } from './lib/BufferGeometryUtils.js';
import { LUM, FEUX, NIVEAUX, VIVANTS } from './niveau.js';
import { tex } from './charge.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
/** le bout de programme commun : couleur, relief, brillant, lumière du lieu, torches et feux */
const VERT = `varying vec3 w,n,vL;varying vec2 u;uniform vec3 uL;
#include <common>
#include <fog_pars_vertex>
#ifdef LUMI
attribute vec3 iL;
#endif
#ifdef OS
precision highp sampler2D;uniform highp sampler2D uOs;uniform float uE;attribute float aId;
#ifdef SOUPLE
attribute float aW,aA;varying vec4 vP;varying float vA;
#endif
#ifdef DEUX
attribute float aW,aA;
#endif
vec4 lu(int x){return texelFetch(uOs,ivec2(x,int(aId)),0);}
#endif
void main(){u=uv;vL=uL;vec4 p=vec4(position.xyz,1.);vec3 no=normal;
#ifdef OS
int k=int(osv*32.767+.5)*3;vec4 a=lu(k),b=lu(k+1),c=lu(k+2);
#ifdef SOUPLE
int o=k==51?0:max(k-3,0);a=mix(lu(o),a,aW);b=mix(lu(o+1),b,aW);c=mix(lu(o+2),c,aW);vP=lu(55);vA=aA;
#endif
#ifdef DEUX
int o=int(aA*17.+.5)*3;a=mix(lu(o),a,aW);b=mix(lu(o+1),b,aW);c=mix(lu(o+2),c,aW);
#endif
p=vec4(position*uE,1.);p=vec4(dot(a,p),dot(b,p),dot(c,p),1.);no=vec3(dot(a.xyz,no),dot(b.xyz,no),dot(c.xyz,no));vL=lu(54).rgb;
#endif
#ifdef USE_INSTANCING
p=instanceMatrix*p;no=mat3(instanceMatrix)*no;
#endif
#ifdef LUMI
vL=iL;
#endif
vec4 q=modelMatrix*p;w=q.xyz;n=mat3(modelMatrix)*no;vec4 mvPosition=viewMatrix*q;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`, FRAG = `uniform sampler2D map,nor,orm;uniform vec3 co,lu;uniform vec4 mr;uniform float uK;uniform vec4 uTp[2],uTd[2],uFp[3];uniform vec3 uFc[3];varying vec3 w,n,vL;varying vec2 u;
#include <common>
#include <fog_pars_fragment>
#ifdef SOUPLE
varying vec4 vP;varying float vA;
#endif
void main(){
#ifdef SOUPLE
if(dot(w,vP.xyz)<vP.w)discard;
#endif
vec3 al=co;float ru=mr.y,ao=1.,op=1.,lx=1.;
#ifdef IMAGE
vec4 te=texture2D(map,u);al*=te.rgb;
#ifdef DECOUPE
if(te.a<.5)discard;
#endif
#ifdef FONDU
op=te.a;if(op<.02)discard;
#endif
#endif
#ifdef BORD
op=vA;if(op<.01)discard;
#endif
#ifdef ORM
vec3 om=texture2D(orm,u).rgb;ru=om.r;ao=.35+.65*om.g;lx=smoothstep(.28,.85,om.b);
#endif
vec3 N=normalize(n);
#ifdef DOUBLE
if(!gl_FrontFacing)N=-N;
#endif
vec3 V_=normalize(cameraPosition-w);
#ifdef RELIEF
{vec3 nt=texture2D(nor,u).xyz*2.-1.,p1=dFdx(w),p2=dFdy(w);vec2 t1=dFdx(u),t2=dFdy(u);vec3 q1=cross(p2,N),q2=cross(N,p1),Tg=q1*t1.x+q2*t2.x,Bg=q1*t1.y+q2*t2.y;float iv=inversesqrt(max(max(dot(Tg,Tg),dot(Bg,Bg)),1e-12));N=normalize(Tg*iv*nt.x*mr.z+Bg*iv*nt.y*mr.z+N*max(nt.z,.3));}
#endif
vec3 F0=mix(vec3(.045),al,mr.x),hau=vec3(.28,.9,.33);float e=mix(210.,7.,sqrt(ru)),es=(e+8.)*.03,nv=max(dot(N,V_),0.);float dl=.60+mr.w+.40*dot(N,hau);
#ifdef BORD
/* le papier garde la clarté du mur ; seules les bosses prennent le jour et l'ombre */
vec3 Nw=normalize(vP.xyz);dl=max(.10,mr.w+1.55*dot(N-Nw,vec3(0.,.86,0.)+Nw*.35+vec3(Nw.z,0.,-Nw.x)*.42));
#endif

#ifdef BORD
vec3 D_=vL*(dl*ao+.018/max(max(vL.r,vL.g),.05));
#else
vec3 D_=vL*dl*ao+vec3(.018);
#endif
vec3 S=vL*F0*(1.-ru)*(.25+1.6*smoothstep(.1,1.,reflect(-V_,N).y))*ao+vL*F0*pow(max(dot(N,normalize(hau+V_)),0.),e)*es*.55;
for(int i=0;i<2;i++){if(uTp[i].w<=0.)continue;vec3 d=uTp[i].xyz-w;float k=dot(d,d);d*=inversesqrt(k);float c=dot(-d,uTd[i].xyz),s=smoothstep(uTd[i].w,1.,c);vec3 li=vec3(1.,.93,.80)*uTp[i].w*(s*s*(.55+.45*smoothstep(.955,.985,c))+.02)/(1.+k*.16);D_+=li*max(0.,dot(N,d)*.85+.15);S+=li*F0*pow(max(dot(N,normalize(d+V_)),0.),e)*es*step(0.,dot(N,d));}
for(int i=0;i<3;i++){vec3 q=uFp[i].xyz-w;float d2=dot(q,q),R=uFp[i].w;if(d2<R*R){float d=sqrt(d2)+.01,k=1.-d/R;q/=d;vec3 li=uFc[i]*k*k/(1.+d2*.12);D_+=li*max(.10,dot(N,q)*.85+.15);S+=li*F0*pow(max(dot(N,normalize(q+V_)),0.),e)*es*step(0.,dot(N,q));}}
gl_FragColor=vec4((al*D_*(1.-.75*mr.x)+S*(1.+pow(1.-nv,5.)*4.*(1.-ru))*mix(1.,2.4,mr.x))*uK+lu*lx,op);
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}`;
const UN = { value: 1 };
/** o : map, nor, orm (rugosité, ombre, lueur), coul, met, rug, f (relief), lueur, decoupe, fondu, double, lumi (une lumière par exemplaire), os ; niv : la carte dont la lumière vacille avec nous */
export function matDecor(o = {}) {
  const D = {}; if (o.map) D.IMAGE = 1; if (o.nor) D.RELIEF = 1; if (o.orm) D.ORM = 1; if (o.decoupe) D.DECOUPE = 1; if (o.fondu) D.FONDU = 1; if (o.double) D.DOUBLE = 1; if (o.lumi) D.LUMI = 1; if (o.os) D.OS = 1; if (o.souple) D.SOUPLE = 1; if (o.bord) D.BORD = 1; if (o.deux) D.DEUX = 1;
  return new T.ShaderMaterial({ fog: true, defines: D, side: o.double ? T.DoubleSide : T.FrontSide, transparent: !!(o.fondu || o.bord), depthWrite: !o.fondu, ...(o.fondu || o.devant ? { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 } : {}), uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.fog), map: { value: o.map || null }, nor: { value: o.nor || null }, orm: { value: o.orm || null }, co: { value: new T.Color(o.coul || '#fff') }, lu: { value: new T.Color(o.lueur || 0) }, mr: { value: new T.Vector4(o.met || 0, o.rug ?? .7, o.f ?? 1, o.mur || 0) }, uL: { value: new T.Color(.2, .2, .2) }, uK: NIVEAUX[o.niv]?.k || UN, uTp: LUM.uTp, uTd: LUM.uTd, uFp: FEUX.p, uFc: FEUX.c, ...(o.os ? { uOs: { value: o.os }, uE: { value: o.ech } } : {}) }, vertexShader: o.os ? VERT.replace('varying vec3 w,n,vL;', 'attribute float osv;varying vec3 w,n,vL;') : VERT, fragmentShader: FRAG });
}
/** chaque objet garde sa lumière ; la matière peut servir à plusieurs */
const avant = function (r, s, c, g, m) { if (!this.L || !m.uniforms?.uL) return; m.uniforms.uL.value.copy(this.L); m.uniformsNeedUpdate = true; };
/** mesure la lumière de la carte en (x, z) et la donne à tout l'objet ; k : plus ou moins à l'ombre */
export function eclairer(o, niv, x, z, k = 1) { const n = NIVEAUX[niv]; if (!n) return; const c = n.lumiere(x, z); o.traverse(q => { if (!q.isMesh) return; (q.L ||= new T.Color()).copy(c).multiplyScalar(k); if (q.onBeforeRender !== avant) q.onBeforeRender = avant; }); }
/* ---------- formes ---------- */
/** boîte dont l'image garde sa taille en mètres ; e : mètres par image */
export function B(w, h, d, x = 0, y = 0, z = 0, e = 1) { const g = new T.BoxGeometry(w, h, d), u = g.attributes.uv, T_ = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let i = 0; i < 24; i++) { const q = T_[i >> 2]; u.setXY(i, u.getX(i) * q[0] / e, u.getY(i) * q[1] / e); } return g.translate(x, y, z); }
export const C = (r, R, h, n = 18) => new T.CylinderGeometry(r, R, h, n), tuyau = (p, r, n = 20, m = 8) => new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q => V(...q))), n, r, m);
export const uni = l => mergeGeometries(l.map(g => { const q = g.index ? g.toNonIndexed() : g; for (const a of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(a)) q.deleteAttribute(a); return q; }));
/** boîte à bords arrondis, pour ce qu'on regarde de près */
export function doux(w, h, d, r = .01, s = 3) { const f = new T.Shape(), a = w / 2 - r, b = h / 2 - r; f.moveTo(-a, -b - r); f.lineTo(a, -b - r); f.quadraticCurveTo(a + r, -b - r, a + r, -b); f.lineTo(a + r, b); f.quadraticCurveTo(a + r, b + r, a, b + r); f.lineTo(-a, b + r); f.quadraticCurveTo(-a - r, b + r, -a - r, b); f.lineTo(-a - r, -b); f.quadraticCurveTo(-a - r, -b - r, -a, -b - r); return new T.ExtrudeGeometry(f, { depth: d - r * 2, bevelEnabled: true, bevelSize: r * .5, bevelThickness: r, bevelSegments: s, curveSegments: 5 }).translate(0, 0, -d / 2 + r); }
export const toile = (w, h, f, srgb = 1) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.toile = c; return t; };
/** une matière photographiée des cartes : couleur et relief, répétés */
const MT = {}; export const photo = k => MT[k] ||= Promise.all([tex(`t_${k}_d.webp`, true, true), tex(`t_${k}_n.webp`, false, true)]).then(([map, nor]) => ({ map, nor }));
/* ---------- les portes déjà posées dans la carte ---------- */
const RY = V(0, 1, 0), Q = new T.Quaternion();
/** rend les exemplaires d'un objet répété de la carte, qu'on peut tourner, déplacer ou cacher : [{ x, y, z, a, poser(x, y, z, a), cacher(v) }] */
export function exemplaires(niv, nom) {
  const l = [], ms = []; NIVEAUX[niv].groupe.traverse(o => { if (o.nom === nom) ms.push(o); }); if (!ms.length) return l; const g = ms[0].geometry, P = g.attributes.iP, R = g.attributes.iQ;
  for (let i = 0; i < P.count; i++) { const e = { i, x: P.getX(i), y: P.getY(i), z: P.getZ(i), k: P.getW(i), a: 2 * Math.atan2(R.getY(i), R.getW(i)), q0: [R.getX(i), R.getY(i), R.getZ(i), R.getW(i)] }; e.poser = (x, y, z, a) => { P.setXYZ(i, x, y, z); Q.setFromAxisAngle(RY, a); R.setXYZW(i, Q.x, Q.y, Q.z, Q.w); P.needsUpdate = R.needsUpdate = true; }; e.cacher = v => { P.setW(i, v ? 0 : e.k); P.needsUpdate = true; }; e.remettre = () => { P.setXYZW(i, e.x, e.y, e.z, e.k); R.setXYZW(i, ...e.q0); P.needsUpdate = R.needsUpdate = true; }; l.push(e); }
  /* une porte qui bouge ne doit pas disparaître avec sa vieille boîte englobante */ ms.forEach(m => { m.geometry.boundingSphere && (m.geometry.boundingSphere.radius += 1.2); }); return l;
}
/** la carte reçoit les trois feux qui changent en cours de partie (pierre, alarme, étincelle) */
export function vivant(niv) { VIVANTS.add(niv); NIVEAUX[niv].groupe.traverse(o => { for (const m of o.material ? Array.isArray(o.material) ? o.material : [o.material] : []) if (m.isShaderMaterial && m.uniforms?.uTp && !m.defines?.FEUX) { m.defines = { ...m.defines, FEUX: 1 }; m.uniforms.uFp = FEUX.p; m.uniforms.uFc = FEUX.c; m.needsUpdate = true; } }); }
/** règle le feu i ; portée 0 : éteint */
export function feu(i, p, portee, r = 0, g = 0, b = 0) { const q = FEUX.p.value[i]; if (!portee) { q.set(0, -99, 0, .01); FEUX.c.value[i].setRGB(0, 0, 0); return; } q.set(p.x, p.y, p.z, portee); FEUX.c.value[i].setRGB(r, g, b); }
/** un même objet posé n fois et dessiné d'un seul coup : chaque exemplaire garde sa place et la lumière de son endroit. La matière est faite avec lumi */
export function serie(geo, mat, n, parent, niv) {
  const g = geo.clone(), l = new T.InstancedBufferAttribute(new Float32Array(n * 3), 3), m = new T.InstancedMesh(g, mat, n), q = new T.Object3D(); g.setAttribute('iL', l); m.frustumCulled = false; parent.add(m);
  m.placer = (i, x, y, z, a = 0) => { q.position.set(x, y, z); q.rotation.set(0, a, 0); q.updateMatrix(); m.setMatrixAt(i, q.matrix); m.instanceMatrix.needsUpdate = true; };
  m.luire = (i, x, z, k = 1) => { const c = NIVEAUX[niv].lumiere(x, z); l.setXYZ(i, c.r * k, c.g * k, c.b * k); l.needsUpdate = true; }; return m;
}
