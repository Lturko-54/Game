// Hard Monkey — les faisceaux sous les lampes : un faux rai de lumière, sans calcul volumétrique. Un seul appel de dessin par carte
import * as T from './lib/three.module.js';

/** cartes : [force de la lumière, évasement au sol] */
export const FAISCEAUX = { couloirs: [.07, .45], complexe: [.055, .45], ecole: [.045, .45], planque: [.06, .55] };

/** lampes : [x, y, z, r, v, b, vacille, demi-largeur, demi-profondeur] ; u : les réglages de lumière de la carte (pannes, couleur, grésillement) */
export function faisceaux(nom, lampes, u, ilot) {
  const [force, ouvre] = FAISCEAUX[nom], l = lampes.filter(a => a[1] < 4), geo = new T.InstancedBufferGeometry();
  const c = new T.CylinderGeometry(1, 1, 1, 14, 1, true).translate(0, -.5, 0); geo.index = c.index; geo.setAttribute('position', c.attributes.position);
  const P = new Float32Array(l.length * 3), F = new Float32Array(l.length * 3), C = new Float32Array(l.length * 3);
  l.forEach(([x, y, z, r, v, b, va, hx = .1, hz = .1], i) => { P.set([x, y - .02, z], i * 3); F.set([Math.max(.05, hx), Math.max(.05, hz), va ? 1 : 0], i * 3); C.set([r, v, b], i * 3); });
  geo.setAttribute('aP', new T.InstancedBufferAttribute(P, 3)); geo.setAttribute('aF', new T.InstancedBufferAttribute(F, 3)); geo.setAttribute('aC', new T.InstancedBufferAttribute(C, 3)); geo.instanceCount = l.length;
  const mat = new T.ShaderMaterial({ fog: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { ...u, uForce: { value: force }, uOuvre: { value: ouvre } },
    vertexShader: `attribute vec3 aP,aF,aC;uniform float uOuvre,uFl,uTe;uniform vec3 uTn;uniform vec4 uPa[3];varying vec3 vC,vN,vP;varying float vH;
${ilot}
#include <fog_pars_vertex>
void main(){
  /* loin : le cône est replié, il ne coûte rien à l'écran */
  if(distance(cameraPosition.xz,aP.xz)>15.){gl_Position=vec4(2.,2.,2.,1.);return;}
  float h=-position.y,haut=min(aP.y,2.8);vec2 r=aF.xy+uOuvre*h;vec3 w=vec3(aP.x+position.x*r.x,aP.y-h*haut,aP.z+position.z*r.y);
  float k=ilot(aP.xz);for(int i=0;i<3;i++)k*=1.-uPa[i].w*smoothstep(uPa[i].z+3.,uPa[i].z,distance(aP.xz,uPa[i].xy));
  if(aF.z>.5)k*=uFl;
  vC=aC*uTn*k*(1.-smoothstep(10.,15.,distance(cameraPosition.xz,aP.xz)));vH=h;vP=w;vN=normalize(vec3(position.x/r.x,.0,position.z/r.y));
  vec4 mvPosition=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,
    fragmentShader: `uniform float uForce,uTe;varying vec3 vC,vN,vP;varying float vH;
#include <common>
#include <fog_pars_fragment>
void main(){
  vec3 d=cameraPosition-vP;float l=length(d),f=abs(dot(vN.xz,normalize(d.xz+1e-4)));
  /* bords fondus, plus faible vers le sol, et rien tout contre les yeux ; un grain de poussière qui descend */
  float a=uForce*f*f*(1.-vH)*(1.-.35*vH)*smoothstep(.35,1.8,l)*(.9+.1*sin(vP.y*9.+uTe*1.3+vP.x*7.+vP.z*5.));
  #ifdef USE_FOG
  a*=exp(-fogDensity*fogDensity*vFogDepth*vFogDepth);
  #endif
  gl_FragColor=vec4(vC*a,1.);
#include <colorspace_fragment>
}` });
  const m = new T.Mesh(geo, mat); m.frustumCulled = false; m.matrixAutoUpdate = false; m.renderOrder = 3; m.name = 'faisceaux'; return m;
}
