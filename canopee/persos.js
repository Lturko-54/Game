// La Canopée — zombies et singes en peau continue, démembrables ; armes
import * as T from './lib/three.module.js';
import { peau, objet, monter, tex } from './charge.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
/* ordre : 0 bassin 1 torse 2 tête 3 brasG 4 avant-brasG 5 brasD 6 avant-brasD 7 cuisseG 8 tibiaG 9 cuisseD 10 tibiaD (11, 12 : mains du singe) */
export const ENFANT = [null, null, null, 4, null, 6, null, 8, null, 10, null], PARENT = [-1, 0, 1, 1, 3, 1, 5, 0, 7, 0, 9];
export const SEG = [[-.05, .1, .17], [0, .44, .18], [.04, .2, .13], [0, -.25, .07], [0, -.42, .065], [0, -.25, .07], [0, -.42, .065], [0, -.4, .1], [0, -.46, .085], [0, -.4, .1], [0, -.46, .085]];
const NOMS = ['labo', 'village', 'femme', 'garde', 'morvan', 'singe'], NB = 13, LARG = NB * 3 + 3, HAUT = 96;
export const VARIANTES = [], DECS = [];
/** Une seule passe par personnage : les os sont dans une texture, un membre absent se referme en moignon */
export class Horde {
  async charger(scene) {
    this.d = new Float32Array(LARG * HAUT * 4); this.t = new T.DataTexture(this.d, LARG, HAUT, T.RGBAFormat, T.FloatType); this.l = [];
    const L = await Promise.all(NOMS.map(peau)); { const s = L[5], g = new T.InstancedBufferGeometry(), J = s.g.attributes.aOs, I = s.g.index.array, k = []; for (const a in s.g.attributes) g.setAttribute(a, s.g.attributes[a]); const ok = i => [4, 6, 11, 12].includes(J.getX(i)); for (let i = 0; i < I.length; i += 3) if (ok(I[i]) || ok(I[i + 1]) || ok(I[i + 2])) k.push(I[i], I[i + 1], I[i + 2]); g.setIndex(k); L.push({ ...s, g }); }
    L.forEach((s, v) => {
      VARIANTES[v] = s; DECS[v] = s.C.map((c, i) => i === 0 || i > 10 ? V(c.elements[12], c.elements[13], c.elements[14]) : V().setFromMatrixPosition(c).applyMatrix4(s.C[PARENT[i]].clone().invert())); const singe = v >= 5, ids = new T.InstancedBufferAttribute(new Float32Array(HAUT), 1), co = new T.InstancedBufferAttribute(new Float32Array(HAUT), 1); ids.setUsage(T.DynamicDrawUsage); co.setUsage(T.DynamicDrawUsage); s.g.setAttribute('aId', ids); s.g.setAttribute('aCouche', co); s.g.instanceCount = 0;
      const m = new T.MeshStandardMaterial({ map: s.t, bumpMap: s.t, bumpScale: singe ? 1.2 : 2.2, roughness: singe ? .82 : .7, metalness: 0, alphaTest: singe ? 0 : .5, side: singe ? T.FrontSide : T.DoubleSide, envMapIntensity: .6 });
      m.onBeforeCompile = q => {
        q.uniforms.uOs = { value: this.t }; q.uniforms.uSang = this.sang;
        q.vertexShader = `precision highp sampler2D;attribute vec3 aCol;attribute vec2 aOs;attribute float aPo,aId,aCouche;${singe ? 'attribute vec3 aPoing;' : ''}uniform highp sampler2D uOs;varying vec3 vCol;varying float vCoupe,vCouche;varying vec4 vInf;varying vec3 vRep;
vec4 lu(float x){return texelFetch(uOs,ivec2(int(x),int(aId)),0);}
mat4 os(float b){vec4 a=lu(b*3.),c=lu(b*3.+1.),d=lu(b*3.+2.);return mat4(a.x,c.x,d.x,0.,a.y,c.y,d.y,0.,a.z,c.z,d.z,0.,a.w,c.w,d.w,1.);}
bool la(float m,float b){return mod(floor(m/exp2(b)),2.)>.5;}
float par(float b){return b<.5?-1.:b<2.5?b-1.:b<3.5?1.:b<4.5?3.:b<5.5?1.:b<6.5?5.:b<7.5?0.:b<8.5?7.:b<9.5?0.:b<10.5?9.:b<11.5?4.:6.;}
` + q.vertexShader.replace('#include <beginnormal_vertex>', `vec4 inf=lu(39.),inf2=lu(40.);vInf=inf;vCol=aCol;vCouche=aCouche;float j0=aOs.x,j1=aOs.y,w0=aPo;vCoupe=0.;bool ici=la(inf.x,j0);if(!la(inf.x,j1))w0=1.;mat4 mo=os(j0);if(w0<.999)mo=mo*w0+os(j1)*(1.-w0);vec3 objectNormal=normalize(mat3(mo)*normal);`)
          .replace('#include <begin_vertex>', `vec3 pp=position;vRep=position;${singe ? 'pp=mix(position,aPoing,j0>11.5||j0>5.5&&j0<6.5?inf2.y:inf2.x);' : ''}vec3 transformed=(mo*vec4(pp,1.)).xyz;${singe ? 'transformed+=objectNormal*aCouche*.02*aCol.x*inf2.z-vec3(0.,1.,0.)*aCouche*aCouche*.009*aCol.x*inf2.z;' : ''}
if(!ici){vCoupe=1.;float r=inf.y;if(r<0.){r=j0;for(int k=0;k<4;k++){float p=par(r);if(p<0.||la(inf.x,p))break;r=p;}}transformed=vec3(lu(r*3.).w,lu(r*3.+1.).w,lu(r*3.+2.).w);if(inf.y>=0.)transformed=lu(41.).xyz;}`).replace('#include <morphtarget_vertex>', '');
        q.fragmentShader = `varying vec3 vCol;varying float vCoupe,vCouche;varying vec4 vInf;varying vec3 vRep;uniform vec3 uSang;float ha(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
` + q.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
${singe ? `float pel=vCol.x;vec2 g=vMapUv*1000.;vec2 gi=floor(g);float ht=ha(gi);vec2 gf=fract(g)-.5;if(vCouche>.01){if(pel<.12||vCoupe>.02)discard;if(ht*1.05<vCouche||length(gf)>.66-.5*vCouche)discard;}
vec3 poil=vec3(floor(vInf.z/65536.),mod(floor(vInf.z/256.),256.),mod(vInf.z,256.))/255.;poil*=poil;diffuseColor.rgb=mix(diffuseColor.rgb*.8,poil*(.3+.85*vCouche+.35*ht),smoothstep(.1,.45,pel))*vCol.y;if(vCol.z>.5)diffuseColor.rgb=texture2D(map,vMapUv).rgb;` : `diffuseColor.rgb*=vCol*2.6*(.85+.3*fract(vInf.z));`}
if(vCoupe>.01){float s=smoothstep(.04,.2,vCoupe);float gr=ha(floor(vRep.xz*180.)+floor(vRep.y*180.));vec3 ch=mix(uSang*.55,uSang*1.5+vec3(.05),gr*.6);${v === 6 ? 'ch=poil*.25;' : 'if(vCoupe>.8)ch=vec3(.62,.55,.42);'}diffuseColor=vec4(mix(diffuseColor.rgb,ch,s),1.);}`)
          .replace('#include <roughnessmap_fragment>', `float roughnessFactor=roughness;${singe ? '' : 'float ro=diffuseColor.r-max(diffuseColor.g,diffuseColor.b);roughnessFactor=mix(roughness,.22,clamp(ro*5.,0.,1.));'}${v === 6 ? '' : 'if(vCoupe>.05)roughnessFactor=.18;'}`);
      }; m.customProgramCacheKey = () => 'peau' + (v === 6 ? 'l' : singe ? 's' : 'z');
      const o = new T.Mesh(s.g, m); o.frustumCulled = false; scene.add(o); this.l.push({ s, m, o, ids, co, n: 0 });
      if (v < 6) { const mo = new T.MeshBasicMaterial({ color: 0x020406, transparent: true, opacity: .5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: T.DoubleSide, stencilWrite: true, stencilRef: 128, stencilFunc: T.NotEqualStencilFunc, stencilFuncMask: 128, stencilWriteMask: 128, stencilZPass: T.ReplaceStencilOp }); mo.onBeforeCompile = q => { q.uniforms.uOs = { value: this.t }; q.uniforms.uDir = this.dir; q.vertexShader = q.vertexShader.replace('void main() {', `attribute vec2 aOs;attribute float aPo,aId,aCouche;uniform highp sampler2D uOs;uniform vec3 uDir;varying float vH;
vec4 lu(float x){return texelFetch(uOs,ivec2(int(x),int(aId)),0);}mat4 os(float b){vec4 a=lu(b*3.),c=lu(b*3.+1.),d=lu(b*3.+2.);return mat4(a.x,c.x,d.x,0.,a.y,c.y,d.y,0.,a.z,c.z,d.z,0.,a.w,c.w,d.w,1.);}bool la(float m,float b){return mod(floor(m/exp2(b)),2.)>.5;}float par(float b){return b<.5?-1.:b<2.5?b-1.:b<3.5?1.:b<4.5?3.:b<5.5?1.:b<6.5?5.:b<7.5?0.:b<8.5?7.:b<9.5?0.:b<10.5?9.:b<11.5?4.:6.;}
void main() {`).replace('#include <begin_vertex>', `vec4 inf=lu(39.);float j0=aOs.x,j1=aOs.y,w0=aPo;if(!la(inf.x,j1))w0=1.;mat4 mo=os(j0);if(w0<.999)mo=mo*w0+os(j1)*(1.-w0);vec3 transformed=(mo*vec4(position,1.)).xyz;if(!la(inf.x,j0)){float r=inf.y;if(r<0.){r=j0;for(int k=0;k<4;k++){float p=par(r);if(p<0.||la(inf.x,p))break;r=p;}}transformed=vec3(lu(r*3.).w,lu(r*3.+1.).w,lu(r*3.+2.).w);if(inf.y>=0.)transformed=lu(41.).xyz;}
float sy=lu(40.).w,h=transformed.y-sy;vH=h;h=max(0.,h);transformed.xz-=uDir.xz/uDir.y*h;transformed.y=sy+.018;if(aCouche>.01||sy<-90.)transformed=vec3(0.,-999.,0.);`); q.fragmentShader = 'varying float vH;\n' + q.fragmentShader.replace('#include <map_fragment>', 'diffuseColor.a*=smoothstep(2.6,.2,vH);'); }; mo.customProgramCacheKey = () => 'ombre'; const om = new T.Mesh(s.g, mo); om.frustumCulled = false; om.renderOrder = 2; scene.add(om); this.l[v].om = om; }
    });
  }
  sang = { value: new T.Color('#8a0a12') };
  dir = { value: new T.Vector3(.42, .72, .38) };
  debut() { this.n = 0; for (const l of this.l) l.n = 0; }
  /** M : matrices monde des parties ; presents : bits ; racine : -1 pour un corps, sinon articulation du membre coupé */
  poser(v, M, presents, racine = -1, graine = 0, poings, couches = 0, court = 1, solY = -99) {
    if (this.n >= HAUT) return; const y = this.n++, l = this.l[v], inv = l.s.inv, nb = v >= 5 ? 13 : 11, o0 = y * LARG * 4, d = this.d;
    for (let i = 0; i < nb; i++) { const m = M[i]; if (!m) continue; const a = m.elements, k = o0 + i * 12; if (presents >> i & 1) { const e = W.multiplyMatrices(m, inv[i]).elements; d[k] = e[0]; d[k + 1] = e[4]; d[k + 2] = e[8]; d[k + 3] = e[12]; d[k + 4] = e[1]; d[k + 5] = e[5]; d[k + 6] = e[9]; d[k + 7] = e[13]; d[k + 8] = e[2]; d[k + 9] = e[6]; d[k + 10] = e[10]; d[k + 11] = e[14]; } else { d[k + 3] = a[12]; d[k + 7] = a[13]; d[k + 11] = a[14]; } }
    const k = o0 + 39 * 4; d[k] = presents; d[k + 1] = racine; d[k + 2] = graine; d[k + 4] = poings?.[0] ?? 0; d[k + 5] = poings?.[1] ?? 0; d[k + 6] = court; d[k + 7] = solY; if (racine >= 0) { const a = M[racine].elements; d[k + 8] = a[12]; d[k + 9] = a[13]; d[k + 10] = a[14]; } for (let c = 0; c <= couches && l.n < HAUT; c++) { l.ids.array[l.n] = y; l.co.array[l.n++] = couches ? c / (couches + .3) : 0; }
  }
  fin() { this.t.needsUpdate = true; for (const l of this.l) { l.s.g.instanceCount = l.n; l.o.visible = l.n > 0; if (l.om) l.om.visible = l.n > 0; l.ids.needsUpdate = l.co.needsUpdate = true; } }
}
const W = new T.Matrix4();
const E = new T.Euler(), L = new T.Matrix4(), Qa = new T.Quaternion(), S1 = V(1, 1, 1);
const manque = (m, p) => m >> p & 1;
export { manque };
/** remplit z.M (11 matrices monde) selon l'état d'animation */
export function pose(z, t) {
  const DEC = DECS[z.va], M = z.M ||= Array.from({ length: 11 }, () => new T.Matrix4()), s = z.s || 1, ph = z.ph, m = z.mask, R = Array.from({ length: 11 }, () => [0, 0, 0]);
  if (z.type === 'bras') { const w = Math.sin(t * 1.7 + z.id), b = Math.max(0, Math.sin(t * 2.3)); M[5].makeTranslation(z.x, z.y + 1.25, z.z).multiply(L.makeRotationFromEuler(E.set(0, z.yaw + w * .55, 0))).multiply(L.makeRotationX(-1.45 - b * .45)).scale(V(s, s, s)); for (const i of [0, 1, 2, 3, 4, 7, 8, 9, 10]) M[i].copy(M[5]); M[6].copy(M[5]).multiply(L.compose(DEC[6], Qa.setFromEuler(E.set(-.25 - b * .5, 0, 0)), S1)); return M; }
  if (z.type === 'mur') { const b = Math.max(0, Math.sin(t * 1.5 + z.id)), c = Math.max(0, Math.sin(t * 1.5 + z.id + 2.6)), g = Math.min(1, z.t / 2.2), x = z.et === 'x' ? Math.min(1, z.t) : 0; M[0].makeTranslation(z.x - Math.sin(z.yaw) * (1.5 - .75 * g), z.y + .15, z.z - Math.cos(z.yaw) * (1.5 - .75 * g)).multiply(L.makeRotationY(z.yaw)).scale(V(s, s, s)); const Rr = [null, [.62 + .1 * b + x * .5, Math.sin(t * .9) * .22, 0], [-.45 + .12 * Math.sin(t * 2.1) + x * .8, Math.sin(t * 1.3) * .3, .15 * Math.sin(t)], [-1.7 - b * .95 + x, 0, .35], [-.75 + b * .5, 0, 0], [-1.7 - c * .95 + x, 0, -.35], [-.75 + c * .5, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]]; for (let i = 1; i < 11; i++) M[i].copy(M[PARENT[i]]).multiply(L.compose(DEC[i], Qa.setFromEuler(E.set(...Rr[i])), S1)); return M; }
  const rampe = (m >> 7 & 15) !== 0, marche = z.et === 'm' || z.trou && z.et === 's' ? 1 : .15; let py = .92, pit = .1, rol = Math.sin(ph) * .05 * marche, by = 0;
  R[1] = [.14 + .04 * Math.sin(ph * 2), Math.sin(ph) * .12 * marche, Math.sin(t * 1.3 + z.id) * .06]; R[2] = [-.08 + .1 * Math.sin(t * 1.1 + z.id), .15 * Math.sin(t * .7 + z.id * 2), .22 * Math.sin(t * .9 + z.id)];
  const ba = z.type === 'coureur' ? .55 : 1; R[3] = [-1.25 * ba + .16 * Math.sin(t * 2 + z.id), 0, .1]; R[5] = [-1.05 * ba + .2 * Math.sin(t * 1.7 + z.id), 0, -.1]; R[4] = [-.3, 0, 0]; R[6] = [-.45, 0, 0];
  if (z.type === 'coureur') { R[3][0] += Math.sin(ph) * .7; R[5][0] -= Math.sin(ph) * .7; }
  const am = (z.type === 'coureur' ? .75 : .42) * marche; R[7][0] = Math.sin(ph) * am; R[9][0] = -Math.sin(ph) * am; R[8][0] = Math.max(0, Math.cos(ph)) * am * 1.3 + .06; R[10][0] = Math.max(0, -Math.cos(ph)) * am * 1.3 + .06; py += Math.abs(Math.cos(ph)) * .03 * marche;
  if (z.et === 'a') { const k = Math.sin(Math.min(1, z.t / .75) * Math.PI); R[3][0] = -1.3 - k * 1.1; R[5][0] = -1.2 - k * 1.2; R[1][0] += .35 * k; R[4][0] = -.9 * (1 - k); R[6][0] = -.9 * (1 - k); }
  if (z.et === 'g') { const k = Math.sin(t * 6 + z.id); R[3][0] = -2.6 + k * .4; R[5][0] = -2.6 - k * .4; R[7][0] = -.7 - k * .5; R[9][0] = -.7 + k * .5; R[8][0] = R[10][0] = 1; }
  if (rampe) { py = .17; pit = 1.32; const k = Math.sin(ph * 1.2); R[1] = [.1, k * .2, 0]; R[2] = [-1.1, k * .2, 0]; R[3] = [-2.7 + k * .5, 0, .2]; R[5] = [-2.7 - k * .5, 0, -.2]; R[4][0] = -.4; R[6][0] = -.4; R[7][0] = .1 + k * .1; R[9][0] = .1 - k * .1; R[8][0] = R[10][0] = .1; if (z.et === 'a') { const q = Math.sin(Math.min(1, z.t / .75) * Math.PI); pit -= q * .4; } }
  if (z.choc > 0) { R[1][0] -= .5 * Math.min(1, z.choc * 3); R[2][0] -= .3; }
  if (z.et === 's') by = -(1 - Math.min(1, z.t / 1.4)) * (z.trou ? 0 : 1.9);
  if (z.et === 'x') { const k = Math.min(1, z.t * 2.1), q = k * k; if (!rampe) { pit = T.MathUtils.lerp(pit, z.id % 2 ? -1.5 : 1.5, q); py = T.MathUtils.lerp(.92, .16, q); } R[3] = [-.4 * (1 - q), 0, 1.1 * q]; R[5] = [-.4, 0, -.9 * q]; R[7][0] = .15; R[9][0] = -.2; R[8][0] = .3; R[10][0] = .15; by = -Math.max(0, z.t - 5) * .3; }
  M[0].makeTranslation(z.x, z.y + by, z.z).multiply(L.makeRotationY(z.yaw)).scale(V(s, s, s)).multiply(L.makeTranslation(0, py, 0)).multiply(L.makeRotationFromEuler(E.set(pit, 0, rol)));
  for (let i = 1; i < 11; i++) M[i].copy(M[PARENT[i]]).multiply(L.compose(DEC[i], Qa.setFromEuler(E.set(...R[i])), S1));
  return M;
}
export function segment(M, p, a, b) { a.set(0, SEG[p][0], 0).applyMatrix4(M); b.set(0, SEG[p][1], 0).applyMatrix4(M); return SEG[p][2]; }
export const relatif = (v, p) => new T.Matrix4().makeTranslation(DECS[v][p].x, DECS[v][p].y, DECS[v][p].z);

/* ---------- singes : même peau continue, bras posés sur les mains du joueur ---------- */
export const COULEURS = [0x5e3a22, 0x2c3138, 0x6e5a34, 0x6b2f22];
const e1 = new T.Matrix4(), VY = V(0, -1, 0), qa = new T.Quaternion(), qb = new T.Quaternion();
export class Singe {
  constructor(i, local) { this.id = i; this.c = COULEURS[i % 4]; this.local = local; this.cy = 0; this.M = Array.from({ length: 13 }, () => new T.Matrix4()); this.poing = [0, 0]; this.g = { visible: true }; }
  maj(t, m, perdu, dt, aTerre, tient = [0, 0]) {
    const f = V(0, 0, -1).applyQuaternion(t.q), y = Math.atan2(-f.x, -f.z), s = VARIANTES[5], D = DECS[5]; let d = y - this.cy; d = Math.atan2(Math.sin(d), Math.cos(d)); this.cy += Math.abs(d) > .4 ? d * Math.min(1, dt * 6) : 0; this.perdu = perdu; const c = Math.cos(this.cy), n = Math.sin(this.cy), ex = 1.05;
    const base = V(t.p.x + n * .1, t.p.y - .19, t.p.z + c * .1), M = this.M, R = e1.makeRotationY(this.cy + Math.PI), pit = aTerre ? 1.3 : .32;
    // torse penché : jambes courtes pliées sous le corps
    M[1].makeRotationY(this.cy + Math.PI).multiply(W.makeRotationX(pit)); const co = V(0, .49, .03).multiplyScalar(ex).applyMatrix4(M[1]); M[1].scale(V(ex, ex, ex)).setPosition(base.clone().sub(co)); M[0].copy(M[1]).multiply(W.makeTranslation(0, -D[1].y, -D[1].z)); this.ep = [];
    M[2].compose(t.p, qa.copy(t.q).multiply(qb.setFromAxisAngle(V(0, 1, 0), Math.PI)), V(1, 1, 1)).multiply(W.makeTranslation(-s.yeux[0], -(s.yeux[1] - s.C[2].elements[13]), -(s.yeux[2] - s.C[2].elements[14]) + .02));
    const os = (k, a, b, l, plan, larg = 1.05) => { const v = V().subVectors(b, a), L = v.length() || .01; v.divideScalar(L); const z = plan.clone().addScaledVector(v, -plan.dot(v)).normalize(), yy = v.clone().negate(), x = V().crossVectors(yy, z); M[k].makeBasis(x.multiplyScalar(larg), yy.multiplyScalar(L / l), z.multiplyScalar(larg)).setPosition(a); };
    const av = V(-n, 0, -c), dr = V(c, 0, -n);
    for (let i = 0; i < 2; i++) { const sg = i ? 1 : -1, k = i ? 5 : 3, h = m[i], a = D[k].clone().applyMatrix4(M[1]); this.ep[i] = a; M[11 + i].compose(h.p, h.q, V(1, 1, 1)); const po = V(...s.poignet[i]).applyMatrix4(M[11 + i]), l1 = s.long[k], l2 = s.long[k + 1], dist = a.distanceTo(po), e = Math.max(1.05, dist / (l1 + l2) * 1.004), u1 = l1 * e, u2 = l2 * e, dir = V().subVectors(po, a).normalize(), q = (u1 * u1 - u2 * u2 + dist * dist) / (2 * dist || 1), hh = Math.sqrt(Math.max(0, u1 * u1 - q * q)), pole = dr.clone().multiplyScalar(sg * .75).add(V(0, -.9, 0)).addScaledVector(av, -.35); pole.addScaledVector(dir, -pole.dot(dir)).normalize(); const co2 = a.clone().addScaledVector(dir, q).addScaledVector(pole, hh); os(k, a, co2, l1, av); os(k + 1, co2, po, l2, V(0, 1, 0).applyQuaternion(h.q), 1); this.poing[i] += (tient[i] - this.poing[i]) * Math.min(1, dt * 14); }
    for (const [k, sg] of [[7, -1], [9, 1]]) { const a = D[k].clone().applyMatrix4(M[0]), ge = a.clone().addScaledVector(av, .2).addScaledVector(dr, sg * .13).add(V(0, -.1, 0)), pi = a.clone().addScaledVector(av, -.02).addScaledVector(dr, sg * .1).add(V(0, -.36, 0)); os(k, a, ge, s.long[7], av, .95); os(k + 1, ge, pi, s.long[8], av, .85); }
  }
  dessiner(h) { let p = 0b1111111111111; const c = this.perdu || 0; if (this.local) p = 0b1100001010000; if (c & 1) p &= ~(1 << 11 | 1 << 4 | (this.local ? 0 : 0)); if (c & 2) p &= ~(1 << 12 | 1 << 6); if (c & 4) p &= ~4; if (this.cache) p &= ~this.cache; if (this.local) { for (const [a, b] of [[4, 11], [6, 12]]) if (p >> b & 1) { const M = this.M.map((m, i) => i === a || i === b ? m : this.M[a]); h.poser(6, M, 1 << a | 1 << b, a, this.c, this.poing, 5); } } else h.poser(5, this.M, p, -1, this.c, this.poing, 6, 1, this.solY ?? -99); }
}
/** avant-bras de singe détaché, repère = main */
export function brasDetache(i) { const s = VARIANTES[5], a = i ? 6 : 4, b = 11 + i, r = V(...s.poignet[i]), v = Array.from({ length: 13 }, () => null); const f = new T.Matrix4().makeBasis(V(1, 0, 0), V(0, 0, -1).negate().negate(), V(0, 1, 0)); const z = V(0, 0, 1), yy = z.clone(), x = V().crossVectors(yy, V(0, 1, 0)).normalize(), zz = V().crossVectors(x, yy); f.makeBasis(x, yy, zz).setPosition(r.x, r.y, r.z + s.long[a]); v[a] = f; v[b] = new T.Matrix4(); return { a, b, rel: v }; }

/* ---------- armes : poignée à l'origine, avant = -Z ---------- */
const X4 = (...f) => { const m = new T.Matrix4(); for (const g of f) m.premultiply(g); return m; }, tr = (x, y, z) => new T.Matrix4().makeTranslation(x, y, z), rx = a => new T.Matrix4().makeRotationX(a), ry = a => new T.Matrix4().makeRotationY(a), rz = a => new T.Matrix4().makeRotationZ(a), ec = a => new T.Matrix4().makeScale(a, a, a);
export const INCL = -.75;
export const ARMES = {
  batte: { nom: 'Batte', niv: 0, lame: [.2, .64], deg: 2.2, contond: 1, tr: () => X4(tr(0, .1, 0), rx(INCL)) },
  machette: { nom: 'Machette', niv: 0, lame: [.08, .56], deg: 3, tr: () => X4(tr(0, .06, 0), ry(TOUR.machette), rx(INCL)) },
  pistolet: { nom: 'Pistolet', niv: 0, deg: 2, cad: .2, char: 12, plombs: 1, disp: .008, recul: .5, bout: [0, .055, -.2], tr: () => X4(tr(.02, .03, 0), ry(Math.PI / 2)) },
  pied: { nom: 'Pied-de-biche', niv: 1, lame: [.15, .44], deg: 2.6, tr: () => X4(tr(0, .18, 0), ry(TOUR.pied), rx(INCL)) },
  pompe: { nom: 'Fusil à pompe', niv: 1, deg: 1.5, cad: .8, char: 6, plombs: 9, disp: .055, recul: 1, bout: [0, .062, -.62] },
  hache: { nom: 'Hache', niv: 2, lame: [.36, .56], deg: 5, tr: () => X4(tr(0, .16, 0), ry(TOUR.hache), rx(INCL)) },
  katana: { nom: 'Katana', niv: 2, lame: [.1, .74], deg: 4.5, tr: () => X4(tr(0, .12, 0), ry(TOUR.katana), rx(INCL)) },
  masse: { nom: 'Masse', niv: 2, lame: [.62, .86], deg: 7, contond: 1, tr: () => X4(tr(0, .62, 0), rx(INCL)) },
  carabine: { nom: 'Carabine à lunette', niv: 2, deg: 7, cad: 1.05, char: 5, plombs: 1, disp: .001, recul: 1, perce: 1, bout: [0, .05, -.92], tr: () => X4(tr(.3, .02, 0), ry(Math.PI / 2)) },
  grenade: { nom: 'Grenades', niv: 2, jet: 1, deg: 1, char: 4, tr: () => X4(tr(0, 0, 0), rx(INCL)) }
};
export const TOUR = { machette: Math.PI, pied: Math.PI, hache: Math.PI, katana: Math.PI };
export async function chargerArmes() { const [bo, ro] = await Promise.all([tex('t_bois_d.webp', true, true), tex('t_rouille_n.webp', false, true)]); await Promise.all(Object.keys(ARMES).map(async k => { if (k === 'pompe') { const mt = new T.MeshStandardMaterial({ color: '#4a4d50', metalness: 1, roughness: .38, normalMap: ro, normalScale: new T.Vector2(.25, .25) }), bs = new T.MeshStandardMaterial({ map: bo, color: '#b07a50', roughness: .55 }), g = new T.Group(), a = (geo, m, x, y, z, r = 0) => { const q = new T.Mesh(geo, m); q.position.set(x, y, z); q.rotation.x = r; g.add(q); }, cy = (r, l) => new T.CylinderGeometry(r, r, l, 16).rotateX(Math.PI / 2), arr = (w, h, d, b) => { const s = new T.Shape(); const x = w / 2 - b, y = h / 2 - b; s.absarc(x, y, b, 0, Math.PI / 2); s.absarc(-x, y, b, Math.PI / 2, Math.PI); s.absarc(-x, -y, b, Math.PI, 1.5 * Math.PI); s.absarc(x, -y, b, 1.5 * Math.PI, 2 * Math.PI); return new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 4 }).translate(0, 0, -d / 2); }; a(cy(.0125, .52), mt, 0, .062, -.38); a(cy(.0135, .44), mt, 0, .032, -.34); a(arr(.04, .072, .22, .012), mt, 0, .045, -.04); a(arr(.05, .046, .16, .02), bs, 0, .03, -.33); for (let i = 0; i < 7; i++) a(arr(.053, .049, .006, .02), bs, 0, .03, -.27 - i * .02); a(arr(.034, .05, .13, .014), bs, 0, -.012, .06, .75); a(arr(.036, .1, .2, .015), bs, 0, -.035, .2, .12); a(arr(.038, .105, .015, .012), mt, 0, -.048, .305, .12); a(new T.TorusGeometry(.024, .003, 6, 16).rotateY(Math.PI / 2), mt, 0, -.002, -.03); a(new T.SphereGeometry(.004, 8, 6), new T.MeshBasicMaterial({ color: '#ffb060' }), 0, .079, -.63); ARMES[k].m = g; return; } ARMES[k].m = monter(await objet(k), ARMES[k].tr()); })); }
