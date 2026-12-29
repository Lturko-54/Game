// Hard Monkey — les cuves du laboratoire : liquide qui luit, bulles, et ce qui flotte dedans
import * as T from './lib/three.module.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
/** le verre et son liquide : la forme et la matière, pour des maillages instanciés */
export function liquide(temps, k) {
  const U = { uTe: temps, uK: k }, g = new T.CylinderGeometry(.5, .5, 1.94, 30, 1, true).translate(0, 1.42, 0);
  const vs = 'varying vec3 P,N,L;varying vec2 u;varying float s;void main(){vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);P=w.xyz;L=position;N=normalize(mat3(instanceMatrix)*normal);u=uv;s=fract(instanceMatrix[3][0]*.37+instanceMatrix[3][2]*.71);gl_Position=projectionMatrix*viewMatrix*w;}';
  const liq = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.FrontSide, uniforms: U, vertexShader: vs, fragmentShader: 'uniform float uTe,uK;varying vec3 P,N,L;varying vec2 u;varying float s;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}void main(){vec3 V=normalize(cameraPosition-P);float f=1.-abs(dot(normalize(N),V));float b=0.;for(int i=0;i<3;i++){float e=9.+float(i)*7.;vec2 q=vec2(u.x*e*2.,L.y*e*.55-uTe*(.55+.25*float(i))-s*9.);vec2 c=floor(q),r=fract(q)-.5;float k=h(c+s*31.);if(k>.86)b+=smoothstep(.17,.05,length(r+vec2(sin(uTe*3.+k*40.)*.15,0.)))*.5;}float v=smoothstep(.45,1.2,L.y)*(1.-smoothstep(1.7,2.42,L.y));vec3 c=vec3(.05,.95,.36)*(.20+.55*v+.9*pow(f,2.2))+vec3(.5,1.,.7)*b+vec3(.6,1.,.8)*pow(f,7.)*.8;gl_FragColor=vec4(c*uK*.8,.42+.5*pow(f,1.6)+b*.3);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
  return { g, liq };
}
export function poserCuves(G, l, temps, k) {
  const vives = l.filter(c => c[3]);
  const { g, liq } = liquide(temps, k);
  const m = new T.InstancedMesh(g, liq, vives.length);
  const M = new T.Matrix4();
  vives.forEach(([x, z, k], i) => { m.setMatrixAt(i, M.makeTranslation(x, 0, z)); });
  CUV = { m, casse: new Set(), vu: true, l, n: l.map((c, i) => l.slice(0, i).filter(q => q[3]).length), v: l.map(c => c[3]), M: vives.map((_, i) => { const A = new T.Matrix4(); m.getMatrixAt(i, A); return A; }) }; m.renderOrder = 5; m.frustumCulled = false; m.matrixAutoUpdate = false; G.add(m);
}
/** la cuve i se vide ; tout se remet en place à la partie suivante */
let CUV = null; const NUL = new T.Matrix4().makeScale(0, 0, 0);
export function briserCuve(i) { if (!CUV?.v[i]) return; CUV.casse.add(i); CUV.m.setMatrixAt(CUV.n[i], NUL); CUV.m.instanceMatrix.needsUpdate = true; }
/** les Ratés de la vitrine : cachés quand l'histoire y met les siens */
export function sujets(v) { if (CUV) CUV.vu = !!v; }
export function remettreCuves() { if (!CUV) return; CUV.casse.clear(); CUV.M.forEach((A, i) => CUV.m.setMatrixAt(i, A)); CUV.m.instanceMatrix.needsUpdate = true; }
/** pour la vitrine : la liste des cuves, lesquelles sont cassées, et si elles sont à montrer */
export const etatCuves = () => CUV;
/** baies de serveurs : petits voyants qui clignotent */
export function poserVoyants(G, l, temps) { const n = l.length * 22, m = new T.InstancedMesh(new T.PlaneGeometry(.018, .011).rotateY(Math.PI / 2), new T.ShaderMaterial({ uniforms: { uTe: temps }, vertexShader: 'uniform float uTe;varying vec3 c;float h(float n){return fract(sin(n)*43758.5);}void main(){float s=float(gl_InstanceID),k=h(s*1.7);float a=step(.35,fract(uTe*(.4+2.5*h(s*3.1))+k));c=(k<.6?vec3(.1,1.,.35):k<.85?vec3(1.,.55,.08):vec3(1.,.08,.05))*(.12+1.6*a);gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 c;void main(){gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}' }), n), M = new T.Matrix4(); let i = 0; for (const [x, y, z] of l) for (let k = 0; k < 22; k++) m.setMatrixAt(i++, M.makeTranslation(x + .012, y + .18 + (k % 11) * .17, z + (k < 11 ? -.22 : .18) + .03 * ((k * 7) % 5))); m.frustumCulled = false; m.matrixAutoUpdate = false; G.add(m); }
