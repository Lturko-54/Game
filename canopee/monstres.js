// Hard Monkey — les monstres à deux jambes : l'Écorché, la Traqueuse, le Recousu. Vrais mouvements d'acteurs, chair qui pend, membres guidés.
import * as T from './lib/three.module.js';
import { tex, donnees, desc } from './charge.js';
import { appui, rayon, distance } from './monde.js';
import { chargerMouv, CLIPS, lire, OSM } from './mouv.js';
import { peau, chevelure, Eclairage } from './peau.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), Qn = () => new T.Quaternion(), clamp = T.MathUtils.clamp, doux = t => t * t * (3 - 2 * t), pal = (a, b, x) => doux(clamp((x - a) / (b - a), 0, 1));
/** celui de chaque carte ; le VIP peut en choisir un autre */
export const MPAR = { couloirs: 'ecorche', ecole: 'traqueuse', arene: 'gorille', complexe: 'recousu' };
export const MONSTRES = {
  gorille: { nom: 'DARKMONKEY', t: 'Aveugle, il entend tout. Il dévore.', debut: 'DARKMONKEY est aveugle, mais il entend tout. Doucement.' },
  ecorche: { nom: 'SKINLESS', t: 'Ses côtes s\'ouvrent, ses lianes attrapent de loin.', debut: 'SKINLESS te voit et t\'entend. Quand ses côtes s\'ouvrent, écarte-toi !', h: 2.05 },
  traqueuse: { nom: 'MORDÉLIA', t: 'Elle rampe au plafond et se laisse tomber.', debut: 'MORDÉLIA rampe au plafond : lève les yeux ! Quand elle hurle, mets un mur entre vous.', h: 1.9, s: 1.16 },
  recousu: { nom: 'FERROX', t: 'Il paralyse, puis gobe la tête d\'un coup.', debut: 'FERROX est lent, mais il paralyse, puis il gobe la tête d\'un coup. Quand il se charge, sors de sa vue !', h: 2.05 }
};
/** ce que les coupes ont besoin de savoir du corps */
export const donneesBete = k => MOD[k];
const MOD = {}, X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1), a0 = V(), b0 = V(), c0 = V(), d0 = V(), M1 = new T.Matrix4(), M2 = new T.Matrix4(), q0 = Qn(), q1 = Qn(), q2 = Qn(), q3 = Qn();
const rot = (x, y, z, a) => Qn().setFromAxisAngle(a0.set(x, y, z), a), Rx = a => rot(1, 0, 0, a), Ry = a => rot(0, 1, 0, a), Rz = a => rot(0, 0, 1, a);
/** os suivis par les mouvements d'acteurs (numéros des zombies) */
const IDX = { bassin: 0, dos: 1, torse: 2, cou: 17, tete: 3, brasG: 5, avantG: 6, mainG: 7, brasD: 8, avantD: 9, mainD: 10, cuisseG: 11, tibiaG: 12, piedG: 13, cuisseD: 14, tibiaD: 15, piedD: 16 };
const FIN = { bras: 'avant', avant: 'main', cuisse: 'tibia', tibia: 'pied' }, PARC = [-1, 0, 1, 17, 3, 2, 5, 6, 2, 8, 9, 0, 11, 12, 0, 14, 15, 2];
/* sur un mur ou au plafond, le corps est calculé comme s'il marchait par terre, puis tourné avec la paroi : TF passe de l'un à l'autre */
let TF = null; const w0 = V(), w1 = V(), PES = V(0, -1, 0);
class Paroi {
  constructor() { this.R = Qn(); this.Ri = Qn(); this.O = V(); this.b = V(0, -1, 0); }
  m(v) { return v.applyQuaternion(this.R).add(this.O); }
  i(v) { return v.sub(this.O).applyQuaternion(this.Ri); }
  /** tourne d'un cran autour du point p (monde) */
  tourner(q, p) { const c = this.i(w0.copy(p)); this.R.premultiply(q).normalize(); this.Ri.copy(this.R).invert(); this.b.set(0, -1, 0).applyQuaternion(this.R); this.O.copy(p).sub(c.applyQuaternion(this.R)); }
}
const appui_ = (x, y, z) => { if (!TF) return appui(x, y, z); TF.m(w0.set(x, y, z)); return y - rayon(w0, w1.copy(TF.b), 1.8); }, rayon_ = (o, d, m) => TF ? rayon(TF.m(w0.copy(o)), w1.copy(d).applyQuaternion(TF.R), m) : rayon(o, d, m), distance_ = (x, y, z) => { if (!TF) return distance(x, y, z); TF.m(w0.set(x, y, z)); return distance(w0.x, w0.y, w0.z); };
let mvb = null;
export async function chargerBete(k) {
  if (MOD[k] || k === 'gorille') return MOD[k]; const [m, b, d, n, orm] = await Promise.all([desc(k + '.json'), donnees(k + '.bin'), tex(k + '_d.webp', true), tex(k + '_n.webp', false), tex(k + '_o.webp', false), mvb ||= chargerMouv('mouvb'), CLIPS.zombie ? 0 : chargerMouv()]);
  const A = (q, C) => new C(b, m.ent[q][0], m.ent[q][1]), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(A('p', Float32Array), 3)); g.setAttribute('normal', new T.BufferAttribute(A('n', Int8Array), 4, true)); g.setAttribute('uv', new T.BufferAttribute(A('u', Float32Array), 2)); g.setAttribute('skinIndex', new T.BufferAttribute(A('j', Uint8Array), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(A('w', Uint8Array), 4, true)); g.setIndex(new T.BufferAttribute(A('i', m.nv < 65536 ? Uint16Array : Uint32Array), 1)); g.boundingSphere = new T.Sphere(V(0, 1, 0), 60); if (m.chev) { g.setAttribute('aH', new T.BufferAttribute(A('h', Uint8Array), 4, true)); g.addGroup(0, m.chev[0], 0); g.addGroup(m.chev[0], m.chev[1], 1); }
  const NO = {}, J = m.pos.map(p => V(...p)); m.os.forEach((q, i) => NO[q] = i); return MOD[k] = { g, d, n, o: orm, NO, J, os: m.os, par: m.par, m, I: J.map(p => new T.Matrix4().makeTranslation(-p.x, -p.y, -p.z)) };
}
let ombM = null; const ombre = () => { if (!ombM) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.5, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); ombM = new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), color: 0, transparent: true, opacity: .72, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, toneMapped: false }); } const m = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), ombM); m.renderOrder = 1; m.frustumCulled = false; m.visible = false; return m; };
const mkQ = () => Array.from({ length: 18 }, Qn), qA = mkQ(), qB = mkQ(), pA = V(), pB = V(), SGN = { G: -1, D: 1 };
/** repère dont l'axe y suit d, et z penche vers p */
const base = (M, d, p) => { const y = a0.copy(d).normalize(), z = b0.copy(p).addScaledVector(y, -p.dot(y)); if (z.lengthSq() < 1e-6) z.set(.01, .02, 1).addScaledVector(y, -z.dot(y)); z.normalize(); return M.makeBasis(c0.crossVectors(y, z), y, z); };
/** halos de lumière : la machine, les bobines, les yeux */
let haloT = null; export class Halos {
  constructor(S, n) { if (!haloT) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.18, 'rgba(255,255,255,.42)'); g.addColorStop(.45, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); haloT = new T.CanvasTexture(c); } this.l = Array.from({ length: n }, () => { const m = new T.Sprite(new T.SpriteMaterial({ map: haloT, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); m.visible = false; m.frustumCulled = false; m.renderOrder = 5; S.add(m); return m; }); }
  cacher() { for (const m of this.l) m.visible = false; }
  mettre(i, p, t, c, k) { const m = this.l[i]; m.visible = k > .01; m.position.copy(p); m.scale.set(t, t, 1); m.material.color.copy(c).multiplyScalar(k); }
}
const BLEU = new T.Color(.10, .74, 1), BRAISE = new T.Color(1, .16, .03), BLANC = new T.Color(.70, .85, 1);
export class Bete {
  constructor(S, k) {
    const o = this.o = MOD[k], D = this.D = MONSTRES[k]; this.k = k; this.s = D.s || 1; this.S = S; this.os = o.J.map(() => { const b = new T.Bone(); b.matrixAutoUpdate = false; b.matrixWorldAutoUpdate = false; return b; });
    this.mat = peau(o, o.NO.tete, o.NO.machoire); this.U = this.mat.uniforms; this.lum = this.U.uLum; this.ecl = new Eclairage();
    this.m = new T.SkinnedMesh(o.g, o.m.chev ? [this.mat, chevelure(this.mat)] : this.mat); this.m.frustumCulled = false; if (o.m.chev) this.m.renderOrder = -1; /* cheveux avant les halos et fumées */ this.m.matrixAutoUpdate = false; this.m.bind(new T.Skeleton(this.os, o.I.map(q => q.clone())), new T.Matrix4()); this.m.visible = false; S.add(this.m); this.om = ombre(); S.add(this.om);
    this.Q = {}; this.P = {}; this.QF = {}; for (const n of o.os) { this.Q[n] = Qn(); this.P[n] = V(); } for (const n in IDX) this.QF[n] = Qn();
    this.g = V(); this.v = V(); this.y = 0; this.ph = 0; this.t = Math.random() * 9; this.neuf = 1; this.gueule = 0; this.gv = 0; this.x = {}; this.tetePos = V(); this.bouche = V(); this.PB = {}; this.pend = []; this.clA = this.clB = null; this.tA = this.tB = Math.random() * 9; this.mx = 1; this.cib = {};
    const J = n => o.J[o.NO[n]], pli = (a, b, c) => { const A = J(a), B = J(b), C = J(c), d = V().subVectors(C, A), t = V().subVectors(B, A).dot(d) / d.lengthSq(), e = V().copy(B).addScaledVector(A, -1).addScaledVector(d, -t); return e.lengthSq() < 1e-5 ? V(0, 0, 1) : e.normalize(); };
    for (const c of ['G', 'D']) { this.PB['bras' + c] = pli('bras' + c, 'avant' + c, 'main' + c); this.PB['cuisse' + c] = pli('cuisse' + c, 'tibia' + c, 'pied' + c); if (o.NO['bras2' + c] !== undefined) this.PB['bras2' + c] = pli('bras2' + c, 'avant2' + c, 'main2' + c); }
    /* repère de repos de chaque os suivi, face à +z : l'axe -y suit l'os */
    this.R0 = {}; for (const n in IDX) { const c = n.slice(-1), r = n.slice(0, -1), f = FIN[r]; let d = null; if (f && o.NO[f + c] !== undefined) d = V().subVectors(J(f + c), J(n)); else if (r === 'main' && o.NO['doigts' + c] !== undefined) d = V().subVectors(J('doigts' + c), J(n)); else if (r === 'main') d = V().subVectors(J(n), J('avant' + c)); this.R0[n] = Qn(); if (d) { d.set(-d.x, d.y, -d.z).normalize(); this.R0[n].setFromUnitVectors(a0.set(0, -1, 0), d).invert(); } }
    this.LJ = (J('cuisseG').distanceTo(J('tibiaG')) + J('tibiaG').distanceTo(J('piedG'))) * this.s; this.hc = J('piedG').y; this.init?.();
  }
  cacher() { this.m.visible = this.om.visible = false; this.fx?.cacher(); this.hal?.cacher(); this.neuf = 1; this.tf = null; this.ecl.prem = 1; }
  /** une peau qui s'ouvre et se coupe, ou la peau d'origine */
  coupable(v) { for (const m of [this.m.material].flat()) { if (!!m.defines?.COUPE === !!v) continue; m.defines = { ...m.defines }; if (v) m.defines.COUPE = 1; else delete m.defines.COUPE; m.needsUpdate = true; } }
  get C() { return [this.m.material].flat()[0].defines?.COUPE ? this.U : null; }
  /** le haut du corps rejoint u ; revenu à plat sur un sol, on retrouve le repère du monde */
  orienter(p, u, dt) {
    let T_ = this.tf; if (!T_) { if (u.y > .996) return; T_ = this.tf = new Paroi(); } const h = V(0, 1, 0).applyQuaternion(T_.R), an = h.angleTo(u);
    if (an > .002) { const ax = V().crossVectors(h, u); if (ax.lengthSq() < 1e-5) ax.set(-Math.sin(this.y), 0, -Math.cos(this.y)).applyQuaternion(T_.R); T_.tourner(Qn().setFromAxisAngle(ax.normalize(), this.neuf ? an : an * (1 - Math.exp(-dt * 13))), p); }
    if (u.y > .999 && an < .02) { const h2 = V(0, 1, 0).applyQuaternion(T_.R); T_.tourner(Qn().setFromUnitVectors(h2, Y), p); const R = T_.R, ly = 2 * Math.atan2(R.y, R.w); T_.m(this.g); this.v.applyQuaternion(R); this.y += ly; for (const k in this.MB || {}) { T_.m(this.MB[k].p); T_.m(this.MB[k].de); } for (const k in this.cib) { const c = this.cib[k]; if (c.isVector3) c.applyQuaternion(R); else if (c.x) { T_.m(c.x); c.v.applyQuaternion(R); } } this.tf = null; }
  }
  /** rend la mémoire graphique ; tout revient seul au prochain affichage */
  liberer() { this.cacher(); for (const n of ['map', 'nor', 'orm']) this.U[n].value?.dispose(); }
  /** lumière du niveau à l'endroit du monstre */
  eclairer(p, zone, dt, sec) { this.ecl.maj(this.U, p, zone, dt, sec); }
  /** valeur qui rejoint son but en douceur */
  va(n, b, r, dt) { const a = this.x[n]; return this.x[n] = a === undefined || this.neuf ? b : a + (b - a) * (1 - Math.exp(-dt * r)); }
  J_(n) { return this.o.J[this.o.NO[n]]; }
  /** place un os au bout de son parent */
  bout(n, par) { return this.P[n].copy(this.J_(n)).sub(this.J_(par)).multiplyScalar(this.s).applyQuaternion(this.Q[par]).add(this.P[par]); }
  /** os qui suit son parent, avec une petite rotation propre (dans le monde si m) */
  suit(n, par, q, m) { if (this.o.NO[n] === undefined) return; this.bout(n, par); if (!q) this.Q[n].copy(this.Q[par]); else if (m) this.Q[n].multiplyQuaternions(q, this.Q[par]); else this.Q[n].multiplyQuaternions(this.Q[par], q); }
  /** un point du corps, dans le monde (position de repos, en mètres depuis l'os) */
  point(n, x, y, z) { return V(x, y, z).multiplyScalar(this.s).applyQuaternion(this.Q[n]).add(this.P[n]); }
  /** un point donné dans la pose de repos du corps entier */
  pt(n, p, o = V()) { return o.copy(p).sub(this.J_(n)).multiplyScalar(this.s).applyQuaternion(this.Q[n]).add(this.P[n]); }
  /** deux os qui rejoignent un point ; w : force (0 : mouvement d'acteur, 1 : but atteint) */
  membre(a, b, m, but, pole, w = 1, tend = 1) {
    const s = this.s, A = this.P[a], Ja = this.J_(a), Jb = this.J_(b), Jm = this.J_(m), L1 = Jb.distanceTo(Ja) * s, L2 = Jm.distanceTo(Jb) * s, dir = V().subVectors(but, A); let D = Math.max(.05, dir.length()); dir.normalize(); const mx = (L1 + L2) * .995 * tend; if (D > mx) D = mx; const mn = Math.abs(L1 - L2) * 1.05 + .06; if (D < mn) D = mn;
    const q = clamp((L1 * L1 - L2 * L2 + D * D) / (2 * D), -L1, L1), h = Math.sqrt(Math.max(0, L1 * L1 - q * q)), p = V().copy(pole).addScaledVector(dir, -pole.dot(dir)).normalize(), co = V().copy(A).addScaledVector(dir, q).addScaledVector(p, h), fi = V().copy(A).addScaledVector(dir, D), pl = this.PB[a];
    const os = (u, v, Q) => { base(M1, u, pl); M2.copy(M1).invert(); base(M1, v, p); return Q.setFromRotationMatrix(M1.multiply(M2)); }; os(d0.subVectors(Jb, Ja).clone(), V().subVectors(co, A), q1); if (w >= 1) this.Q[a].copy(q1); else this.Q[a].slerp(q1, w); this.bout(b, a); os(d0.subVectors(Jm, Jb).clone(), V().subVectors(fi, co), q1); if (w >= 1) this.Q[b].copy(q1); else this.Q[b].slerp(q1, w); return this.bout(m, b);
  }
  /** choisit et fond les mouvements d'acteurs ; rend les orientations absolues dans QF et le bassin dans pA */
  jouer(nom, v, dt, lent = .9) {
    if (!CLIPS[nom]) nom = 'zombie'; if (this.clA !== nom) { this.clB = this.clA; this.tB = this.tA; this.clA = nom; this.mx = this.clB ? 0 : 1; } this.mx = Math.min(1, this.mx + dt / .38); const c = CLIPS[nom], an = c.v * this.LJ, r = an > .05 ? clamp(v / an, .12, 2.6) : lent; this.tA += dt * r; const dur = c.n / 30; this.ph = (this.tA % dur) / dur; lire(nom, this.tA, qA, pA);
    if (this.mx < 1 && this.clB) { const e = CLIPS[this.clB], ab = e.v * this.LJ; this.tB += dt * (ab > .05 ? clamp(v / ab, .12, 2.6) : lent); lire(this.clB, this.tB, qB, pB); const k = doux(this.mx); for (const i of OSM) { qB[i].slerp(qA[i], k); qA[i].copy(qB[i]); } pA.lerpVectors(pB, pA, k); }
    const W = this.WQ ||= mkQ(); for (const i of OSM) PARC[i] < 0 ? W[i].copy(qA[i]) : W[i].multiplyQuaternions(W[PARC[i]], qA[i]);
    for (const n in IDX) { const q = this.QF[n].multiplyQuaternions(W[IDX[n]], this.R0[n]); q.set(-q.x, q.y, -q.z, q.w); } return pA;
  }
  /** ce qui pend : ressort entre la position de repos du bout et la gravité ; tip : bout au repos (repère du corps) */
  pendule(n, par, tip, k, am, gr, dt, on, ob, vent) {
    if (this.o.NO[n] === undefined) return; this.bout(n, par); const e = this.cib['p' + n] ||= { x: V(), v: V(), L: 0 }, T_ = V().copy(tip).multiplyScalar(this.s).applyQuaternion(this.Q[par]); if (on) T_.applyQuaternion(on); const P = this.P[n], L = e.L = T_.length(), but = V().addVectors(P, T_); if (this.neuf || e.x.distanceToSquared(but) > 4) { e.x.copy(but); e.v.set(0, 0, 0); }
    const m = Math.min(4, Math.ceil(dt / .012)), h = Math.min(dt, .05) / m; for (let i = 0; i < m; i++) { e.v.addScaledVector(b0.subVectors(but, e.x), k * h); e.v.addScaledVector(PES, gr * h); if (vent) e.v.addScaledVector(vent, h); e.v.multiplyScalar(Math.exp(-am * h)); e.x.addScaledVector(e.v, h); if (ob) for (const o of ob) { const w = c0.subVectors(e.x, o.c), l = w.length(); if (l < o.r && l > 1e-4) { w.divideScalar(l); e.x.addScaledVector(w, o.r - l); const q = e.v.dot(w); if (q < 0) e.v.addScaledVector(w, -q); } } const d = c0.subVectors(e.x, P); const l = d.length() || 1e-4; e.x.copy(P).addScaledVector(d, L / l); }
    this.Q[n].setFromUnitVectors(a0.copy(T_).normalize(), b0.subVectors(e.x, P).normalize()).multiply(on ? q0.multiplyQuaternions(on, this.Q[par]) : this.Q[par]);
  }
  /** p : son point au sol ; f : vers où il regarde ; o : { e : état, regard, prise : { t, m }, te } */
  animer(p, f, dt, o = {}) {
    dt = clamp(dt, .001, .1); if (o.u) this.orienter(p, o.u, dt); TF = this.tf || null; PES.set(0, -1, 0); if (TF) { PES.applyQuaternion(TF.Ri); p = TF.i(p.clone()); f = f.clone().applyQuaternion(TF.Ri); o = { ...o, regard: o.regard && TF.i(o.regard.clone()), prise: o.prise && { ...o.prise, t: TF.i(o.prise.t.clone()), m: o.prise.m && TF.i(o.prise.m.clone()) } }; }
    this.env = TF ? (1 + TF.b.y) / 2 : 0; this.t += dt; const t = this.t, e = o.e || 'rode', sol = TF ? Math.max(p.y - (o.air ? .5 : .98), appui_(p.x, p.y + .3, p.z)) : appui(p.x, p.y + .3, p.z), s = this.s; if (e !== this.e0) { this.e0 = e; this.te = 0; } this.te += dt;
    if (!this.neuf && this.g.distanceTo(a0.set(p.x, sol, p.z)) > 2.5) this.neuf = 1; const av = this.g.clone(); if (this.neuf) { this.g.set(p.x, sol, p.z); this.v.set(0, 0, 0); this.y = Math.atan2(-f.x, -f.z); av.copy(this.g); } else { const k = 1 - Math.exp(-dt * 13); this.g.x += (p.x - this.g.x) * k; this.g.z += (p.z - this.g.z) * k; this.g.y += clamp(sol - this.g.y, -.6, .6) * (1 - Math.exp(-dt * 9)); }
    const mv = V().subVectors(this.g, av).setY(0).divideScalar(dt); if (mv.length() > 10) mv.setLength(10); this.v.lerp(mv, 1 - Math.exp(-dt * 9)); const v = this.v.length(), y0 = this.y; { let d = Math.atan2(-f.x, -f.z) - this.y; d = Math.atan2(Math.sin(d), Math.cos(d)); this.y += d * (1 - Math.exp(-dt * 7)); } this.vy = this.va('vy', clamp((this.y - y0) / dt, -4, 4), 6, dt);
    this.F = V(-Math.sin(this.y), 0, -Math.cos(this.y)); this.Dr = V(Math.cos(this.y), 0, -Math.sin(this.y)); this.B = Ry(this.y); this.vit = v; this.pose(e, dt, t, v, o); if (!o.prise) this.murs(dt); const g_ = (this.gW ||= V()).copy(this.g); this.yW = this.y; if (TF) { for (const n of this.o.os) { TF.m(this.P[n]); this.Q[n].premultiply(TF.R); } TF.m(g_); }
    if (this.apres) this.apres(dt); this.ecrire();
    this.gv += (this.gueule - this.gv) * Math.min(1, dt * 12); this.tetePos.copy(this.P.tete).addScaledVector(TF ? w0.copy(TF.b).negate() : Y, .12); if (this.bo) this.bouche.copy(this.bo); else this.bouche.copy(this.P.machoire).addScaledVector(V(0, 0, -1).applyQuaternion(this.Q.tete), .12); this.neuf = 0; this.m.visible = this.om.visible = true; this.om.position.copy(g_); if (TF) { this.om.position.addScaledVector(TF.b, -.012); this.om.quaternion.copy(TF.R); } else { this.om.position.y += .012; this.om.quaternion.identity(); } this.om.scale.set(1.5, 1, 1.5); TF = null; PES.set(0, -1, 0);
  }
  ecrire() { const s = this.s; for (let i = 0; i < this.os.length; i++) { const n = this.o.os[i], k = this.ech?.[n] ?? 1; this.os[i].matrixWorld.compose(this.P[n], this.Q[n], c0.set(s * k, s * k, s * k)); } }
  /** corps entier depuis un mouvement d'acteur : bassin, dos, tête, jambes au sol ; pen : penché en plus ; acc : genoux pliés en plus */
  corps(nom, v, dt, { pen = 0, acc = 0, bras = 0, tor = 0, lent } = {}) {
    const s = this.s, B = this.B, p0 = this.jouer(nom, v, dt, lent), Q = this.Q, F_ = this.QF, sway = V(-p0.x, 0, -p0.z).multiplyScalar(this.LJ).applyQuaternion(B); this.P.bassin.copy(this.g).add(sway).addScaledVector(Y, (p0.y * this.LJ + this.hc * s) - acc).addScaledVector(this.F, -pen * .16);
    const pose = (n, a, b = 0) => { Q[n].copy(B); if (b) Q[n].multiply(Ry(b)); if (a) Q[n].multiply(Rx(-a)); Q[n].multiply(F_[n]); }; pose('bassin', pen * .35); pose('dos', pen * .7, tor * .4); this.bout('dos', 'bassin'); pose('torse', pen, tor); this.bout('torse', 'dos'); pose('cou', pen * .8, tor); this.bout('cou', 'torse'); pose('tete', 0, tor); this.bout('tete', 'cou');
    for (const c of ['G', 'D']) {
      this.suit('epaule' + c, 'torse'); const ep = this.o.NO['epaule' + c] !== undefined ? 'epaule' + c : 'torse', sg = SGN[c]; for (const n of ['bras', 'avant', 'main']) { Q[n + c].copy(B); if (tor) Q[n + c].multiply(Ry(tor)); Q[n + c].multiply(Rx(-pen * .35)); if (bras) Q[n + c].multiply(Rz(sg * bras * (n === 'bras' ? 1 : .6))); Q[n + c].multiply(F_[n + c]); } this.bout('bras' + c, ep); this.bout('avant' + c, 'bras' + c); this.bout('main' + c, 'avant' + c);
      for (const n of ['cuisse', 'tibia', 'pied']) Q[n + c].multiplyQuaternions(B, F_[n + c]); this.bout('cuisse' + c, 'bassin'); this.bout('tibia' + c, 'cuisse' + c); const fk = this.bout('pied' + c, 'tibia' + c).clone(), hp = fk.y - this.g.y - this.hc * s; let y1 = appui(fk.x, this.g.y + .55, fk.z); if (Math.abs(y1 - this.g.y) > .5) y1 = this.g.y; const ys = this.va('y' + c, y1, 16, dt); fk.y = ys + this.hc * s + Math.max(0, hp + acc * .0);
      const gn = V().copy(this.P['tibia' + c]).sub(this.P['cuisse' + c]).lerp(V().copy(this.F), .35).addScaledVector(this.Dr, sg * .10); this.membre('cuisse' + c, 'tibia' + c, 'pied' + c, fk, gn, 1, 1.03); if (this.o.NO['orteils' + c] !== undefined) { this.bout('orteils' + c, 'pied' + c); const bas = 1 - pal(.05, .16, hp); q0.copy(Q['pied' + c]); const av = a0.set(0, 0, -1).applyQuaternion(q0), an = Math.asin(clamp(av.y, -1, 1)); Q['orteils' + c].copy(q0).multiply(Rx(-an * .85 * bas * (an < 0 ? 1 : .3))); }
      const bas = hp < .035, k = 'b' + c; if (bas && !this[k] && v > .15 && !this.neuf) { this.pas?.(this.P['pied' + c], v, c); this.choc = 1; } this[k] = bas || (hp < .06 && this[k]);
    }
    this.choc = (this.choc || 0) * Math.exp(-dt * 9);
  }
  /** tête et cou se tournent vers un point ; k : force */
  regarder(but, k, dt, { lac = 1.15, tan = .7, inc = 0, vit = 6, ht = 0 } = {}) {
    const d = but ? V().subVectors(but, this.P.tete).normalize() : this.F, yw = Math.atan2(d.dot(this.Dr), d.dot(this.F)), pt = Math.asin(clamp(d.y, -1, 1)), ay = this.va('ry', clamp(yw, -lac, lac), vit, dt) * k, ax = this.va('rx', clamp(pt, -tan, tan * .8), vit, dt) * k, az = inc;
    const n = this.Q.cou; q0.copy(this.B).multiply(Ry(-ay * .42)).multiply(Rx(ax * .45)).multiply(Rz(az * .4)).multiply(q1.copy(this.B).invert()); n.premultiply(q0); this.bout('tete', 'cou'); q2.copy(this.B).multiply(Ry(-ay)).multiply(Rx(ax + ht)).multiply(Rz(az)); this.Q.tete.slerp(q2.multiply(q1.identity().slerp(q3.copy(this.B).invert().multiply(this.Q.tete), 1 - k * .8)), 1);
  }
  machoire(a) { this.suit('machoire', 'tete', Rx(-a)); }
  /** plie les doigts : c = 0 ouverts, 1 fermés */
  doigts(c, k, dt, suf = '') { const n = suf + c, pm = this.o.m.paume?.[n]; if (!pm || this.o.NO['doigts' + n] === undefined) return; const kk = this.va('dg' + n, k, 10, dt), ax = this.AX ||= {}; const q = ax[n] ||= { a: V(...pm.a), p: V(...(pm.p || pm.a)) }; this.suit('doigts' + n, 'main' + n, Qn().setFromAxisAngle(q.a, kk * 1.25)); this.suit('bouts' + n, 'doigts' + n, Qn().setFromAxisAngle(q.a, .10 + kk * 1.35)); this.suit('pouce' + n, 'main' + n, Qn().setFromAxisAngle(q.p, kk * .8)); }
  /** oriente une main : doigts vers d, paume vers n ; w : force */
  paume(n, d, nor, w = 1) { const h = 'main' + n, pm = this.o.m.paume?.[n]; if (!pm) return; const c = this.PM ||= {}, r = c[n] ||= (() => { const df = V().subVectors(this.J_('bouts' + n), this.J_('doigts' + n)).normalize(), a = V(...pm.a); return { d: df, n: V().crossVectors(a, df).normalize() }; })(); base(M1, r.d, r.n); M2.copy(M1).invert(); base(M1, d, nor); q1.setFromRotationMatrix(M1.multiply(M2)); if (w >= 1) this.Q[h].copy(q1); else this.Q[h].slerp(q1, w); }
  /** marche posée : chaque membre reste planté au sol, puis fait un pas quand le corps l'a dépassé */
  marche(L, dt, v) {
    const s = this.s, M = this.MB ||= {}, dir = v > .1 ? V().copy(this.v).divideScalar(v) : this.F, dur = clamp(.34 - v * .048, .085, .34), occ = [0, 0]; for (const l of L) { const m = M[l.n]; if (m && m.u < 1) occ[l.g]++; }
    for (const l of L) {
      const m = M[l.n] ||= { p: V(), de: V(), u: 1, h: 0 }, ho = V().copy(this.g).addScaledVector(this.Dr, l.x * s).addScaledVector(this.F, l.z * s), sol = q => { const y = appui_(q.x, this.g.y + .55, q.z); return Math.abs(y - this.g.y) < .5 ? y : this.g.y; }; if (this.neuf || m.p.distanceToSquared(ho) > 4) { m.p.copy(ho); m.p.y = sol(ho); m.u = 1; m.h = 0; }
      const am = Math.min(l.a * s, v * dur * 1.35 + .05), er = V().subVectors(m.p, ho).setY(0), tr = -er.dot(dir), la = Math.sqrt(Math.max(0, er.lengthSq() - tr * tr));
      if (m.u >= 1) { m.h = 0; const seuil = v > .15 ? am : .13 * s, trop = tr > seuil || la > .15 * s || er.length() > am + .16 * s; if (trop && (!occ[1 - l.g] || tr > am * 1.7 || er.length() > .55 * s)) { m.de.copy(m.p); m.u = 0; occ[l.g]++; } }
      if (m.u < 1) { m.u = Math.min(1, m.u + dt / dur); const u = doux(m.u), bu = V().copy(ho).addScaledVector(dir, v > .15 ? am * .92 : 0).addScaledVector(this.v, dur * (1 - m.u)); m.p.lerpVectors(m.de, bu, u); m.p.y = m.de.y + (sol(bu) - m.de.y) * u; m.h = Math.sin(Math.PI * m.u) * (l.h + .05 * Math.min(1, v / 3)) * s; if (m.u >= 1) { m.h = 0; m.p.y = sol(m.p); this.pas?.(TF ? TF.m(m.p.clone()) : m.p, v, l.n); } }
    } return M;
  }
  /** les bras se replient devant un mur au lieu de le traverser */
  murs(dt) {
    const NO = this.o.NO, Q = this.Q, P = this.P; for (const d of ['', '2']) for (const c of ['G', 'D']) {
      const a = 'bras' + d + c, av = 'avant' + d + c, m = 'main' + d + c, bt = 'bouts' + d + c; if (NO[a] === undefined) continue; const A = P[a], lame = c === 'G' && !d && this.o.m.pointe, T_ = lame ? this.pt(m, this.PTE ||= V(...this.o.m.pointe)) : NO[bt] !== undefined ? V().copy(P[bt]).addScaledVector(d0.subVectors(P[bt], P[m]), .7) : P[m].clone(); T_.y = Math.max(T_.y, this.g.y + .16);
      const r = V().subVectors(T_, A), L = r.length() || 1; r.divideScalar(L); const l = rayon_(A, r, L + .03), k = this.va('mu' + d + c, l < L ? L - l + .03 : 0, 16, dt); if (k < .012) continue;
      const rel = {}; for (const n of ['doigts', 'bouts', 'pouce']) { const o = n + d + c; if (NO[o] !== undefined) rel[o] = Q[m].clone().invert().multiply(Q[o]); } const rm = Q[av].clone().invert().multiply(Q[m]), but = V().copy(P[m]).addScaledVector(r, -k), co = V().subVectors(P[av], A); if (co.clone().addScaledVector(r, -co.dot(r)).lengthSq() < 1e-4) co.copy(Y).negate();
      /* le coude cherche aussi la place : dehors, sinon vers le bas, sinon vers l'arrière */
      let mi = null, md = -1; for (const p of [co, V(0, -1, 0), V().copy(this.F).negate(), V().copy(this.Dr).multiplyScalar(-SGN[c])]) { this.membre(a, av, m, but, p, 1); const e = P[av], q = distance_(e.x, e.y, e.z); if (q > md) { md = q; mi = p; } if (q > .07) { mi = null; break; } } if (mi) this.membre(a, av, m, but, mi, 1);
      Q[m].multiplyQuaternions(Q[av], rm); for (const o in rel) Q[o].multiplyQuaternions(Q[m], rel[o]); if (NO['doigts' + d + c] !== undefined) { this.bout('doigts' + d + c, m); if (NO[bt] !== undefined) this.bout(bt, 'doigts' + d + c); if (NO['pouce' + d + c] !== undefined) this.bout('pouce' + d + c, m); }
    }
  }
  pose(e, dt, t, v, o) { if (this.rampe) ramper(this, e, dt, t, v, o); else POSES[this.k](this, e, dt, t, v, o); }
}
/** point autour de l'épaule : dehors, bas, devant, en longueurs de bras */
/** une jambe en moins : il se traîne sur les bras, le ventre au sol, et continue d'avancer */
function ramper(g, e, dt, t, v, o) {
  const s = g.s, B = g.B, Q = g.Q, pr = o.prise, ph = g.rph = ((g.rph || 0) + dt * (.35 + v * .95)) % 1, H = .30 + .02 * Math.sin(t * 1.7) + (pr ? .16 : 0), os = (n, a, y, z, par) => { Q[n].copy(B).multiply(Ry(y)).multiply(Rx(-a)).multiply(Rz(z)); if (par) g.bout(n, par); }, w = ph * 6.283, tw = .16 * Math.sin(w) * Math.min(1, v);
  g.P.bassin.copy(g.g).addScaledVector(Y, H * s).addScaledVector(g.F, -.42 * s); os('bassin', 1.42, -tw * .6, tw * .5); os('dos', 1.36, tw * .4, 0, 'bassin'); os('torse', 1.12 - (pr ? .3 : 0) + .04 * Math.sin(w * 2), tw, -tw * .4, 'dos'); os('cou', .55, tw * .5, 0, 'torse'); g.bout('tete', 'cou'); g.regarder(o.regard, .85, dt, { ht: .25, tan: 1.0, inc: .12 * Math.sin(t * .9) }); g.machoire(.05 + g.gv * .6);
  if (g.o.NO.cageG !== undefined) for (const c of ['G', 'D']) g.suit('cage' + c, 'torse'); for (const n of ['coeur', 'bobineG', 'bobineD', 'lHG0', 'lHG1', 'lHG2', 'lHD0', 'lHD1', 'lHD2', 'lBG0', 'lBG1', 'lBG2', 'lBD0', 'lBD1', 'lBD2', 'boyau0', 'boyau1', 'boyau2', 'boyau3', 'jupeA', 'jupeR']) if (g.o.NO[n] !== undefined) g.suit(n, g.o.os[g.o.par[g.o.NO[n]]]);
  for (const c of ['G', 'D']) {
    const sg = SGN[c], k = (ph + (c === 'G' ? 0 : .5)) % 1, av = k < .38 ? pal(0, .38, k) : 1 - (k - .38) / .62, lev = k < .38 ? Math.sin(k / .38 * Math.PI) * .16 : 0; g.suit('epaule' + c, 'torse', Rz(sg * .1)); g.bout('bras' + c, 'epaule' + c);
    let but = V().copy(g.g).addScaledVector(g.Dr, sg * (.30 + .05 * lev) * s).addScaledVector(g.F, (.34 + .42 * av) * s).addScaledVector(Y, (.06 + lev) * s); if (pr) but = V().copy(pr.t).addScaledVector(g.Dr, sg * .12); but = doucement(g, 'rm' + c, but, dt, pr ? 14 : 20); g.membre('bras' + c, 'avant' + c, 'main' + c, but, V().copy(g.Dr).multiplyScalar(sg * .8).addScaledVector(Y, .75), 1, 1.02); Q['main' + c].copy(Q['avant' + c]); g.doigts(c, .15 + lev * 2, dt);
    g.bout('cuisse' + c, 'bassin'); const p = V().copy(g.P['cuisse' + c]).addScaledVector(g.F, (-.74 + .10 * Math.sin(w + (sg > 0 ? 2 : 0)) * Math.min(1, v)) * s).addScaledVector(g.Dr, sg * .10 * s); p.y = g.g.y + .10 * s; g.membre('cuisse' + c, 'tibia' + c, 'pied' + c, p, V().copy(g.Dr).multiplyScalar(sg).addScaledVector(Y, -.2), 1, 1.02); Q['pied' + c].copy(B).multiply(Rx(-1.5)); if (g.o.NO['orteils' + c] !== undefined) g.suit('orteils' + c, 'pied' + c);
    if (k < .38 !== !!g['rk' + c]) { g['rk' + c] = k < .38; if (k >= .38 && v > .1) g.pas?.(g.P['main' + c], v, 'main' + c); }
  }
  g.lum.value = .8; g.U.uYe.value = 2.2; g.hal?.cacher();
}
const autour = (g, a, c, l) => { const A = g.P[a + c], LA = (g.J_(a + c).distanceTo(g.J_('avant' + a.slice(4) + c)) + g.J_('avant' + a.slice(4) + c).distanceTo(g.J_('main' + a.slice(4) + c))) * g.s; return V().copy(A).addScaledVector(g.Dr, SGN[c] * l[0] * LA).addScaledVector(Y, -l[1] * LA).addScaledVector(g.F, l[2] * LA); };
const doucement = (g, n, but, dt, r) => { const c = g.cib[n] ||= V().subVectors(but, g.g); if (g.neuf) c.subVectors(but, g.g); c.lerp(b0.subVectors(but, g.g).clone(), 1 - Math.exp(-dt * r)); return V().addVectors(g.g, c); };
const POSES = {
  /* ================= L'Écorché : lourd, voûté, la lame qui racle, les côtes qui s'ouvrent ================= */
  ecorche(g, e, dt, t, v, o) {
    const pr = o.prise, ch = e === 'chasse', offre = e === 'offre', tend = e === 'tend' || e === 'ouvre', jet = e === 'lance', mange = e === 'mange', bouge = v > .12, te = g.te, souf = Math.sin(t * (ch ? 4.2 : 1.7)), nom = mange || pr || offre ? 'attente' : !bouge ? (tend || jet ? 'attente' : e === 'sonne' ? 'attente' : 'colere') : v > 2 ? 'lourdc' : e === 'fouille' || e === 'enquete' ? 'dino' : 'lourd';
    const pen = g.va('pen', mange ? .95 : offre ? .06 : tend ? -.22 : jet ? .38 : pr ? .24 : ch ? .34 : e === 'fouille' ? .34 : e === 'ecoute' ? .02 : e === 'sonne' ? .5 : .15, tend ? 8 : jet ? 14 : 4, dt), acc = g.va('acc', mange ? .46 : tend ? .06 : jet ? .12 : pr ? .08 : ch ? .05 : .02, 5, dt), tor = g.va('tor', e === 'fouille' ? .4 * Math.sin(t * 1.2) : e === 'ecoute' ? .22 * Math.sin(t * .9) : 0, 3, dt), trem = tend ? Math.sin(t * 53) * .018 : 0;
    g.corps(nom, v, dt, { pen: pen + trem, acc, bras: .16, tor, lent: .75 }); g.Q.torse.multiply(Rx(.022 * souf)); for (const n of ['cou', 'tete']) g.bout(n, n === 'cou' ? 'torse' : 'cou');
    /* un craquement de nuque, de temps en temps */
    if ((g.tic = (g.tic ?? 3) - dt) < 0) { g.tic = 2.5 + Math.random() * 5; g.tix = (Math.random() - .5) * 1.1; } const inc = g.va('inc', e === 'ecoute' ? .45 * Math.sin(t * .8) : g.tic < .55 ? g.tix || 0 : 0, 22, dt);
    g.regarder(o.regard, tend ? .6 : o.regard ? .95 : .62, dt, { inc: inc + trem * 3, ht: .46 }); if (tend) { g.Q.tete.premultiply(q0.copy(g.B).multiply(Rx(.45 * pal(.1, .5, te))).multiply(q1.copy(g.B).invert())); } if (mange) g.Q.tete.premultiply(q0.copy(g.B).multiply(Rx(-.35 + .16 * Math.sin(t * 8.5))).multiply(q1.copy(g.B).invert())); g.machoire(.05 + g.gv * .62 + .015 * Math.sin(t * 7));
    /* épaules qui respirent */
    for (const c of ['G', 'D']) { const sg = SGN[c]; g.suit('epaule' + c, 'torse', Rz(sg * (.05 * souf + (tend ? .16 : 0)))); g.bout('bras' + c, 'epaule' + c); g.bout('avant' + c, 'bras' + c); g.bout('main' + c, 'avant' + c); }
    /* bras droit : la main qui attrape */
    { let l = null, w = 0, cr = .30 + .12 * Math.sin(t * 1.3), but = null; if (pr) { but = V().copy(pr.t).addScaledVector(Y, -.06).addScaledVector(g.Dr, .10).addScaledVector(g.F, -.05); w = 1; cr = .85; } else if (offre) { l = [.02, .34, .60 + .02 * souf]; w = 1; cr = .16; } else if (tend) { l = [.80, -.12, .22]; w = 1; cr = .12; } else if (jet) { l = [.55, .30, -.45]; w = 1; cr = .5; } else if (mange) { l = [.05, .72 + .06 * Math.sin(t * 8.5), .62]; w = 1; cr = .7; } else if (ch) { l = [.14, .30 + .10 * Math.sin(g.ph * 6.283), .80]; w = .8; cr = .22 + .2 * Math.sin(t * 6); } else if (e === 'fouille') { l = [.25, .48, .62 + .12 * Math.sin(t * 2.1)]; w = .75; cr = .25; } if (l) but = autour(g, 'bras', 'D', l); const wk = g.va('wD', w, 7, dt); if (but || wk > .01) { but ||= g.P.mainD.clone(); but = doucement(g, 'mD', but, dt, pr ? 14 : 8); g.membre('brasD', 'avantD', 'mainD', but, V().copy(g.F).multiplyScalar(-.7).addScaledVector(g.Dr, .75).addScaledVector(Y, -.35), wk, pr ? 1.2 : 1); g.Q.mainD.slerp(g.Q.avantD, wk * .8); if (offre && g.paume) g.paume('D', V().copy(g.F).addScaledVector(Y, .12).normalize(), Y, .9); else if (wk > .3) g.Q.mainD.multiply(Rx(.25 * wk)); } g.doigts('D', cr, dt); }
    /* bras gauche : la lame ; au pas, sa pointe racle le sol */
    { let l = null, w = 0, but = null, rx = 0; const sc = pr ? Math.sin(t * 13) : 0; if (pr) { but = (pr.m ? V().copy(pr.m) : V().copy(pr.t).addScaledVector(Y, -.45)).addScaledVector(Y, .42 + .05 * sc).addScaledVector(g.F, -.30 + .10 * sc).addScaledVector(g.Dr, -.12); w = 1; rx = .35; } else if (tend) { l = [.86, -.30, -.10]; w = 1; rx = -.2; } else if (jet) { l = [.70, .10, -.50]; w = 1; } else if (mange) { l = [.45, .66, .40]; w = 1; rx = .5; } else if (ch) { l = [.52, -.18 + .10 * Math.sin(g.ph * 6.283 + 3.1), .18]; w = .92; rx = .75; } if (l) but = autour(g, 'bras', 'G', l); const wk = g.va('wG', w, 6, dt); if (but || wk > .01) { but ||= g.P.mainG.clone(); but = doucement(g, 'mG', but, dt, 7); g.membre('brasG', 'avantG', 'mainG', but, V().copy(g.F).multiplyScalar(-.8).addScaledVector(g.Dr, -.6).addScaledVector(Y, .1), wk, pr ? 1.15 : 1); } const rr = g.va('rx', rx, 6, dt); g.Q.mainG.copy(g.Q.avantG).multiply(Rx(rr * .9)); if (!w) { const pte = g.pt('mainG', g.PTE ||= V(...g.o.m.pointe)), h = pte.y - g.g.y - .02; g.x.ra = clamp((g.x.ra || 0) + h * dt * 3.2, -.5, .7); q0.copy(g.B).multiply(Rz(g.x.ra * .55)).multiply(Rx(-g.x.ra * .25)).multiply(q1.copy(g.B).invert()); for (const n of ['brasG', 'avantG', 'mainG']) g.Q[n].premultiply(q0); g.bout('avantG', 'brasG'); g.bout('mainG', 'avantG'); g.racle = h < .05 && v > .3 ? 1 : 0; } else { g.x.ra = (g.x.ra || 0) * Math.exp(-dt * 4); g.racle = 0; } }
    /* cage thoracique : respire, puis s'ouvre comme une gueule */
    const ou = g.ouv = g.va('ouv', tend ? pal(.05, .55, te) : jet ? 1 : mange ? .75 + .25 * Math.sin(t * 8.5) : pr ? .55 : ch ? .16 : 0, tend ? 12 : 6, dt), cl = ou > .3 ? .05 * Math.sin(t * 31) * ou : 0; for (const c of ['G', 'D']) g.suit('cage' + c, 'torse', Ry(-SGN[c] * (ou * .82 + .035 + .03 * souf + cl)).multiply(Rx(.10 * ou)));
    /* cœur */
    const bat = t * (ch || pr ? 2.3 : tend ? 3 : 1.15) % 1, puls = Math.exp(-bat * 9) + .6 * Math.exp(-Math.abs(bat - .22) * 16); g.ech ||= {}; g.ech.coeur = 1 + .10 * puls; g.suit('coeur', 'torse'); g.puls = puls;
    /* ramures : elles rampent, et se dressent avant l'attaque */
    const h = g.va('li', tend ? 1 : jet ? .6 : ch ? .35 : 0, tend ? 6 : 2.5, dt); for (const [k, sg, bas] of [['lHG', -1, 0], ['lHD', 1, 0], ['lBG', -1, 1], ['lBD', 1, 1]]) for (let i = 0; i < 3; i++) { const n = k + i, par = i ? k + (i - 1) : 'torse', J0 = g.J_(n), J1 = i < 2 ? g.J_(k + (i + 1)) : null, tip = (g.TIP ||= {})[n] ||= (J1 ? V().subVectors(J1, J0) : V().subVectors(J0, g.J_(k + 1))).clone(), ph = t * (1.1 + .25 * bas) + sg * 1.3 + bas * 2.1 - i * .9, am = .07 + .05 * i + .10 * h, on = Qn().setFromEuler(EU.set(am * Math.sin(ph) + (bas ? .30 : .16) * h, am * Math.cos(ph * .83), sg * (am * Math.sin(ph * 1.21) + (bas ? .32 : .14) * h) + h * .06 * Math.sin(t * 21 + i))); g.pendule(n, par, tip, 150, 7, 1.5, dt, q3.copy(g.Q[par]).multiply(on).multiply(q2.copy(g.Q[par]).invert()).clone()); }
    /* boyaux et peau qui pendent */
    for (let i = 0; i < 4; i++) { const n = 'boyau' + i, J0 = g.J_(n), J1 = i < 3 ? g.J_('boyau' + (i + 1)) : null; g.pendule(n, i ? 'boyau' + (i - 1) : 'dos', (g.TIP[n] ||= J1 ? V().subVectors(J1, J0) : V(0, -.11, 0)), i ? 10 : 40, 2.6, 9, dt); } jupes(g, dt, t, v);
    g.lum.value = .55 + .55 * puls * .6 + (ch ? .35 : 0) + (tend ? 1.4 * pal(0, .6, te) + .5 * Math.sin(t * 26) : 0) + (jet ? .9 : 0); g.U.uYe.value = 2.2 + (ch || tend ? 1.6 : 0) + .25 * Math.sin(t * 9); { const h = g.hal ||= new Halos(g.S, 1); h.mettre(0, V().copy(g.P.coeur).addScaledVector(g.F, .09), .55 + .25 * ou, BRAISE, (.10 + .55 * ou) * (.7 + .5 * puls)); }
  },
  /* ================= La Traqueuse : accroupie, elle détale à six pattes, puis se dresse et hurle ================= */
  traqueuse(g, e, dt, t, v, o) {
    const s = g.s, pr = o.prise, ch = e === 'chasse', tend = e === 'tend', fat = e === 'fatigue', fou = e === 'fouille' || e === 'enquete', mange = e === 'mange', ec = e === 'ecoute', son = e === 'sonne', te = g.te, B = g.B, Q = g.Q, J = n => g.J_(n);
    const env = g.env, pend = env > .6 && ec; const six = g.va('six', pr || tend || pend ? 0 : env > .12 ? 1 : ch ? 1 : mange ? .95 : fat ? .7 : fou && v > .2 || v > 2 ? .85 : fou ? .45 : son ? .5 : 0, ch ? 9 : 4.5, dt), lev = g.va('lev', tend ? pal(0, .3, te) : pr ? .45 : pend ? .82 : 0, tend ? 13 : pend ? 2.6 : 5, dt), souf = Math.sin(t * (fat ? 7 : ch ? 8 : 1.6));
    const cahot = six * Math.min(1, v / 3) * .022 * Math.sin(t * 31), H = (J('bassin').y * (1 - six) + .455 * six) * (1 - lev) + .87 * lev + .006 * souf - (fat ? .05 : 0) - (son ? .1 : 0) + cahot, L = (.70 * six - (fat ? .16 : 0) + (mange ? .10 : 0)) * (1 - lev) - (pr ? .10 : .52) * lev + .02 * souf, rec = (-.20 * (1 - six) - .20 * six) * (1 - lev) - .02 * lev, lac = .10 * Math.min(1, v / 1.2) * Math.sin(t * (4 + v * 2.2)), rou = .07 * Math.min(1, v / 2) * Math.sin(t * (4 + v * 2.2) + 1.3), vib = tend ? Math.sin(t * 61) * .012 * pal(.15, .4, te) : 0;
    g.P.bassin.copy(g.g).addScaledVector(Y, H * s).addScaledVector(g.F, rec * s); const os = (n, a, y, z, par) => { Q[n].copy(B).multiply(Ry(y)).multiply(Rx(-a)).multiply(Rz(z)); if (par) g.bout(n, par); }; os('bassin', L * .5, lac, rou); os('dos', L * .8, -lac * .3, rou * .3 + vib, 'bassin'); os('torse', L, -lac * .9, -rou * .6 - vib, 'dos'); os('cou', L * .45 - lev * .2, -lac * .4, 0, 'torse'); g.bout('tete', 'cou');
    /* tête : gestes secs d'oiseau ; elle tremble quand elle hurle */
    if ((g.tq = (g.tq ?? 0) - dt) < 0) { g.tq = ec ? .5 + Math.random() * .9 : ch ? .4 + Math.random() * .8 : .7 + Math.random() * 2.4; g.tx = [(Math.random() - .5) * (o.regard ? .3 : 1.7), (Math.random() - .5) * .5, (Math.random() - .5) * (ec ? 1.7 : fou ? 1.1 : .7) * (ch ? .5 : 1)]; } const tx = g.tx || [0, 0, 0], hy = g.va('hy', tx[0], 26, dt), hp = g.va('hp', tx[1], 26, dt), hr = g.va('hr', tend ? .10 : tx[2], 24, dt), sec = tend ? pal(.2, .4, te) * .075 : ec && Math.sin(t * 1.9) > .8 ? .05 : 0;
    const cible = o.regard || V().copy(g.P.tete).addScaledVector(g.F, 3).addScaledVector(g.Dr, hy * 3).addScaledVector(Y, -.14 + hp); g.regarder(cible, .96, dt, { inc: hr + sec * Math.sin(t * 83), ht: .24 + (tend ? .22 * pal(.15, .4, te) : 0) - (mange ? .55 - .15 * Math.sin(t * 10) : 0), vit: ch ? 9 : 16, lac: 1.35, tan: 1.05 }); if (sec) Q.tete.multiply(Ry(sec * Math.sin(t * 97))); g.machoire(-.47 + g.gv * .88 + (ch ? .05 * Math.sin(t * 17) : 0));
    /* pieds et mains plantés au sol */
    const L6 = []; for (const c of ['G', 'D']) { const sg = SGN[c], k = c === 'G' ? 0 : 1; L6.push({ n: 'pied' + c, g: k, x: (Math.abs(J('pied' + c).x) * (1 - lev * .45) + .07 * six) * sg, z: -J('pied' + c).z * (1 - six) - .36 * six + (k ? .05 : -.04) * (1 - six), a: .30 + .20 * six, h: .09 }); if (six > .05) { L6.push({ n: 'main' + c, g: 1 - k, x: .45 * sg, z: .66, a: .46, h: .13 }); L6.push({ n: 'main2' + c, g: k, x: .37 * sg, z: .20, a: .40, h: .10 }); } } const M = g.marche(L6, dt, v);
    for (const c of ['G', 'D']) { const sg = SGN[c]; g.suit('cuisse' + c, 'bassin'); const m = M['pied' + c], b = V().copy(m.p).addScaledVector(Y, g.hc * s + m.h), lv = m.h > .01 ? .5 : 0; g.membre('cuisse' + c, 'tibia' + c, 'pied' + c, b, V().copy(g.F).multiplyScalar(.75).addScaledVector(g.Dr, sg * (.85 - .5 * lev)).addScaledVector(Y, .55 * (1 - lev)), 1, 1.04); const tal = g.va('ta' + c, (six * .45 + lv) * (1 - lev), 18, dt); Q['pied' + c].copy(B).multiply(Ry(-sg * .10)).multiply(Rx(-tal)); g.P['pied' + c].addScaledVector(Y, tal * .05 * s); g.suit('orteils' + c, 'pied' + c, Rx(tal * .8)); }
    /* quatre bras */
    for (const c of ['G', 'D']) {
      const sg = SGN[c]; g.suit('epaule' + c, 'torse', Rz(sg * (.03 * souf - .36 * lev))); for (const d of ['', '2']) {
        const a = 'bras' + d, av = 'avant' + d, mn = 'main' + d, bas = d ? 1 : 0; g.suit(a + c, d ? 'torse' : 'epaule' + c); g.suit(av + c, a + c); g.suit(mn + c, av + c);
        const LA = (J(a + c).distanceTo(J(av + c)) + J(av + c).distanceTo(J(mn + c))) * s, A = g.P[a + c], pt = l => V().copy(A).addScaledVector(g.Dr, sg * l[0] * LA).addScaledVector(Y, -l[1] * LA).addScaledVector(g.F, l[2] * LA), f = t * 1.7 + bas * 2 + sg; let but, r = 9, cr, pole = V().copy(g.Dr).multiplyScalar(sg * (.9 + .3 * six)).addScaledVector(Y, .30 + .85 * six).addScaledVector(g.F, -.45);
        if (pr) { r = 15; cr = .9; if (!d) but = V().copy(pr.t).addScaledVector(g.Dr, sg * .15).addScaledVector(Y, -.02).addScaledVector(g.F, .04); else { const m = pr.m && sg * b0.subVectors(pr.m, pr.t).dot(g.Dr) >= 0 ? pr.m : null; but = m ? V().copy(m) : V().copy(pr.t).addScaledVector(g.Dr, sg * .18).addScaledVector(Y, -.42); } }
        else if (tend) { const k = pal(.05, .32, te), y = .05 * Math.sin(t * 47 + f * 3); but = pt(d ? [.88, .16 - .1 * k + y, .34] : [.80, -.50 * k + y, .22]); r = 16; cr = .06; pole.copy(g.Dr).multiplyScalar(sg * .5).addScaledVector(Y, -.6).addScaledVector(g.F, -.5); }
        else if (pend) { but = V().copy(A).addScaledVector(Y, LA * (.90 - .05 * bas)).addScaledVector(g.Dr, sg * (.10 + .05 * bas + .05 * Math.sin(f * .8))).addScaledVector(g.F, .10 + .10 * Math.sin(f * .57 + bas)); r = 4; cr = .12 + .2 * Math.max(0, Math.sin(f * 1.7)); pole.copy(g.Dr).multiplyScalar(sg * .4).addScaledVector(g.F, -.9); }
        else { const rp = g.o.m.rep?.[mn + c], lib = g.pt('torse', rp ? V(...rp) : J(mn + c)); lib.addScaledVector(g.F, .05 * Math.sin(f * .9) + (d ? -.06 : .06) * Math.sin(t * (4 + v * 2.2) + (sg > 0 ? 0 : Math.PI)) * Math.min(1, v)).addScaledVector(Y, .035 * Math.sin(f * 1.3)).addScaledVector(g.Dr, sg * .03 * Math.sin(f * .7)); but = lib; const sol = g.g.y + .115 * s; if (but.y < sol) but.y = sol; const m = M[mn + c]; if (m && six > .05) but.lerp(d0.copy(m.p).addScaledVector(Y, .078 * s + m.h), pal(.15, .75, six)); r = six > .5 ? 60 : 10; cr = six > .5 ? .10 + (m?.h > .01 ? .35 : 0) : .06 + .26 * Math.max(0, Math.sin(f * 2.3) * Math.sin(f * .61)); }
        but = doucement(g, mn + c, but, dt, r); g.membre(a + c, av + c, mn + c, but, pole, 1, pr ? 1.22 : 1.06); Q[mn + c].copy(Q[av + c]); const po = pal(.35, .8, six) * (pr || tend ? 0 : 1); if (po > 0) g.paume(d + c, V().copy(g.F).multiplyScalar(.85).addScaledVector(g.Dr, sg * .35).addScaledVector(Y, -.42), V(0, -1, 0).addScaledVector(g.F, -.35), po); else if (tend) { const k = pal(.05, .3, te); g.paume(d + c, V().copy(g.Dr).multiplyScalar(sg * .75).addScaledVector(Y, d ? .05 : .75).addScaledVector(g.F, .25), V().copy(g.F), k); } g.doigts(c, cr, dt, d);
      }
    }
    /* cheveux : neuf faisceaux autour du crâne ; ils tombent droit, volent quand elle court, s'ouvrent en couronne quand elle hurle */
    const tc = V(0, .085, -.02).multiplyScalar(s).applyQuaternion(Q.tete).add(g.P.tete), ob = [{ c: tc, r: .108 * s }, { c: V(0, -.03, .015).multiplyScalar(s).applyQuaternion(Q.tete).add(g.P.tete), r: .07 * s }], ob2 = [...ob, { c: V(0, .12, .02).multiplyScalar(s).applyQuaternion(Q.torse).add(g.P.torse), r: .125 * s }], cri = tend ? pal(.2, .4, te) : 0, TI = g.TIP ||= {}, NB = g.o.m.nch || 3;
    (g.o.m.meches || []).forEach(([k, az], c) => {
      const av = Math.abs(az) < .7, a = az + (av ? Math.sign(az) * .75 * cri : 0), si = -Math.sin(a), co = Math.cos(a), on = Math.sin(t * (12 + c % 4 * 2.3) + c * 1.9), ta = cri * 7 * Math.cos(t * (9 + c % 3 * 2) + c * 2.7), R = cri * (19 + 5 * Math.sin(c * 2.3)), vent = V().addScaledVector(g.Dr, si * R + co * ta + (av ? Math.sign(si) * 1.7 : 0) + .9 * Math.sin(t * 1.9 + c * 1.3)).addScaledVector(g.F, co * R - si * ta - (av ? .5 : 0) + .8 * Math.sin(t * 1.6 + c * 2.1)).addScaledVector(Y, cri * (13 + 7 * Math.sin(c * 1.7 + .6) + 8 * on));
      for (let i = 0; i < NB; i++) { const n = k + i, tip = TI[n] ||= (i < NB - 1 ? V().subVectors(J(k + (i + 1)), J(n)) : V().subVectors(J(n), J(k + (i - 1)))); g.pendule(n, i ? k + (i - 1) : 'tete', tip, i ? 3 : 24 - 20 * cri, 2.4, 11, dt, null, av ? ob : ob2, vent); }
    });
    /* robe */
    { const av = Math.max(...['G', 'D'].map(c => a0.subVectors(g.P['tibia' + c], g.P['cuisse' + c]).normalize().dot(g.F))); for (const [n, sg] of [['jupeA', 1], ['jupeR', -1]]) { const tip = TI[n] ||= V(0, -.36, 0); g.pendule(n, 'bassin', tip, 5 + 60 * env, 2.6 + 3 * env, 9 * (1 - .8 * env), dt); void sg; } g.x.avj = av; }
    g.lum.value = 1; g.U.uYe.value = 1.5 + (ch || tend ? 1.4 : 0) + .15 * Math.sin(t * 13);
  },
  /* ================= Le Recousu : il boite, il grésille, il se charge ; sa mâchoire se décroche pour dévorer ================= */
  recousu(g, e, dt, t, v, o) {
    const dort = e === 'branche', col = e === 'colle', mort = e === 'meurt', main = e === 'main', fixe = dort || col || mort || main, s = g.s, Q = g.Q, B = g.B, pr = o.prise, ch = e === 'chasse', tend = e === 'tend', jet = e === 'lance', mache = e === 'mange' && g.te < 1.9, mange = e === 'mange' && !mache, te = g.te, bouge = v > .12, gr = g.grand || 0, souf = Math.sin(t * (ch ? 3.6 : 1.5)); g.U.uMe.value = 1;
    /* un court-circuit de temps en temps : tout le corps sursaute */
    if ((g.cc = (g.cc ?? 2) - dt) < 0) { g.cc = (ch ? 1.2 : 2.2) + Math.random() * 4; g.cj = 1; g.cs = (Math.random() - .5) * 2; } g.cj = (g.cj || 0) * Math.exp(-dt * 7); const cj = g.cj * (pr || mange ? .3 : 1), sec = cj * Math.sin(t * 58);
    const nom = pr || mange || mache || fixe ? 'attente' : !bouge ? (tend || jet || e === 'sonne' ? 'attente' : 'colere') : v > 1.9 ? 'lourdc' : e === 'fouille' ? 'lourd' : 'boite', c_ = g.va('ch', tend ? pal(0, 1.05, te) : col ? .42 + .25 * Math.sin(t * 37) : 0, tend || col ? 9 : 5, dt), pen = g.va('pen', dort ? .30 : col ? .12 + .07 * Math.sin(t * 9) : mort ? .66 : main ? .44 : mange ? .62 : tend ? -.16 : jet ? .34 : pr ? .10 - .14 * gr : ch ? .24 : e === 'fouille' ? .26 : e === 'sonne' ? .42 : .06, tend ? 6 : jet ? 15 : mort ? 1.7 : 4, dt), acc = g.va('acc', mort || main ? .50 : dort ? .02 : mange ? .34 : tend ? .13 : pr ? .05 : .03, mort ? 1.8 : 5, dt), tor = g.va('tor', col ? .22 * Math.sin(t * 5.3) : e === 'fouille' ? .35 * Math.sin(t * 1.1) : e === 'ecoute' ? .2 * Math.sin(t * .8) : 0, 3, dt), trem = c_ * .022 * Math.sin(t * 57);
    g.corps(nom, v, dt, { pen: pen + trem + .05 * sec, acc, bras: .20, tor: tor + .05 * cj * g.cs, lent: .7 }); Q.torse.multiply(Rx(.024 * souf)); g.bout('cou', 'torse'); g.bout('tete', 'cou');
    const inc = g.va('inc', e === 'ecoute' ? .3 * Math.sin(t * .9) : .10 * Math.sin(t * .5), 5, dt) + cj * .5 * (g.cs || 0) + .12 * sec; g.regarder(o.regard, tend ? .55 : pr ? 1 : o.regard ? .9 : .55, dt, { inc: inc + trem * 2, ht: .20 + .30 * gr, tan: 1 }); const pq = a => q0.copy(B).multiply(Rx(a)).multiply(q1.copy(B).invert()); if (tend) Q.tete.premultiply(pq(.40 * c_)); { const b = g.va('bas', dort ? o.regard ? .10 : .80 : mort ? .85 : 0, dort ? 2.2 : 3, dt); if (b > .01) Q.tete.premultiply(pq(-b)); } if (col) Q.tete.premultiply(pq(.25 + .30 * Math.sin(t * 8.3))); if (mange) Q.tete.premultiply(pq(-.25 + .12 * Math.sin(t * 7.5))); if (mache) Q.tete.premultiply(pq(.10 * Math.sin(te * 14) * (1 - pal(1.3, 1.5, te)) + .62 * pal(1.35, 1.6, te) * (1 - pal(1.72, 1.9, te))));
    /* la gueule : le crâne bascule en arrière, la mâchoire se décroche et s'allonge */
    if (gr) { Q.tete.premultiply(pq(.92 * gr)); g.P.tete.addScaledVector(Y, .055 * gr * s).addScaledVector(g.F, .105 * gr * s); (g.ech ||= {}).tete = 1 + .20 * gr; g.ech.machoire = 1 + .46 * gr; } else if (g.ech) g.ech.tete = g.ech.machoire = 1;
    g.machoire(-.26 + g.gv * .52 * (1 - gr) + gr * 1.40 + .02 * Math.sin(t * 5) * (1 - gr) + .10 * sec + .03 * gr * Math.sin(t * 27)); g.P.machoire.addScaledVector(V(0, -.9, -.6).applyQuaternion(Q.tete), .060 * gr * s); g.bo = gr > .02 ? (g.bo_ ||= V()).copy(g.P.machoire).addScaledVector(g.F, .17 * s).addScaledVector(Y, .02 * s) : null;
    for (const c of ['G', 'D']) { const sg = SGN[c]; g.suit('epaule' + c, 'torse', Rz(sg * (.04 * souf + .14 * c_))); g.bout('bras' + c, 'epaule' + c); g.bout('avant' + c, 'bras' + c); g.bout('main' + c, 'avant' + c); }
    for (const c of ['G', 'D']) {
      const sg = SGN[c], fer = c === 'D'; let l = null, w = 0, but = null, cr = fer ? .35 : .25 + .1 * Math.sin(t * 1.1), pole = V().copy(g.F).multiplyScalar(-.7).addScaledVector(g.Dr, sg * .85).addScaledVector(Y, -.25);
      if (pr) { but = V().copy(pr.t).addScaledVector(g.Dr, sg * .14).addScaledVector(Y, -.13).addScaledVector(g.F, -.02); w = 1; cr = .72; pole.addScaledVector(Y, -.3); } else if (main && fer && o.main) { but = V().copy(o.main).addScaledVector(g.F, -.05); w = 1; cr = .80; } else if (mort || main) { l = [.26, .90, .34]; w = .95; cr = .3; } else if (col) { l = [.30 + .08 * Math.sin(t * 7 + sg), .34 + .10 * Math.sin(t * 11 + sg * 2), .62]; w = 1; cr = .55; } else if (tend) { l = [.62, .20 - .28 * c_, .34 + .06 * trem]; w = 1; cr = .85; } else if (jet) { l = [.40, .02, .88]; w = 1; cr = .0; } else if (mange) { l = [.12, .60 + .06 * Math.sin(t * 7.5 + sg), .66]; w = 1; cr = .7; } else if (mache) { l = fer ? [.34, .62, .40] : [.20, .40 + .03 * Math.sin(te * 14), .52]; w = 1 - .5 * pal(1.2, 1.7, te); cr = fer ? .35 : .6; } else if (ch) { const b = .10 * Math.sin(g.ph * 6.283 + (fer ? 0 : 3.1)); l = fer ? [.16, .10 + b, .84] : [.26, .42 + b, .66]; w = fer ? .9 : .7; cr = fer ? .12 : .3; } else if (e === 'fouille') { l = [.30, .56, .52 + .1 * Math.sin(t * 1.9 + sg)]; w = .6; }
      if (l) but = autour(g, 'bras', c, l); const wk = g.va('w' + c, w, 7, dt); if (but || wk > .01) { but ||= g.P['main' + c].clone(); if (cj > .05) but.addScaledVector(Y, .10 * sec); but = doucement(g, 'm' + c, but, dt, pr ? 14 : jet ? 16 : 7); g.membre('bras' + c, 'avant' + c, 'main' + c, but, pole, wk, pr ? 1.18 : 1); Q['main' + c].slerp(Q['avant' + c], wk * .85); }
      g.doigts(c, cr + cj * .4, dt);
    }
    for (const c of ['G', 'D']) g.suit('bobine' + c, 'torse', Rx(.03 * souf + .02 * sec + .02 * Math.sin(t * 9 + SGN[c]))); g.tour = (g.tour || 0) + dt * (2.5 + 26 * c_ + (ch ? 5 : 0)); g.suit('coeur', 'torse', Ry(g.tour)); jupes(g, dt, t, v);
    const gre = .5 + .5 * Math.sin(t * 9) * Math.sin(t * 5.3), vie = g.va('vie', mort ? .06 : main ? .55 : 1, mort ? .55 : 3, dt); g.charge = c_; g.lum.value = .55 + .45 * gre + 1.1 * cj + c_ * (2.2 + 1.2 * Math.sin(t * 41)) + (jet ? 3.4 * Math.max(0, 1 - te * 2.2) : 0); g.U.uYe.value = 1.9 + (ch || tend ? 1.3 : 0) + .5 * gre + cj; g.lum.value *= vie; g.U.uYe.value *= dort ? o.regard ? .8 : .12 : vie; g.U.uEp.value.copy(g.pt('torse', g.DY ||= V(...g.o.m.dynamo))).addScaledVector(g.F, .10); g.U.uEc.value = .050 + .035 * gre + .14 * cj + c_ * (.35 + .18 * Math.sin(t * 41)) + (jet ? 1.1 * Math.max(0, 1 - te * 2.2) : 0) + (pr ? .12 : 0); g.U.uEc.value *= vie;
    { const h = g.hal ||= new Halos(g.S, 3), L_ = g.lum.value; h.mettre(0, a0.copy(g.U.uEp.value).addScaledVector(g.F, .05).clone(), .62 + .25 * c_, BLEU, Math.min(1.6, .30 + .30 * L_)); const PO = g.PO ||= g.o.m.poles.map(p => V(...p)); h.mettre(1, g.pt('bobineG', PO[0]), .24 + .22 * c_, BLEU, .32 + .26 * L_); h.mettre(2, g.pt('bobineD', PO[1]), .24 + .22 * c_, BLEU, .32 + .26 * L_); }
  }
};
const EU = new T.Euler();
/** pans de peau ou de tissu autour des hanches : ils suivent les cuisses et la vitesse */
function jupes(g, dt) { // les pans du pagne pendent, mais restent toujours devant (et derrière) les cuisses et le bassin
  if (g.o.NO.jupeA === undefined) return; const an = q => { a0.set(0, -1, 0).applyQuaternion(q); return Math.atan2(a0.dot(g.F), -a0.y); }, cG = an(g.Q.cuisseG), cD = an(g.Q.cuisseD), ba = an(g.Q.bassin);
  for (const [n, sg] of [['jupeA', 1], ['jupeR', -1]]) { g.pendule(n, 'bassin', (g.TIP ||= {})[n] ||= V(0, -.34, 0), 6, 3, 9, dt); const cur = sg * an(g.Q[n]), mn = Math.min(1.35, Math.max(sg * cG, sg * cD, sg * ba * .9) + .05); if (cur < mn) g.Q[n].premultiply(q0.copy(g.B).multiply(Rx(sg * (mn - cur))).multiply(q1.copy(g.B).invert())); }
}
/* ================= les lianes qui jaillissent de la poitrine : chair torsadée, pointe d'os ================= */
const NR = 36, NC = 7, NLI = 5, NPO = 7; let MLI = null;
export class Lianes {
  constructor(S) {
    const mt = MLI ||= {}; this.mat = peau(mt.t || (mt.t = { d: null, n: null, o: null })); this.U = this.mat.uniforms; const g = this.geo = new T.BufferGeometry(), I = [], uv = new Float32Array(NLI * NR * NC * 2); g.setAttribute('position', new T.BufferAttribute(new Float32Array(NLI * NR * NC * 3), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(NLI * NR * NC * 3), 3));
    for (let j = 0; j < NLI; j++) for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) { const k = (j * NR + r) * NC + c, os = r >= NR - NPO; uv[k * 2] = (os ? .52 : .02) + .46 * (1 - Math.abs(1 - 2 * c / NC)); uv[k * 2 + 1] = os ? (r - NR + NPO) * .12 : r * .34 + j * .3; if (r < NR - 1) { const a = k, b = (j * NR + r) * NC + (c + 1) % NC; I.push(a, b, a + NC, b, b + NC, a + NC); } }
    g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(I); this.m = new T.Mesh(g, this.mat); this.m.frustumCulled = false; this.m.matrixAutoUpdate = false; this.m.visible = false; S.add(this.m);
    Promise.all([tex('liane_d.webp', true, true), tex('liane_n.webp', false, true), tex('liane_o.webp', false, true)]).then(([d, n, o]) => { this.U.map.value = d; this.U.nor.value = n; this.U.orm.value = o; this.pret = 1; });
  }
  cacher() { this.m.visible = false; }
  /** A : départs ; b : pointe ; k : ondulation ; bete : sa lumière est la même que celle du monstre */
  tendre(A, b, t, k, bete) {
    if (!this.pret) return; if (bete) for (const n of ['uAmb', 'uL', 'uC', 'uPl', 'uA', 'uH', 'uGl', 'uK']) this.U[n].value = bete.U[n].value; const X_ = V(), Y_ = V(), d = V(), p = V(), p2 = V(), n = V(), q = V(), tg = V(), P = this.geo.attributes.position, N = this.geo.attributes.normal;
    for (let j = 0; j < NLI; j++) {
      const a = A[j % A.length], an = j * 1.257 + t * .7, bb = V(Math.cos(an), Math.sin(an), Math.sin(an * 1.7)).multiplyScalar(j ? .10 + .35 * k : 0).add(b); d.subVectors(bb, a); const L = d.length() || .01; d.divideScalar(L); X_.crossVectors(d, Math.abs(d.y) > .95 ? X : Y).normalize(); Y_.crossVectors(X_, d);
      const pt = (u, o) => { const e = Math.sin(Math.PI * Math.min(1, u * 1.02)) * (1 - .25 * u), f = u * (7 + j) + j * 2.1 - t * 13; return o.copy(a).addScaledVector(d, L * u).addScaledVector(X_, e * (k * Math.sin(f) + .06 * Math.cos(u * 12 + j * 2.4))).addScaledVector(Y_, e * (k * .8 * Math.cos(f * 1.13) + .06 * Math.sin(u * 12 + j * 1.7) + .09)); };
      for (let r = 0; r < NR; r++) { const os = r - (NR - NPO), u = Math.min(1, r / (NR - 1)); pt(u, p); pt(Math.min(1, u + .02), p2); if (r === NR - 1) { pt(u - .02, tg); tg.subVectors(p, tg); } else tg.subVectors(p2, p); tg.normalize(); q.copy(X_).addScaledVector(tg, -X_.dot(tg)).normalize(); n.crossVectors(tg, q); const e0 = j ? .0165 : .027, R = os >= 0 ? e0 * .62 * (os === 0 ? .9 : 1.25) * (1 - os / (NPO - 1) * .985) : e0 * (1.25 - u * .72) * (1 + .20 * Math.sin(r * 1.9 + j) + .14 * Math.sin(r * .8 - t * 9)), o = ((j * NR) + r) * NC, qx = q.x, qy = q.y, qz = q.z, nx = n.x, ny = n.y, nz = n.z; for (let i = 0; i < NC; i++) { const w = i / NC * 6.2832, c = Math.cos(w), s = Math.sin(w), x = qx * c + nx * s, y = qy * c + ny * s, z = qz * c + nz * s; P.setXYZ(o + i, p.x + x * R, p.y + y * R, p.z + z * R); N.setXYZ(o + i, x, y, z); } }
    }
    P.needsUpdate = N.needsUpdate = true; this.m.visible = true;
  }
}
/* ================= les éclairs ================= */
const NA = 12, NS = 9;
export class Eclairs {
  constructor(S) { const g = new T.BufferGeometry(), I = []; g.setAttribute('position', new T.BufferAttribute(new Float32Array(NA * (NS + 1) * 6), 3)); const u = new Float32Array(NA * (NS + 1) * 2); for (let a = 0; a < NA; a++) for (let i = 0; i <= NS; i++) { const k = (a * (NS + 1) + i) * 2; u[k] = -1; u[k + 1] = 1; if (i < NS) I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } g.setAttribute('c', new T.BufferAttribute(u, 1)); g.setIndex(I); this.m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, blending: T.AdditiveBlending, uniforms: { k: { value: 1 } }, vertexShader: 'attribute float c;varying float v;void main(){v=c;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: 'varying float v;uniform float k;void main(){float a=1.-abs(v);gl_FragColor=vec4((vec3(.25,.65,1.)*pow(a,1.5)*1.2+vec3(1.)*smoothstep(.62,.9,a)*1.6)*k,1.);}' })); this.m.frustumCulled = false; this.m.visible = false; this.m.renderOrder = 6; S.add(this.m); this.n = 0; }
  cacher() { this.m.visible = false; }
  debut(cam) { this.n = 0; this.cam = cam; }
  arc(a, b, amp = .12, larg = .018) { if (this.n >= NA) return; const P = this.m.geometry.attributes.position, d = V().subVectors(b, a), s = V(), p = V(), j = V(), o = this.n++ * (NS + 1) * 2; for (let i = 0; i <= NS; i++) { const u = i / NS, e = i && i < NS ? amp : 0; j.set(Math.random() - .5, Math.random() - .5, Math.random() - .5).multiplyScalar(2 * e); p.copy(a).addScaledVector(d, u).add(j); s.subVectors(this.cam, p).cross(d).normalize().multiplyScalar(larg * (1 - .5 * u)); P.setXYZ(o + i * 2, p.x + s.x, p.y + s.y, p.z + s.z); P.setXYZ(o + i * 2 + 1, p.x - s.x, p.y - s.y, p.z - s.z); } }
  fin(k = 1) { this.m.geometry.setDrawRange(0, this.n * NS * 6); this.m.geometry.attributes.position.needsUpdate = true; this.m.visible = this.n > 0; this.m.material.uniforms.k.value = k; }
}
