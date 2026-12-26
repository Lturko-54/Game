// Hard Monkey — le corps d'un joueur mort : un pantin mou qui reste au sol jusqu'à la fin de la partie. On le prend, on le traîne, on le lance, on le démembre, et c'est le même chez tout le monde
import * as T from './lib/three.module.js';
import * as Son from './son.js';
import { appui, contact, lieu, normale, rayon, LEGER, ETANG, RIV, lieuDe } from './monde.js';
import { Singe, VARIANTES, DECS, morceauDetache, planBras } from './persos.js';
import { silhouette } from './skins.js';
import { N, diffuser, hote } from './reseau.js';
import { gicler, goutter, jet, morceaux, organe, boyau, poserTache } from './sang.js';
import { visiere } from './zombis.js';
import { evt } from './succes.js';
import { bruit } from './chasse.js';
import { ecarter, traction } from './tension.js';
import { P, H, OPT, OBJ, autres, temps, meubles, message, vibrer, emettre, memeLieu, presents, Rendu, lacher, prendre, moi, mainVue, retirer, eclabousse } from './jeu.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), clamp = T.MathUtils.clamp, al = (a, b) => a + (b - a) * Math.random(), rd = x => Math.round(x * 100) / 100, rm = x => Math.round(x * 1000) / 1000, xr = () => Rendu.xr.isPresenting;
/* points : 0 bas du tronc, 1 et 2 épaules, 3 ventre, 4 dos, 5 cou, 6 tête, puis coude, poignet, main : 7 8 9 à gauche, 10 11 12 à droite */
const NP = 13, PAS = 1 / 72, EX = 1.05, LOC = [[0, -.09, .062], [.189, .375, .047], [-.189, .375, .047], [0, .2, .09], [0, .25, .02], [0, .521, .035]].map(v => v.map(x => x * EX)), TETE = [0, .1, .025];
const RAY = [.116, .07, .07, .086, .082, .06, .112, .052, .042, .045, .052, .042, .045], FLOT = [1.3, 1.25, 1.25, 1.45, 1.45, 1, 1.02, .97, .97, .97, .97, .97, .97], L1 = .2686, L2 = .2991, L3 = .0778;
/** morceaux du corps : [point, point, rayon, ce qui s'arrache quand on tire dessus]. 0 et 1 mains, 2 tête, 3 et 4 bras, 7 ventre */
const SEG = [[0, 5, .125, 7], [1, 2, .09, 7], [5, 6, .11, 2], [1, 7, .055, 3], [7, 8, .045, 0], [8, 9, .045, 0], [2, 10, .055, 4], [10, 11, .045, 1], [11, 12, .045, 1]], BIT = [1, 2, 4, 16, 32], NOMS = ['la main gauche', 'la main droite', 'la tête', 'le bras gauche', 'le bras droit'];
const dL = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), LIENS = []; for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) LIENS.push([i, j, dL(LOC[i], LOC[j])]); LIENS.push([5, 6, Math.hypot(...TETE)], [1, 7, L1], [7, 8, L2], [8, 9, L3], [2, 10, L1], [10, 11, L2], [11, 12, L3]);
const MINI = [[6, 1, .25], [6, 2, .25], [6, 0, .63], [6, 3, .34], [6, 4, .3], [9, 12, .09]]; for (const k of [7, 10]) MINI.push([k === 7 ? 1 : 2, k + 1, .2], [k, 0, .2], [k, 3, .19], [k, 4, .19], [k, 6, .19], [k + 1, 0, .17], [k + 1, 3, .16], [k + 1, 4, .16], [k + 1, 6, .16], [k + 2, 0, .17], [k + 2, 3, .15], [k + 2, 4, .15], [k + 2, 6, .15]);
const PV1 = { 0: 5, 1: 5, 2: 8, 3: 7, 4: 7, 7: 13 }, CO = new Map(), MAXC = 8, MAXM = 16; let nC = 0, nP = 0;
const a1 = V(), a2 = V(), a3 = V(), a4 = V(), a5 = V(), nn = V(), m1 = new T.Matrix4(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), HAUTV = V(0, 1, 0);
const sol = (x, y, z) => lieu.v === 'salon' ? 0 : appui(x, y, z), partage = z => z !== 'salon' && !!N.liens.size;
/** à tout le monde, ou juste ici quand on est chez soi */
const ordre = (c, os, o) => tous({ k: 'qco', i: c.id, os, n: 'c' + c.id + '_' + os, w: [rd(al(-6, 6)), rd(al(-4, 4)), rd(al(-6, 6))], t: rd(Math.random()), ...o, l: o.l || placeDe(c, os) }, c.zone);
const tous = (m, z) => partage(z) ? emettre(m) : msgCorps(m, N.moi), auChef = (m, z) => partage(z) || N.hote ? hote(m) : msgCorps(m, N.moi);
/** présent au même endroit que ce corps, et pas en train de regarder les autres */
const la = (id, z) => id === N.moi ? lieuDe(P.zone) === lieuDe(z) && !P.vue : (a => !!a && !a.absent && lieuDe(a.zone) === lieuDe(z))(autres.get(id));
/** celui dont le calcul fait foi : le dernier qui l'a touché, sinon le premier joueur présent */
const maitre = c => la(c.m, c.zone) ? c.m : Math.min(...[N.moi, ...presents().map(a => a.id)].filter(i => la(i, c.zone)));
const manque = (c, os) => os === 7 ? c.vide : os < 2 ? c.perdu & (BIT[os] | BIT[os + 3]) : c.perdu & BIT[os];
const pt = (c, i, o) => o.set(c.p[i * 3], c.p[i * 3 + 1], c.p[i * 3 + 2]), tS = V(), surSeg = (c, s, u, o) => pt(c, SEG[s][0], o).lerp(pt(c, SEG[s][1], tS), u);
const reveiller = c => { c.dort = 0; c.calme = 0; c.fin = 0; };
/* ================= le pantin ================= */
class Corps {
  constructor(m) {
    this.id = m.i; this.a = m.a; this.zone = m.z; this.perdu = m.p | 0; this.net = m.e | 0; this.vide = m.o ? 1 : 0; this.m = m.a; this.t = this.reste = this.calme = this.dort = this.env = 0; this.pins = []; this.pv = { ...PV1 }; this.p = Float32Array.from(m.d); this.q = Float32Array.from(m.d); const w = m.w || [0, 0, 0], b = m.b || [0, 0];
    this.hq = [0, 1].map(i => new T.Quaternion(...(m.h ? m.h.slice(i * 4, i * 4 + 4) : [0, 0, 0, 1])).normalize()); const s = this.s = new Singe(m.a); s.skin = m.s | 0; s.vip = !!m.v; s.acc = m.c || ''; s.mort = 1; s.ch = 1; s.sale = .2; s.poing = [.3, .3, 0, 0]; this.trier(); if (!m.vieux) { for (let k = 0; k < 24; k++) liens(this); /* il bascule d'un côté au lieu de s'affaisser sur place */ for (let i = 0; i < NP; i++) for (let a = 0; a < 3; a++) this.q[i * 3 + a] = this.p[i * 3 + a] - (w[a] + (a === 1 ? 0 : b[a >> 1] * Math.max(0, this.p[i * 3 + 1] - this.p[1]))) * PAS; } else this.dort = 1; pose(this);
  }
  /** ce qui tient encore au tronc */
  trier() { const p = this.perdu, A = this.act = new Uint8Array(NP).fill(1); if (p & 4) A[6] = 0; if (p & 17) A[8] = A[9] = 0; if (p & 34) A[11] = A[12] = 0; if (p & 16) A[7] = 0; if (p & 32) A[10] = 0; this.li = LIENS.filter(l => A[l[0]] && A[l[1]]); this.mi = MINI.filter(l => A[l[0]] && A[l[1]]); }
}
/** hauteur de l'eau à cet endroit, ou très bas */
const eauA = (z, x, w) => z === 'epave' ? Math.abs(x - RIV.x(w)) < RIV.l(w) + .5 ? RIV.y : -99 : z === 'jungle' && Math.hypot(x - ETANG.x, w - ETANG.z) < ETANG.r + .6 ? ETANG.y : -99;
/** les longueurs se rétablissent */
function liens(c) {
  const p = c.p;
  for (const [a, b, l] of c.li) { const i = a * 3, j = b * 3, x = p[j] - p[i], y = p[j + 1] - p[i + 1], z = p[j + 2] - p[i + 2], d = Math.sqrt(x * x + y * y + z * z) || .001, e = (d - l) / d * .5; p[i] += x * e; p[i + 1] += y * e; p[i + 2] += z * e; p[j] -= x * e; p[j + 1] -= y * e; p[j + 2] -= z * e; }
  for (const [a, b, l] of c.mi) { const i = a * 3, j = b * 3, x = p[j] - p[i], y = p[j + 1] - p[i + 1], z = p[j + 2] - p[i + 2], d = Math.sqrt(x * x + y * y + z * z) || .001; if (d < l) { const e = (d - l) / d * .4; p[i] += x * e; p[i + 1] += y * e; p[i + 2] += z * e; p[j] -= x * e; p[j + 1] -= y * e; p[j + 2] -= z * e; } }
}
function pas(c, dt) {
  const p = c.p, q = c.q, A = c.act, mb = c.zone === 'salon' ? meubles : null, k0 = 1 - Math.exp(-dt * 10); c.t += dt;
  if (c.cible) { /* ce que dit celui qui fait foi : on glisse dessus sans changer la vitesse */ const d = c.cible; for (let i = 0; i < NP * 3; i++) { const e = (d[i] - p[i]) * k0; p[i] += e; q[i] += e; } if (c.fin && temps > c.fin) { p.set(d); q.set(d); c.cible = null; c.fin = 0; c.dort = 1; return; } if (temps - c.cT > .6 && !c.fin) c.cible = null; }
  if (c.dort && !c.pins.length) return; c.reste = Math.min(.05, c.reste + dt); let n = 0; const eau = eauA(c.zone, p[0], p[2]); if (eau > -90 && p[1] < eau && !c.eau) { c.eau = 1; if (c.t > .1) { Son.jouer('plouf', pt(c, 0, V())); eclabousse(V(p[0], eau, p[2]), 22, '#a9d4dd', 2.6); } } else if (p[1] > eau + .3) c.eau = 0;
  while (c.reste >= PAS && n++ < 3) {
    c.reste -= PAS; let ag = 0; for (let i = 0; i < NP; i++) { if (!A[i]) continue; const k = i * 3; let g = i ? 9.8 : 14.5, am = c.cible ? .95 : c.pins.length ? .972 : .987; if (eau > -90) { const f = clamp((eau - p[k + 1] + RAY[i]) / (2 * RAY[i]), 0, 1); g -= g * FLOT[i] * f; am -= .05 * f; } for (let a = 0; a < 3; a++) { const v = (p[k + a] - q[k + a]) * am; q[k + a] = p[k + a]; p[k + a] += clamp(v, -.3, .3); ag += v * v; } p[k + 1] -= g * PAS * PAS; }
    for (let it = 0; it < 6; it++) {
      liens(c);
      if (it === 5) for (let i = 0; i < NP; i++) if (A[i]) { const k = i * 3, r = RAY[i]; if (mb) for (const m of mb) { const x = p[k] - m.x, z = p[k + 2] - m.z, d = Math.hypot(x, z), R = m.r + r; if (d < R && d > .01 && p[k + 1] < m.h) { p[k] += x / d * (R - d); p[k + 2] += z / d * (R - d); } } const d = contact(p[k], p[k + 1], p[k + 2], r, nn); if (d < r) { const e = Math.min(.12, r - d), v0 = (p[k] - q[k]) * nn.x + (p[k + 1] - q[k + 1]) * nn.y + (p[k + 2] - q[k + 2]) * nn.z; if (v0 < -.012 && -v0 / PAS > (c.boum || 0)) { c.boum = -v0 / PAS; c.bi = i; } p[k] += nn.x * e; p[k + 1] += nn.y * e; p[k + 2] += nn.z * e; const x = p[k] - q[k], y = p[k + 1] - q[k + 1], z = p[k + 2] - q[k + 2], v = x * nn.x + y * nn.y + z * nn.z, f = .56, ap = Math.max(0, v) * .08; q[k] = p[k] - (x - nn.x * v) * f - nn.x * ap; q[k + 1] = p[k + 1] - (y - nn.y * v) * f - nn.y * ap; q[k + 2] = p[k + 2] - (z - nn.z * v) * f - nn.z * ap; if (i < 5 && nn.y > .5) c.touche = temps; } }
      for (const x of c.pins) { const [a, b] = SEG[x.s], i = a * 3, j = b * 3, u = x.u, w = 1 - u, z = 1 / (w * w + u * u), ex = (x.c.x - p[i] * w - p[j] * u) * z, ey = (x.c.y - p[i + 1] * w - p[j + 1] * u) * z, ez = (x.c.z - p[i + 2] * w - p[j + 2] * u) * z; p[i] += ex * w; p[i + 1] += ey * w; p[i + 2] += ez * w; p[j] += ex * u; p[j + 1] += ey * u; p[j + 2] += ez * u; }
    }
    if (!c.pins.length && (c.eau ? ag < 1e-5 : ag < 3e-4 || c.t > 6 && ag < 1.6e-3)) { if (++c.calme > 30) { c.dort = 1; break; } } else c.calme = 0;
  }
}
/* ---------- des points aux os de la peau ---------- */
const os = (M, a, b, l, plan, larg) => { const v = a4.subVectors(b, a), L = v.length() || .01; v.divideScalar(L); const z = V().copy(plan).addScaledVector(v, -plan.dot(v)).normalize(), y = v.clone().negate(), x = V().crossVectors(y, z); M.makeBasis(x.multiplyScalar(larg), y.multiplyScalar(L / l), z.multiplyScalar(larg)).setPosition(a); };
const X = V(), Y = V(), Z = V(), MI = V();
function pose(c) {
  const s = c.s, M = s.M, D = DECS[5], K = VARIANTES[5], p = c.p, q = c.q; pt(c, 1, a1); pt(c, 2, a2); pt(c, 0, a3); X.subVectors(a1, a2).normalize(); MI.addVectors(a1, a2).multiplyScalar(.5); Y.subVectors(MI, a3); Y.addScaledVector(X, -X.dot(Y)).normalize(); Z.crossVectors(X, Y);
  /* un tronc retourné comme un gant se remet à l'endroit */
  if ((p[9] - p[12]) * Z.x + (p[10] - p[13]) * Z.y + (p[11] - p[14]) * Z.z < 0) for (let i = 0; i < 3; i++) for (const t of [p, q]) { const v = t[9 + i]; t[9 + i] = t[12 + i]; t[12 + i] = v; }
  M[1].makeBasis(X, Y, Z); q1.setFromRotationMatrix(M[1]); const o = MI.addScaledVector(Y, -LOC[1][1]).addScaledVector(Z, -LOC[1][2]); const [f1, f2, f3, f4] = silhouette(s.skin); M[1].scale(a4.set(EX * f1, EX, EX * f2)).setPosition(o); M[0].copy(M[1]).multiply(m1.makeTranslation(0, -D[1].y, -D[1].z)); for (const i of [7, 8, 9, 10]) M[i].copy(M[0]);
  /* la tête penche avec le cou */
  a1.set(0, .521 * EX, .035 * EX).applyQuaternion(q1).add(o); if (c.act[6]) { a2.set(...TETE).normalize().applyQuaternion(q1); a3.set(p[18], p[19], p[20]).sub(a1); a3.lengthSq() > 1e-6 ? q2.setFromUnitVectors(a2, a3.normalize()) : q2.identity(); M[2].makeRotationFromQuaternion(q2.multiply(q1)).setPosition(a1); } else M[2].makeRotationFromQuaternion(q1).setPosition(a1); s.tetePos = a1.clone(); s.ep = [];
  for (let i = 0; i < 2; i++) { const k = i ? 5 : 3, b = 7 + 3 * i, e = V(), h = pt(c, b + 2, V()), po = V(...K.poignet[i]), a = s.ep[i] = V().copy(D[k]).applyMatrix4(M[1]); pt(c, b, e); /* la main reste dans l'axe du poignet */ a2.copy(po).normalize().applyQuaternion(c.hq[i]); a3.set(p[b * 3 + 3], p[b * 3 + 4], p[b * 3 + 5]).sub(h); if (a3.lengthSq() > 1e-6) c.hq[i].premultiply(q2.setFromUnitVectors(a2, a3.normalize())).normalize(); M[11 + i].makeRotationFromQuaternion(c.hq[i]).scale(a4.set(f4, f4, f4)).setPosition(h); po.applyMatrix4(M[11 + i]); const ha = V(0, 1, 0).applyQuaternion(c.hq[i]); os(M[k], a, e, K.long[k], planBras(k, a, e, po, ha, Z), EX * f3); os(M[k + 1], e, po, K.long[k + 1], ha, f3); }
  s.perdu = c.perdu; s.net = c.net;
}
/* ================= mourir ================= */
/** je viens de mourir : mon corps reste là, chez tout le monde. o : { tete: la tête est perdue, g: secondes où le monstre le tient encore, t: [joueur monstre, sa main] } */
export function laisserCorps(o = {}) {
  if (P.zone === 'vol' || P.vue) return; const s = new Singe(N.moi), t = { p: P.tete.p.clone(), q: P.tete.q.clone() }, m = [0, 1].map(i => { const q = mainVue(H[i]); return { p: q.p.clone(), q: q.q.clone() }; }), couche = P.terre > .7 ? 1 : 0, y = sol(t.p.x, t.p.y - .15, t.p.z);
  s.solY = y; s.mort = 1; s.cy = couche && P.cyT !== undefined ? P.cyT : moi.cy; s.ch = couche; s.maj(t, m, P.perdu, .001, couche); const M = s.M, d = [], met = v => d.push(rm(v.x), rm(v.y), rm(v.z)), loc = v => V(v[0] / EX, v[1] / EX, v[2] / EX).applyMatrix4(M[1]); for (let i = 0; i < 6; i++) met(i === 1 || i === 2 ? s.ep[i - 1] : loc(LOC[i])); met(V(...TETE).applyMatrix4(M[2])); const h = []; for (let i = 0; i < 2; i++) { met(a1.setFromMatrixPosition(M[i ? 6 : 4])); met(V(...VARIANTES[5].poignet[i]).applyMatrix4(M[11 + i])); met(a1.setFromMatrixPosition(M[11 + i])); h.push(...q1.setFromRotationMatrix(M[11 + i]).toArray().map(rm)); }
  const v = P.tenu || couche ? V() : P.vel.clone().clampLength(0, 4), msg = { k: 'qne', i: N.moi * 1000 + ++nC, a: N.moi, z: P.zone, s: OPT.skin || 0, v: OPT.vip ? 1 : 0, c: OPT.acc || '', p: P.perdu & 55 | (o.tete ? 4 : 0), e: moi.net | 0, d, h, w: v.toArray().map(rd), b: P.tenu || couche ? [0, 0] : (a => [rd(Math.sin(a) * 3), rd(Math.cos(a) * 3)])(s.cy + al(-1.1, 1.1)), g: o.t ? .5 : o.g || 0, t: o.t }; if (partage(P.zone)) diffuser(msg); naitre(msg);
}
const bon = m => Number.isInteger(m.i) && Array.isArray(m.d) && m.d.length === NP * 3 && m.d.every(Number.isFinite) && (!m.h || m.h.length === 8 && m.h.every(Number.isFinite));
function naitre(m) {
  if (!bon(m)) return null; const av = CO.get(m.i); if (av) oter(av); const c = new Corps(m); CO.set(c.id, c); const a = autres.get(c.a); if (a && !m.vieux) { a.mortK = 1; a.mortT = temps; } while (CO.size > MAXC) { const l = [...CO.values()].filter(q => q !== c && !q.pins.length); if (!l.length) break; oter(l.find(q => !memeLieu(q.zone)) || l[0]); }
  if (m.g) c.pins.push({ par: -1, m: 0, s: 0, u: 1, o: V(), h: pt(c, 5, V()), hq: new T.Quaternion(), age: 0, c: V(), fin: temps + m.g });
  if (memeLieu(c.zone) && !m.vieux) { const w = c.s.plaie(2); if (c.perdu & 4) jet(() => ici(c) ? c.s.plaie(2) : null, 4.4, 2.6, 1.2); gicler(w.p, 26, HAUTV, 2.6); }
  /* le joueur monstre garde sa proie en main */
  if (m.t && m.t[0] === N.moi && !m.vieux && memeLieu(c.zone)) { const h = H[m.t[1]]; if (h && !h.objet && !P.terre && (!xr() || h.grip || h.tir)) prendreCorps(h, { c, s: 0, u: 1 }, 0, 1); }
  for (const q of ATT.splice(0)) if (q.m.i === c.id && temps - q.t < 3) msgCorps(q.m, q.de); else if (temps - q.t < 3) ATT.push(q);
  return c;
}
const ATT = [], ici = c => CO.get(c.id) === c && memeLieu(c.zone);
function oter(c) { for (const h of H) if (h.objet?.c === c && h.objet.k === 'corps') { h.objet = null; h.neuf = 1; } if (TIR.c === c) finTir(); c.s.partir(); CO.delete(c.id); }
export const viderCorps = () => { for (const c of [...CO.values()]) oter(c); }, corpsJ = () => [...CO.values()];
/** le dernier corps tombé ici : { p, sol } */
export const dernierCorps = () => { const l = [...CO.values()].filter(c => memeLieu(c.zone)), c = l[l.length - 1]; if (!c) return null; const p = surSeg(c, 0, .5, V()); return { p, sol: sol(p.x, p.y + .2, p.z) }; };
/* ================= prendre, traîner, lancer ================= */
const proj = (p, a, b) => { const x = b.x - a.x, y = b.y - a.y, z = b.z - a.z; return clamp(((p.x - a.x) * x + (p.y - a.y) * y + (p.z - a.z) * z) / (x * x + y * y + z * z + 1e-9), 0, 1); };
/** le corps que touche ce point : { c, s: morceau, u: où sur le morceau, d: distance à la peau } */
export function corpsSous(p, d) { let b = null; const e = V(); for (const c of CO.values()) if (memeLieu(c.zone)) SEG.forEach(([i, j, r], s) => { if (!c.act[i] || !c.act[j]) return; pt(c, i, a1); pt(c, j, a2); const u = proj(p, a1, a2), q = e.copy(a1).lerp(a2, u).distanceTo(p) - r; if (q < d) { d = q; b = { c, s, u, d: q }; } }); return b; }
/** deux segments : écart, et où sur chacun */
const c1 = V(), c2 = V(), u1 = V(), v1 = V(), w1 = V();
function ecart(p, q, a, b) { u1.subVectors(q, p); v1.subVectors(b, a); w1.subVectors(p, a); const A = u1.dot(u1), e = v1.dot(v1), f = v1.dot(w1), c = u1.dot(w1), g = u1.dot(v1), D = A * e - g * g; let s = D > 1e-9 ? clamp((g * f - c * e) / D, 0, 1) : 0, t = e > 1e-9 ? (g * s + f) / e : 0; if (t < 0) { t = 0; s = clamp(-c / (A || 1), 0, 1); } else if (t > 1) { t = 1; s = clamp((g - c) / (A || 1), 0, 1); } c1.copy(p).addScaledVector(u1, s); c2.copy(a).addScaledVector(v1, t); return { d: c1.distanceTo(c2), s, t }; }
/** sans casque : le corps dans le viseur, sinon celui qui est juste devant (sauf si strict) */
export function viserCorps(L = 2.4, strict) {
  if (P.terre || P.vue || P.tenu) return null; const o = P.tete.p, f = V(0, 0, -1).applyQuaternion(P.tete.q), e = o.clone().addScaledVector(f, L); let b = null, m = 1e9; for (const c of CO.values()) if (memeLieu(c.zone)) SEG.forEach(([i, j, r], s) => { if (!c.act[i] || !c.act[j]) return; const k = ecart(o, e, pt(c, i, a1), pt(c, j, a2)), q = Math.max(0, k.d - r); if (q < .1 && q + k.s * .1 < m && rayon(o, a3.copy(c2).sub(o).normalize(), L) > o.distanceTo(c2) - .4) { m = q + k.s * .1; b = { c, s, u: k.t, d: q, os: SEG[s][3], pt: c2.clone().lerp(c1, clamp(r / (k.d + .001), 0, 1)) }; } });
  if (b || strict) return b; const g = V(0, -.4, -.7).applyQuaternion(P.tete.q).add(o); g.y = Math.min(g.y, o.y - .3); return corpsSous(g, .42);
}
export const corpsEnMain = () => H.find(h => h.objet?.k === 'corps') || null;
/** loin : pris du bout des doigts, il vient dans la main ; muet : pas de bruit */
export function prendreCorps(h, b, loin, muet) {
  const c = b.c, o = V(), l = loin ? 1 : 0; if (!muet) surSeg(c, b.s, b.u, o).sub(h.ext).applyQuaternion(q1.copy(h.q).invert()); c.pins = c.pins.filter(x => x.par !== -1 && !(x.par === N.moi && x.m === h.i)); const x = { par: N.moi, m: h.i, s: b.s, u: b.u, o, l, age: 0, c: V(), n: ++nP }; c.pins.push(x); c.m = N.moi; c.cible = null; reveiller(c); h.objet = { k: 'corps', c, x, maj: tenir, lacher: poser }; h.neuf = 1; if (!muet) { Son.jouer('prise', h.ext); if (c.perdu || c.vide) Son.jouer('tripes', h.ext, .5); } vibrer(h, .5, 70); if (partage(c.zone)) diffuser({ k: 'qpr', i: c.id, m: h.i, s: b.s, u: rd(b.u), o: o.toArray().map(rm), l });
  if (!P.ditCorps && xr()) { P.ditCorps = 1; message('Avec ton autre main, tire sur un membre pour l\'arracher.', 5); } return true;
}
/** on ouvre la main : le corps garde l'élan du bras */
function poser(h) { const c = this.c, x = this.x; c.pins = c.pins.filter(y => y !== x); if (TIR.c === c) finTir(); if (CO.get(c.id) !== c) return; const v = h.v.clone().clampLength(0, 8), n = c.pins.length ? 0 : v.length() > .4 ? .6 : 0; elan(c, v, n); if (partage(c.zone)) diffuser({ k: 'qla', i: c.id, m: h.i, v: v.toArray().map(rd), n }); }
function elan(c, v, n) { reveiller(c); if (!n) return; for (let i = 0; i < NP; i++) for (let a = 0; a < 3; a++) { const k = i * 3 + a, w = [v.x, v.y, v.z][a] * PAS, e = c.p[k] - c.q[k]; c.q[k] = c.p[k] - (e + (w - e) * n); } }
/** chaque image, dans la main qui tient */
function tenir(h, dt) { const c = this.c; if (!ici(c) || P.terre || P.vue) return lacher(h, 1); if (xr()) { if (!h.grip && !h.tir) lacher(h, 1); return; } arracherEcran(h, c, dt); }
/** où sont les mains qui le tiennent */
function mains(c, dt) {
  for (let k = c.pins.length; k--;) {
    const x = c.pins[k]; let p, q; if (x.par === N.moi) { const h = H[x.m]; if (!x.tire && h.objet?.x !== x) { c.pins.splice(k, 1); reveiller(c); continue; } p = h.ext; q = h.q; if (x.tire) p = TIR.main; } else if (x.par < 0) { if (temps > x.fin) { c.pins.splice(k, 1); reveiller(c); continue; } p = x.h; q = x.hq; } else { const a = autres.get(x.par); if (!a || a.absent || lieuDe(a.zone) !== lieuDe(c.zone) || a.terre) { c.pins.splice(k, 1); reveiller(c); continue; } p = a.mains[x.m].p; q = a.mains[x.m].q; }
    x.age += dt; const k_ = Math.max(0, 1 - x.age / .55), g = x.l ? k_ * k_ * (3 - 2 * k_) : 1; x.c.copy(x.o).multiplyScalar(g).applyQuaternion(q).add(p);
  }
  /* téléporté, ou tourné d'un cran : le corps suit d'un bloc */
  if (c.pins.length) { const e = V(); let n = 0; for (const x of c.pins) { surSeg(c, x.s, x.u, a1); if (a1.distanceTo(x.c) > (x.l && x.age < .6 ? 9 : .85)) n++; } if (n === c.pins.length) { const x = c.pins[0]; e.subVectors(x.c, surSeg(c, x.s, x.u, a1)); for (let i = 0; i < NP; i++) for (let a = 0; a < 3; a++) { const w = [e.x, e.y, e.z][a]; c.p[i * 3 + a] += w; c.q[i * 3 + a] += w; } c.cible = null; } }
}
/* ================= arracher ================= */
/** de l'épaule (ou du cou) jusqu'au point tenu : longueur, et ce qui cède en premier */
function branche(c, x) { const s = x.s, i = s > 5 ? 1 : 0, k = (s - 3) % 3; if (s < 2) return { t: 3, l: 0, p: x.c, os: 7 }; if (s === 2) return { t: 2, l: x.u * .1, p: pt(c, 5, V()), os: 2 }; return { t: i, l: k === 0 ? x.u * L1 : k === 1 ? L1 + x.u * L2 : L1 + L2 + x.u * L3, p: pt(c, 1 + i, V()), os: k ? i : 3 + i, k }; }
function etirement(c, x, y) { if (x.s === 2 && y.s === 2) { /* deux mains sur la tête : elle éclate */ const D = x.c.distanceTo(y.c), n = x.n + '_' + y.n; if (c.tK !== n) { c.tK = n; c.tD = D; } return manque(c, 2) ? null : { e: D - c.tD, o: 2, ec: 1 }; } const a = branche(c, x), b = branche(c, y); let L, o = a.os; if (a.t === b.t && a.t < 2) { if (!a.k === !b.k) return null; L = Math.abs(a.l - b.l); o = a.t; } else if (a.t === 3 && b.t === 3) { L = surSeg(c, x.s, x.u, V()).distanceTo(surSeg(c, y.s, y.u, a4)) + .1; if (c.vide) return null; } else if (a.t === b.t) return null; else { L = a.l + b.l + (a.t === 3 ? surSeg(c, x.s, x.u, a4) : a.p).distanceTo(b.t === 3 ? surSeg(c, y.s, y.u, a5) : b.p); if (a.t === 3) o = b.os; } return manque(c, o) ? null : { e: x.c.distanceTo(y.c) - L * .96, o }; }
/** au casque : deux mains qui s'écartent, les miennes ou celle d'un ami. La chair résiste, puis cède */
function tension(c, dt) {
  const M = c.pins.filter(x => x.par === N.moi && !x.tire); let b = null, z = null; if (M.length && c.pins.length > 1) for (const x of M) for (const y of c.pins) if (y !== x && y.par >= 0 && (y.par !== N.moi || x.n > y.n)) { const r = etirement(c, x, y); if (r && (!b || r.e > b.e)) { b = r; b.x = x; z = y; } }
  /* resté coincé derrière un mur : il échappe */
  for (const x of M) if (x.age > .5 && surSeg(c, x.s, x.u > .5 ? 0 : 1, a1).distanceTo(x.c) > 1.15) { x.co = (x.co || 0) + dt; if (x.co > .35) { const h = H[x.m]; if (h.objet?.x === x) lacher(h, 1); return; } } else x.co = 0;
  if (!b) { c.force = 0; c.ec = c.tv = null; return; } /* un membre déjà frappé cède plus tôt ; un geste sec aussi */ const k = clamp(traction(b.e, .17 * (1 - .5 * clamp((c.us?.[b.o] || 0) / PV1[b.o], 0, 1)), ecarter(c.ec ||= {}, b.x.c, z.c, dt).v), 0, 1), h = H[b.x.m]; c.force = k; c.tv = { a: b.x.c, b: z.c, k, j: [6, 9, 3, 5, 8, 0, 0, 1][b.o], p: b.o === 7 ? b.x.c : c.s.plaie(b.o).p, v: c.ec.v, e: b.e, R: .17 }; if (k > .12) { if (Math.random() < dt * 16) { vibrer(h, .2 + .7 * k, 40); if (z.par === N.moi) vibrer(H[z.m], .2 + .7 * k, 40); } if ((c.crT = (c.crT || 0) - dt) < 0) { c.crT = al(.14, .3); const w = b.o === 7 ? { p: surSeg(c, 0, .4, V()) } : c.s.plaie(b.o); Son.jouer(k > .6 ? 'dechire' : 'tend', w.p); goutter(w.p, 3 + 12 * k | 0, null, 1.3); } }
  c.lache = k >= 1 ? (c.lache || 0) + dt : 0; if (c.lache > .1 && temps > (c.tA || 0)) { c.tA = temps + .5; c.lache = 0; const d = V().subVectors(b.x.c, z.c).normalize(); auChef({ k: 'qar', i: c.id, os: b.o, v: d.toArray().map(rd), l: placeDe(c, b.o), ...(b.ec ? { ec: 1 } : {}) }, c.zone); }
}
/** sans casque : on vise un membre, on maintient le clic, l'autre main tire dessus */
export const TIR = { c: null, os: -1, k: 0, main: V(), km: 0, vise: -1 }; let tirT = 0;
const cible = (c, o, v) => o === 2 ? pt(c, 6, v) : o < 2 ? surSeg(c, o ? 7 : 4, .7, v) : surSeg(c, o === 3 ? 3 : 6, .7, v), reste = c => [0, 1, 3, 4, 2].filter(o => !manque(c, o) && (o < 2 || o === 2 || manque(c, o - 3)));
function finTir() { const c = TIR.c; if (c && TIR.x) { c.pins = c.pins.filter(x => x !== TIR.x); if (partage(c.zone)) diffuser({ k: 'qla', i: c.id, m: TIR.x.m, n: 0 }); reveiller(c); } TIR.c = TIR.x = null; TIR.os = -1; TIR.k = 0; }
function arracherEcran(h, c, dt) {
  const g = H[1 - h.i], libre = !g.objet && !g.tenu && !(P.perdu & 1 << g.i) && h.i === 0, f = V(0, 0, -1).applyQuaternion(P.tete.q), l = libre ? reste(c) : []; if (!TIR.c) { TIR.vise = -1; let m = 1e9; for (const o of l) { const e = cible(c, o, a1).sub(P.tete.p).normalize(), d = Math.acos(clamp(e.dot(f), -1, 1)) + (o === 2 ? .06 : 0); if (d < m) { m = d; TIR.vise = o; } } TIR.km = Math.max(0, TIR.km - dt * 4); }
  if (g.tir && libre && (TIR.c || TIR.vise >= 0 && temps > tirT)) {
    if (!TIR.c) { TIR.c = c; TIR.os = TIR.vise; TIR.k = 0; cible(c, TIR.os, TIR.main); TIR.p0 = TIR.main.clone(); const s = TIR.os === 2 ? 2 : TIR.os < 2 ? TIR.os ? 7 : 4 : TIR.os === 3 ? 3 : 6; TIR.x = { par: N.moi, m: g.i, s, u: TIR.os === 2 ? 1 : .7, o: V(), l: 0, age: 0, c: V(), n: ++nP, tire: 1 }; c.pins.push(TIR.x); Son.jouer('tend', TIR.p0); if (partage(c.zone)) diffuser({ k: 'qpr', i: c.id, m: g.i, s, u: TIR.x.u, o: [0, 0, 0], l: 0 }); }
    TIR.k += dt / (TIR.os === 2 ? 1.15 : .75); const k = Math.min(1, TIR.k), d = V().crossVectors(f, HAUTV).normalize(), n = Math.sign(a1.subVectors(TIR.p0, h.ext).dot(d)) || 1, b = cible(c, TIR.os, a2); /* la main s'éloigne du corps tenu à bout de bras */ TIR.main.copy(h.ext).lerp(TIR.p0, .75).addScaledVector(d, n * (.1 + .5 * k)).addScaledVector(f, -.14 * k).add(V(0, .06 * k, 0)); TIR.km = Math.min(1, TIR.k * 6); if (Math.random() < dt * (4 + 10 * k)) goutter(b, 2, null, 1); if (k > .55 && !TIR.son) { TIR.son = 1; Son.jouer('dechire', b); }
    if (TIR.k >= 1) { tirT = temps + .4; auChef({ k: 'qar', i: c.id, os: TIR.os, v: V().subVectors(TIR.main, h.ext).normalize().toArray().map(rd), j: 1, l: placeDe(c, TIR.os) }, c.zone); TIR.son = 0; finTir(); }
  } else if (TIR.c) { TIR.son = 0; finTir(); }
}
/** ce que la touche E ferait, et le clic */
export function aideCorps(e) { const h = corpsEnMain(); if (h) return TIR.vise >= 0 && !H[1].objet ? `Clic maintenu : arracher ${NOMS[TIR.os >= 0 ? TIR.os : TIR.vise]} · ${e} : lancer` : `${e} : lancer le corps`; return viserCorps() ? `${e} : prendre le corps` : ''; }
/* ================= couper, frapper, souffler ================= */
/** premier corps touché par un trait : { c, os, s: où sur le trait, pt } */
export function toucherCorps(a, b, r, tous) { let m = null; for (const c of CO.values()) { if (!memeLieu(c.zone) || c.t < .25) continue; if (!tous && Math.hypot(c.p[0] - a.x, c.p[1] - a.y, c.p[2] - a.z) > 2.4) continue; SEG.forEach(([i, j, R, o], si) => { if (!c.act[i] || !c.act[j]) return; const k = ecart(a, b, pt(c, i, a1), pt(c, j, a2)); if (k.d < R + r) { const n = tous ? k.s : k.d - R; if (!m || n < m.n) m = { c, os: o, n, s: k.s, seg: si, e: R + r - k.d, w: c1.clone(), ax: c2.clone(), pt: c2.clone().lerp(c1, clamp(R / (k.d + .001), 0, 1)) }; } }); } return m; }
/** y : ce qui frappe (lame, hache, batte, masse, plomb…) */
export function frapperCorps(t, d, dir, y) { const m = { k: 'qfr', i: t.c.id, os: t.os, d: rd(d), y, p: t.pt.toArray().map(rd), v: V().copy(dir).normalize().toArray().map(rd), par: N.moi }; if (partage(t.c.zone)) diffuser(m); encaisser(m); }
function encaisser(m) {
  const c = CO.get(m.i); if (!c || !Array.isArray(m.p) || !Array.isArray(m.v)) return; const d = +m.d || 1, f = Math.min(3.4, 1 + d * .3); reveiller(c); for (let i = 0; i < NP; i++) { const k = i * 3, e = Math.exp(-Math.hypot(c.p[k] - m.p[0], c.p[k + 1] - m.p[1], c.p[k + 2] - m.p[2]) * 5) * f * PAS; for (let a = 0; a < 3; a++) c.q[k + a] -= m.v[a] * e; } if (memeLieu(c.zone)) { const p = V(...m.p); gicler(p, 8 + d * 2 | 0, V(...m.v), 2.6); if (Math.random() < .4) morceaux(p, 1, V(...m.v), 1.6, c.zone); }
  if (m.y === 'estoc' || m.y === 'plat') return; (c.us ||= {})[m.os] = (c.us[m.os] || 0) + d; if (!N.hote && partage(c.zone)) return; const os = manque(c, m.os) ? m.os < 2 ? m.os + 3 : 7 : m.os; if (manque(c, os) || (c.pv[os] -= d) > 0) return; ordre(c, os, { par: m.par, v: m.v, y: m.y });
}
/** une explosion : les corps volent, des membres partent */
export function soufflerCorps(p, f = 15) { for (const c of [...CO.values()]) { if (!memeLieu(c.zone) && !N.hote) continue; const e = surSeg(c, 0, .5, V()).distanceTo(p); if (e > 5) continue; reveiller(c); for (let k = 0; k < NP; k++) { const x = c.p[k * 3] - p.x, y = c.p[k * 3 + 1] - p.y + .5, z = c.p[k * 3 + 2] - p.z, d = Math.hypot(x, y, z) + .2, w = Math.min(8, f / (d * d + .6)) * PAS; c.q[k * 3] -= x / d * w; c.q[k * 3 + 1] -= y / d * w; c.q[k * 3 + 2] -= z / d * w; } if (N.hote && e < 2.4) for (const o of [0, 1, 3, 4, 2, 7]) if (Math.random() < .75 - e * .25 && !manque(c, o)) ordre(c, o, { par: -1, v: surSeg(c, 0, .5, V()).sub(p).normalize().add(V(al(-.4, .4), .5, al(-.4, .4))).toArray().map(rd), y: 'boum' }); } }
/** où se trouve le membre au moment où il cède : [x, y, z, quaternion] */
function placeDe(c, o) { if (o === 7) return undefined; if (!memeLieu(c.zone)) pose(c); const i = o < 2 ? o : o - 3, det = morceauDetache(o > 2 && !(c.perdu & BIT[i]) ? o + 2 : o), A = c.s.M[det.a], X4 = new T.Matrix4().extractRotation(A).setPosition(a1.setFromMatrixPosition(A)).multiply(m1.copy(det.rel[det.a]).invert()), p = V(), q = new T.Quaternion(); X4.decompose(p, q, a2); return [...p.toArray(), ...q.toArray()].map(rm); }
/** le membre part : os 0, 1 avant-bras, 2 tête, 3, 4 bras entier, 7 ventre ouvert */
function couper(c, m) {
  const o = m.os; if (manque(c, o)) return; const s = c.s, vu = memeLieu(c.zone), v = V(...(m.v || [0, 1, 0])), moi_ = m.par === N.moi; reveiller(c); if (moi_) { P.coupes++; evt('boucher'); }
  if (o === 7) { c.vide = 1; if (vu) { const p = surSeg(c, 0, .35, V()), d = Z_(c); p.addScaledVector(d, .12); gicler(p, 60, d, 3.6); morceaux(p, 7, d, 2, c.zone); for (const n of ['foie', 'estomac', 'poumon', 'coeur']) organe(n, p, d.clone().multiplyScalar(al(.8, 2)).add(V(al(-.6, .6), al(.4, 1.4), al(-.6, .6))), c.zone, .8); for (let i = 0; i < 2; i++) boyau(() => ici(c) ? plaieV(c, .02 + .03 * i).p : null, al(1, 1.7), d); jet(() => ici(c) ? plaieV(c, .03) : null, 4, 1.4, 1); Son.jouer('dechire', p); Son.jouer('tripes', p); Son.jouer('eclate', p); if (P.tete.p.distanceTo(p) < 1.3) visiere(.8); } return; }
  const i = o < 2 ? o : o - 3, entier = o > 2 && !(c.perdu & BIT[i]), cote = entier ? o + 2 : o, w = s.plaie(o), l = Array.isArray(m.l) && m.l.length === 7 ? m.l : placeDe(c, o), p = V(l[0], l[1], l[2]), q = new T.Quaternion(l[3], l[4], l[5], l[6]).normalize(); c.perdu |= BIT[o] | (entier ? BIT[i] : 0); c.trier(); const reste_ = x => c.act[SEG[x.s][0]] && c.act[SEG[x.s][1]], tenu = c.pins.find(x => x.par >= 0 && !reste_(x)); c.pins = c.pins.filter(reste_);
  const net = ['lame', 'hache', 'fil'].includes(m.y) ? 1 : 0, net2 = o > 2 && !entier && c.net >> i & 1 ? 2 : 0; c.net = net ? c.net | 1 << o : c.net & ~(1 << o);
  const casse = m.ec && o === 2 || ['batte', 'masse', 'plomb', 'pied'].includes(m.y) && o === 2 || m.y === 'boum' && (m.t || 0) < .3; let piece = null;
  if (!casse) { piece = ajouterMorceau({ k: 'bras', s: 1, n: m.n, ami: c.a, skin: s.skin, vip: s.vip, acc: s.acc, cote, net: net | net2, p, q, v: v.clone().multiplyScalar(m.y === 'boum' ? 4.5 : 1.5).add(V(0, m.y === 'main' ? .5 : 1.6, 0)), w: V(...(m.w || [3, 2, -3])), t: 0, zone: c.zone, pris: null }); }
  /* celui qui tirait dessus le garde en main */
  if (tenu && tenu.par === N.moi) { const h = H[tenu.m]; if (h.objet?.x === tenu) { h.objet = null; h.neuf = 1; if (piece && xr() && !m.j) prendre(h, piece); vibrer(h, 1, 260); } } else if (tenu && piece && !m.j) { const a = autres.get(tenu.par); if (a) { piece.loin = [tenu.par, tenu.m]; piece.rel = new T.Matrix4().compose(a.mains[tenu.m].p, a.mains[tenu.m].q, V(1, 1, 1)).invert().multiply(new T.Matrix4().compose(p, q, V(1, 1, 1))); } }
  if (!vu) return; pose(c); gicler(w.p, 60, v, 4.2); gicler(w.p, 20, w.d, 3); morceaux(w.p, net ? 2 : 5, v, 2.2, c.zone); jet(() => ici(c) ? s.plaie(o) : null, o === 2 ? 5 : 3.4, o === 2 ? 3 : 2.2, 1.1); if (o === 2) boyau(() => ici(c) ? s.plaie(2).p : null, al(.22, .36), w.d, .013); Son.jouer(['lame', 'hache', 'fil'].includes(m.y) ? 'coupe' : 'dechire', w.p); Son.jouer('os', w.p); if (P.tete.p.distanceTo(w.p) < 1.4) visiere(.7);
  if (casse && o === 2) eclats(p, v, c.zone);
}
const eclats = (p, v, z) => { for (const [n, k] of [['demi', 1], ['oeil', 2], ['crane', 3], ['machoire', 1]]) for (let j = 0; j < k; j++) organe(n, p, v.clone().multiplyScalar(al(1, 3)).add(V(al(-1.4, 1.4), al(1, 3.4), al(-1.4, 1.4))), z, n === 'crane' ? al(.4, .8) : .9); Son.jouer('eclate', p); };
/* ================= un morceau tenu à deux mains ================= */
/** où se trouve le coude d'un bras entier, le long du morceau, et de quel côté sont les deux prises */
function deChaqueCote(o) { const d = o.det ||= morceauDetache(o.cote), e = a1.setFromMatrixPosition(d.rel[o.cote === 5 ? 4 : 6]), x = a2.subVectors(d.rb, d.ra), k = e.sub(d.ra).dot(x), s = g => a3.copy(g).sub(d.ra).dot(x) - k; return s(o.g1) * s(o.g2) < 0; }
/** sans direction : dit ce qui céderait, 'tete' ou 'bras' ; avec : ça cède, chez tout le monde */
export function romprePiece(o, v) { if (o.k !== 'bras') return ''; const q = o.cote === 2 ? 'tete' : o.cote > 4 && o.g1 && o.g2 && deChaqueCote(o) ? 'bras' : ''; if (!v || !q) return q; const m = { k: 'qrp', n: o.n, v: v.toArray().map(rd), par: N.moi }; if (o.n && partage(o.zone)) emettre(m); else rompreMorceau(o, m); return q; }
function rompreMorceau(o, m) {
  const v = V(...m.v), vu = memeLieu(o.zone), p = o.p.clone(), T_ = [o.pris, o.pris2].filter(h => h && (h.objet === o || h.objet?.o === o)); for (const h of T_) { h.objet = null; h.neuf = 1; } o.pris = o.pris2 = null; if (m.par === N.moi) { P.coupes++; evt('boucher'); }
  if (o.cote === 2) { retirer(o); if (vu) { gicler(p, 66, v, 4); gicler(p, 30, v.clone().negate(), 3.6); morceaux(p, 8, v, 2.4, o.zone); eclats(p, v, o.zone); if (P.tete.p.distanceTo(p) < 1.6) visiere(1); } return; }
  if (o.cote < 5) return; const D = o.det ||= morceauDetache(o.cote), X0 = new T.Matrix4().compose(o.p, o.q, V(1, 1, 1)); retirer(o);
  const l = [o.cote - 2, o.cote - 5].map((k, i) => { const E = morceauDetache(k), q = new T.Quaternion(), r = V(); m1.copy(X0).multiply(D.rel[E.a]).multiply(E.rel[E.a].clone().invert()).decompose(r, q, a2); return ajouterMorceau({ k: 'bras', s: 1, n: o.n ? o.n + (i ? 'b' : 'a') : undefined, ami: o.ami, skin: o.skin, vip: o.vip, acc: o.acc, cote: k, net: i ? 0 : o.net & 1, p: r, q, v: v.clone().multiplyScalar(i ? 1 : -1), w: V(), t: 0, zone: o.zone, pris: null }); });
  if (vu) { gicler(p, 40, v, 3.4); gicler(p, 24, v.clone().negate(), 3); morceaux(p, 4, v, 1.8, o.zone); Son.jouer('dechire', p); Son.jouer('os', p); } for (const h of T_) { const q = l.filter(x => !x.pris).sort((a, b) => a.p.distanceTo(h.ext) - b.p.distanceTo(h.ext))[0]; if (q) prendre(h, q); }
}
const Z_ = c => { const e = c.s.M[1].elements; return V(e[8], e[9], e[10]).normalize(); }, plaieV = (c, x) => { const d = Z_(c); return { p: surSeg(c, 0, .33, V()).addScaledVector(d, .125).add(a5.set(x, 0, x)), d }; };
/* ================= membres détachés : on les garde, on se les passe ================= */
export function ajouterMorceau(o) { const l = OBJ.filter(q => q.k === 'bras' && !q.pris && !q.loin); if (l.length >= MAXM) retirer(l[0]); OBJ.push(o); return o; }
export const viderMorceaux = () => { for (const o of OBJ.filter(q => q.k === 'bras')) { for (const h of H) if (h.objet === o) { h.objet = null; h.neuf = 1; } retirer(o); } };
export const prisMorceau = (h, o) => { o.loin = null; if (o.n && partage(o.zone)) { a1.set(0, 0, 0); o.rel.decompose(a1, q1, a2); diffuser({ k: 'qob', n: o.n, m: h.i, e: [...a1.toArray(), ...q1.toArray()].map(rm) }); } }, lacheMorceau = o => { if (o.n && partage(o.zone)) diffuser({ k: 'qob', n: o.n, m: -1, p: o.p.toArray().map(rm), q: o.q.toArray().map(rm), v: o.v.toArray().map(rd), w: o.w.toArray().map(rd) }); };
/* ================= messages ================= */
export function msgCorps(m, de) {
  const c = m.i !== undefined ? CO.get(m.i) : null; switch (m.k) {
    case 'qne': naitre(m); return true;
    case 'qli': if (N.hote) return true; for (const q of m.l || []) { const b = naitre({ ...q, vieux: 1 }); for (const x of b && q.k || []) if (SEG[x.s]) { b.pins.push({ ...x, o: V(...x.o), l: 0, age: 1, c: V(), n: ++nP }); b.m = x.par; b.dort = 0; } } for (const o of m.o || []) if (!OBJ.some(q => q.n === o.n) && Array.isArray(o.p) && Array.isArray(o.q)) ajouterMorceau({ k: 'bras', s: 1, ...o, p: V(...o.p), q: new T.Quaternion(...o.q).normalize(), v: V(), w: V(), t: 0, pris: null }); return true;
    case 'qpo': if (c && Array.isArray(m.d) && m.d.length === NP * 3 && m.d.every(Number.isFinite) && !(maitre(c) === N.moi && c.m === N.moi)) { c.cible = Float32Array.from(m.d); c.cT = temps; c.dort = 0; c.calme = 0; c.fin = m.f ? temps + .4 : 0; if (!memeLieu(c.zone)) { c.p.set(m.d); c.q.set(m.d); } if (!la(c.m, c.zone)) c.m = de; } return true;
    case 'qpr': if (!c) { /* la prise arrive parfois avant la mort : on la garde de côté */ ATT.push({ m, de, t: temps }); if (ATT.length > 12) ATT.shift(); return true; } if (SEG[m.s] && de !== N.moi) { c.pins = c.pins.filter(x => x.par !== -1 && !(x.par === de && x.m === m.m)); c.pins.push({ par: de, m: m.m ? 1 : 0, s: m.s, u: +m.u || 0, o: V(...(m.o || [0, 0, 0])), l: m.l, age: 0, c: V(), n: ++nP }); c.m = de; reveiller(c); if (memeLieu(c.zone)) Son.jouer('prise', surSeg(c, m.s, 0, V())); } return true;
    case 'qla': if (c && de !== N.moi) { c.pins = c.pins.filter(x => !(x.par === de && x.m === m.m)); if (m.v) elan(c, V(...m.v), m.n); else reveiller(c); } return true;
    case 'qfr': if (de !== N.moi) encaisser({ ...m, par: de }); return true;
    case 'qar': if (c && [0, 1, 2, 3, 4, 7].includes(m.os) && !manque(c, m.os)) ordre(c, m.os, { par: de, v: m.v, y: 'main', j: m.j, l: m.l, ...(m.ec ? { ec: 1 } : {}) }); return true;
    case 'qrp': { const o = OBJ.find(q => q.k === 'bras' && q.n === m.n); if (o && Array.isArray(m.v) && m.v.every(Number.isFinite)) rompreMorceau(o, m); return true; }
    case 'qco': if (c) couper(c, m); return true;
    case 'qob': { const o = OBJ.find(q => q.n === m.n); if (!o || de === N.moi) return true; for (const h of H) if (h.objet === o) { h.objet = null; h.neuf = 1; } o.pris = null; o.repos = 0; o.t = 0; if (m.m >= 0 && m.e?.length === 7) { o.rel = new T.Matrix4().compose(V(...m.e.slice(0, 3)), new T.Quaternion(...m.e.slice(3)), V(1, 1, 1)); o.loin = [de, m.m ? 1 : 0]; } else if (m.p) { o.loin = null; o.p.set(...m.p); o.q.set(...m.q).normalize(); o.v.set(...m.v); o.w.set(...m.w); } return true; }
  } return false;
}
/** pour quelqu'un qui arrive en cours de partie */
export const listeCorps = () => [...CO.values()].map(c => ({ i: c.id, a: c.a, z: c.zone, s: c.s.skin, v: c.s.vip ? 1 : 0, c: c.s.acc, p: c.perdu, e: c.net, o: c.vide, d: [...c.p].map(rd), h: c.hq.flatMap(q => q.toArray().map(rd)), k: c.pins.filter(x => x.par >= 0).map(x => ({ par: x.par, m: x.m, s: x.s, u: x.u, o: x.o.toArray().map(rm) })) }));
export const listeMorceaux = () => OBJ.filter(o => o.k === 'bras' && o.n).map(o => ({ n: o.n, ami: o.ami, skin: o.skin, vip: o.vip ? 1 : 0, acc: o.acc || '', cote: o.cote, net: o.net | 0, p: o.p.toArray().map(rd), q: o.q.toArray().map(rm), zone: o.zone }));
/* ================= chaque image ================= */
export function majCorps(horde, dt) {
  if (P.terre) { if (P.cyT === undefined) P.cyT = moi.cy; } else P.cyT = undefined; const f = V(0, 0, -1).applyQuaternion(P.tete.q); for (const a of autres.values()) if (a.mortK) { if (a.terre) a.mortK = 2; else if (a.mortK === 2 || temps - a.mortT > .8) a.mortK = 0; }
  const vus = []; for (const c of [...CO.values()]) {
    if (!memeLieu(c.zone)) { c.s.ranger(); continue; } const ma = maitre(c); mains(c, dt); if (xr()) tension(c, dt); if (CO.get(c.id) !== c) continue; const av = c.dort; pas(c, dt); /* passé sous la carte : il revient là où il était posé */ if (c.p[1] < -16) { c.p.set(c.bon || c.p.map((v, i) => i % 3 === 1 ? 2 : v)); c.q.set(c.p); reveiller(c); } else if (c.dort && !av) c.bon = c.p.slice(); if (!(c.dort && av && !c.pins.length)) pose(c); const p = surSeg(c, 0, .5, a1).clone(), s = c.s;
    /* choc au sol : on l'entend, et le monstre aveugle aussi */
    if (c.boum) { if (c.boum > 1.7 && temps > (c.sT || 0)) { c.sT = temps + .3; Son.jouer(c.boum > 3.2 ? 'chute' : 'choc', p, clamp(c.boum / 5, .3, 1)); if (ma === N.moi && c.m === N.moi && c.t > .8) bruit(p, clamp(5 + c.boum * 3, 7, 17), 'objet', null); if (c.perdu && c.boum > 3) goutter(p, 8, null, 1.6); } /* lancé ou abattu de toutes ses forces : ce qui touche en premier encaisse le choc */ if (c.boum > 4.6 && c.m === N.moi && temps > (c.hT || 0)) { c.hT = temps + .2; const g = SEG.find(q => (q[0] === c.bi || q[1] === c.bi) && c.act[q[0]] && c.act[q[1]]), f = c.boum - 4; if (g) { const e = pt(c, c.bi, V()); gicler(e, Math.min(50, 10 + f * 10) | 0, HAUTV, 1.6 + f * .4); frapperCorps({ c, os: g[3], pt: e }, f * 2.4, V(al(-1, 1), .6, al(-1, 1)), 'masse'); if (CO.get(c.id) !== c) { c.boum = 0; continue; } } } c.boum = 0; }
    if (c.touche === temps || temps - (c.touche || -9) < .1) { /* flaque où il s'arrête, traînée où on le tire */ if (!c.flaque && c.t > .9) { c.flaque = 1; const y = sol(p.x, p.y + .2, p.z); if (p.y - y < .6 && eauA(c.zone, p.x, p.z) < y) { normale(p.x, y, p.z, nn); poserTache(V(p.x, y, p.z), nn.y > .4 ? nn : HAUTV, al(1.1, 1.5), 2, null, 7); } c.tr = p.clone(); } if (c.tr && p.distanceTo(c.tr) > .24) { const y = sol(p.x, p.y + .2, p.z), d = V().subVectors(p, c.tr).setY(0).normalize(); if ((c.perdu || c.vide) && p.y - y < .4) poserTache(V(p.x, y, p.z), HAUTV, al(.16, .26), 1, d); c.tr.copy(p); } }
    /* celui qui fait foi le dit aux autres, tant que ça bouge */
    if (ma === N.moi && partage(c.zone)) { if (!c.dort || c.pins.length) { if ((c.env -= dt) < 0) { c.env = .09; c.dit = 1; diffuser({ k: 'qpo', i: c.id, d: Array.from(c.p, rd) }); } } else if (c.dit) { c.dit = 0; diffuser({ k: 'qpo', i: c.id, d: Array.from(c.p, rm), f: 1 }); } }
    const d = p.distanceTo(P.tete.p); if (d > 1.5 && a2.subVectors(p, P.tete.p).dot(f) < -.7 || d > (LEGER ? 22 : 45)) { s.ranger(); continue; } s.solT = sol(p.x, p.y + .15, p.z); vus.push([d, c]);
  }
  /* les plus proches ont tout leur poil, les autres un peu moins */
  vus.sort((a, b) => a[0] - b[0]).forEach(([d, c], i) => { const s = c.s; s.couches = LEGER ? i < 2 && d < 5 ? 3 - i : 1 : i > 3 ? 2 : d < 3.5 ? 6 : d < 8 ? 4 : 2; s.loin = d > (LEGER ? 7 : 11) ? 1 : 0; s.vide = c.vide; s.dessiner(horde); });
}
