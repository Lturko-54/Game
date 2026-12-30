// Hard Monkey — le relief en profondeur des murs, des sols et des plafonds : les joints se creusent, les pierres et les briques ressortent
import * as T from './lib/three.module.js';
import { tex } from './charge.js';
/** les creux et les bosses des murs et des sols : profondeur en mètres. Les images t_*_h.webp viennent de outils/hauteurs.py ; on creuse derrière la surface, donc rien de ce qui est posé dessus (sang, affiches, boutons) n'est caché */
export const CREUX = { pierre: .065, brique: .038, terre: .05, beton: .022, betonsol: .018, murabime: .036, mureco: .024, dalle: .045, carrelage: .017, faience: .011, dallefaux: .022, plafond: .012, papier: .010, platre: .014, peint: .008, parquet: .012, bois: .022, moquette: .016, bassin: .011, cantine: .014, clinique: .010, escal: .018, bardage: .045, larmee: .009, tapisr: .014, ecorce: .042, falaise: .13, chaume: .035, mousse: .03, rouille: .010, tole: .010 };
/** le sens des images de relief : la plupart ont le vert vers le haut ; beton, betonsol, carrelage et mureco ont été refaites */
export const SENS = { pierre: 'vec2(-1.,1.)', ...Object.fromEntries('brique terre murabime dalle faience plafond platre peint parquet bois moquette damier cantine clinique escal bardage tapisr larmee ecorce falaise chaume mousse rouille'.split(' ').map(k => [k, 'vec2(1.,-1.)'])) };
/** 1 : relief en profondeur ; 0 : éteint (pour comparer) */
export const PROFOND = { value: 1 };
export const H_ = {}, creux = m => H_[m] ||= tex(`t_${m}_h.webp`, false, true).then(t => { t.format = T.RedFormat; t.anisotropy = 1; return t; });
/** GLSL : suit le regard derrière la surface jusqu'à la bosse qu'il rencontre (PAS sondes, CREUX mètres). q : l'endroit de l'image à lire ; cav : l'ombre des creux et celle que les bosses jettent sous la lumière du plafond. Au-delà de onze mètres, seule l'ombre reste */
export const CREUSER = `uniform sampler2D hau;uniform float uRe;float cr(vec2 q,float l){return textureLod(hau,q,l).r;}
void fouiller(vec3 P_,vec3 N0,vec3 Ve,vec2 u,vec2 g1,vec2 g2,float fo,inout vec2 uq,inout float cav){float lo=distance(cameraPosition,P_),pr=uRe*fo*smoothstep(11.,6.,lo);vec3 p1=dFdx(P_),p2=dFdy(P_),q1=cross(p2,N0),q2=cross(N0,p1);float de=dot(p1,q1);de=abs(de)<1e-14?1e-14:de;vec3 gu=(q1*g1.x+q2*g2.x)/de,gv=(q1*g1.y+q2*g2.y)/de;float lod=max(0.,.5*log2(max(max(dot(g1,g1),dot(g2,g2))*262144.,1e-6))),H=cr(u,lod);
if(pr>0.){float nv=max(dot(N0,Ve),0.);vec3 la=(N0*nv-Ve)/max(nv,.24);vec2 ds=vec2(dot(gu,la),dot(gv,la))*CREUX*pr;float pas=1./float(PAS),z=0.,h=1.-H,a=h;for(int i=0;i<PAS;i++){if(z>=h)break;a=h-z;z+=pas;h=1.-cr(u+ds*z,lod);}float b=z-h;z-=pas*clamp(b/max(a+b,1e-4),0.,1.);uq=u+ds*max(z,0.);H=cr(uq,lod);}
vec3 lu=vec3(.28,.9,.33);lu-=N0*dot(N0,lu);vec2 dl=vec2(dot(gu,lu),dot(gv,lu))*CREUX;float om=max(cr(uq+dl*.7,lod)-H-.12,cr(uq+dl*1.8,lod)-H-.3);cav=mix(1.,(.70+.62*H)*(1.-.75*clamp(om*1.6,0.,1.)),uRe*fo*clamp(CREUX*50.,.4,1.));}`;
/** en casque, si les images tombent sous 80 % de la cadence pendant huit secondes, le relief s'éteint en douceur ; si cela n'y change rien, il n'y était pour rien : il revient et on n'y touche plus */
const V_ = { t: 0, n: 0, bas: 0, etat: 0 };
export function veillerRelief(dt, xr, hz = 72) {
  if (!xr) { Object.assign(V_, { t: 0, n: 0, bas: 0, etat: 0 }); PROFOND.value = 1; return; }
  const but = V_.etat === 1 || V_.etat === 3 ? 0 : 1; PROFOND.value += Math.max(-dt, Math.min(dt, but - PROFOND.value)); V_.t += dt; V_.n++; if (V_.t < 4) return;
  const lent = V_.n / V_.t < hz * .8; V_.t = V_.n = 0; V_.bas = lent ? V_.bas + 1 : 0;
  if (V_.etat === 0 && V_.bas >= 2) { V_.etat = 1; V_.bas = 0; } else if (V_.etat === 1 && V_.bas >= 2) V_.etat = 2; else if (V_.etat === 1 && !lent) V_.etat = 3;
}
