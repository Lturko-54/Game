// Hard Monkey — niveaux intérieurs : géométrie, objets et lumière précalculés hors du jeu
import * as T from './lib/three.module.js';
import { tex, objet, donnees, desc, suivi } from './charge.js';
import { aller, lieu, boite, cyl, ouvrirLieu, lieuDe, PORTE, BLOC, dansBloc } from './monde.js';
import { poserCuves, poserVoyants } from './cuves.js';
import { detailler } from './details.js';
import { FAISCEAUX, faisceaux } from './faisceaux.js';
import { CREUX, SENS, PROFOND, creux, CREUSER } from './relief.js';
const uTe = { value: 0 }, uTn = { value: new T.Color(1, 1, 1) }, uFl = { value: 1 }, uPa = { value: [0, 1, 2].map(() => new T.Vector4(0, 0, 0, 0)) }, uTp = { value: [new T.Vector4(), new T.Vector4()] }, uTd = { value: [new T.Vector4(0, 0, -1, .86), new T.Vector4(0, 0, -1, .86)] };
/** lumières partagées avec la peau des monstres */
export const LUM = { uFl, uPa, uTp, uTd };
/** les néons s'éteignent autour de (x, z) sur r mètres ; k = 0 : tout marche */
export const panne = (x, z, r, k, i = 0) => uPa.value[i].set(x, z, r, k), /** trois zones peuvent être dans le noir en même temps */ eteint = (x, z) => { let c = 1; for (const p of uPa.value) if (p.w) { const d = Math.hypot(x - p.x, z - p.y), u = Math.min(1, Math.max(0, (p.z + 3 - d) / 3)); c *= 1 - p.w * u * u * (3 - 2 * u); } return 1 - c; };
/** la couleur de toutes les lampes de la carte : blanc, tout est comme prévu ; rouge, tout vire au rouge */
export const teinter = (r = 1, g = 1, b = 1) => uTn.value.setRGB(r, g, b);
/** lampe de poche i (0 : la mienne, 1 : la plus proche d'un ami) ; force 0 = éteinte */
/** trois lumières qui changent en cours de partie (l'anneau, un passage, une étincelle) : [x, y, z, portée] et couleur */
export const FEUX = { p: { value: [0, 1, 2].map(() => new T.Vector4(0, -99, 0, .01)) }, c: { value: [0, 1, 2].map(() => new T.Color(0)) } }, VIVANTS = new Set(['planque']);
/** un noir qui déborde d'une porte et mange la lumière en s'étalant : centre et portée en mètres (0 : rien) */
export const NOIR = { value: new T.Vector4(0, 0, 0, 0) };
export const lampePoche = (i, p, d, k) => { if (k) { uTp.value[i].set(p.x, p.y, p.z, k); uTd.value[i].set(d.x, d.y, d.z, .86); } else uTp.value[i].w = 0; };
/** les cartes presque noires : quelques îlots où les néons tiennent encore, la nuit entre les deux ; [au plus noir, au plus clair]. Un monstre y voit bien mieux */
export const NUITS = { couloirs: [.022, .46] }; const uIl = { value: new T.Vector2(1, 1) };
const ilot = (x, z) => { const s = Math.sin(x * .31 + 1.7) * Math.sin(z * .27 - .6) + .5 * Math.sin(x * .17 - z * .21 + 2), t = Math.min(1, Math.max(0, (s - .15) / .55)); return uIl.value.x + (uIl.value.y - uIl.value.x) * t * t * (3 - 2 * t); };
const ILOT = `
#ifdef ILOTS
uniform vec2 uIl;float ilot(vec2 p){float s=sin(p.x*.31+1.7)*sin(p.y*.27-.6)+.5*sin(p.x*.17-p.y*.21+2.),t=clamp((s-.15)/.55,0.,1.);return mix(uIl.x,uIl.y,t*t*(3.-2.*t));}
#else
float ilot(vec2 p){return 1.;}
#endif
`;
/** couleur d'un texel : albédo x lumière du niveau, relief de la photo, reflets des néons sur les sols lisses */
const ENTETE = `uniform sampler2D map,nor,uLm,uLv,uPl;uniform float uM,uK,uFl,uGl,uH,uTe;uniform vec4 uA,uPa[3],uTp[2],uTd[2];${ILOT}float pa(vec2 p){float k=ilot(p);for(int i=0;i<3;i++)k*=1.-uPa[i].w*smoothstep(uPa[i].z+3.,uPa[i].z,distance(p,uPa[i].xy));return k;}uniform vec3 uAm,uTi,uTn;varying vec2 u,l;varying vec3 P,N;
#include <common>
#include <fog_pars_fragment>
vec3 torches(vec3 p,vec3 n){vec3 o=vec3(0.);for(int i=0;i<2;i++){if(uTp[i].w<=0.)continue;vec3 d=uTp[i].xyz-p;float k=dot(d,d),r=sqrt(k);d/=r;float c=dot(-d,uTd[i].xyz),s=smoothstep(uTd[i].w,1.,c);o+=vec3(1.,.93,.80)*uTp[i].w*(s*s*(.55+.45*smoothstep(.955,.985,c))+.02)*max(0.,dot(n,d)*.85+.15)/(1.+k*.16);}return o;}
#ifdef FEUX
uniform vec4 uNo;float ombre(vec3 p){if(uNo.w<=0.)return 1.;vec3 q=p-uNo.xyz;q.yz*=.55;float d=length(q)+.16*sin(p.y*3.1+uTe*.9+p.z*2.)+.12*sin(p.y*5.3-uTe*1.3-p.z*3.7);return smoothstep(.12,1.,d/uNo.w);}uniform vec4 uFp[3];uniform vec3 uFc[3];vec3 feux(vec3 p,vec3 n){vec3 o=vec3(0.);for(int i=0;i<3;i++){vec3 q=uFp[i].xyz-p;float d2=dot(q,q),R=uFp[i].w;if(d2<R*R){float d=sqrt(d2)+.01,k=1.-d/R;o+=uFc[i]*k*k*max(.10,dot(n,q/d)*.85+.15)/(1.+d2*.12);}}return o;}
#else
vec3 feux(vec3 p,vec3 n){return vec3(0.);}
#endif
vec3 relief(vec3 N0,vec2 q,float f){vec3 nt=texture2D(nor,q).xyz*2.-1.;vec3 p1=dFdx(P),p2=dFdy(P);vec2 t1=dFdx(q),t2=dFdy(q);vec3 q1=cross(p2,N0),q2=cross(N0,p1);vec3 Tg=q1*t1.x+q2*t2.x,Bg=q1*t1.y+q2*t2.y;float iv=inversesqrt(max(max(dot(Tg,Tg),dot(Bg,Bg)),1e-12));return normalize(Tg*iv*nt.x*f+Bg*iv*nt.y*f+N0*max(nt.z,.35));}
`, FIN = `#ifdef FEUX
gl_FragColor.rgb*=ombre(P);
#endif
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
`;
const VS = `invariant gl_Position;attribute vec2 uvl;varying vec2 u,l;varying vec3 P,N;
#include <common>
#include <fog_pars_vertex>
void main(){u=uv;l=uvl;vec4 w=modelMatrix*vec4(position,1.);P=w.xyz;N=normalize(mat3(modelMatrix)*normal);vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`;
  const FOUILLE = `
#ifdef CREUX
${CREUSER}
#endif
#ifdef SENS
#define SN SENS
#else
#define SN vec2(1.)
#endif
vec3 bosse(vec3 N0,vec2 q,vec2 t1,vec2 t2,float f){vec3 nt=textureGrad(nor,q,t1,t2).xyz*2.-1.;nt.xy*=SN;vec3 p1=dFdx(P),p2=dFdy(P),q1=cross(p2,N0),q2=cross(N0,p1),Tg=q1*t1.x+q2*t2.x,Bg=q1*t1.y+q2*t2.y;float iv=inversesqrt(max(max(dot(Tg,Tg),dot(Bg,Bg)),1e-12));return normalize(Tg*iv*nt.x*f+Bg*iv*nt.y*f+N0*max(nt.z,.35));}
`;
  const GRAIN = `float gh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float grain(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(gh(i),gh(i+vec2(1,0)),f.x),mix(gh(i+vec2(0,1)),gh(i+vec2(1,1)),f.x),f.y);}\n`;
