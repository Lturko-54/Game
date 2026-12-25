// Hard Monkey — la machine de Léa et le pouvoir des quatre pierres : voir à travers les murs, ralentir l'ennemi, lancer une liane, décharger la foudre
import * as T from './lib/three.module.js';
import * as Son from './son.js';
import { TEX } from './monde.js';
import { tex } from './charge.js';
import { B, C, tuyau, uni, doux, toile } from './decor.js';
import { Eclairs } from './monstres.js';
import { uT } from './argent.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), PI = Math.PI, clamp = T.MathUtils.clamp, al = (a, b) => a + (b - a) * Math.random(), a0 = V(), a1 = V(), a2 = V(), HAUT = V(0, 1, 0), M4 = new T.Matrix4(), Q = new T.Quaternion();
/** [nom, ce que ça fait, couleur vive, couleur sombre] ; dans l'ordre de l'anneau : verte, jaune, rouge, bleue */
export const PIERRES = [['La verte', 'voir à travers les murs', '#19ff6a', '#0c5a2c'], ['La jaune', 'ralentir l\'ennemi', '#ffd23a', '#7a5a08'], ['La rouge', 'lancer une liane', '#ff3a2a', '#6a0f0a'], ['La bleue', 'décharger la foudre', '#3a8aff', '#0c2c6a']];
export const DUREE = [14, 9, 1.5, .9];
const forme = [() => new T.IcosahedronGeometry(.052, 0).scale(1, 1.4, .85), () => new T.ConeGeometry(.066, .125, 3), () => new T.OctahedronGeometry(.066).scale(.82, 1.2, .82), () => new T.CylinderGeometry(.052, .052, .095, 6)];
const ANG = [2.62, 1.92, 1.22, .52], RT = .31, YT = .90;
/* ================= la machine ================= */
export class Machine {
  constructor(S) { this.g = new T.Group(); this.g.visible = false; S.add(this.g); this.k = 0; this.pi = []; this.t = 0; this.choc = 0; this.des = ''; }
  async charger() {
    const [d, n, r] = await Promise.all([tex('t_acier_d.webp', true, true), tex('t_acier_n.webp', false, true), tex('t_raye_d.webp', true, true)]), g = this.g, st = o => new T.MeshStandardMaterial(o), ad = (q, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(q, m); o.position.set(x, y, z); g.add(o); return o; };
    const pied = a => { const c = Math.cos(a), s = Math.sin(a); return [tuyau([[c * .07, .46, s * .07], [c * .22, .40, s * .22], [c * .40, .10, s * .40], [c * .44, .02, s * .44]], .021, 14, 8), C(.05, .062, .022, 14).translate(c * .44, .011, s * .44), C(.034, .034, .05, 12).rotateX(PI / 2).rotateY(-a + PI / 2).translate(c * .22, .40, s * .22)]; };
    /* l'acier : trépied, moyeu, plateau en arc, montants, bobine */ ad(uni([...[-PI / 2, -PI / 2 + 2.094, -PI / 2 + 4.189].flatMap(pied), C(.10, .12, .16, 22).translate(0, .44, 0), C(.055, .055, .5, 16).translate(0, .66, 0), new T.TorusGeometry(RT, .017, 8, 34, 2.7).rotateX(PI / 2).rotateY(-.22 + 0).scale(1, 1, 1), ...ANG.map(a => new T.CylinderGeometry(.052, .036, .034, 16, 1, true).translate(Math.cos(a) * RT, .012, Math.sin(a) * RT))].map((q, i, l) => i >= l.length - 5 ? q.translate(0, YT - .03, 0) : q)), this.ma = st({ map: d, normalMap: n, color: '#9fb0bd', metalness: .75, roughness: .42, side: 2 }));
    ad(uni([new T.TorusGeometry(.225, .030, 12, 44), new T.TorusGeometry(.225, .034, 8, 40).scale(1, 1, .5), B(.05, .30, .06, -.235, -.24, 0), B(.05, .30, .06, .235, -.24, 0), B(.52, .05, .07, 0, -.385, 0)]).translate(0, 1.33, 0), this.ma);
    /* le module noir de l'épave, et ses bandes orange */ ad(uni([doux(.36, .19, .23, .018).translate(0, .70, .02), ...[-.12, -.04, .04, .12].map(x => C(.011, .011, .03, 10).translate(x, .805, .07)), B(.05, .05, .16, -.20, .72, .02), B(.05, .05, .16, .20, .72, .02)]), st({ color: '#1b1e21', roughness: .55, metalness: .3 })); const u = B(.364, .034, .234, 0, .635, .02, .3); ad(u, st({ map: r, roughness: .7 }));
    /* cuivre de la bobine */ ad(uni(Array.from({ length: 22 }, (_, i) => { const a = i / 22 * PI * 2; return new T.TorusGeometry(.044, .0075, 6, 12).rotateX(PI / 2).rotateZ(a).translate(Math.cos(a) * .225, Math.sin(a) * .225, 0); })).translate(0, 1.33, 0), st({ color: '#c26a35', metalness: 1, roughness: .32 }));
    /* deux cercles qui tournent, un cœur qui brûle */ this.a1 = ad(new T.TorusGeometry(.150, .008, 8, 40), this.ma, 0, 1.33, 0); this.a2 = ad(new T.TorusGeometry(.112, .007, 8, 36), this.ma, 0, 1.33, 0); this.co = ad(new T.IcosahedronGeometry(.055, 3), new T.MeshBasicMaterial({ color: '#cfe2ff', fog: false, toneMapped: false }), 0, 1.33, 0); this.hc = new T.Sprite(new T.SpriteMaterial({ map: TEX.halo, color: '#9fc4ff', transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); this.hc.scale.setScalar(.62); this.co.add(this.hc);
    /* trois barres : un tiers de charge chacune */ this.ba = [-1, 0, 1].map(i => { const q = ad(new T.BoxGeometry(.042, .15, .012), new T.MeshBasicMaterial({ color: '#16202a', fog: false, toneMapped: false }), i * .082, .70, .139); return q; });
    this.pi = PIERRES.map(([, , c, s], i) => { const x = Math.cos(ANG[i]) * RT, z = Math.sin(ANG[i]) * RT, m = new T.Mesh(forme[i](), st({ color: s, emissive: c, emissiveIntensity: .7, roughness: .12, flatShading: true })), h = new T.Sprite(new T.SpriteMaterial({ map: TEX.halo, color: c, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: .5, fog: false })); h.scale.setScalar(.30); m.add(h); m.position.set(x, YT + .095, z); g.add(m); return { m, h, on: 1, p: V(), c: new T.Color(c) }; });
    this.ecl = new Eclairs(this.g.parent); return this;
  }
  /** x, z : sa place au sol ; a : elle regarde le passage dans cette direction (le plateau est de l'autre côté) */
  poser(x, z, a) { this.g.position.set(x, 0, z); this.g.rotation.y = a + PI; this.g.updateMatrixWorld(true); for (const q of this.pi) q.p.setFromMatrixPosition(q.m.matrixWorld); this.c = V(x, 1.33, z); this.p = V(x, 1.0, z); }
  /** v : charge 0..1 ; use : un bit par pierre déjà employée (ou volée) ; vif : la bobine travaille ; att : on la frappe */
  maj(dt, v, use, vif, att) {
    if (!this.g.visible) return; this.t += dt; const t = this.t; this.k += ((vif ? 1 : .15) - this.k) * Math.min(1, dt * 1.5); this.choc = Math.max(0, this.choc - dt * 3); this.a1.rotation.x += dt * (1 + 9 * this.k); this.a1.rotation.y += dt * 2.3 * this.k; this.a2.rotation.y -= dt * (1.4 + 11 * this.k); this.a2.rotation.z += dt * 3 * this.k; const p = .8 + .2 * Math.sin(t * 21) * this.k, k = (.25 + .95 * this.k) * p; this.co.scale.setScalar(.72 + .38 * k); this.co.material.color.setRGB(.6 * k + .1, .78 * k + .1, 1.25 * k + .1); this.hc.material.opacity = .30 * k + .5 * this.choc; this.g.rotation.z = att ? .016 * Math.sin(t * 47) : 0;
    this.ba.forEach((b, i) => { const q = clamp(v * 3 - i, 0, 1); b.scale.y = Math.max(.12, q); b.position.y = .70 - .075 * (1 - b.scale.y); if (att && Math.sin(t * 19) > 0) b.material.color.set('#ff3a20'); else if (q >= 1) b.material.color.setRGB(.35, 1.3, .7); else b.material.color.setRGB(.5 * q + .06, .75 * q + .08, 1.3 * q + .12); });
    this.pi.forEach((q, i) => { const o = use >> i & 1 ? 0 : 1; q.on += (o - q.on) * Math.min(1, dt * 5); q.m.rotation.y += dt * (.4 + 1.1 * q.on); q.m.position.y = YT + .062 + (.045 + .010 * Math.sin(t * 2 + i * 1.7)) * q.on; q.m.material.emissiveIntensity = .04 + .66 * q.on; q.h.material.opacity = .55 * q.on; q.m.visible = q.on > .02 || !o; });
  }
  cacher() { this.g.visible = false; this.ecl?.cacher(); }
}
/* ================= la verte : les corps, à travers tout ================= */
const OS = [[0, 1], [1, 2], [2, 3], [5, 6], [6, 7], [8, 9], [9, 10], [11, 12], [12, 13], [14, 15], [15, 16]], NS = 220;
export class Lueurs {
  constructor(S) { const m = new T.MeshBasicMaterial({ color: '#19ff6a', transparent: true, opacity: .5, depthTest: false, depthWrite: false, blending: T.AdditiveBlending, fog: false, toneMapped: false }); this.m = new T.InstancedMesh(new T.CylinderGeometry(1, 1, 1, 6, 1, true).translate(0, .5, 0), m, NS); this.m.renderOrder = 45; this.m.frustumCulled = false; this.m.visible = false; this.m.instanceMatrix.setUsage(T.DynamicDrawUsage); S.add(this.m); this.t = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), m, 40); this.t.renderOrder = 45; this.t.frustumCulled = false; this.t.visible = false; S.add(this.t); }
  /** Z : zombies et mannequins (avec leurs os), R_ : Ratés, k : 0 à 1 */
  maj(Z, R_, k, t) {
    const on = k > .01; this.m.visible = this.t.visible = on; if (!on) return; let n = 0, b = 0; this.m.material.opacity = .5 * k * (.8 + .2 * Math.sin(t * 6)); for (const z of Z) { if (!z.M || z.et === 'x') continue; for (const [i, j] of OS) { if (n >= NS || z.cou >> j & 1) break; a0.setFromMatrixPosition(z.M[i]); a1.setFromMatrixPosition(z.M[j]); const L = a0.distanceTo(a1); if (L < .02 || L > 1.2) continue; Q.setFromUnitVectors(HAUT, a2.subVectors(a1, a0).normalize()); const r = (i < 3 ? .075 : .036) * (z.s || 1); this.m.setMatrixAt(n++, M4.compose(a0, Q, a2.set(r, L, r))); } if (b < 40 && !(z.cou >> 3 & 1) && z.M[3]) { a0.set(0, .09, .02).applyMatrix4(z.M[3]); this.t.setMatrixAt(b++, M4.makeScale(.105, .13, .105).setPosition(a0)); } }
    for (const p of R_) if (b < 40) { this.t.setMatrixAt(b++, M4.makeScale(.20, .13, .20).setPosition(p.x, p.y + .26, p.z)); } this.m.count = n; this.t.count = b; this.m.instanceMatrix.needsUpdate = this.t.instanceMatrix.needsUpdate = true;
  }
}
/* ================= la rouge : une liane, de la pierre à l'ennemi ================= */
const NR = 26, NC = 7;
export class Liane {
  constructor(S) { const g = this.geo = new T.BufferGeometry(), I = []; g.setAttribute('position', new T.BufferAttribute(new Float32Array(NR * NC * 3), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(NR * NC * 3), 3)); const u = new Float32Array(NR * NC * 2); for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) { const k = r * NC + c; u[k * 2] = .02 + .46 * c / (NC - 1); u[k * 2 + 1] = r * .3; if (r < NR - 1 && c < NC - 1) I.push(k, k + 1, k + NC, k + 1, k + NC + 1, k + NC); } g.setAttribute('uv', new T.BufferAttribute(u, 2)); g.setIndex(I); this.m = new T.Mesh(g, new T.MeshStandardMaterial({ color: '#c8443a', emissive: '#5a0c06', emissiveIntensity: .8, roughness: .35, side: 2, fog: false })); this.m.frustumCulled = false; this.m.visible = false; S.add(this.m); Promise.all([tex('liane_d.webp', true, true), tex('liane_n.webp', false, true)]).then(([d, n]) => { this.m.material.map = d; this.m.material.normalMap = n; this.m.material.needsUpdate = true; }).catch(() => { }); this.a = V(); this.b = V(); this.t = 9; }
  tirer(a, b) { this.a.copy(a); this.b.copy(b); this.t = 0; this.m.visible = true; }
  /** b : où est l'ennemi maintenant */
  maj(dt, b) {
    if (!this.m.visible) return; this.t += dt; if (b) this.b.copy(b); const t = this.t, k = t < .16 ? t / .16 : t > 1.1 ? Math.max(0, 1 - (t - 1.1) / .3) : 1; if (t > 1.42) { this.m.visible = false; return; } const P = this.geo.attributes.position, N = this.geo.attributes.normal, d = a0.subVectors(this.b, this.a), L = d.length() || 1; d.divideScalar(L); const s = V().crossVectors(d, HAUT).normalize(), h = V().crossVectors(s, d), mou = t < .16 ? 1 : Math.exp(-(t - .16) * 5);
    const pt = (u, o) => { const w = u * k, on = Math.sin(w * 13 - t * 26) * .20 * mou * Math.sin(w * PI) + Math.sin(w * 5 + t * 7) * .035; o.copy(this.a).addScaledVector(d, w * L).addScaledVector(s, on).addScaledVector(h, .16 * Math.sin(w * PI) * L * .3 + Math.cos(w * 11 - t * 22) * .13 * mou * Math.sin(w * PI)); /* le bout s'enroule */ if (k === 1 && u > .84) { const q = (u - .84) / .16, a = q * 11; o.copy(this.b).addScaledVector(s, Math.cos(a) * .24).addScaledVector(d, Math.sin(a) * .24).y += -.25 + q * .5; } return o; };
    const p = V(), q = V(), tg = V(), x = V(), y = V(); for (let r = 0; r < NR; r++) { pt(r / (NR - 1), p); pt(Math.min(1, (r + .5) / (NR - 1)) + .001, q); tg.subVectors(q, p).normalize(); x.crossVectors(tg, Math.abs(tg.y) > .9 ? s : HAUT).normalize(); y.crossVectors(tg, x); const e = .042 * (1 - .72 * (r / (NR - 1)) ** 2) + .004; for (let c = 0; c < NC; c++) { const w = c / (NC - 1) * PI * 2, cc = Math.cos(w), ss = Math.sin(w), i = r * NC + c; N.setXYZ(i, x.x * cc + y.x * ss, x.y * cc + y.y * ss, x.z * cc + y.z * ss); P.setXYZ(i, p.x + (x.x * cc + y.x * ss) * e, p.y + (x.y * cc + y.y * ss) * e, p.z + (x.z * cc + y.z * ss) * e); } } P.needsUpdate = N.needsUpdate = true;
  }
}
/* ================= la bleue : une onde et des arcs ================= */
export class Onde {
  constructor(S) { this.m = new T.Mesh(new T.CylinderGeometry(1, 1, .9, 56, 1, true), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, blending: T.AdditiveBlending, fog: false, uniforms: { k: { value: 0 }, c: { value: new T.Color('#3a8aff') }, uT }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float k,uT;uniform vec3 c;void main(){float a=pow(1.-abs(u.y*2.-1.),2.),b=.55+.45*sin(u.x*170.+uT*40.+sin(u.x*61.)*3.);gl_FragColor=vec4(c*a*b*(1.-k)*(1.-k)*2.4,1.);\n#include <colorspace_fragment>\n}' })); this.m.visible = false; this.m.frustumCulled = false; S.add(this.m); this.t = 9; }
  partir(p, r = 6, coul = '#3a8aff', d = .8) { this.m.position.copy(p); this.r = r; this.d = d; this.t = 0; this.m.material.uniforms.c.value.set(coul); this.m.visible = true; }
  maj(dt) { if (!this.m.visible) return; this.t += dt; const k = this.t / this.d; if (k >= 1) { this.m.visible = false; return; } const e = 1 - (1 - k) ** 2; this.m.scale.set(this.r * e + .1, 1, this.r * e + .1); this.m.material.uniforms.k.value = k; }
}
