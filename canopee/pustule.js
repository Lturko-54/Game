// Hard Monkey — les pustules de Morvan : sculptées d'un seul tenant avec la peau qui les porte ; elles battent, luisent, et laissent un cratère de membrane déchirée
import * as T from './lib/three.module.js';
import { desc, donnees, tex } from './charge.js';
import { LUMIERE } from './chair.js';
import { LUM } from './niveau.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), uT = { value: 0 }, uFl = { value: 0 }, m0 = new T.Matrix4(), q0 = new T.Quaternion(), q1 = new T.Quaternion(), Y = V(0, 1, 0), un = V(1, 1, 1);
let L = null, pret = 0;
async function modele(S, nom, n, vif) {
  const [m, b, d, no, o] = await Promise.all([desc(nom + '.json'), donnees(nom + '.bin'), tex(nom + '_d.webp'), tex(nom + '_n.webp', false), tex(nom + '_o.webp', false)]), e = m.ent, g = new T.BufferGeometry(), A = (k, C) => new C(b, e[k][0], e[k][1]);
  g.setAttribute('position', new T.BufferAttribute(A('p', Float32Array), 3)); g.setAttribute('normal', new T.BufferAttribute(A('n', Int8Array), 4, true)); g.setAttribute('uv', new T.BufferAttribute(A('u', Float32Array), 2)); g.setIndex(new T.BufferAttribute(A('i', Uint16Array), 1));
  const a = new T.InstancedBufferAttribute(new Float32Array(n * 2), 2); a.setUsage(T.DynamicDrawUsage); g.setAttribute('aPc', a);
  const t = new T.MeshStandardMaterial({ map: d, normalMap: no, normalScale: new T.Vector2(1.2, 1.2), roughness: 1, metalness: 0, envMapIntensity: .8 }); t.onBeforeCompile = q => {
    Object.assign(q.uniforms, { uT, uFl, uOr: { value: o }, uTp: LUM.uTp, uTd: LUM.uTd });
    /* la peau du bord suit l'arrondi du corps ; les cloques gonflent et retombent, chacune à son heure */ q.vertexShader = 'attribute vec2 aPc;uniform float uT;varying vec3 vMo,vL;varying float vB;\n' + q.vertexShader.replace('#include <begin_vertex>', `vec3 transformed=position;vL=position;float ha=smoothstep(.10,.42,position.y);vB=.5+.5*sin(uT*2.5+aPc.x+position.x*2.1+position.z*1.6);
transformed+=normal.xyz*ha*(${vif ? '.012+.040*vB+.010*sin(uT*8.+position.x*11.+position.z*9.+aPc.x)' : '.008*sin(uT*3.+position.x*9.)'});transformed.y-=aPc.y*dot(position.xz,position.xz);`).replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvMo=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;');
    q.fragmentShader = LUMIERE + 'uniform sampler2D uOr;uniform float uFl;varying vec3 vL;varying float vB;\n' + q.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
float lue=clamp((1.-diffuseColor.a)*1.25,0.,1.),ray=length(vL.xz);vec3 or_=texture2D(uOr,vMapUv).rgb;if(ray>1.02+.13*sin(atan(vL.x,vL.z)*7.+vL.x*5.)+.06*sin(vL.z*23.))discard;diffuseColor=vec4(diffuseColor.rgb*.74,1.);
/* à contre-jour la membrane laisse passer le rouge et l'ambre */ float fr=pow(1.-clamp(dot(normalize(vNormal),normalize(vViewPosition)),0.,1.),2.4);diffuseColor.rgb+=vec3(.34,.13,.05)*fr*smoothstep(.12,.45,vL.y);`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=or_.r;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vec3(.75,1.15,.35)*lue*(.35+.55*vB+uFl*1.8);').replace('#include <opaque_fragment>', 'outgoingLight+=diffuseColor.rgb*torcheZ(vMo,inverseTransformDirection(normal,viewMatrix));\n#include <opaque_fragment>');
  }; t.customProgramCacheKey = () => 'pustule' + (vif ? 1 : 0); const M = new T.InstancedMesh(g, t, n); M.frustumCulled = false; M.visible = false; M.count = 0; M.instanceMatrix.setUsage(T.DynamicDrawUsage); S.add(M); return { M, a, t: [d, no, o] };
}
export async function batirPustules(S, n = 5) { if (L) return L; L = []; const [a, b] = await Promise.all([modele(S, 'pustule', n, 1), modele(S, 'pustulec', n, 0)]); L.push(a, b); pret = 1; return [...a.t, ...b.t]; }
/** poses : [{ p position, n direction, r rayon, vif 1 ou 0, co arrondi de la peau à cet endroit }] ou null */
export function majPustules(poses, temps, flash = 0) {
  if (!pret) return; if (!poses) { for (const l of L) l.M.visible = false; return; } uT.value = temps % 600; uFl.value = flash; const c = [0, 0];
  poses.forEach((o, i) => { if (!(o.r > 0)) return; const k = o.vif ? 0 : 1, l = L[k], j = c[k]++; q0.setFromUnitVectors(Y, o.n).multiply(q1.setFromAxisAngle(Y, i * 1.9)); m0.compose(o.p, q0, un.setScalar(o.r)); l.M.setMatrixAt(j, m0); l.a.array[j * 2] = i * 1.7 + .4; l.a.array[j * 2 + 1] = o.co; });
  L.forEach((l, k) => { l.M.count = c[k]; l.M.visible = c[k] > 0; l.M.instanceMatrix.needsUpdate = l.a.needsUpdate = true; });
}
