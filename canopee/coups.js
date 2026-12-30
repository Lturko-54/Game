// Hard Monkey — arme contre chair : la vitesse, le poids et le tranchant décident. La lame traverse, glisse ou reste plantée ; la masse écrase et rebondit
import * as T from './lib/three.module.js';
import { lameDecor } from './ballons.js';
import * as Son from './son.js';
import { N, diffuser, hote } from './reseau.js';
import { ARMES } from './persos.js';
import { BITS, PAR } from './chair.js';
import { segZ, secouer, osVivants } from './mouv.js';
import { FER, AX, TR, tourne, caler, ranger, prevenir, partir } from './poigne.js';
import { testerZ, frapperZ, finitCrane, osCorps, CORPS, MORTS, planNet } from './zombis.js';
import { toucherCorps, frapperCorps, corpsJ } from './corps.js';
import { gicler, goutter, jet } from './sang.js';
import { appui } from './monde.js';
import { P, OPT, ZJ, autres, temps, Rendu, vibrer, listeArmes, memeLieu, degats, salirArme } from './jeu.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), clamp = T.MathUtils.clamp, rd = x => Math.round(x * 1000) / 1000, U1 = V(1, 1, 1);
/** ce qu'il faut d'énergie pour trancher net, os par os */
const DUR = [80, 60, 75, 26, 26, 16, 13, 10, 16, 13, 10, 30, 22, 16, 30, 22, 16, 17], FREIN = [90, 45, 75, 100, 90];
const a = V(), b = V(), x = V(), y = V(), v = V(), n = V(), ax = V(), tr = V(), r1 = V(), c1 = V(), u1 = V(), u2 = V(), E = V(), bp = V(), bs = V(), bq = new T.Quaternion(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), m1 = new T.Matrix4(), sa = V(), sb = V();
const au = (o, l, s) => s.copy(l).applyQuaternion(o.q).add(o.p), masse = (F, o) => F.m * .55 + (o.g ? .9 : 0) + (o.g2 ? .7 : 0), vibrer2 = (h, o, f, t) => { if (h) vibrer(h, clamp(f, 0, 1), t); if (o.g2) vibrer(o.g2.h, clamp(f * .8, 0, 1), t); };
const suivi = o => o.cp ||= { a: V(), b: V(), p: V(), q: new T.Quaternion(), t: new Map(), ig: new Map(), z: null };
const noter = (o, F, C) => { au(o, F.fa, C.a); au(o, F.fb, C.b); C.p.copy(o.p); C.q.copy(o.q); C.z = P.zone; };
const user = (M, dt) => { for (const [k, t] of M) if (t > dt) M.set(k, t - dt); else { M.delete(k); M.os?.delete(k); } };
/** la lame a traversé ce membre : elle peut encore toucher le reste du corps dans le même geste */
const traverse = (C, z, os) => { C.ig.os ||= new Map(); if (os < 5 || os === 17) C.ig.os.delete(z); else C.ig.os.set(z, (C.ig.os.get(z) || 0) | BITS[os] | 1 << PAR[os]); };
/** l'arme revient là où elle était au moment du choc */
const reculer = (o, C, k) => { if (k >= 1) return; o.p.lerpVectors(C.p, o.p, k); q1.copy(C.q).slerp(o.q, k); o.q.copy(q1); if (o.g) caler(o, 1); };
/** vitesse du point w de l'arme, par rapport à l'os qu'elle touche */
function vitesse(o, w, z, os) { if (o.g) r1.subVectors(w, o.x); else r1.copy(FER[o.a].C).applyQuaternion(o.q).add(o.p).sub(w).negate(); v.crossVectors(o.w, r1).add(o.v); if (z?.Mv && !z.mort && os < 18) { v.x -= z.Mv[os * 3]; v.y -= z.Mv[os * 3 + 1]; v.z -= z.Mv[os * 3 + 2]; } return v; }
const lire = (o, t) => { n.subVectors(t.w, t.c); if (n.lengthSq() < 1e-7) n.copy(v).negate(); n.normalize(); ax.copy(AX).applyQuaternion(o.q); tr.copy(TR).applyQuaternion(o.q); };
/* ================= arme tenue ================= */
export function coupsTenu(h, o, dt) {
  const F = FER[o.a]; if (!F.fa || dt <= 0) return; const C = suivi(o), xr = Rendu.xr.isPresenting; user(C.t, dt); user(C.ig, dt); if (h.neuf || C.z !== P.zone) return noter(o, F, C); if (o.pl) { C.ig.set(o.pl.z, .3); return noter(o, F, C); }
  au(o, F.fa, a); au(o, F.fb, b); const L = Math.max(a.distanceTo(C.a), b.distanceTo(C.b)); if (L / dt > 4 && !h.sif) { Son.jouer('air', b); h.sif = .25; }
  if (L < 1.4 && !P.terre && !(P.perdu & 1 << h.i) && !h.prise) {
    const N_ = clamp(Math.ceil(L / .06), 1, 6); for (let i = 1; i <= N_; i++) {
      x.lerpVectors(C.a, a, i / N_); y.lerpVectors(C.b, b, i / N_); const t = testerZ(x, y, F.fr, 0, C.ig, 2); if (t && heurter(h, o, F, C, t, i / N_, dt, xr)) break;
      const q = toucherCorps(x, y, F.fr); if (q && !C.ig.has(q.c) && heurterSinge(h, o, F, C, q, i / N_, xr)) break; if (lameDecor(x, y, L / dt)) { vibrer(h, .6, 50); break; }
    }
  } noter(o, F, C);
}
function heurter(h, o, F, C, t, k, dt, xr) {
  const z = t.z; vitesse(o, t.w, z, t.p); lire(o, t); const L = v.length(), va = v.dot(ax), vt = v.dot(tr), vn = -v.dot(n), M = masse(F, o);
  if (!C.t.has(z) && L > .9) {
    if (xr && F.es && t.s > .8 && va > 1.05 && va > .6 * L && z.type !== 'bras') { reculer(o, C, k); planter(h, o, t, 1, M, va); return 1; }
    const vc = xr ? vt : L; if (F.tr && vc > 1.5 && (!xr || vt > .5 * L)) { trancher(h, o, F, C, t, vc, M, k, xr); return 1; }
    const vb = xr ? vn : L; if (vb > (F.tr ? 1.7 : 1.2)) { if (xr) reculer(o, C, k); cogner(h, o, F, C, t, vb, M, xr); return 1; }
  } if (xr) repousser(o, F, t, dt); return 1;
}
/** la lame passe, avec plus ou moins de peine ; sans assez de force, elle reste prise dans l'os */
function trancher(h, o, F, C, t, vc, M, k, xr) {
  const z = t.z, os = t.p, En = .5 * M * vc * vc, dir = v.clone().normalize(), pn = V().crossVectors(ax, dir); if (pn.lengthSq() < .05) pn.crossVectors(ax, tr); pn.normalize(); const pl = planNet(z, os, t.pt, pn), gros = os < 3; let K = En * F.tr / (DUR[os] * Math.max(.8, z.s || 1) ** 2) * (pl.p ? .35 + .65 * pl.c : .25);
  /* le crâne d'un vivant résiste : tant qu'il n'est pas assez entamé, la lame mord dans l'os et y reste souvent prise */ const dur = !z.mort && !z.decor && z.type !== 'boss' && z.type !== 'bras' && z.pv0 && (os === 3 || os === 4 || os === 17) && !finitCrane(z, ARMES[o.a].y, degats(o) * clamp(vc / 5, .25, 1.9)); if (dur) K = Math.min(K, .6);
  frapperZ(z, os, degats(o) * clamp(vc / 5, .25, 1.9), dir, h.i, t.pt, ARMES[o.a].y, 1, { kf: K, pl: pl.p, im: M * vc, fe: { n: pl.n, r: clamp(.045 + .05 * K, .05, gros ? .15 : .1), p: clamp(.38 + .5 * K, .35, .97), o: F.co > .8 ? .26 : .17 } }); gicler(t.pt, 12 + En * .5 | 0, dir, 2.8); Son.jouer('coupe', t.pt); if (K > .5 && os !== 1) Son.jouer('os', t.pt); salirArme(h, .14); vibrer2(h, o, .45 + En / 70, 45 + Math.min(80, En));
  const fin = [5, 6, 7, 8, 9, 10, 13, 16].includes(os); if (xr && K < 1 && F.co && z.type !== 'bras' && Math.random() < (dur ? .35 + .4 * F.co : F.co * (1 - .4 * K) * (fin ? .25 : 1))) { reculer(o, C, k); return planter(h, o, t, 0, M, vc, K); }
  const perte = K >= 1 ? clamp(.3 / Math.sqrt(K), .1, .3) : .68; o.v.multiplyScalar(1 - perte); o.w.multiplyScalar(1 - perte); o.frein = temps + (K >= 1 ? .05 : .13); C.ig.set(z, .27); K >= 1 ? traverse(C, z, os) : C.ig.os?.delete(z);
}
/** coup de masse, de batte, ou du plat de la lame : ça rebondit */
function cogner(h, o, F, C, t, vb, M, xr) {
  const z = t.z, os = t.p, plat = !!F.tr, En = .5 * M * vb * vb, dir = v.clone().normalize(); if (xr) dir.lerp(n, -.5).normalize();
  frapperZ(z, os, degats(o) * clamp(vb / 5, .2, 1.9) * (plat ? .22 : 1), dir, h.i, t.pt, plat ? 'plat' : ARMES[o.a].y, 1, { im: M * vb, kf: 0 }); if (!plat) gicler(t.pt, 4 + En * .3 | 0, dir, 2.4); Son.jouer('choc', t.pt); if (!plat && En > 16) Son.jouer('os', t.pt); salirArme(h, plat ? .03 : .12); vibrer2(h, o, .4 + En / 50, 50 + Math.min(110, En * 1.5));
  if (xr) { rebond(o, 1.25 * vb); o.v.addScaledVector(n, vb * .22); o.frein = temps + .09; C.t.set(z, .2); } else { o.v.multiplyScalar(.6); o.w.multiplyScalar(.6); C.ig.set(z, .27); }
}
/** contact lent : l'arme s'appuie sur le corps, le corps recule */
function repousser(o, F, t, dt) {
  const e = Math.min(.032, t.e); if (e <= 0) return; r1.subVectors(t.w, o.x); c1.crossVectors(r1, n); const wp = .12, k2 = .5, W = wp + c1.lengthSq() / k2, un = v.dot(n); o.x.addScaledVector(n, e * wp / W); tourne(o.q, u1.copy(c1).multiplyScalar(e / W / k2), 1); if (un < 0) { const j = -un / W; o.v.addScaledVector(n, j * wp); o.w.addScaledVector(c1, j / k2); } caler(o); pousserZ(t.z, t.p, u1.copy(n).negate(), e, dt);
}
/** un corps poussé ou tiré : l'os cède, puis tout le corps suit */
export function pousserZ(z, os, d, e, dt, f = .5) {
  if (z.mort) { z.pan?.impulsion(os, d, Math.min(2, e * 14)); return; } secouer(z, os, d, Math.min(.05, e * .45) * Math.min(1.5, dt * 72)); if (z.pan) z.pan.impulsion(os, d, Math.min(1, e * 8)); if (z.decor || z.type === 'boss' || z.type === 'bras' || z.surCoup) return; const k = Math.min(e * f, 2.4 * dt), X = d.x * k, Z = d.z * k;
  if (z.zone === 'salon' || N.hote) { z.x += X; z.z += Z; z.tenuT = Math.max(z.tenuT || 0, .2); } else { const p = z.pou ||= { x: 0, z: 0, t: 0 }; p.x += X; p.z += Z; if (temps - p.t > .1) { hote({ k: 'pous', id: z.id, d: [rd(p.x), rd(p.z)] }); p.x = p.z = 0; p.t = temps; } }
}
/* ================= arme lancée ================= */
export function coupsVol(o, dt) {
  const F = FER[o.a]; if (!F.fa || dt <= 0) return; const C = suivi(o); user(C.ig, dt); if (o.t <= dt * 1.5 || C.z !== P.zone) return noter(o, F, C); au(o, F.fa, a); au(o, F.fb, b); const L = Math.max(a.distanceTo(C.a), b.distanceTo(C.b)); if (o.v.length() + o.w.length() * .25 < 2.6 || L > 2) return noter(o, F, C);
  const N_ = clamp(Math.ceil(L / .08), 1, 6); for (let i = 1; i <= N_; i++) {
    x.lerpVectors(C.a, a, i / N_); y.lerpVectors(C.b, b, i / N_); let t = testerZ(x, y, F.fr + .03, 0, C.ig), s = 0; if (!t) { const q = toucherCorps(x, y, F.fr + .03); if (q && !C.ig.has(q.c)) { t = singe(q); s = 1; } } if (!t) { u1.copy(F.a0).applyQuaternion(o.q).add(o.p); t = testerZ(u1, x, .03, 0, C.ig); if (t) t.manche = 1; } if (!t) continue;
    const z = t.z, A = ARMES[o.a]; vitesse(o, t.w, s ? null : z, t.p); lire(o, t); const Lv = v.length(), M = F.m, va = v.dot(ax) / Lv, vt = v.dot(tr) / Lv, dir = v.clone().normalize(); reculer(o, C, i / N_); let mode = -1;
    if (z.type !== 'bras' && Lv > 3) { if (F.es && t.s > .6 && va > .5 && !t.manche) mode = 1; else if (F.tr && F.co >= .4 && vt > .3 && !t.manche) mode = 0; else if ((F.es || F.co) && Lv > 5 && Math.random() < .55) { /* un bon lancer mérite de se planter : la lame finit de se retourner */ mode = F.co >= .6 ? 0 : 1; q1.setFromUnitVectors(mode ? ax : tr, dir); o.q.premultiply(q1); u1.copy(mode ? F.fb : F.fm).applyQuaternion(o.q); o.p.copy(t.pt).sub(u1); t.w.copy(t.pt); t.s = 1; lire(o, t); } }
    const pl = !s && mode === 0 ? planNet(z, t.p, t.pt, V().crossVectors(ax, dir).normalize()) : null, lame = mode === 0, d = degats(o) * 1.3 * clamp(Lv / 6, .4, 1.8) * (mode < 0 && F.tr ? .3 : 1); if (s) frapperCorps(t.q, lame ? assez(t.q, .5 * M * Lv * Lv * F.tr / (DURS[t.q.os] || 20), d) : d, dir, mode === 1 ? 'estoc' : lame ? A.y : A.contond ? A.y : 'plat'); else if (mode !== 1) frapperZ(z, t.p, d, dir, 1, t.pt, lame ? A.y : A.contond ? A.y : 'plat', 1, { kf: .5 * M * Lv * Lv * F.tr / DUR[t.p] * (pl?.p ? pl.c : .25), im: M * Lv, pl: pl?.p, fe: pl && { n: pl.n, r: .07, p: .8, o: .22 } });
    gicler(t.pt, 14, dir, 2.8); Son.jouer(mode < 0 ? 'choc' : 'coupe', t.pt); if (o.sa) o.sa.value = Math.min(1, o.sa.value + .16);
    if (mode >= 0) { planter(null, o, t, mode, M * 2.2, Lv, .6, d); return noter(o, F, C); }
    C.ig.set(z, .4); const w = v.dot(n); if (w < 0) o.v.addScaledVector(n, -1.3 * w); o.v.multiplyScalar(.55); o.w.multiplyScalar(-.4); prevenir(o); break;
  } noter(o, F, C);
}
/* ================= corps d'un joueur ================= */
const OSS = [1, 1, 2, 3, 4, 11, 5, 6, 12]; // segment touché → os du singe
/** résistance des morceaux d'un singe : avant-bras, tête, bras, ventre (joules) */
const DURS = { 0: 9, 1: 9, 2: 20, 3: 12, 4: 12, 7: 58 }, assez = (q, K, d) => K >= 1 ? Math.max(d, (q.c.pv[q.os] || 0) + .1) : d;
const singe = q => ({ z: q.c, p: q.seg, pt: q.pt, w: q.w, c: q.ax, s: q.s, e: q.e, q, singe: 1 });
function heurterSinge(h, o, F, C, q, k, xr) {
  const t = singe(q), c = q.c; vitesse(o, t.w, null, 0); lire(o, t); const L = v.length(), va = v.dot(ax), vt = v.dot(tr), vn = -v.dot(n), M = masse(F, o), dir = v.clone().normalize();
  if (!C.t.has(c) && L > .9) {
    if (xr && F.es && t.s > .8 && va > 1.05 && va > .6 * L) { reculer(o, C, k); planter(h, o, t, 1, M, va); return 1; }
    const vc = xr ? vt : L; if (F.tr && vc > 1.5 && (!xr || vt > .5 * L)) { const En = .5 * M * vc * vc, K = En * F.tr / (DURS[q.os] || 20); frapperCorps(q, assez(q, K, degats(o) * clamp(vc / 5, .25, 1.9)), dir, ARMES[o.a].y); Son.jouer('coupe', q.pt); salirArme(h, .14); vibrer2(h, o, .45 + En / 70, 80); if (xr && K < 1 && En < 26 && Math.random() < F.co * .7) { reculer(o, C, k); planter(h, o, t, 0, M, vc, .5); return 1; } o.v.multiplyScalar(.5); o.w.multiplyScalar(.5); o.frein = temps + .09; C.ig.set(c, .27); return 1; }
    const vb = xr ? vn : L; if (vb > 1.4) { if (xr) reculer(o, C, k); frapperCorps(q, degats(o) * clamp(vb / 5, .2, 1.9) * (F.tr ? .22 : 1), dir, F.tr ? 'plat' : ARMES[o.a].y); Son.jouer('choc', q.pt); salirArme(h, .08); vibrer2(h, o, .4 + vb * .08, 70); if (xr) { rebond(o, 1.2 * vb); o.frein = temps + .09; C.t.set(c, .2); } else C.ig.set(c, .27); return 1; }
  } return 0;
}
/* ================= planter ================= */
const osSinge = pl => { const c = pl.z; return corpsJ().includes(c) && memeLieu(c.zone) ? c.s.M[pl.os] : null; };
/** qui porte cet os maintenant : le vivant, son cadavre, ou le morceau coupé. Rend sa matrice, ou null s'il a disparu */
function porteur(pl) {
  if (pl.singe) return osSinge(pl); let z = pl.z; for (let i = 0; i < 6; i++) { if (z.fini) { const c = z.cad_; if (!c || !CORPS.includes(c)) return null; z = c; continue; } if (z.mort ? !CORPS.includes(z) : !z.M) return null; if ((z.mort ? osCorps(z) : osVivants(z)) >> pl.os & 1) { pl.z = z; return z.M[pl.os]; } const q = z.bouts?.find(q => BITS[q.j] >> pl.os & 1 && CORPS.includes(q.c)); if (!q) return null; z = q.c; } return null;
}
/** pt : estoc, la pointe entre dans l'axe ; sinon le tranchant reste pris, dans le sens du coup */
export function planter(h, o, t, pointe, M, vit, K = .5, deg) {
  const F = FER[o.a], pl = { z: t.z, os: t.singe ? OSS[t.p] : t.p, singe: t.singe, pointe, t: 0, prof: 0, but: 0, max: pointe ? F.es : .1, fl: null, br: null }, X = porteur(pl); if (!X) return; ax.copy(AX).applyQuaternion(o.q); X.decompose(bp, bq, bs);
  if (pointe) { u1.copy(F.pt).applyQuaternion(o.q).add(o.p); const R = t.singe ? .1 : segZ(t.z, t.p, sa, sb) * (t.z.s || 1); let s = 0; if (!t.singe) for (; s < .24; s += .015) if (loin(u2.copy(u1).addScaledVector(ax, -s), sa, sb) >= R) break; if (t.singe) s = clamp(t.e, .01, .1); pl.prof = Math.max(.02, s); pl.but = clamp(.5 * M * vit * vit / (FREIN[t.p] ?? 60), .09, F.es); pl.ec = F.pt.clone(); pl.ow = AX.clone().negate(); E.copy(u1).addScaledVector(ax, -pl.prof); pl.R = R; }
  else { pl.prof = clamp(t.e, .008, .03); pl.but = clamp(.03 + .055 * K, .03, .085); pl.ow = v.clone().normalize().applyQuaternion(q1.copy(o.q).invert()); pl.ow.addScaledVector(AX, -pl.ow.dot(AX)); if (pl.ow.dot(TR) < .3) pl.ow.copy(TR); pl.ow.lerp(TR, .4).normalize().negate(); E.copy(t.w).addScaledVector(u2.copy(pl.ow).applyQuaternion(o.q), pl.prof); pl.ec = E.clone().sub(o.p).applyQuaternion(q1.copy(o.q).invert()).addScaledVector(pl.ow, -pl.prof); }
  pl.lE = E.clone().applyMatrix4(m1.copy(X).invert()); pl.lq = bq.clone().invert().multiply(o.q); o.pl = pl; o.repos = 0; o.t = 0; o.hv = []; o.frein = 0; o.coince = 0;
  if (pointe) { const d = deg ?? degats(o) * (.6 + 1.2 * pl.but / F.es), c = ax.clone(); if (t.singe) { if (deg === undefined) frapperCorps(t.q, d, c, 'estoc'); } else frapperZ(t.z, t.p, d, c, h ? h.i : 1, E.clone(), 'estoc', 1, { im: M * vit * .7, kf: 0, fe: { n: planNet(t.z, t.p, E, tr.copy(TR).applyQuaternion(o.q).cross(ax).normalize()).n, r: .036, p: .96, o: .3 } }); gicler(E, 16, c.negate(), 1.8); Son.jouer('coupe', E); Son.jouer('tripes', E); if (h) { salirArme(h, .3); vibrer2(h, o, 1, 90); } } else { Son.jouer('os', E); if (h) vibrer2(h, o, 1, 120); }
  if (!o.g) { o.et = 'plante'; o.v.set(0, 0, 0); o.w.set(0, 0, 0); annoncerPl(o); }
}
const l1 = V(), l2 = V(), loin = (p, s, e) => { l1.subVectors(e, s); const k = clamp(l2.subVectors(p, s).dot(l1) / (l1.lengthSq() + 1e-9), 0, 1); return l2.copy(s).addScaledVector(l1, k).distanceTo(p); };
/** le choc fait tourner l'arme autour du poing, sans s'emballer */
const rebond = (o, k) => { c1.crossVectors(r1, n); const L = c1.length(); if (L > 1e-4) o.w.addScaledVector(c1, Math.min(k / (L * L + .01), 16 / L)); };
/** le corps est couché : le manche ne passe pas sous le sol, il se pose dessus. d : de la garde à la plaie, dans l'arme */
function surSol(F, p, q, d) {
  if (!F.a0) return; u1.copy(F.a0).applyQuaternion(q).add(p); const h = (P.zone === 'salon' ? 0 : appui(u1.x, Math.max(E.y, u1.y) + .25, u1.z)) + .03; if (!(u1.y < h) || E.y < h - .35) return; u1.sub(E); const L = u1.length(), y = h - E.y, k = Math.hypot(u1.x, u1.z); if (L < .05 || Math.abs(y) > L) return; const m = Math.sqrt(L * L - y * y) / Math.max(k, 1e-3); u2.set(k < 1e-3 ? m : u1.x * m, y, k < 1e-3 ? 0 : u1.z * m); q.premultiply(q2.setFromUnitVectors(u1.divideScalar(L), u2.normalize())); p.copy(E).sub(u1.copy(d).applyQuaternion(q));
}
/** l'arme à sa place dans la chair ; E : l'entrée de la plaie */
function poserPl(o, pl, X) { X.decompose(bp, bq, bs); E.copy(pl.lE).applyMatrix4(X); o.q.copy(bq); if (pl.fl) o.q.multiply(pl.fl); o.q.multiply(pl.lq); u1.copy(pl.ow).multiplyScalar(pl.prof).add(pl.ec).applyQuaternion(o.q); o.p.copy(E).sub(u1); }
/** main sur une arme plantée : elle pivote un peu dans la plaie, glisse si on tire assez, s'enfonce si on pousse. Rend 1 tant qu'elle tient */
export function tirerPlante(o, dt, tx, tq, rG) {
  const pl = o.pl, F = FER[o.a], h = o.g.h, X = porteur(pl); if (!X) { degager(o); return 0; } pl.t += dt; const z = pl.z;
  if (!pl.singe && z.mort && z.r > 2 && !z.pris) { /* tête ou membre au bout de la lame : il suit */ if (!pl.br) { pl.br = { m: new T.Matrix4(), rel: new T.Matrix4().compose(o.p, o.q, U1).invert().multiply(X), v: V(), p0: pl.prof }; pl.br.m.copy(X); z.pan.empoigner(pl.os, pl.br.m); z.t = 0; const R = segZ(z, pl.os, sa, sb) * z.s * .8; pl.br.pts = [sa, sb].map(q => ({ v: q.clone().sub(o.p).applyQuaternion(q1.copy(o.q).invert()), v0: q.clone().sub(o.p).applyQuaternion(q1), r: R })); } pl.prof += (pl.but - pl.prof) * (1 - Math.exp(-dt * 26)); return 0; } if (pl.br) { pl.br = null; o.extra = null; }
  pl.prof += (pl.but - pl.prof) * (1 - Math.exp(-dt * 26)); if (pl.R && !pl.perce && pl.prof > pl.R * 2.1 && !pl.singe) { pl.perce = 1; ax.copy(AX).applyQuaternion(o.q); const s = u2.copy(E).addScaledVector(ax, pl.R * 2).clone(); frapperZ(z, pl.os, .01, ax.clone().negate(), h.i, s, 'estoc', .9, { kf: 0, im: 0 }); gicler(s, 18, ax, 2.2); }
  const p0 = u2.copy(rG).applyQuaternion(o.q).add(o.p).clone(); pl.fl = null; poserPl(o, pl, X); const en = E.clone(), g = V().copy(rG).applyQuaternion(o.q).add(o.p), s0 = g.clone().sub(en).normalize(), s1 = V().subVectors(tx, en).normalize(), an = s0.angleTo(s1), lim = pl.pointe ? .62 - .36 * pl.prof / pl.max : .5; if (an > .003) { q1.setFromUnitVectors(s0, s1); q2.identity().slerp(q1, Math.min(.85, lim / an)); } else q2.identity();
  /* le poignet tord un peu la lame */ { const qh = q1.copy(q2).multiply(o.q); qh.slerp(tq, .12); q2.copy(qh).multiply(bq.copy(o.q).invert()); } X.decompose(bp, bq, bs); pl.fl = bq.clone().invert().multiply(q2).multiply(bq); poserPl(o, pl, X); g.copy(rG).applyQuaternion(o.q).add(o.p); const D = V().subVectors(tx, g), out = u2.copy(pl.ow).applyQuaternion(o.q).clone(), t_ = D.dot(out), la = V().copy(D).addScaledVector(out, -t_).length(), dur = pl.pointe ? .022 + .04 * pl.prof / pl.max : .06, s = t_ + Math.max(0, la - .2) * .8 - dur;
  if (s > 0) { const d = Math.min(s * 16, 5) * dt; pl.prof -= d; pl.but = Math.min(pl.but, pl.prof); pl.fr = (pl.fr || 0) + d; vibrer2(h, o, .25 + s * 3, 20); if (pl.fr > .045) { pl.fr = 0; Son.jouer('tend', E); goutter(E, 6, out, 1.1); } } else if (t_ < -.045 && pl.pointe && pl.prof < pl.max) { const d = Math.min((-t_ - .045) * 14, 4) * dt; pl.prof = Math.min(pl.max, pl.prof + d); pl.but = Math.max(pl.but, pl.prof); pl.en = (pl.en || 0) + d; vibrer2(h, o, .4, 20); if (pl.en > .1) { pl.en = 0; const q = ax.copy(AX).applyQuaternion(o.q).clone(); if (!pl.singe) frapperZ(z, pl.os, degats(o) * .45, q, h.i, E.clone(), 'estoc', 1, { kf: 0, im: 3 }); Son.jouer('tripes', E); gicler(E, 10, q.negate(), 1.6); } }
  if (pl.prof < (pl.pointe ? .018 : .012) || D.length() > .75) { sortir(o, out); return 0; }
  const e = D.length(); if (e > .015) { D.divideScalar(e); if (pl.singe) tirerSinge(pl, D, e * (D.dot(out) > .5 ? .2 : 1), dt); else pousserZ(z, pl.os, D, e * (z.mort ? 1.6 : 1), dt, D.dot(out) > .5 ? .12 : .4); }
  o.x.copy(g); o.v.subVectors(g, p0).divideScalar(Math.max(dt, .004)).clampLength(0, 3); o.w.set(0, 0, 0); o.tx0.copy(tx); o.tq0.copy(tq); (o.hv ||= []).push({ v: o.v.clone(), w: V() }); if (o.hv.length > 6) o.hv.shift(); return 1;
}
const tirerSinge = (pl, d, e, dt) => { const c = pl.z; c.dort = 0; c.calme = 0; c.fin = 0; const k = Math.min(1.6, e * 12) / 72; for (let i = 0; i < 6; i++) { c.q[i * 3] -= d.x * k; c.q[i * 3 + 1] -= d.y * k; c.q[i * 3 + 2] -= d.z * k; } };
/** la lame sort : ça gicle */
function sortir(o, out) {
  const pl = o.pl, h = o.g?.h, X = porteur(pl), p = E.clone(); suivi(o).ig.set(pl.z, .4); o.pl = null; o.hv = []; o.v.clampLength(0, 2.2).addScaledVector(out, 1.1); o.w.set(0, 0, 0); if (o.g) { o.vient = .12; o.tx0 = null; } gicler(p, pl.pointe ? 26 : 12, out, 2.6); Son.jouer('coupe', p); Son.jouer('tripes', p); if (h) vibrer2(h, o, .8, 70);
  if (pl.pointe && X && !pl.singe) { const q = { ...pl, fl: null }, d = out.clone(); jet(() => { const Y = porteur(q); return Y && { p: V().copy(q.lE).applyMatrix4(Y), d }; }, 1.8, 1.5, .6); if (!pl.z.mort) frapperZ(pl.z, pl.os, degats(o) * .3, d, h ? h.i : 1, null, 'estoc', 1, { kf: 0, im: 4 }); }
}
/** un morceau au bout de la lame suit l'arme ; un geste sec le fait voler */
export function brocher(o, dt) {
  const pl = o.pl, B = pl?.br; if (!B) return; const c = pl.z; if (c.pris || !CORPS.includes(c)) { pl.br = null; o.extra = null; return; } c.t = 0; const out = u1.copy(pl.ow).applyQuaternion(o.q); /* appuyé contre le sol, il glisse vers la garde */ if (o.contact === temps && pl.prof < pl.max) { const f = -u2.subVectors(o.tx0, o.x).dot(out); if (f > .03) { pl.prof = pl.but = Math.min(pl.max, pl.prof + Math.min((f - .03) * 14, 3) * dt); if (Math.random() < dt * 9) { Son.jouer('tripes', o.p); goutter(E.copy(pl.ec).addScaledVector(pl.ow, pl.prof).applyQuaternion(o.q).add(o.p), 4, null, 1); } } } u2.copy(pl.ow).multiplyScalar(pl.prof - B.p0); for (const q of B.pts) q.v.copy(q.v0).add(u2); o.extra = B.pts; B.m.compose(o.p, o.q, U1).multiply(m1.makeTranslation(u2.x, u2.y, u2.z)).multiply(B.rel); r1.copy(pl.ec).applyQuaternion(o.q); const w = V().crossVectors(o.w, r1).add(o.v), f = u2.subVectors(B.v, w).dot(out) / Math.max(dt, .004); if (f < -85 && o.contact !== temps && w.length() < B.v.length() && B.v.length() > 2.2) { const l = B.v.clone(); c.pan.tenu = null; pl.br = null; o.pl = null; o.extra = null; suivi(o).ig.set(c, .5); c.pan.impulsion(pl.os, l.normalize(), Math.min(7, B.v.length() * 1.3)); Son.jouer('coupe', r1.add(o.p)); goutter(r1, 14, l, 2); return; } B.v.copy(w);
}
/** plus rien ne la retient */
export function degager(o) { const pl = o.pl; if (!pl) return; if (pl.br) pl.z.pan.tenu = null; o.pl = null; o.extra = null; }
/** la main s'ouvre : l'arme reste où elle est */
export function laisserPlante(o) { const pl = o.pl; if (pl.br) { pl.z.pan.tenu = null; pl.z.t = 0; pl.z.pan.dort = false; pl.br = null; o.extra = null; } o.et = 'plante'; o.t = 0; o.v.set(0, 0, 0); o.w.set(0, 0, 0); annoncerPl(o); }
/** après le mouvement des corps : les armes plantées suivent leur os, sans retard */
export function majPlantees(dt) {
  for (const o of listeArmes()) { const pl = o.pl; if (!pl) continue; if (o.et !== 'plante' && o.et !== 'main') { degager(o); continue; } if (pl.br) continue; const X = porteur(pl); if (!X) { if (o.et === 'plante') { o.pl = null; partir(o); } else degager(o); continue; }
    if (o.et === 'plante') { pl.prof += (pl.but - pl.prof) * (1 - Math.exp(-dt * 26)); if ((o.t += dt) > 90 || o.p.distanceTo(P.tete.p) > 16) { ranger(o); continue; } if (Math.random() < dt * 1.4) goutter(E, 1, null, .4); } poserPl(o, pl, X); if (o.et === 'main') caler(o, 1); else surSol(FER[o.a], o.p, o.q, u2.copy(pl.ow).multiplyScalar(pl.prof).add(pl.ec).clone()); }
}
/* ---------- les autres voient la même arme au même endroit ---------- */
const l3 = q => q.toArray().map(rd);
function annoncerPl(o) { const pl = o.pl, z = pl.z; diffuser({ k: 'pla', i: o.i, a: o.a, z: P.zone, c: pl.singe ? 'c' : 'z', id: pl.singe ? z.id : z.ori ?? z.id, os: pl.os, e: l3(pl.lE), q: l3(pl.fl ? q1.copy(pl.fl).multiply(pl.lq) : pl.lq), d: l3(u1.copy(pl.ow).multiplyScalar(pl.but).add(pl.ec)) }); }
/** fantôme planté : { z, os, singe, e, q, d } ; rend 0 quand son porteur a disparu */
export function lierFantome(m) { const z = m.c === 'c' ? corpsJ().find(c => c.id === m.id) : ZJ.get(m.id) || MORTS.get(m.id); return z ? { z, singe: m.c === 'c', os: m.os | 0, e: V(...m.e), lq: new T.Quaternion(...m.q).normalize(), d: V(...m.d) } : null; }
export function suivreFantome(f) { const pl = f.pl, X = porteur(pl); if (!X) return 0; X.decompose(bp, bq, bs); f.q.copy(bq).multiply(pl.lq); E.copy(pl.e).applyMatrix4(X); f.p.copy(E).sub(u1.copy(pl.d).applyQuaternion(f.q)); surSol(f.F, f.p, f.q, pl.d); return 1; }
