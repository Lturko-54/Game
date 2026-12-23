// Silverdread — les monstres à deux jambes : l'Écorché, la Traqueuse, le Recousu. Vrais mouvements d'acteurs, chair qui pend, membres guidés.
import * as T from './lib/three.module.js';
import { tex, donnees, desc } from './charge.js';
import { appui } from './monde.js';
import { chargerMouv, CLIPS, lire, OSM } from './mouv.js';
import { peau, Eclairage } from './peau.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), Qn = () => new T.Quaternion(), clamp = T.MathUtils.clamp, doux = t => t * t * (3 - 2 * t), pal = (a, b, x) => doux(clamp((x - a) / (b - a), 0, 1));
/** celui de chaque carte ; le VIP peut en choisir un autre */
export const MPAR = { couloirs: 'ecorche', ecole: 'traqueuse', arene: 'gorille', complexe: 'recousu' };
export const MONSTRES = {
  gorille: { nom: 'DARKMONKEY', t: 'Aveugle, il entend tout. Il dévore.', debut: 'DARKMONKEY est aveugle, mais il entend tout. Doucement.' },
  ecorche: { nom: 'L\'Écorché', t: 'Ses côtes s\'ouvrent, ses lianes attrapent de loin.', debut: 'L\'Écorché te voit et t\'entend. Quand ses côtes s\'ouvrent, écarte-toi !', h: 2.05 },
  traqueuse: { nom: 'La Traqueuse', t: 'Rapide. Elle hurle, puis elle fonce.', debut: 'La Traqueuse court très vite, mais pas longtemps. Quand elle hurle, mets un mur entre vous !', h: 1.9 },
  recousu: { nom: 'Le Recousu', t: 'Ses décharges te paralysent.', debut: 'Le Recousu est lent, mais ses décharges te paralysent. Quand il se charge, sors de sa vue !', h: 2.05 }
};
const MOD = {}, X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1), a0 = V(), b0 = V(), c0 = V(), d0 = V(), M1 = new T.Matrix4(), M2 = new T.Matrix4(), q0 = Qn(), q1 = Qn(), q2 = Qn(), q3 = Qn();
const rot = (x, y, z, a) => Qn().setFromAxisAngle(a0.set(x, y, z), a), Rx = a => rot(1, 0, 0, a), Ry = a => rot(0, 1, 0, a), Rz = a => rot(0, 0, 1, a);
/** os suivis par les mouvements d'acteurs (numéros des zombies) */
const IDX = { bassin: 0, dos: 1, torse: 2, cou: 17, tete: 3, brasG: 5, avantG: 6, mainG: 7, brasD: 8, avantD: 9, mainD: 10, cuisseG: 11, tibiaG: 12, piedG: 13, cuisseD: 14, tibiaD: 15, piedD: 16 };
const FIN = { bras: 'avant', avant: 'main', cuisse: 'tibia', tibia: 'pied' }, PARC = [-1, 0, 1, 17, 3, 2, 5, 6, 2, 8, 9, 0, 11, 12, 0, 14, 15, 2];
let mvb = null;
export async function chargerBete(k) {
  if (MOD[k] || k === 'gorille') return MOD[k]; const [m, b, d, n, orm] = await Promise.all([desc(k + '.json'), donnees(k + '.bin'), tex(k + '_d.webp', true), tex(k + '_n.webp', false), tex(k + '_o.webp', false), mvb ||= chargerMouv('mouvb'), CLIPS.zombie ? 0 : chargerMouv()]);
  const A = (q, C) => new C(b, m.ent[q][0], m.ent[q][1]), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(A('p', Float32Array), 3)); g.setAttribute('normal', new T.BufferAttribute(A('n', Int8Array), 4, true)); g.setAttribute('uv', new T.BufferAttribute(A('u', Float32Array), 2)); g.setAttribute('skinIndex', new T.BufferAttribute(A('j', Uint8Array), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(A('w', Uint8Array), 4, true)); g.setIndex(new T.BufferAttribute(A('i', m.nv < 65536 ? Uint16Array : Uint32Array), 1)); g.boundingSphere = new T.Sphere(V(0, 1, 0), 60);
  const NO = {}, J = m.pos.map(p => V(...p)); m.os.forEach((q, i) => NO[q] = i); return MOD[k] = { g, d, n, o: orm, NO, J, os: m.os, par: m.par, m, I: J.map(p => new T.Matrix4().makeTranslation(-p.x, -p.y, -p.z)) };
}
let ombM = null; const ombre = () => { if (!ombM) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.5, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); ombM = new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), color: 0, transparent: true, opacity: .72, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, toneMapped: false }); } const m = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), ombM); m.renderOrder = 1; m.frustumCulled = false; m.visible = false; return m; };
const mkQ = () => Array.from({ length: 18 }, Qn), qA = mkQ(), qB = mkQ(), pA = V(), pB = V(), SGN = { G: -1, D: 1 };
/** repère dont l'axe y suit d, et z penche vers p */
const base = (M, d, p) => { const y = a0.copy(d).normalize(), z = b0.copy(p).addScaledVector(y, -p.dot(y)); if (z.lengthSq() < 1e-6) z.set(.01, .02, 1).addScaledVector(y, -z.dot(y)); z.normalize(); return M.makeBasis(c0.crossVectors(y, z), y, z); };
export class Bete {
  constructor(S, k) {
    const o = this.o = MOD[k], D = this.D = MONSTRES[k]; this.k = k; this.s = 1; this.S = S; this.os = o.J.map(() => { const b = new T.Bone(); b.matrixAutoUpdate = false; b.matrixWorldAutoUpdate = false; return b; });
    this.mat = peau(o, o.NO.tete, o.NO.machoire); this.U = this.mat.uniforms; this.lum = this.U.uLum; this.ecl = new Eclairage();
    this.m = new T.SkinnedMesh(o.g, this.mat); this.m.frustumCulled = false; this.m.matrixAutoUpdate = false; this.m.bind(new T.Skeleton(this.os, o.I.map(q => q.clone())), new T.Matrix4()); this.m.visible = false; S.add(this.m); this.om = ombre(); S.add(this.om);
    this.Q = {}; this.P = {}; this.QF = {}; for (const n of o.os) { this.Q[n] = Qn(); this.P[n] = V(); } for (const n in IDX) this.QF[n] = Qn();
    this.g = V(); this.v = V(); this.y = 0; this.ph = 0; this.t = Math.random() * 9; this.neuf = 1; this.gueule = 0; this.gv = 0; this.x = {}; this.tetePos = V(); this.bouche = V(); this.PB = {}; this.pend = []; this.clA = this.clB = null; this.tA = this.tB = Math.random() * 9; this.mx = 1; this.cib = {};
    const J = n => o.J[o.NO[n]], pli = (a, b, c) => { const A = J(a), B = J(b), C = J(c), d = V().subVectors(C, A), t = V().subVectors(B, A).dot(d) / d.lengthSq(), e = V().copy(B).addScaledVector(A, -1).addScaledVector(d, -t); return e.lengthSq() < 1e-5 ? V(0, 0, 1) : e.normalize(); };
    for (const c of ['G', 'D']) { this.PB['bras' + c] = pli('bras' + c, 'avant' + c, 'main' + c); this.PB['cuisse' + c] = pli('cuisse' + c, 'tibia' + c, 'pied' + c); if (o.NO['bras2' + c] !== undefined) this.PB['bras2' + c] = pli('bras2' + c, 'avant2' + c, 'main2' + c); }
    /* repère de repos de chaque os suivi, face à +z : l'axe -y suit l'os */
    this.R0 = {}; for (const n in IDX) { const c = n.slice(-1), r = n.slice(0, -1), f = FIN[r]; let d = null; if (f && o.NO[f + c] !== undefined) d = V().subVectors(J(f + c), J(n)); else if (r === 'main' && o.NO['doigts' + c] !== undefined) d = V().subVectors(J('doigts' + c), J(n)); else if (r === 'main') d = V().subVectors(J(n), J('avant' + c)); this.R0[n] = Qn(); if (d) { d.set(-d.x, d.y, -d.z).normalize(); this.R0[n].setFromUnitVectors(a0.set(0, -1, 0), d).invert(); } }
    this.LJ = (J('cuisseG').distanceTo(J('tibiaG')) + J('tibiaG').distanceTo(J('piedG'))) * this.s; this.hc = J('piedG').y; this.init?.();
  }
  cacher() { this.m.visible = this.om.visible = false; this.fx?.cacher(); this.neuf = 1; this.ecl.prem = 1; }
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
  pendule(n, par, tip, k, am, gr, dt, on) {
    if (this.o.NO[n] === undefined) return; this.bout(n, par); const e = this.cib['p' + n] ||= { x: V(), v: V(), L: 0 }, T_ = V().copy(tip).multiplyScalar(this.s).applyQuaternion(this.Q[par]); if (on) T_.applyQuaternion(on); const P = this.P[n], L = e.L = T_.length(), but = V().addVectors(P, T_); if (this.neuf || e.x.distanceToSquared(but) > 4) { e.x.copy(but); e.v.set(0, 0, 0); }
    const m = Math.min(4, Math.ceil(dt / .012)), h = Math.min(dt, .05) / m; for (let i = 0; i < m; i++) { e.v.addScaledVector(b0.subVectors(but, e.x), k * h); e.v.y -= gr * h; e.v.multiplyScalar(Math.exp(-am * h)); e.x.addScaledVector(e.v, h); const d = c0.subVectors(e.x, P); const l = d.length() || 1e-4; e.x.copy(P).addScaledVector(d, L / l); }
    this.Q[n].setFromUnitVectors(a0.copy(T_).normalize(), b0.subVectors(e.x, P).normalize()).multiply(on ? q0.multiplyQuaternions(on, this.Q[par]) : this.Q[par]);
  }
  /** p : son point au sol ; f : vers où il regarde ; o : { e : état, regard, prise : { t, m }, te } */
  animer(p, f, dt, o = {}) {
    dt = clamp(dt, .001, .1); this.t += dt; const t = this.t, e = o.e || 'rode', sol = appui(p.x, p.y + .3, p.z), s = this.s; if (e !== this.e0) { this.e0 = e; this.te = 0; } this.te += dt;
    if (!this.neuf && this.g.distanceTo(a0.set(p.x, sol, p.z)) > 2.5) this.neuf = 1; const av = this.g.clone(); if (this.neuf) { this.g.set(p.x, sol, p.z); this.v.set(0, 0, 0); this.y = Math.atan2(-f.x, -f.z); av.copy(this.g); } else { const k = 1 - Math.exp(-dt * 13); this.g.x += (p.x - this.g.x) * k; this.g.z += (p.z - this.g.z) * k; this.g.y += clamp(sol - this.g.y, -.6, .6) * (1 - Math.exp(-dt * 9)); }
    const mv = V().subVectors(this.g, av).setY(0).divideScalar(dt); if (mv.length() > 10) mv.setLength(10); this.v.lerp(mv, 1 - Math.exp(-dt * 9)); const v = this.v.length(), y0 = this.y; { let d = Math.atan2(-f.x, -f.z) - this.y; d = Math.atan2(Math.sin(d), Math.cos(d)); this.y += d * (1 - Math.exp(-dt * 7)); } this.vy = this.va('vy', clamp((this.y - y0) / dt, -4, 4), 6, dt);
    this.F = V(-Math.sin(this.y), 0, -Math.cos(this.y)); this.Dr = V(Math.cos(this.y), 0, -Math.sin(this.y)); this.B = Ry(this.y); this.vit = v; this.pose(e, dt, t, v, o);
    for (let i = 0; i < this.os.length; i++) { const n = this.o.os[i], k = this.ech?.[n] ?? 1; this.os[i].matrixWorld.compose(this.P[n], this.Q[n], c0.set(s * k, s * k, s * k)); }
    this.gv += (this.gueule - this.gv) * Math.min(1, dt * 12); this.tetePos.copy(this.P.tete).addScaledVector(Y, .12); this.bouche.copy(this.P.machoire).addScaledVector(V(0, 0, -1).applyQuaternion(this.Q.tete), .12); this.neuf = 0; this.m.visible = this.om.visible = true; this.om.position.set(this.g.x, this.g.y + .012, this.g.z); this.om.scale.set(1.5, 1, 1.5);
  }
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
  pose(e, dt, t, v, o) { POSES[this.k](this, e, dt, t, v, o); }
}
/** point autour de l'épaule : dehors, bas, devant, en longueurs de bras */
const autour = (g, a, c, l) => { const A = g.P[a + c], LA = (g.J_(a + c).distanceTo(g.J_('avant' + a.slice(4) + c)) + g.J_('avant' + a.slice(4) + c).distanceTo(g.J_('main' + a.slice(4) + c))) * g.s; return V().copy(A).addScaledVector(g.Dr, SGN[c] * l[0] * LA).addScaledVector(Y, -l[1] * LA).addScaledVector(g.F, l[2] * LA); };
const doucement = (g, n, but, dt, r) => { const c = g.cib[n] ||= V().subVectors(but, g.g); if (g.neuf) c.subVectors(but, g.g); c.lerp(b0.subVectors(but, g.g).clone(), 1 - Math.exp(-dt * r)); return V().addVectors(g.g, c); };
const POSES = {
  /* ================= L'Écorché : lourd, voûté, la lame qui racle, les côtes qui s'ouvrent ================= */
  ecorche(g, e, dt, t, v, o) {
    const pr = o.prise, ch = e === 'chasse', tend = e === 'tend', jet = e === 'lance', mange = e === 'mange', bouge = v > .12, te = g.te, souf = Math.sin(t * (ch ? 4.2 : 1.7)), nom = mange || pr ? 'attente' : !bouge ? (tend || jet ? 'attente' : e === 'sonne' ? 'attente' : 'colere') : v > 2 ? 'lourdc' : e === 'fouille' || e === 'enquete' ? 'dino' : 'lourd';
    const pen = g.va('pen', mange ? .95 : tend ? -.22 : jet ? .38 : pr ? .24 : ch ? .34 : e === 'fouille' ? .34 : e === 'ecoute' ? .02 : e === 'sonne' ? .5 : .15, tend ? 8 : jet ? 14 : 4, dt), acc = g.va('acc', mange ? .46 : tend ? .06 : jet ? .12 : pr ? .08 : ch ? .05 : .02, 5, dt), tor = g.va('tor', e === 'fouille' ? .4 * Math.sin(t * 1.2) : e === 'ecoute' ? .22 * Math.sin(t * .9) : 0, 3, dt), trem = tend ? Math.sin(t * 53) * .018 : 0;
    g.corps(nom, v, dt, { pen: pen + trem, acc, bras: .16, tor, lent: .75 }); g.Q.torse.multiply(Rx(.022 * souf)); for (const n of ['cou', 'tete']) g.bout(n, n === 'cou' ? 'torse' : 'cou');
    /* un craquement de nuque, de temps en temps */
    if ((g.tic = (g.tic ?? 3) - dt) < 0) { g.tic = 2.5 + Math.random() * 5; g.tix = (Math.random() - .5) * 1.1; } const inc = g.va('inc', e === 'ecoute' ? .45 * Math.sin(t * .8) : g.tic < .55 ? g.tix || 0 : 0, 22, dt);
    g.regarder(o.regard, tend ? .6 : o.regard ? .95 : .62, dt, { inc: inc + trem * 3, ht: .46 }); if (tend) { g.Q.tete.premultiply(q0.copy(g.B).multiply(Rx(.45 * pal(.1, .5, te))).multiply(q1.copy(g.B).invert())); } if (mange) g.Q.tete.premultiply(q0.copy(g.B).multiply(Rx(-.35 + .16 * Math.sin(t * 8.5))).multiply(q1.copy(g.B).invert())); g.machoire(.05 + g.gv * .62 + .015 * Math.sin(t * 7));
    /* épaules qui respirent */
    for (const c of ['G', 'D']) { const sg = SGN[c]; g.suit('epaule' + c, 'torse', Rz(sg * (.05 * souf + (tend ? .16 : 0)))); g.bout('bras' + c, 'epaule' + c); g.bout('avant' + c, 'bras' + c); g.bout('main' + c, 'avant' + c); }
    /* bras droit : la main qui attrape */
    { let l = null, w = 0, cr = .30 + .12 * Math.sin(t * 1.3), but = null; if (pr) { but = V().copy(pr.t).addScaledVector(Y, -.06).addScaledVector(g.Dr, .10).addScaledVector(g.F, -.05); w = 1; cr = .85; } else if (tend) { l = [.80, -.12, .22]; w = 1; cr = .12; } else if (jet) { l = [.55, .30, -.45]; w = 1; cr = .5; } else if (mange) { l = [.05, .72 + .06 * Math.sin(t * 8.5), .62]; w = 1; cr = .7; } else if (ch) { l = [.14, .30 + .10 * Math.sin(g.ph * 6.283), .80]; w = .8; cr = .22 + .2 * Math.sin(t * 6); } else if (e === 'fouille') { l = [.25, .48, .62 + .12 * Math.sin(t * 2.1)]; w = .75; cr = .25; } if (l) but = autour(g, 'bras', 'D', l); const wk = g.va('wD', w, 7, dt); if (but || wk > .01) { but ||= g.P.mainD.clone(); but = doucement(g, 'mD', but, dt, pr ? 14 : 8); g.membre('brasD', 'avantD', 'mainD', but, V().copy(g.F).multiplyScalar(-.7).addScaledVector(g.Dr, .75).addScaledVector(Y, -.35), wk, pr ? 1.2 : 1); g.Q.mainD.slerp(g.Q.avantD, wk * .8); if (wk > .3) g.Q.mainD.multiply(Rx(.25 * wk)); } g.doigts('D', cr, dt); }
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
    g.lum.value = .55 + .55 * puls * .6 + (ch ? .35 : 0) + (tend ? 1.4 * pal(0, .6, te) + .5 * Math.sin(t * 26) : 0) + (jet ? .9 : 0); g.U.uYe.value = 2.2 + (ch || tend ? 1.6 : 0) + .25 * Math.sin(t * 9);
  }
};
const EU = new T.Euler();
/** pans de peau ou de tissu autour des hanches : ils suivent les cuisses et la vitesse */
function jupes(g, dt, t, v) { if (g.o.NO.jupeA === undefined) return; const lev = Math.max(0, ...['G', 'D'].map(c => V(0, -1, 0).applyQuaternion(q0.multiplyQuaternions(g.Q['cuisse' + c], q1.copy(g.B).invert())).dot(V(0, 0, 0)) || 0)), av = Math.max(...['G', 'D'].map(c => a0.subVectors(g.P['tibia' + c], g.P['cuisse' + c]).normalize().dot(g.F))), ar = Math.max(...['G', 'D'].map(c => -a0.subVectors(g.P['tibia' + c], g.P['cuisse' + c]).normalize().dot(g.F))); void lev; for (const [n, sg, m] of [['jupeA', 1, av], ['jupeR', -1, ar]]) { g.pendule(n, 'bassin', (g.TIP ||= {})[n] ||= V(0, -.34, 0), 6, 3, 9, dt); const d = a0.set(0, -1, 0).applyQuaternion(q2.copy(g.Q[n]).multiply(q1.copy(g.Q.bassin).invert())), cur = d.dot(g.F) * sg, mn = clamp(m, 0, .95) * .92; if (cur < mn) { const an = Math.asin(mn) - Math.asin(clamp(cur, -1, 1)); g.Q[n].premultiply(q0.copy(g.B).multiply(Rx(sg * an)).multiply(q1.copy(g.B).invert())); } } }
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
