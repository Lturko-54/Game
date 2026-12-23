// Hard Monkey — LES ABYSSÉS : ils dorment au fond de la rivière, les bras flottants ; qui remue trop l'eau les réveille, et ils tirent vers le bas
import * as T from './lib/three.module.js';
import { RIV, solE } from './monde.js';
import { ZV, PAR } from './chair.js';
import { Squelette } from './lea.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), clamp = T.MathUtils.clamp, rd = x => Math.round(x * 100) / 100, ET = ['dort', 'nage', 'tient', 'coule'];
const W = new T.Matrix4(), MT = new T.Matrix4(), Q = new T.Quaternion(), Q2 = new T.Quaternion(), U = V(1, 1, 1), a0 = V(), b0 = V(), HAUT = V(0, 1, 0), t0 = V(), t1 = V();
/** où ils reposent : [z, décalage du milieu, corps, cap] ; deux gardent la caisse à outils */
const LITS = [[8.7, -1.2, 1, .7], [13.4, 1.0, 2, 2.6], [1.5, .6, 0, 4.2], [-3.4, -.8, 3, 1.2], [-15.2, .4, 1, 5.4], [20.6, -.5, 2, 3.3]];
const VIT = [1.25, 1.55, 1.85];
export class Abysses {
  constructor() { this.l = LITS.map(([z, d, v, y], i) => { const x = RIV.x(z) + d, p = V(x, solE(x, z) + .17, z); return { i, v, lit: p, p: p.clone(), vu: p.clone(), y, yaw: y, et: 'dort', t: 0, id: -1, rep: 0, k: 0, d: V(0, 1, 0), s: null, M: Array.from({ length: 18 }, () => new T.Matrix4()), pl: [[.05, 1.34, .08, .07, .55], [-.05, 1.06, .09, .085, .7], [i % 2 ? .05 : -.045, 1.62, .08, .05, .6], [.12, .72, .08, .07, .5]].slice(0, 2 + i % 3) }; }); this.env = 0; }
  raz() { for (const a of this.l) { a.et = 'dort'; a.t = 0; a.id = -1; a.rep = 0; a.p.copy(a.lit); a.vu.copy(a.lit); } }
  /** l'hôte : J = [{ id, p (tête), v, nage, lib }] */
  hote(dt, J, diff, emettre) {
    for (const a of this.l) {
      a.t += dt; a.rep -= dt; const c = J.find(j => j.id === a.id), ok = c && c.nage && c.lib;
      if (a.et === 'dort') { if (a.rep > 0) continue; let b = null, m = 1e9; for (const j of J) { if (!j.nage || !j.lib || this.l.some(o => o.id === j.id && o !== a)) continue; const d = j.p.distanceTo(a.p), R = j.v > 1.7 ? 4.6 : j.v > .8 ? 3 : 1.7; if (d < R && d < m) { m = d; b = j; } } if (b) { a.et = 'nage'; a.t = 0; a.id = b.id; emettre({ k: 'rag', e: 'eveil', i: a.i, a: b.id }); } }
      else if (a.et === 'nage') { if (!ok || a.t > 11 || c.p.distanceTo(a.p) > 9) { this.lacher(a, 4); continue; } a0.copy(c.p); a0.y = Math.min(RIV.y - .55, a0.y - .75); b0.subVectors(a0, a.p); const L = b0.length(); a.p.addScaledVector(b0, Math.min(1, VIT[diff] * dt / (L || 1))); if (L < .38) { a.et = 'tient'; a.t = 0; emettre({ k: 'rag', e: 'tient', i: a.i, a: a.id }); } }
      else if (a.et === 'tient') { if (!c || !c.lib || a.t > 16) { this.lacher(a, 9); continue; } a.p.set(c.p.x, c.p.y - 1.15, c.p.z); }
      else { b0.subVectors(a.lit, a.p); const L = b0.length(); a.p.addScaledVector(b0, Math.min(1, .9 * dt / (L || 1))); if (L < .06) { a.et = 'dort'; a.t = 0; } }
    }
    if ((this.env -= dt) < 0) { this.env = .12; const l = this.l.filter(a => a.et !== 'dort' || a.ann); if (l.length) { emettre({ k: 'rab', l: l.map(a => [a.i, rd(a.p.x), rd(a.p.y), rd(a.p.z), ET.indexOf(a.et), a.id]) }, 1); for (const a of l) a.ann = a.et !== 'dort'; } }
  }
  lacher(a, rep) { if (a.et === 'dort' || a.et === 'coule') return; a.et = 'coule'; a.t = 0; a.id = -1; a.rep = rep; a.ann = 1; }
  /** quelqu'un s'est libéré */
  libere(id) { for (const a of this.l) if (a.id === id) this.lacher(a, 9); }
  recevoir(l) { for (const [i, x, y, z, e, id] of l) { const a = this.l[i]; a.p.set(x, y, z); if (a.et !== ET[e]) { a.et = ET[e]; a.t = 0; } a.id = id; } }
  /** chez chacun ; ou(id) : la tête d'un joueur ; chair : le moteur des corps ; œil : où je suis */
  dessiner(dt, t, chair, ou, oeil, hote) {
    for (const a of this.l) {
      if (!hote) a.t += dt; if (a.vu.distanceTo(oeil) > 17) { a.vu.copy(a.p); continue; } const Z = ZV[a.v]; if (!Z) return; a.s ||= new Squelette(Z.C, PAR, Z.long); const s = a.s, c = a.id >= 0 ? ou(a.id) : null, e = a.et, n = a.i * 1.7;
      a0.copy(a.p); const v = b0.subVectors(a0, a.vu), L = v.length(); a.vu.lerp(a0, Math.min(1, dt * 9)); a.k += clamp((e === 'nage' || e === 'coule' ? 1 : e === 'tient' ? 2 : 0) - a.k, -dt * 2.4, dt * 2.4); const nage = 1 - Math.min(1, Math.abs(a.k - 1)), tient = clamp(a.k - 1, 0, 1), dort = clamp(1 - a.k, 0, 1);
      /* le corps s'aligne sur sa nage ; couché sur le dos quand il dort */ const cap = c ? Math.atan2(c.x - a.p.x, c.z - a.p.z) : a.y; a.yaw += Math.atan2(Math.sin(cap - a.yaw), Math.cos(cap - a.yaw)) * Math.min(1, dt * 2.5); t0.set(Math.sin(a.yaw), 0, Math.cos(a.yaw)); const vers = c && e !== 'coule' ? t1.subVectors(c, a.vu).normalize() : t1.copy(t0).multiplyScalar(-1).add(V(0, .12, 0)).normalize(); a.d.lerp(e === 'dort' ? t0.clone().multiplyScalar(-1).add(V(0, .06, 0)) : e === 'tient' ? HAUT : e === 'coule' ? V(0, .75, 0).addScaledVector(t0, -.6) : vers, Math.min(1, dt * 2.2)).normalize();
      /* repère : y = vers la tête, z = devant le ventre */ const f = a0.copy(e === 'dort' || dort > .4 ? HAUT : t0); f.addScaledVector(a.d, -f.dot(a.d)); if (f.lengthSq() < .01) f.set(0, 1, 0).addScaledVector(a.d, -a.d.y); f.normalize(); const r = b0.crossVectors(a.d, f).normalize(); MT.makeBasis(r, a.d, f); Q2.setFromRotationMatrix(MT); a.q ? a.q.slerp(Q2, Math.min(1, dt * 5)) : a.q = Q2.clone();
      const o = Math.sin(t * .7 + n), p = Math.sin(t * 6.5 + n), p2 = Math.sin(t * 6.5 + n + 2.1); s.wp[0].set(0, 0, 0); s.wq[0].setFromAxisAngle(V(1, 0, 0), .10 * p * nage).multiply(s.r0[0]); s.tourner(1, .05 * o - .1 * nage * p2, 0, .04 * o); s.tourner(2, -.10 * tient - .08 * nage, .10 * nage * p, 0); s.tourner(17, -.12 - .30 * (nage + tient), .2 * o * dort, 0); s.tourner(3, -.10 - .28 * (nage + tient), .3 * o * dort, .08 * o); s.tourner(4, .18 + .42 * (nage + tient) + .06 * o, 0, 0);
      for (const g of [1, -1]) { const h = g > 0 ? 5 : 8, j = g > 0 ? 11 : 14, z = Math.sin(t * .8 + n + g), m = V(g * (.30 + .05 * z), .62, .46 + .06 * z).multiplyScalar(dort).addScaledVector(V(g * (.20 + .06 * p * g), 1.12 + .10 * (g > 0 ? p : -p), .30), nage).addScaledVector(V(g * .10, 1.02, .10), tient); s.membre(h, m, V(g, -.4, -.3).normalize(), V(-g * .1, dort > .5 ? -.2 : 1, .5).normalize()); s.membre(j, V(g * .12, -.84, .05 + .05 * z * dort + .24 * nage * (g > 0 ? p : -p) + .16 * tient * p2 * g), V(g * .1, 0, 1).normalize(), V(0, -1, .25)); }
      W.compose(a.vu, a.q, U); for (let i = 0; i < 18; i++) a.M[i].compose(s.wp[i], s.wq[i], U).premultiply(W); const w = e === 'dort' ? .55 : .8; chair.poser(a.v, a.M, 0, { pl: a.pl, lum: [.42 * w, .78 * w, .72 * w, 1], solY: -99, lueur: e === 'dort' ? 0 : 1.2 }, (a.i * .37) % 1);
    }
  }
}
