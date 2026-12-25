// Hard Monkey — « L'autre côté » : des rochers et un temple suspendus dans un ciel d'argent. La carte entière peut se retourner : (x, y, z) devient (x, H - y, -z)
import * as T from './lib/three.module.js';
import { tex, donnees, desc } from './charge.js';
import { NIVEAUX, AILLEURS, FEUX, LUM } from './niveau.js';
import { ouvrirLieu, aller, lieu, boite, cyl, capsule, boule, formes, retourner } from './monde.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), NOM = 'autre';
/** l'œil du ciel, d'où vient le gros de la lumière ; env : 1 quand la pesanteur est retournée */
export const uT = { value: 0 }, uOeil = { value: V(0, .16, -1).normalize() }, uK = { value: 1 }, uEcl = { value: 0 }, uVe = { value: 1 }; let env = 0, D = null, G = null; export const estEnvers = () => env, HAUT = 30;
/** d'un sens à l'autre : un point, une direction */
export const versEnvers = (p, o = V()) => o.set(p.x, HAUT - p.y, -p.z), dirEnvers = (d, o = V()) => o.set(d.x, -d.y, -d.z);
/** un lieu écrit dans son propre sens ('L' : le nôtre ; 'U' : l'autre) rendu dans le sens actuel */
export const ici = ([c, x, y, z], dy = 0, o = V()) => (c === 'U') === !!env ? o.set(x, y + dy, z) : o.set(x, HAUT - y - dy, -z);
const TETE = `uniform vec4 uFp[3];uniform vec3 uFc[3];uniform vec4 uTp[2],uTd[2];uniform float uK,uT;uniform vec3 uO;varying vec3 P,N,L;varying vec2 u;
#include <common>
#include <fog_pars_fragment>
vec3 torches(vec3 p,vec3 n){vec3 o=vec3(0.);for(int i=0;i<2;i++){if(uTp[i].w<=0.)continue;vec3 d=uTp[i].xyz-p;float k=dot(d,d),r=sqrt(k);d/=r;float c=dot(-d,uTd[i].xyz),s=smoothstep(uTd[i].w,1.,c);o+=vec3(1.,.93,.80)*uTp[i].w*(s*s*(.55+.45*smoothstep(.955,.985,c))+.02)*max(0.,dot(n,d)*.85+.15)/(1.+k*.16);}return o;}
vec3 feux(vec3 p,vec3 n){vec3 o=vec3(0.);for(int i=0;i<3;i++){vec3 q=uFp[i].xyz-p;float d2=dot(q,q),R=uFp[i].w;if(d2<R*R){float d=sqrt(d2)+.01,k=1.-d/R;o+=uFc[i]*k*k*max(.10,dot(n,q/d)*.85+.15)/(1.+d2*.12);}}return o;}
vec3 relief(sampler2D t,vec3 N0,vec2 q,float f){vec3 nt=texture2D(t,q).xyz*2.-1.;vec3 p1=dFdx(P),p2=dFdy(P);vec2 t1=dFdx(q),t2=dFdy(q);vec3 q1=cross(p2,N0),q2=cross(N0,p1);vec3 Tg=q1*t1.x+q2*t2.x,Bg=q1*t1.y+q2*t2.y;float iv=inversesqrt(max(max(dot(Tg,Tg),dot(Bg,Bg)),1e-12));return normalize(Tg*iv*nt.x*f+Bg*iv*nt.y*f+N0*max(nt.z,.35));}
float pli(vec3 n,vec3 n0){return clamp((.60+.52*dot(n,uO))/(.60+.52*dot(n0,uO)),.35,1.9);}
`, FIN = `
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}`;
const SOMMET = (roche) => `uniform vec3 uC;uniform float uE;attribute vec4 aL;varying vec3 P,N,L;varying vec2 u;${roche ? 'attribute float aM;varying float M;' : ''}
#include <common>
#include <fog_pars_vertex>
void main(){vec3 p=position*uE+uC;${roche ? 'float a=aL.a*2.55;u=a<.5?p.zy:a<1.5?p.xz:p.xy;u*=vec2(.36,-.36);M=aM;' : 'u=uv/256.;'}vec4 w=modelMatrix*vec4(p,1.);P=w.xyz;N=normalize(mat3(modelMatrix)*normal);L=aL.rgb*aL.rgb*2.;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`;
/* la roche : ardoise mouillée, de la mousse dessus, et de l'argent qui court dans les fissures */
const FR = TETE + `uniform sampler2D map,nor,mou;uniform float uVe;varying float M;void main(){vec3 n0=normalize(N),Ve=normalize(cameraPosition-P);vec3 a=texture2D(map,u).rgb;float g=dot(a,vec3(.33));float k=smoothstep(.30,.72,M+(g-.36)*.9);vec3 n=relief(nor,n0,u,1.35);vec3 al=mix(vec3(g),a,.20)*vec3(.54,.60,.70);if(k>.01)al=mix(al,texture2D(mou,u*1.3).rgb*vec3(.92,1.02,.98),k*.9);
vec3 c=al*(L*4.2*pli(n,n0)+torches(P,n)+feux(P,n));vec3 h=normalize(uO+Ve);c+=L*(1.-k)*(pow(max(0.,dot(n,h)),26.)*.55+.10*pow(1.-max(0.,dot(n,Ve)),4.));
float f=smoothstep(.235,.13,g)*(1.-k*.8),o=.5+.5*sin(dot(P,vec3(.55,1.1,.62))-uT*1.3);c+=vec3(.62,.72,.86)*f*uVe*(.16+1.15*o*o*o);gl_FragColor=vec4(c*uK,1.);` + FIN;
const FA = TETE + `uniform sampler2D map,nor;uniform vec3 uTi;void main(){vec3 n0=normalize(N),Ve=normalize(cameraPosition-P),a=texture2D(map,u).rgb,n=relief(nor,n0,u,1.2);a=mix(vec3(dot(a,vec3(.33))),a,.35)*uTi;vec3 c=a*(L*4.2*pli(n,n0)+torches(P,n)+feux(P,n));c+=L*pow(max(0.,dot(n,normalize(uO+Ve))),20.)*.16;gl_FragColor=vec4(c*uK,1.);` + FIN;
const FC = `uniform sampler2D map;uniform float uK,uEcl;varying vec2 u;void main(){vec3 c=texture2D(map,u).rgb*1.35;c+=c*c*uEcl*1.6;gl_FragColor=vec4(c*uK,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
const gonfler = async b => new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer();
async function construire(nom, S) {
  const [m, z, zd, ciel, ...t] = await Promise.all([desc('autre.json'), donnees('autre.bin').then(gonfler), donnees('autre_d.bin').then(gonfler), tex('ciel12.webp'), ...['dalle', 'mousse', 'pierre', 'ecorce'].flatMap(k => [tex(`t_${k}_d.webp`, true, true), tex(`t_${k}_n.webp`, false, true)])]); D = m; const e = m.ent, A = (k, C) => new C(z, e[k][0], e[k][1]);
  G = new T.Group(); G.visible = false; S.add(G); const com = o => ({ ...T.UniformsUtils.clone(T.UniformsLib.fog), uK, uT, uO: uOeil, uVe, uFp: FEUX.p, uFc: FEUX.c, uTp: LUM.uTp, uTd: LUM.uTd, uC: { value: V(...m.cen) }, uE: { value: m.ech }, ...o }), P3 = (a, n) => new T.BufferAttribute(a, 4, n), I = (k, n) => new T.BufferAttribute(A(k, n < 65536 ? Uint16Array : Uint32Array), 1);
  const ga = { position: P3(A('rp', Int16Array)), normal: P3(A('rn', Int8Array), true), aL: P3(A('rl', Uint8Array), true) }; { const a = new Uint8Array(m.nr), q = ga.normal.array; for (let i = 0; i < m.nr; i++) a[i] = Math.max(0, q[i * 4 + 3]) * 2; ga.aM = new T.BufferAttribute(a, 1, true); }
  const gb = { position: P3(A('ap', Int16Array)), normal: P3(A('an', Int8Array), true), aL: P3(A('al', Uint8Array), true), uv: new T.BufferAttribute(A('au', Int16Array), 2) }, ir = I('ri', m.nr), ia = I('ai', m.na);
  const [ad, an, md, , pd, pn, ed, en] = t, mats = { roche: new T.ShaderMaterial({ fog: true, uniforms: com({ map: { value: ad }, nor: { value: an }, mou: { value: md } }), vertexShader: SOMMET(1), fragmentShader: FR }) }; for (const [k, d, n, c] of [['pierre', pd, pn, [2.3, 2.45, 2.7]], ['dalle', ad, an, [.70, .76, .88]], ['ecorce', ed, en, [.72, .78, .90]]]) mats[k] = new T.ShaderMaterial({ fog: true, side: k === 'ecorce' ? T.DoubleSide : T.FrontSide, uniforms: com({ map: { value: d }, nor: { value: n }, uTi: { value: V(...c) } }), vertexShader: SOMMET(0), fragmentShader: FA });
  for (const [k, l] of m.lots) for (const [d, n, x, y, zz, r] of l) { const g = new T.BufferGeometry(); for (const [q, a] of Object.entries(k === 'roche' ? ga : gb)) g.setAttribute(q, a); g.setIndex(k === 'roche' ? ir : ia); g.setDrawRange(d, n); g.boundingSphere = new T.Sphere(V(x, y, zz), r + .1); const o = new T.Mesh(g, mats[k]); o.nom = k; G.add(o); }
  /* le ciel : une boule qui suit la tête */ { const W = 48, H_ = 24, p = [], u = [], i_ = []; for (let j = 0; j <= H_; j++) for (let i = 0; i <= W; i++) { const a = (i / W - .5) * 6.28318, b = j / H_ * Math.PI; p.push(Math.sin(b) * Math.sin(a) * 70, Math.cos(b) * 70, -Math.sin(b) * Math.cos(a) * 70); u.push(i / W, j / H_); } for (let j = 0; j < H_; j++) for (let i = 0; i < W; i++) { const a = j * (W + 1) + i, b = a + W + 1; i_.push(a, b, a + 1, a + 1, b, b + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setIndex(i_); ciel.wrapS = T.RepeatWrapping;
    const c = G.ciel = new T.Mesh(g, new T.ShaderMaterial({ side: T.DoubleSide, depthWrite: false, depthTest: true, fog: false, uniforms: { map: { value: ciel }, uK, uT, uEcl }, vertexShader: 'uniform float uT;varying vec2 u;void main(){u=uv+vec2(.0030*sin(uT*.23+uv.y*31.)+.0022*sin(uT*.41+uv.x*47.),.0034*cos(uT*.19+uv.x*37.));vec4 w=modelMatrix*vec4(position,1.);vec4 p=projectionMatrix*viewMatrix*w;gl_Position=p.xyww;}', fragmentShader: FC })); c.frustumCulled = false; c.renderOrder = 40; c.onBeforeRender = (r, s, cam) => { }; G.add(c); }
  /* les collisions, dans notre sens */ const av = lieu.v; ouvrirLieu(NOM); aller(NOM); const inv = c => c === 'U'; formes(NOM).gri = { d: new Int8Array(zd), n: m.grille.n, o: m.grille.o, h: m.grille.h, q: m.grille.q, H: HAUT, env: 0 }; aller(NOM);
  for (const [c, x, y, zz, a, b, h, r] of m.col.b) boite(x, inv(c) ? HAUT - y : y, inv(c) ? -zz : zz, a, b, h, inv(c) ? -r : r); for (const [c, x, zz, r, y0, y1] of m.col.c) cyl(x, inv(c) ? -zz : zz, r, inv(c) ? HAUT - y1 : y0, inv(c) ? HAUT - y0 : y1); for (const [c, a, b, d, x, y, zz, r] of m.col.t) { const f = (x, y, z) => inv(c) ? { x, y: HAUT - y, z: -z } : { x, y, z }; capsule(f(a, b, d), f(x, y, zz), r); }
  for (const [a, y] of m.pts.marches) { const t_ = m.pts.tronc; boule(t_.x + Math.cos(a) * (t_.r + .55), HAUT - y, -(t_.z + Math.sin(a) * (t_.r + .55)), .95, .22); } aller(av);
  /* la lumière mesurée tous les deux mètres */ const s = m.sondes, Q = A('gs', Uint8Array), lum = new T.Color(); let yR = 6; const lumiere = (x, zz, y = yR) => { if (env) { y = HAUT - y; zz = -zz; } const i = Math.max(0, Math.min(s[4] - 1, Math.round((x - s[0]) / s[3]))), j = Math.max(0, Math.min(s[5] - 1, Math.round((y - s[1]) / s[3]))), k = Math.max(0, Math.min(s[6] - 1, Math.round((zz - s[2]) / s[3]))), a = ((i * s[5] + j) * s[6] + k) * 3, f = v => v * v / 65025 * 2 * 4.2; return lum.setRGB(f(Q[a]), f(Q[a + 1]), f(Q[a + 2])); };
  const n = NIVEAUX[NOM] = { nom: NOM, groupe: G, lampes: [], pts: m.pts, meta: { H: 60, brume: ['#5b6676', .0085] }, lumiere, k: uK, temps: uT, coque: null, get yR() { return yR; }, set yR(v) { yR = v; } }; return n;
}
AILLEURS[NOM] = construire;
/** retourne la carte : l'image, les collisions, la lumière */
export function basculer(v) { env = v ? 1 : 0; retourner(NOM, env); G.rotation.x = env ? Math.PI : 0; G.position.y = env ? HAUT : 0; uOeil.value.set(0, env ? -.16 : .16, env ? 1 : -1).normalize(); G.updateMatrixWorld(true); }
export const donneesAutre = () => D, groupeAutre = () => G;
/** chaque image : le ciel suit la tête, l'éclair retombe */
export function majAutre(t, dt, cam) { if (!G) return; uT.value = t; uEcl.value *= Math.exp(-dt * 3.2); if (Math.random() < dt * .05) uEcl.value = Math.max(uEcl.value, .5 + .5 * Math.random()); const c = G.ciel; c.position.copy(cam); if (env) { c.position.y = HAUT - c.position.y; c.position.z = -c.position.z; } }