const FS = ENTETE + FOUILLE + GRAIN + `void main(){vec3 N0=normalize(N),Ve=normalize(cameraPosition-P);vec2 uq=u,g1=dFdx(u),g2=dFdy(u);float cav=1.;
#ifdef CREUX
fouiller(P,N0,Ve,u,g1,g2,1.,uq,cav);
#endif
vec4 te=textureGrad(map,uq,g1,g2);te.rgb*=uTi*cav;
#ifdef VARIE
{vec2 q=abs(N.y)>.5?P.xz:vec2(P.x+P.z,P.y*1.4);float v=grain(q*.55)*.65+grain(q*1.9+17.)*.35;te.rgb*=.76+.48*v;}
#endif
#ifdef BACK
{vec2 q=abs(N.y)>.5?P.xz:vec2(P.x+P.z,P.y);float pres=1./(1.+length(cameraPosition-P)*.22);te.rgb*=1.+((texture2D(nor,u*5.3).x-.5)*.55+(texture2D(nor,u*13.7+.37).y-.5)*.35)*pres+(grain(mat2(.8,.6,-.6,.8)*q*9.)-.5)*.14;
if(abs(N.y)<.5){te.rgb*=1.-.55*smoothstep(.6,0.,P.y)*(.3+.7*grain(q*vec2(3.,5.)));float c=grain(vec2(q.x*2.6,q.y*.22))*.7+grain(vec2(q.x*9.,q.y*.7))*.3;te.rgb*=mix(vec3(1.),vec3(.58,.46,.30),smoothstep(.55,.76,c)*smoothstep(.9,2.8,P.y));}
else if(N.y<0.){vec2 d=abs(fract(P.xz/.6)-.5);float joint=smoothstep(.465,.49,max(d.x,d.y)),n=gh(floor(P.xz/.6));te.rgb*=(.8+.34*n)*(1.-.62*joint);if(n>.88)te.rgb*=mix(vec3(1.),vec3(.52,.38,.2),smoothstep(.45,.65,grain(P.xz*3.5)));}
else{float c=grain(q*.8)*.65+grain(q*2.9)*.35;te.rgb*=1.-.55*smoothstep(.56,.8,c);}}
#endif
vec4 t=texture2D(uLm,l);vec3 L=t.rgb*t.rgb*uM;
#ifdef VACILLE
float va=texture2D(uLv,l).r;L+=vec3(1.,.95,.8)*(va*va*uM*uFl);
#endif
L*=pa(P.xz)*uTn;vec3 N1=bosse(N0,uq,g1,g2,1.25);vec3 hau=vec3(.28,.9,.33);float a0=.62+.38*dot(N0,hau),a1=.62+.38*dot(N1,hau);float rel=clamp((a1+.1)/(a0+.1),.4,1.75)*(.7+.3*max(0.,dot(N1,Ve))/max(.3,dot(N0,Ve)));vec3 c=te.rgb*(L*rel+uAm*uTn*(.6+.4*N1.y)+torches(P,N1)+feux(P,N1));
#ifdef LISSE
vec3 Nr=normalize(mix(N0,N1,.16)),R=reflect(-Ve,Nr);if(R.y>.02){float h=(uH-P.y)/R.y;vec2 q=(P.xz+R.xz*h-uA.xy)*uA.zw;vec3 e=texture2D(uPl,q).rgb;float fr=.045+.75*pow(1.-max(dot(N0,Ve),0.),4.);c+=e*e*uTn*uGl*fr*exp(-h*.09)*(.35+.65*smoothstep(.02,.3,te.g))*smoothstep(0.,.15,max(L.r,L.g));}
#endif
gl_FragColor=vec4(c*uK,1.);
` + FIN + '}';
const VI = `attribute float ao;attribute vec4 iQ;attribute vec4 iP;attribute vec4 iU;attribute vec4 iC;uniform vec3 uC;varying vec2 u,l;varying vec3 P,N,Lu;
#include <common>
#include <fog_pars_vertex>
vec3 to(vec3 v){return v+2.*cross(iQ.xyz,cross(iQ.xyz,v)+iQ.w*v);}uniform float uFl;uniform vec4 uPa[3];${ILOT}float pa(vec2 p){float k=ilot(p);for(int i=0;i<3;i++)k*=1.-uPa[i].w*smoothstep(uPa[i].z+3.,uPa[i].z,distance(p,uPa[i].xy));return k;}
void main(){u=uv;l=vec2(ao,0.);P=to((position-uC)*iP.w)+iP.xyz;N=normalize(to(normal));vec3 a=iU.rgb+vec3(1.,.95,.8)*iU.a*uFl,b=iC.rgb+vec3(1.,.95,.8)*iC.a*uFl;Lu=(N.y>0.?mix(b,a,N.y):b*(1.+.45*N.y))*(.12+.88*ao)*pa(P.xz);vec4 mvPosition=viewMatrix*vec4(P,1.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`;
const FI = ENTETE + GRAIN + `varying vec3 Lu;void main(){vec4 te=texture2D(map,u);
#ifdef DECOUPE
if(te.a<.5)discard;
#endif

#ifdef BACK
te.rgb*=1.+(texture2D(nor,u*4.3).x-.5)*.5+(grain(mat2(.8,.6,-.6,.8)*vec2(P.x-P.z,P.y)*9.)-.5)*.22;
#endif
{float lo=distance(cameraPosition,P);if(lo<8.){vec2 px=vec2(1.6)/vec2(textureSize(nor,0));float cu=texture2D(nor,u+vec2(px.x,0.)).x-texture2D(nor,u-vec2(px.x,0.)).x+texture2D(nor,u+vec2(0.,px.y)).y-texture2D(nor,u-vec2(0.,px.y)).y;te.rgb*=mix(1.,clamp(1.+cu*1.4,.4,1.5),smoothstep(8.,4.5,lo));}}
vec3 N0=normalize(N);
#ifdef DOUBLE
if(!gl_FrontFacing)N0=-N0;
#endif
vec3 N1=relief(N0,u,1.7),Ve=normalize(cameraPosition-P),hau=vec3(.28,.9,.33);float rel=clamp((.72+.38*dot(N1,hau))/(.72+.38*dot(N0,hau)),.45,1.7);vec3 c=te.rgb*(Lu*uTn*rel+uAm*uTn*(.6+.4*N1.y)+torches(P,N1)+feux(P,N1));c+=Lu*.10*pow(max(0.,dot(N1,normalize(hau+Ve))),24.);gl_FragColor=vec4(c*uK,1.);
` + FIN + '}';
const LISSES = { lino: .55, damier: .8, parquet: .75, carrelage: .35, cantine: .5, bassin: .9, resine: .62, clinique: .22, inox: .3 };
/** les grandes surfaces unies, où l'on voyait la photo se répéter */
const UNIS = new Set('beton betonsol brique platre peint pierre plafond papier mureco murabime roche terre'.split(' '));
const T_ = {}, matiere = async m => T_[m] ||= (async () => { const [d, n] = await Promise.all([tex(`t_${m}_d.webp`, true, true), tex(`t_${m}_n.webp`, false, true)]); return { d, n }; })();
let blanc; const toile = (w, h, f, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; t.flipY = false; return t; };
export const NIVEAUX = {}, cours = {}, CLARTE = {};
/** la salle de vote et la sandbox partagent la même brume, qui change à l'approche de la porte : jamais remplacée, donc jamais d'à-coup */
export const BRUME = new T.FogExp2('#120b06', .03);
/** la boule qui contient toutes les poses d'un objet : quand elle est hors du champ, rien n'est dessiné */
function englober(p, c, iP) { let r = 0; for (let i = 0; i < p.count; i++) r = Math.max(r, Math.hypot(p.getX(i) - c[0], p.getY(i) - c[1], p.getZ(i) - c[2])); const b = new T.Box3(), v = new T.Vector3(); let e = 0; for (let i = 0; i < iP.count; i++) { b.expandByPoint(v.set(iP.getX(i), iP.getY(i), iP.getZ(i))); e = Math.max(e, r * iP.getW(i)); } const s = b.getBoundingSphere(new T.Sphere()); s.radius += e + .02; return s; }
/** charge un niveau une seule fois ; il reste caché tant qu'on n'y va pas */
export function chargerNiveau(nom, S) { return cours[nom] ||= (AILLEURS[nom] || construire)(nom, S); }
/** les cartes qui ont leur propre fabrication */
export const AILLEURS = {};
/** la table d'opération, plus large, plus longue et plus basse que celle du fichier : le plateau s'élargit, la colonne se raccourcit, et ce qu'on touche suit ce qu'on voit */
function agrandirTable(m, A) {
  const [x, y, z, l, p] = m.pts.table, kx = BLOC.tl / l, kz = BLOC.tp / p, d = y - BLOC.ty; for (const i of [0, 1]) { const P = A('Ptableop' + i, Float32Array); for (let k = 0; k < P.length; k += 3) { const h = P[k + 1]; if (h > .72) { P[k] *= kx; P[k + 1] = h - d; P[k + 2] *= kz; } else { P[k] *= 1.2; P[k + 2] *= 1.12; if (h > .1) P[k + 1] = .1 + (h - .1) * (.62 - d) / .62; } } }
  const B = A('b', Float32Array); for (let k = 0; k < B.length; k += 7) { if (Math.abs(B[k] - x) > .02 || Math.abs(B[k + 2] - z) > .02) continue; if (Math.abs(B[k + 3] - l) < .01) { B[k + 1] -= d; B[k + 3] = BLOC.tl; B[k + 5] = BLOC.tp; } else if (B[k + 1] > .3) { B[k + 1] -= d / 2; B[k + 4] -= d / 2; } } m.pts.table = [x, BLOC.ty, z, BLOC.tl, BLOC.tp];
}
async function construire(nom, S) {
  const [m, b, lm, pl, at, lv] = await Promise.all([desc(nom + '.json'), donnees(nom + '.bin'), tex(nom + '_l.webp', false), tex(nom + '_p.webp', true), desc(nom + '.json').then(j => j.dec ? tex(nom + '_a.webp', true) : null), desc(nom + '.json').then(j => j.fl ? tex(nom + '_v.webp', false) : null)]); if (lv) { lv.format = T.RedFormat; lv.minFilter = lv.magFilter = T.LinearFilter; lv.generateMipmaps = false; lv.flipY = false; lv.colorSpace = T.NoColorSpace; lv.anisotropy = 1; }
  const A = (k, C) => new C(b, m.ent[k][0], m.ent[k][1]), G = new T.Group(); if (nom === 'bloc') agrandirTable(m, A); lm.minFilter = lm.magFilter = T.LinearFilter; lm.generateMipmaps = false; lm.flipY = false; lm.colorSpace = T.NoColorSpace; pl.minFilter = T.LinearMipmapLinearFilter;
  const nui = NUITS[nom], IL = nui ? { ILOTS: 1 } : {}, BK = nom === 'couloirs' ? { BACK: 1 } : {}; if (nui) { m.brume = ['#13100a', .042]; m.sombre = m.sombre.map(v => v * .30); }
  const vif = VIVANTS.has(nom), uK = { value: 1 }, com = o => ({ ...T.UniformsUtils.clone(T.UniformsLib.fog), uIl, uLm: { value: lm }, uLv: { value: lv }, uPl: { value: pl }, uM: { value: m.M }, uK, uFl, uTe, uTn, uTp, uTd, uPa, ...(vif ? { uFp: FEUX.p, uFc: FEUX.c, uNo: NOIR } : {}), uAm: { value: new T.Vector3(...(m.sombre || [.02, .02, .02])) }, uH: { value: m.H }, uA: { value: new T.Vector4(m.pl[0], m.pl[1], 1 / (m.pl[2] - m.pl[0]), 1 / (m.pl[3] - m.pl[1])) }, uGl: { value: 0 }, ...o });
  // coque : un seul maillage, une matière par lot
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(A('p', Float32Array), 3)); g.setAttribute('normal', new T.BufferAttribute(A('n', Int8Array), 4, true)); g.setAttribute('uv', new T.BufferAttribute(A('u', Float32Array), 2)); g.setAttribute('uvl', new T.BufferAttribute(A('l', Uint16Array), 2, true)); g.setIndex(new T.BufferAttribute(A('i', m.ent.p[1] / 3 > 65535 ? Uint32Array : Uint16Array), 1));
  const solide = async mt => { const cx = CREUX[mt], [{ d: map, n: nor }, hau] = await Promise.all([matiere(mt), cx ? creux(mt) : null]), gl = LISSES[mt] || 0; return new T.ShaderMaterial({ fog: true, defines: { ...IL, ...BK, ...(vif ? { FEUX: 1 } : {}), ...(m.fl ? { VACILLE: 1 } : {}), ...(gl ? { LISSE: 1 } : {}), ...(UNIS.has(mt) ? { VARIE: 1 } : {}), ...(SENS[mt] ? { SENS: SENS[mt] } : {}), ...(cx ? { CREUX: cx.toFixed(4), PAS: cx > .03 ? 10 : cx > .012 ? 8 : 6 } : {}) }, uniforms: com({ ...(cx ? { hau: { value: hau }, uRe: PROFOND } : {}), map: { value: map }, nor: { value: nor }, uGl: { value: gl }, uTi: { value: new T.Vector3(...(m.teintes?.[mt] || [1, 1, 1])) }, uH: { value: m.hauts?.[mt] || m.H } }), vertexShader: VS, fragmentShader: FS }); };
  const mats = await Promise.all(m.lots.map(async ([mt, d, n], i) => {
    g.addGroup(d, n, i); if (mt === 'neon') return new T.ShaderMaterial({ fog: true, defines: { ...IL, ...(vif ? { FEUX: 1 } : {}) }, uniforms: com({ map: { value: toile(64, 32, (x, w, h) => { x.fillStyle = '#cfcab8'; x.fillRect(0, 0, w, h); for (const y of [6, 16, 26]) { const q = x.createLinearGradient(0, y - 5, 0, y + 5); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.5, '#fff'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(2, y - 5, w - 4, 10); } }) }, nor: { value: null } }), vertexShader: VS, fragmentShader: ENTETE + `void main(){vec3 c=texture2D(map,fract(u)).rgb;float f=u.x>1.5?uFl:1.;float q_=pa(P.xz);gl_FragColor=vec4(c*c*2.3*uTn*uK*f*(.012+.988*q_*q_)*vec3(${(m.neon || [1, .95, .78]).map(q => q.toFixed(3)).join()})+.02*q_+.004,1.);\n` + FIN + '}' });
    if (mt === 'decal') return new T.ShaderMaterial({ fog: true, transparent: true, defines: { ...IL, ...(vif ? { FEUX: 1 } : {}) }, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: com({ map: { value: at } }), vertexShader: VS, fragmentShader: ENTETE + 'void main(){vec4 te=texture2D(map,u);if(te.a<.02)discard;vec4 t=texture2D(uLm,l);' + (m.fl ? 'float va=texture2D(uLv,l).r;' : 'float va=0.;') + 'gl_FragColor=vec4(te.rgb*(uAm+torches(P,normalize(N))+feux(P,normalize(N))+(t.rgb*t.rgb*uM+vec3(1.,.95,.8)*va*va*uM*uFl)*pa(P.xz)*uTn)*uK,te.a);\n' + FIN + '}' });
    if (mt === 'vitre') return new T.ShaderMaterial({ fog: true, uniforms: com({}), vertexShader: VS, fragmentShader: ENTETE + 'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}void main(){vec2 q=u;float v=q.y;vec3 c=mix(vec3(.10,.17,.27),vec3(.018,.035,.06),smoothstep(0.,1.,v));c+=vec3(.25,.33,.42)*exp(-7.*length((q-vec2(.68,.27))*vec2(1.,1.2)))*.5;float g=step(.985,h(floor(q*vec2(70.,24.)+vec2(0.,-uTe*7.))))*.09;gl_FragColor=vec4((c+g)*1.6,1.);\n' + FIN + '}' });
    return solide(mt);
  })); const coque = new T.Mesh(g, mats); coque.frustumCulled = false; coque.matrixAutoUpdate = false; G.add(coque);
  if (FAISCEAUX[nom]) G.add(faisceaux(nom, m.lampes, com({}), ILOT));
  if (BK.BACK) await detailler(G, g, m, solide);
  // profondeur d'abord : les murs cachés ne coûtent plus rien
  { const pg = new T.BufferGeometry(); pg.setAttribute('position', g.attributes.position); pg.setIndex(g.index); pg.setDrawRange(0, m.lots.filter(l => l[0] !== 'decal').reduce((a, l) => a + l[2], 0)); const pp = new T.Mesh(pg, new T.ShaderMaterial({ colorWrite: false, vertexShader: 'invariant gl_Position;void main(){vec4 w=modelMatrix*vec4(position,1.);vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;}', fragmentShader: 'void main(){gl_FragColor=vec4(1.);}' })); pp.frustumCulled = false; pp.matrixAutoUpdate = false; pp.renderOrder = -20; G.add(pp); }
  // objets répétés
  await Promise.all(m.mods.map(async o => {
    const parts = o.x ? await Promise.all(o.x.map(async (mt, q) => { const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(A(`P${o.m}${q}`, Float32Array), 3)); geo.setAttribute('normal', new T.BufferAttribute(A(`N${o.m}${q}`, Int8Array), 4, true)); geo.setAttribute('uv', new T.BufferAttribute(A(`U${o.m}${q}`, Float32Array), 2)); geo.setIndex(new T.BufferAttribute(A(`X${o.m}${q}`, Uint16Array), 1)); const t = await matiere(mt); return { geo, d: t.d, n: t.n }; })) : await objet(o.m);
    const I = A('I' + o.m, Float32Array), n = o.n, q = (k, w) => { const a = new Float32Array(n * 4); for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) a[i * 4 + j] = I[i * 16 + (w[j])]; return new T.InstancedBufferAttribute(a, 4); }, iP = q(0, [0, 1, 2, 7]), iQ = q(0, [3, 4, 5, 6]), iU = q(0, [8, 9, 10, 14]), iC = q(0, [11, 12, 13, 15]);
    parts.forEach((p, i) => { const e = new T.InstancedBufferGeometry(); for (const k in p.geo.attributes) e.setAttribute(k, p.geo.attributes[k]); e.setIndex(p.geo.index); e.setAttribute('ao', new T.BufferAttribute(A(o.ao[i], Uint8Array), 1, true)); e.setAttribute('iP', iP); e.setAttribute('iQ', iQ); e.setAttribute('iU', iU); e.setAttribute('iC', iC); e.instanceCount = n; const M = new T.Mesh(e, new T.ShaderMaterial({ fog: true, side: o.x ? T.DoubleSide : p.a ? T.DoubleSide : T.FrontSide, defines: { ...IL, ...BK, ...(vif ? { FEUX: 1 } : {}), ...(p.a ? { DECOUPE: 1 } : {}), ...(o.x || p.a ? { DOUBLE: 1 } : {}) }, uniforms: com({ map: { value: p.d }, nor: { value: p.n || (blanc ||= toile(4, 4, x => { x.fillStyle = '#8080ff'; x.fillRect(0, 0, 4, 4); }, 1)) }, uC: { value: new T.Vector3(...o.c) } }), vertexShader: VI, fragmentShader: FI })); e.boundingSphere = englober(p.geo.attributes.position, o.c, iP); M.matrixAutoUpdate = false; M.nom = o.m; G.add(M); });
  }));
  // eau du bassin
  if (m.eau) { const [x0, z0, x1, z1, y] = m.eau, w = new T.Mesh(new T.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2), new T.ShaderMaterial({ fog: true, transparent: true, depthWrite: false, uniforms: com({ map: { value: null } }), vertexShader: VS, fragmentShader: ENTETE + 'void main(){vec2 q=P.xz*1.7;vec2 d=vec2(sin(q.x*2.1+uTe*1.1)+sin(q.y*3.7-uTe*1.5)*.6+sin((q.x+q.y)*5.1+uTe*2.3)*.3,cos(q.y*2.3+uTe*.9)+cos(q.x*3.3+uTe*1.3)*.6+cos((q.x-q.y)*4.7-uTe*2.)*.3)*.035;vec3 n=normalize(vec3(d.x,1.,d.y)),V=normalize(cameraPosition-P),R=reflect(-V,n);R.y=abs(R.y)+.02;float h=(uH-P.y)/R.y;vec3 e=texture2D(uPl,(P.xz+R.xz*h-uA.xy)*uA.zw).rgb;float f=.05+.85*pow(1.-max(dot(n,V),0.),4.);vec3 c=vec3(.10,.30,.30)*.5+(e*e*1.5+vec3(.05,.08,.08))*f;gl_FragColor=vec4(c*uK,.42+.45*f);\n' + FIN + '}' })); w.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); w.renderOrder = 4; G.add(w); }
  if (m.pts.cuves) poserCuves(G, m.pts.cuves, uTe, uK); if (m.pts.leds) poserVoyants(G, m.pts.leds, uTe);
  // collisions
  const av = lieu.v; ouvrirLieu(nom); aller(nom); { const B = A('b', Float32Array); for (let i = 0; i < B.length; i += 7) boite(B[i], B[i + 1], B[i + 2], B[i + 3], B[i + 4], B[i + 5], B[i + 6], B[i + 1] + B[i + 4] < .03 ? { sol: 1 } : {}); const C = A('c', Float32Array); for (let i = 0; i < C.length; i += 5) cyl(C[i], C[i + 1], C[i + 2], C[i + 3], C[i + 4]); } aller(av);
  // lumière ambiante mesurée sur une grille : sert à éclairer singes et monstres
  const so = m.sondes, Q = so && A('s', Uint8Array), lum = new T.Color(); const lumiere = (x, z) => { if (!so) return lum.setRGB(1, 1, 1); const i = Math.max(0, Math.min(so[3] - 1, Math.round((x - so[0]) / so[2]))), j = Math.max(0, Math.min(so[4] - 1, Math.round((z - so[1]) / so[2]))), k = (j * so[3] + i) * 4, f = v => v * v / 65025 * m.M; const fl = f(Q[k + 3]) * uFl.value; lum.setRGB(f(Q[k]) + fl, f(Q[k + 1]) + fl * .95, f(Q[k + 2]) + fl * .8).multiply(uTn.value); if (nui) lum.multiplyScalar(ilot(x, z)); /* le noir d'une panne éteint les lampes, pas les feux */ if (uPa.value.some(p => p.w)) lum.multiplyScalar(1 - .97 * eteint(x, z)); if (VIVANTS.has(nom)) for (let e = 0; e < 3; e++) { const q = FEUX.p.value[e], c = FEUX.c.value[e], d2 = (x - q.x) ** 2 + (z - q.z) ** 2 + 1, d = Math.sqrt(d2); if (d < q.w) { const w = (1 - d / q.w) ** 2 * .55 / (1 + d2 * .12); lum.r += c.r * w; lum.g += c.g * w; lum.b += c.b * w; } } if (NOIR.value.w > 0 && nom === 'planque') { const n = NOIR.value, d = Math.hypot(x - n.x, (z - n.z) * .55) / n.w, u = Math.min(1, Math.max(0, (d - .12) / .88)); lum.multiplyScalar(u * u * (3 - 2 * u)); } return lum; };
  /* de part et d'autre de la porte, chacun sa mesure ; juste au passage, un mélange des deux */
  if (lieuDe(nom) === 'planque') CLARTE[nom] = lumiere; const c0 = new T.Color(), clarte = lieuDe(nom) !== 'planque' ? lumiere : (x, z) => { const a = CLARTE.planque, b = CLARTE.bac; if (!a || !b) return (a || b || CLARTE.bloc)(x, z); /* la salle d'opération, et le pas de sa porte */ if (CLARTE.bloc && z > BLOC.z - .7 && dansBloc(x, Math.max(z, BLOC.z + .01))) { const u = Math.min(1, Math.max(0, (z - BLOC.z + .7) / 1.4)); if (u >= 1 || Math.abs(x - BLOC.x) > 1.6) return z > BLOC.z ? CLARTE.bloc(x, z) : b(x, z); c0.copy(b(x, BLOC.z - .8)); return c0.lerp(CLARTE.bloc(x, BLOC.z + .8), u); } const k = Math.min(1, Math.max(0, (PORTE.x + .7 - x) / 1.4)); if (!k || Math.abs(z - PORTE.z) > 2) return x < PORTE.x ? b(x, z) : a(x, z); if (k === 1) return b(x, z); c0.copy(a(PORTE.x + .7, PORTE.z)); return c0.lerp(b(PORTE.x - .8, PORTE.z), k); };
  G.visible = false; S.add(G); const lampes = m.lampes.map(l => ({ x: l[0], y: l[1], z: l[2], c: new T.Color(l[3], l[4], l[5]).multiplyScalar(nui ? ilot(l[0], l[2]) : 1), r: 8, fl: l[6] })); return NIVEAUX[nom] = { nom, groupe: G, lampes, pts: m.pts, meta: m, lumiere: clarte, ...(lieuDe(nom) === 'planque' ? { fog: BRUME } : {}), k: uK, temps: uTe, coque, plaf: { t: pl, a: new T.Vector4(m.pl[0], m.pl[1], 1 / (m.pl[2] - m.pl[0]), 1 / (m.pl[3] - m.pl[1])), h: m.H }, dec: m.lots.findIndex(l => l[0] === 'decal') };
}
/** envoie textures et programmes à la carte graphique pendant l'écran noir : aucun à-coup à l'arrivée */
export async function prechauffer(k, R, cam, S, doux) { const n = NIVEAUX[k]; if (!n) return; n.libre = 0; const v = n.groupe.visible; n.groupe.visible = true; const l = new Set(); textures(n.groupe, t => l.add(t)); let i = 0; for (const t of l) { try { R.initTexture(t); } catch (e) { } if (doux) await new Promise(f => setTimeout(f, 24)); else if (++i % 5 === 0) await new Promise(f => setTimeout(f)); } try { await Promise.race([R.compileAsync(n.groupe, cam, S), new Promise(f => setTimeout(f, 3500))]); } catch (e) { } n.groupe.visible = v; }
/** rend la mémoire graphique d'un niveau qu'on quitte ; tout se recharge seul au retour */
export function liberer(sauf) { const reste = k => k === sauf || k === 'planque' || (k === 'bac' || k === 'bloc') && lieuDe(sauf) === 'planque'; for (const k in NIVEAUX) { if (reste(k) || NIVEAUX[k].libre) continue; NIVEAUX[k].libre = 1; const garde = new Set(); for (const q in NIVEAUX) if (reste(q)) textures(NIVEAUX[q].groupe, t => garde.add(t)); textures(NIVEAUX[k].groupe, t => garde.has(t) || t.dispose()); } if (NIVEAUX[sauf]) NIVEAUX[sauf].libre = 0; }
const textures = (g, f) => g.traverse(o => { for (const m of o.material ? Array.isArray(o.material) ? o.material : [o.material] : []) for (const k in m.uniforms || {}) { const v = m.uniforms[k].value; if (v?.isTexture) f(v); } });
/** grésillement des néons malades ; peur : 0 à 1 quand le monstre approche */
/** peur (0 à 1) : un monstre est tout près, tout vacille, lampes de poche comprises (jamais plus de trois fois par seconde) ; oeil : c'est un monstre qui regarde. Rend 1 quand la lumière vient de tomber */
/* clair : les modes entre joueurs et DARKMONKEY sont plus lumineux que l'Histoire */
let coup = 0, repos = 0; export function majNiveau(n, t, dt, peur = 0, oeil = 0, clair = 0) { let tombe = 0; const nu = NUITS[n.nom]; if (nu) uIl.value.set(clair ? .55 : oeil ? .30 : nu[0], clair ? 1 : oeil ? .80 : nu[1]); if (n.fog) { n.fog.density = n.meta.brume[1] * (clair ? .5 : 1); } uTe.value = t; const f = Math.sin(t * 31) * Math.sin(t * 7.1) * Math.sin(t * 2.3); uFl.value = f > .18 ? .12 : f < -.5 ? .5 : 1; if (coup > 0) coup -= dt; else if ((repos -= dt) < 0 && peur > .35 && Math.random() < dt * peur * (nu ? 6 : 3.5)) { coup = .05 + Math.random() * (nu ? .26 : .16); repos = .34; tombe = 1; } const v = coup > 0 ? (nu ? .08 : .28) : 1 - (nu ? .45 : .3) * peur; n.k.value += (v - n.k.value) * Math.min(1, dt * (coup > 0 ? 40 : 14)); return tombe; }
