// Hard Monkey — tenir pour de vrai : chaque arme a un poids et un manche. On la prend où l'on veut, à une ou deux mains, on la lance, on la rattrape
import * as T from './lib/three.module.js';
import { impact } from './impact.js';
import * as Son from './son.js';
import { contact } from './monde.js';
import { ARMES, INCL } from './persos.js';
import { coupsVol, tirerPlante, brocher, degager, laisserPlante, lierFantome, suivreFantome } from './coups.js';
import { essayerMur, tenirMur, laisserMur, quitterMur } from './ancrage.js';
import { gicler } from './sang.js';
import { mainLevier } from './levier.js';
import { mainManivelle } from './treuil.js';
import { N, diffuser } from './reseau.js';
import { H, P, S, OPT, temps, Rendu, vibrer, eclabousse, listeArmes, volArme, message, goutterDe } from './jeu.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), clamp = T.MathUtils.clamp, rd = x => Math.round(x * 1000) / 1000, xr = () => Rendu.xr.isPresenting;
/** repère d'une arme : la main au repos. Le manche suit AX, le tranchant regarde TR */
export const QI = new T.Quaternion().setFromAxisAngle(V(1, 0, 0), INCL), AX = V(0, 1, 0).applyQuaternion(QI), TR = V(0, 0, -1).applyQuaternion(QI);
/* le long du manche y, du côté du tranchant -z. m : kilos ; c : centre de gravité ; k : étalement du poids ; man : ce qu'on peut empoigner ; fin : bout ; pts : ce qui bute [y, z, rayon] ; deux : tient à deux mains.
   ce qui frappe : f : du début au bout [y, z] ; fr : épaisseur ; tr : tranchant ; co : chance de rester pris dans l'os ; es : profondeur d'estoc ; pt : la pointe ; croc : chance d'accrocher */
const F_ = {
  batte: { f: [[.3, 0], [.74, 0]], fr: .034, tr: 0, m: 1.05, c: .42, k: .21, man: [-.13, .36], fin: .75, deux: 1, bois: 1, pts: [[.3, 0, .026], [.52, 0, .032], [.73, 0, .034], [-.13, 0, .026]] },
  machette: { f: [[.1, -.022], [.585, -.012]], fr: .008, tr: 1, co: .5, es: .37, pt: [.6, .008], m: .75, c: .21, k: .19, man: [-.12, .1], fin: .6, pts: [[.4, -.022, .005], [.4, .016, .005], [.59, .008, .006], [.2, -.018, .008], [-.14, -.03, .012], [-.12, .008, .012]] },
  pied: { f: [[.16, 0], [.43, -.045]], fr: .016, tr: 0, croc: .5, m: 1.7, c: .17, k: .17, man: [-.1, .36], fin: .44, deux: 1, pts: [[.2, 0, .011], [.39, .022, .012], [.42, -.085, .01], [-.11, .01, .012]] },
  hache: { f: [[.41, -.105], [.56, -.115]], fr: .012, tr: 1.25, co: .95, m: 1.8, c: .43, k: .17, man: [-.05, .37], fin: .57, deux: 1, pts: [[.2, 0, .014], [.42, -.1, .014], [.55, -.11, .014], [.5, .03, .02], [-.06, 0, .02]] },
  katana: { f: [[.13, -.014], [.79, .012]], fr: .006, tr: 1.5, co: .14, es: .56, pt: [.81, .032], m: 1.15, c: .2, k: .27, man: [-.18, .1], fin: .81, deux: 1, pts: [[.35, -.014, .006], [.35, .016, .006], [.6, .004, .006], [.8, .03, .006], [.13, -.044, .006], [.13, .044, .006], [-.18, .02, .014]] },
  masse: { f: [[.81, -.055], [.81, .055]], fr: .045, tr: 0, m: 4.4, c: .7, k: .24, man: [-.1, .68], fin: .88, deux: 1, pts: [[.3, 0, .02], [.81, -.075, .042], [.81, .075, .042], [-.12, 0, .024]] },
  grenade: { m: .6, c: .08, k: .09, man: [-.14, .06], fin: .2, bois: 1, pts: [[.12, 0, .038], [-.15, 0, .022]] },
  pistolet: { m: 1, C: [0, .035, -.07], k: .09, fusil: 1, pts3: [[0, .055, -.19, .012], [0, -.05, .03, .016], [0, .06, .05, .014]] },
  pompe: { m: 3.2, C: [0, .035, -.2], k: .24, fusil: 1, deux: 1, b: [0, .02, -.33], pts3: [[0, .062, -.61, .014], [0, .03, -.33, .026], [0, -.04, .3, .035]] },
  carabine: { m: 4, C: [0, .035, -.22], k: .28, fusil: 1, deux: 1, b: [0, .015, -.36], pts3: [[0, .05, -.9, .012], [0, .02, -.36, .026], [0, -.05, .34, .035]] }
};
export const FER = {}; for (const n in F_) { const f = F_[n], e = (y, z) => V(0, y, z).applyQuaternion(QI); FER[n] = { ...f, C: f.C ? V(...f.C) : e(f.c, 0), pts: f.pts3 ? f.pts3.map(([x, y, z, r]) => ({ v: V(x, y, z), r })) : f.pts.map(([y, z, r]) => ({ v: e(y, z), r, y })), b: f.b && V(...f.b), a0: f.fusil ? V(0, -.05, .03) : e(f.man[0], 0), a1: f.fusil ? V(0, .05, -.18) : e(f.fin, 0), a2: f.fusil ? V(0, .05, -.18) : e(f.man[1], 0), fa: f.f && e(...f.f[0]), fb: f.f && e(...f.f[1]), fm: f.f && e((f.f[0][0] + f.f[1][0]) / 2, (f.f[0][1] + f.f[1][1]) / 2), pt: f.pt && e(...f.pt) }; }
const fer = o => FER[o.a];
/* ---------- petits outils de rotation ---------- */
const qd = new T.Quaternion(), qe = new T.Quaternion(), vt = V();
/** rotation de a vers b, en vecteur (axe fois angle) */
export function ecart(a, b, o) { qd.copy(b).multiply(qe.copy(a).invert()); const g = qd.w < 0 ? -1 : 1, s = Math.hypot(qd.x, qd.y, qd.z), k = s < 1e-6 ? 2 * g : 2 * Math.atan2(s, qd.w * g) / s * g; return o.set(qd.x * k, qd.y * k, qd.z * k); }
export function tourne(q, w, dt) { const l = w.length(); if (l > 1e-6) q.premultiply(qd.setFromAxisAngle(vt.copy(w).divideScalar(l), l * dt)).normalize(); return q; }
/** suit une cible comme un objet qui pèse. o : { x, q, v, w } ; implicite, donc stable quelle que soit la fluidité */
const e1 = V(), vT = V(), wT = V();
export function ressort(o, tx, tq, dt, wp, wr, z = .92) {
  if (!o.tx0 || o.tx0.distanceTo(tx) > .9) { o.tx0 = tx.clone(); o.tq0 = tq.clone(); } vT.subVectors(tx, o.tx0).divideScalar(Math.max(dt, .004)).clampLength(0, 14); ecart(o.tq0, tq, wT).divideScalar(Math.max(dt, .004)).clampLength(0, 34); o.tx0.copy(tx); o.tq0.copy(tq); if (o.x.distanceTo(tx) > 1.6) { o.x.copy(tx); o.q.copy(tq); o.v.set(0, 0, 0); o.w.set(0, 0, 0); return; }
  const n = clamp(Math.ceil(dt * 110), 1, 5), d = dt / n; for (let i = 0; i < n; i++) { const a = wp * wp, c = 2 * z * wp, D = 1 + c * d + a * d * d; o.v.addScaledVector(e1.subVectors(tx, o.x).addScaledVector(vT, -dt * (1 - (i + 1) / n)), a * d).addScaledVector(vT, c * d).divideScalar(D); o.x.addScaledVector(o.v, d); const r = wr * wr, s = 2 * z * wr; ecart(o.q, tq, e1).addScaledVector(wT, -dt * (1 - (i + 1) / n)); o.w.addScaledVector(e1, r * d).addScaledVector(wT, s * d).divideScalar(1 + s * d + r * d * d); tourne(o.q, o.w, d); }
}
/* ================= empoigner ================= */
const q1 = new T.Quaternion(), q2 = new T.Quaternion(), tq = new T.Quaternion(), qk = new T.Quaternion(), v1 = V(), v2 = V(), v3 = V(), tx = V(), xk = V(), rG = V(), lev = V(), acc = V(), nn = V(), c1 = V(), u1 = V(), t1 = V(), r1 = V(), p1 = V(), al1 = V(), dA = V(), dB = V();
export const DEUX = o => !!fer(o).deux;
/** la: 1, on la prend là où elle est ; 0, elle arrive droite dans la main */
export function empoigner(h, o, la) {
  const F = fer(o), g = { h, s: 0, q: new T.Quaternion() }; if (o.et === 'libre' || o.et === 'plante') annoncer(o, 0); if (!la && o.pl) degager(o); if (!la) quitterMur(o); h.pm = null;
  if (la && !F.fusil) {
    g.s = clamp(v1.copy(h.ext).sub(o.p).applyQuaternion(q1.copy(o.q).invert()).dot(AX), F.man[0], F.man[1]); g.q.copy(h.q).invert().multiply(o.q); v2.copy(AX).applyQuaternion(g.q); const sg = v2.dot(AX) < 0 ? -1 : 1; g.q.premultiply(q2.setFromUnitVectors(v2, v3.copy(AX).multiplyScalar(sg))); /* le manche se cale dans le poing, la lame garde le sens où on l'a prise ; presque droite, elle se remet droite */
    v2.copy(TR).applyQuaternion(g.q); const an = Math.atan2(c1.crossVectors(v2, TR).dot(AX), v2.dot(TR)); if (Math.abs(an) < .62) g.q.premultiply(q2.setFromAxisAngle(AX, an)); g.q.normalize();
  }
  o.g = g; o.g2 = null; o.et = 'main'; o.t = 0; o.repos = 0; h.objet = o; h.neuf = 1; o.vient = la ? .35 : 0; o.x = (o.x || V()).copy(AX).multiplyScalar(F.fusil ? 0 : g.s).applyQuaternion(o.q).add(o.p); o.tx0 = null; o.hv = []; o.coince = 0; if (!la) { o.q.copy(h.q); o.x.copy(h.ext); o.p.copy(h.ext); o.v.set(0, 0, 0); o.w.set(0, 0, 0); }
}
/** la seconde main vient sur le manche : elle guide, l'arme devient plus vive */
function appuyer(h, o) {
  const F = fer(o); let b; if (F.fusil) b = F.b.clone(); else { let s = clamp(v1.copy(h.ext).sub(o.p).applyQuaternion(q1.copy(o.q).invert()).dot(AX), F.man[0], F.man[1]); if (Math.abs(s - o.g.s) < .085) { const c = s >= o.g.s ? 1 : -1; s = o.g.s + c * .085; if (s > F.man[1] || s < F.man[0]) s = o.g.s - c * .085; } b = AX.clone().multiplyScalar(s); }
  o.g2 = { h, b }; h.objet = { k: 'appui', o, lacher: q => { if (o.g2?.h === q) o.g2 = null; q.pm = null; } }; h.neuf = 1; h.pm = null; Son.jouer('prise'); vibrer(h, .4, 40);
}
/** arme à portée de cette main : en l'air, posée, plantée, ou déjà tenue par l'autre main */
const seg = (p, a, b) => { v3.subVectors(b, a); const t = clamp(v2.subVectors(p, a).dot(v3) / (v3.lengthSq() + 1e-9), 0, 1); return v2.copy(a).addScaledVector(v3, t).distanceTo(p); };
export function armeSous(h, vol) {
  let b = null, m = 1e9; for (const o of listeArmes()) { if (o.et === 'sac' || o.et === 'main' && (o.g?.h === h || o.g2 || !DEUX(o) || !xr()) || vol && (o.et !== 'libre' || o.repos)) continue; if (o.et === 'libre' && o.dl === h.i && temps - o.tl < .16) continue; const F = fer(o), tenue = o.et === 'main', d = seg(h.ext, v1.copy(tenue && F.fusil ? F.b : F.a0).applyQuaternion(o.q).add(o.p), c1.copy(tenue ? F.fusil ? F.b : F.a2 : o.et === 'plante' ? F.a2 : F.a1).applyQuaternion(o.q).add(o.p)), lim = tenue ? .13 : o.et === 'plante' ? .2 : o.repos ? .24 : .27; if (d < lim && d - lim < m) { m = d - lim; b = o; } } return b;
}
export function saisirArme(h, o) { if (o.et === 'main') return appuyer(h, o); const vole = o.et === 'libre' && !o.repos; empoigner(h, o, 1); h.ferme = h.grip ? 1 : 0; Son.jouer('prise'); vibrer(h, vole ? .7 : .4, vole ? 60 : 40); if (vole && o.tl && temps - o.tl > .12) { Son.jouer('paume', h.ext); h.rat = temps; } }
/** de loin, elle vole jusqu'à la main */
export function attirer(h, o) { if (h.objet?.k === 'arme') ranger(h.objet); empoigner(h, o, 0); Son.jouer('air', h.ext); vibrer(h, .5, 60); }
/** dans le sac : plus de main, plus d'élan */
export function ranger(o) { if (o.et === 'libre' || o.et === 'plante') annoncer(o, 0); quitterMur(o); if (o.pl) degager(o); if (o.g2) { if (o.g2.h.objet?.o === o) o.g2.h.objet = null; o.g2 = null; } if (o.g) { if (o.g.h.objet === o) { o.g.h.objet = null; o.g.h.neuf = 1; } o.g = null; } o.pl = null; o.et = 'sac'; o.repos = 0; }
/** la main s'ouvre : l'arme passe à l'autre main, ou part avec son élan */
export function lacherArme(h, o, elan) {
  if (o.g?.h !== h) return; h.objet = null; h.neuf = 1; if (o.g2) { const b = o.g2.h, v = o.v.clone(), w = o.w.clone(); o.g2 = null; b.objet = null; o.et = 'passe'; empoigner(b, o, 1); b.ferme = b.grip ? 1 : 0; o.v.copy(v); o.w.copy(w); return; }
  if (o.mur) { laisserMur(o); Son.jouer('prise'); return; } if (o.pl) { o.g = null; laisserPlante(o); Son.jouer('prise'); return; }
  const F = fer(o), l = o.hv || []; let v = o.v.clone(), w = o.w.clone(); if (elan) { v = elan.v; w = elan.w; } else if (l.length > 2) { const t = l.slice(-4); v.set(0, 0, 0); w.set(0, 0, 0); for (const e of t) { v.add(e.v); w.add(e.w); } v.divideScalar(t.length); w.divideScalar(t.length); if (o.v.length() > v.length()) v.lerp(o.v, .6); }
  if (!elan) { /* arme coincée contre un corps ou un mur : elle part avec le geste de la main, pas avec la tension */ const e = clamp((o.x.distanceTo(h.ext) - .05) / .09, 0, 1); if (e) { v.lerp(c1.copy(h.v).clampLength(0, 6), e); w.multiplyScalar(1 - e * .8); } }
  o.g = null; if (o.pl) degager(o); o.et = 'libre'; o.t = 0; o.repos = 0; o.calme = 0; o.tl = temps; o.dl = h.i; o.touche = new Set(); v.add(c1.crossVectors(w, r1.copy(F.C).applyQuaternion(o.q).add(o.p).sub(o.x))); const L = v.length(); v.multiplyScalar(1 + .28 * clamp((L - 1.2) / 3.5, 0, 1)); o.v.copy(v).clampLength(0, 15); o.w.copy(w).clampLength(0, 24); if (L > 2.2) Son.jouer('air', o.p); annoncer(o, 1);
}
/** poignée et arme restent ensemble : x, la main sur le manche ; p, l'arme */
export function caler(o, x) { const g = o.g; if (!g) return; al1.copy(AX).multiplyScalar(fer(o).fusil ? 0 : g.s).applyQuaternion(o.q); if (x) (o.x ||= V()).copy(o.p).add(al1); else o.p.copy(o.x).sub(al1); }
/** ce qui la portait a disparu : elle tombe */
export function partir(o) { o.et = 'libre'; o.t = 0; o.repos = 0; o.calme = 0; o.tl = temps - 1; o.dl = -1; o.touche = new Set(); o.v.set(0, 0, 0); o.w.set(0, 0, 0); annoncer(o, 1); }
/* ================= à chaque image ================= */
/** l'arme touche le décor. x : pivot, r0 : pivot dans l'objet, wp : combien le pivot cède, k2 : résistance à tourner. Rend la vitesse du choc */
function buter(o, F, x, r0, wp, k2, reb, fr) {
  let choc = 0; for (const q of o.extra ? F.pts.concat(o.extra) : F.pts) {
    r1.copy(q.v).sub(r0).applyQuaternion(o.q); p1.copy(x).add(r1); const d = contact(p1.x, p1.y, p1.z, q.r, nn); if (d >= q.r) continue; const e = Math.min(.12, q.r - d); c1.crossVectors(r1, nn); const W = wp + c1.lengthSq() / k2; if (W < 1e-6) continue;
    x.addScaledVector(nn, e * wp / W); tourne(o.q, al1.copy(c1).multiplyScalar(e / W / k2), 1); u1.crossVectors(o.w, r1).add(o.v); const un = u1.dot(nn); if (un < 0) { const j = -(1 + (un < -1 ? reb : 0)) * un / W; o.v.addScaledVector(nn, j * wp); o.w.addScaledVector(c1, j / k2); if (-un > choc) { choc = -un; o.pc = (o.pc || V()).copy(p1); }
      t1.copy(u1).addScaledVector(nn, -un); const tl = t1.length(); if (tl > .01) { t1.divideScalar(tl); c1.crossVectors(r1, t1); const jt = Math.min(fr * j, tl / (wp + c1.lengthSq() / k2)); o.v.addScaledVector(t1, -jt * wp); o.w.addScaledVector(c1, -jt / k2); } } o.contact = temps; if (nn.y > .55 && (F.fusil ? q.v.z < -.15 : q.v.dot(AX) > .2)) o.solT = temps; /* la lame ou le canon touche le sol ; le bout du manche ne compte pas */
  } return choc;
}
function sonner(o, F, k, h) { if (k < 1.2 || temps - (o.sT || -9) < .11 || h?.touche && k < 4) return; o.sT = temps; const v = clamp(k / 7, .12, 1); Son.jouer(F.bois ? 'bute' : 'tinte', o.pc, v * .55); if (k > 1.8) impact(o.pc, v); if (!F.bois && k > 3.2) eclabousse(o.pc, 3 + k | 0, '#ffd890', 2.2); if (h) vibrer(h, clamp(.12 + v * .8, 0, 1), 30 + 40 * v); }
function pasTenu(o, dt) {
  if (o.mur && tenirMur(o, dt)) return; const F = fer(o), g = o.g, h = g.h, h2 = o.g2?.h; tq.copy(h.q).multiply(g.q); tx.copy(h.ext); rG.copy(AX).multiplyScalar(F.fusil ? 0 : g.s);
  if (h2) { dB.subVectors(h2.ext, h.ext); const L = dB.length(); dA.copy(o.g2.b).sub(rG); const l0 = dA.length(); dA.divideScalar(l0).applyQuaternion(tq); if (L > .04) { dB.divideScalar(L); if (dA.dot(dB) > -.6) tq.premultiply(q1.setFromUnitVectors(dA, dB)); } if (h.neuf || h2.neuf) h2.neuf = 0; else if (p1.copy(o.g2.b).applyQuaternion(o.q).add(o.p).distanceTo(h2.ext) > .42) { h2.objet = null; o.g2 = null; vibrer(h2, .5, 50); } }
  if (o.pl) { if (!o.tx0) { o.tx0 = tx.clone(); o.tq0 = tq.clone(); } if (tirerPlante(o, dt, tx, tq, rG)) { o.coince = 0; return; } }
  if (h.neuf && !o.vient || !o.tx0) { if (h.neuf && !o.vient) { o.x.copy(tx); o.q.copy(tq); o.v.set(0, 0, 0); o.w.set(0, 0, 0); } o.tx0 = tx.clone(); o.tq0 = tq.clone(); } if (o.vient > 0) o.vient = Math.max(0, o.vient - dt);
  const iv = 1 / Math.max(dt, .004); vT.subVectors(tx, o.tx0).multiplyScalar(iv).clampLength(0, 14); ecart(o.tq0, tq, wT).multiplyScalar(iv).clampLength(0, 34); lev.copy(F.C).sub(rG); const Ig = F.m * (lev.lengthSq() + F.k * F.k), mou = o.frein > temps ? .4 : 1, wr = 60 / (1 + 1.55 * Math.sqrt(Ig)) * (h2 ? 1.65 : 1) * mou, wp = 78 / (1 + .3 * F.m) * (h2 ? 1.25 : 1) * mou, n = clamp(Math.ceil(dt * 110), 1, 5), d = dt / n, kl = F.m / Ig * (h2 ? .45 : 1); let choc = 0;
  for (let i = 0; i < n; i++) {
    const k = (i + 1) / n; xk.lerpVectors(o.tx0, tx, k); qk.copy(o.tq0).slerp(tq, k); acc.copy(o.v); const a = wp * wp, c = 1.9 * wp; o.v.addScaledVector(e1.subVectors(xk, o.x), a * d).addScaledVector(vT, c * d).divideScalar(1 + c * d + a * d * d); o.x.addScaledVector(o.v, d);
    /* le poids du bout traîne derrière le poing, puis le dépasse */ acc.sub(o.v).divideScalar(d).clampLength(0, 75); if (!F.fusil) acc.y -= 9.8; v1.copy(lev).applyQuaternion(o.q); al1.crossVectors(v1, acc).multiplyScalar(kl); const r = wr * wr, s = 1.74 * wr; ecart(o.q, qk, e1); o.w.addScaledVector(e1, r * d).addScaledVector(wT, s * d).addScaledVector(al1, d).divideScalar(1 + s * d + r * d * d); tourne(o.q, o.w, d);
    if (P.zone !== 'vol') choc = Math.max(choc, buter(o, F, o.x, rG, .02, 1, .15, .35));
  }
  o.tx0.copy(tx); o.tq0.copy(tq); o.p.copy(rG).applyQuaternion(o.q).negate().add(o.x); if (choc > 1 && xr() && !o.vient && essayerMur(o, h, choc, vT, wT)) return; sonner(o, F, choc, h); const E = o.x.distanceTo(tx); o.coince = E > .5 && !o.vient ? (o.coince || 0) + dt : 0; if (o.coince > .3 || E > 1.8 && !o.vient) { o.x.copy(tx); o.q.copy(tq); o.v.set(0, 0, 0); o.w.set(0, 0, 0); o.p.copy(rG).applyQuaternion(o.q).negate().add(o.x); o.coince = 0; h.neuf = 1; }
  (o.hv ||= []).push({ v: o.v.clone(), w: o.w.clone() }); if (o.hv.length > 6) o.hv.shift(); if (o.pl) brocher(o, dt);
}
/** en l'air ou au sol : elle tourne autour de son poids, rebondit, finit à plat. o : { p, q, v, w } */
const X = V();
export function pasLibre(o, F, dt) {
  o.t += dt; if (o.repos) { if (o.repos === P.zone) return 0; o.repos = 0; } const n = clamp(Math.ceil(dt * 110), 1, 5), d = dt / n, k2 = F.k * F.k; X.copy(F.C).applyQuaternion(o.q).add(o.p); let choc = 0; for (let i = 0; i < n; i++) { o.v.y -= 9.8 * d; X.addScaledVector(o.v, d); tourne(o.q, o.w, d); o.w.multiplyScalar(1 - .12 * d); const c = buter(o, F, X, F.C, 1, k2, F.bois ? .34 : .26, .5); choc = Math.max(choc, c); if (o.contact === temps) o.w.multiplyScalar(1 - 1.6 * d); }
  o.p.copy(F.C).applyQuaternion(o.q).negate().add(X); if (o.contact === temps && o.v.length() < .3 && o.w.length() < 1.6) { if ((o.calme = (o.calme || 0) + dt) > .3) { o.repos = P.zone; o.v.set(0, 0, 0); o.w.set(0, 0, 0); if (o.et === 'libre') annoncer(o, 1); } } else o.calme = 0; return choc;
}
/** armes tenues puis libres, avant les coups */
export function majPoigne(dt) {
  if (dt <= 0) return; for (const h of H) { if (h.objet?.k === 'appui' && h.objet.o.g2?.h !== h) h.objet = null; /* on serre juste avant qu'elle arrive : elle est rattrapée quand même */ h.gt = h.grip ? (h.gt || 0) + dt : 0; if (xr() && h.grip && h.gt < .45 && !h.objet && !h.prise && !h.tenu && !h.corde && !(P.perdu & 1 << h.i) && !P.terre) { const o = armeSous(h, 1); if (o) saisirArme(h, o); else { const f = fantomeSous(h, 1); if (f) emprunter(h, f); } } }
  for (const o of listeArmes()) { if (o.et === 'main') { if (o.g && o.g.h.objet === o) pasTenu(o, dt); else ranger(o); } else if (o.et === 'libre') { const a = p1.copy(F1(o)).applyQuaternion(o.q).add(o.p).clone(), F = fer(o), c = pasLibre(o, F, dt); sonner(o, F, c); F.fa ? coupsVol(o, dt) : volArme(o, a, dt); if (o.et !== 'libre') continue; if (o.p.y < -25 || o.t > (o.p.distanceTo(P.tete.p) > 5 ? 9 : 40) || o.zl && o.zl !== P.zone) ranger(o); } else if (o.et === 'plante' && o.mur && ((o.t += dt) > 90 || o.mur.z !== P.zone || o.p.distanceTo(P.tete.p) > 16)) ranger(o); if (o.sa?.value > 0) { const v = o.sa.value; o.sa.value = Math.max(0, v - dt * (v > .35 ? .02 : .006)); if (v > .4 && o.et !== 'sac' && Math.random() < dt * v * 1.6) goutterDe(p1.copy(fer(o).a1).applyQuaternion(o.q).add(o.p)); } }
  for (const [k, f] of FANT) { f.t += dt; if (f.t > (f.fixe ? 95 : 45) || f.z !== P.zone) { S.remove(f.m); FANT.delete(k); continue; } if (f.pl) { if (!suivreFantome(f)) { f.pl = null; f.repos = 0; f.v.set(0, 0, 0); f.w.set(0, 0, 0); } continue; } pasLibre(f, f.F, dt); }
}
const F1 = o => fer(o).a1;
/** où dessiner la main : sur le manche, là où l'arme est vraiment */
export function visu(h) {
  if (h.objet?.k === 'levier') return mainLevier(h); if (h.treuil) return mainManivelle(h);
  const b = h.objet, o = b?.k === 'arme' ? b : b?.k === 'appui' ? b.o : null; if (!o || o.et !== 'main' || !o.x) return { p: h.ext, q: h.q }; const p = h.vp ||= V(), q = h.vq ||= new T.Quaternion(); if (o === b) { p.copy(o.x); q.copy(o.q).multiply(q1.copy(o.g.q).invert()); return { p, q }; }
  p.copy(o.g2.b).applyQuaternion(o.q).add(o.p); if (fer(o).fusil) { v1.set(0, 0, -1).applyQuaternion(o.q); v2.set(0, 0, -1).applyQuaternion(h.q); } else { v1.copy(AX).applyQuaternion(o.q); v2.copy(AX).applyQuaternion(h.q); if (v1.dot(v2) < 0) v1.negate(); } q.copy(h.q).premultiply(q1.setFromUnitVectors(v2, v1)); return { p, q };
}
/** l'arme lancée ou plantée par un ami, à portée de cette main */
export function fantomeSous(h, vol) { let b = null, m = 1e9; for (const f of FANT.values()) { if (vol && (f.repos || f.pl)) continue; const d = seg(h.ext, v1.copy(f.F.a0).applyQuaternion(f.q).add(f.p), c1.copy(f.pl ? f.F.a2 : f.F.a1).applyQuaternion(f.q).add(f.p)); if (d < (f.pl ? .2 : .26) && d < m) { m = d; b = f; } } return b; }
/** un ami te lance son arme : tu l'attrapes, elle est à toi le temps que tu la gardes */
export function emprunter(h, f) {
  const o = listeArmes().find(o => o.a === f.a); if (!o || o.et === 'main' || o.et === 'plante' || h.objet) return false; diffuser({ k: 'alr', a: f.de, i: f.i }); if (o.et !== 'sac') ranger(o); const A = ARMES[o.a]; if (A.char && !P.sac.has(o.a)) { o.char = A.jet ? 1 : A.char; if (o.res < 900) o.res = 0; } if (f.pl) { gicler(p1.copy(f.p), 14, null, 1.6); Son.jouer('tripes', f.p); } o.p.copy(f.p); o.q.copy(f.q); o.v.copy(f.v); o.w.copy(f.w); o.et = 'passe'; o.pl = null; for (const [k, x] of FANT) if (x === f) { S.remove(f.m); FANT.delete(k); } empoigner(h, o, 1); h.ferme = h.grip ? 1 : 0; Son.jouer('paume', h.ext); vibrer(h, .7, 60); return true;
}
/** ce que les autres doivent savoir de ma prise : [place sur le manche, rotation], ou 0 si l'arme est tenue tout droit */
export const prises = () => H.map(h => { const g = h.objet?.k === 'arme' && h.objet.g; return g && (Math.abs(g.s) > .004 || Math.abs(g.q.w) < .9998) ? [g.s, g.q.x, g.q.y, g.q.z, g.q.w].map(rd) : 0; });
export function placerArme(m, p, q, g) { if (!g) { m.position.copy(p); m.quaternion.copy(q); return; } m.quaternion.copy(q).multiply(q1.set(g[1], g[2], g[3], g[4]).normalize()); m.position.copy(AX).multiplyScalar(-g[0]).applyQuaternion(m.quaternion).add(p); }
/* ---------- les armes lancées par les autres, pour les yeux seulement ---------- */
const FANT = new Map(), l3 = v => v.toArray().map(rd);
/** l'arme a changé de route (choc) ou s'est posée : les autres la voient au même endroit */
export const prevenir = o => annoncer(o, 1);
function annoncer(o, part) { if (part) { o.zl = P.zone; diffuser({ k: 'alv', i: o.i, a: o.a, z: P.zone, p: l3(o.p), q: l3(o.q), v: l3(o.v), w: l3(o.w), ...(o.mur ? { f: 1 } : {}) }); } else diffuser({ k: 'alx', i: o.i }); }
export function msgPoigne(m, de) {
  if (m.k === 'alr') { if (m.a === N.moi) { const o = listeArmes()[m.i | 0]; if (o && (o.et === 'libre' || o.et === 'plante')) ranger(o); } return true; }
  if (m.k !== 'alv' && m.k !== 'alx' && m.k !== 'pla') return false; const c = de * 100 + (m.i | 0), f = FANT.get(c), ok = l => Array.isArray(l) && l.every(Number.isFinite); if (m.k === 'pla') { if (m.z !== P.zone || !ARMES[m.a]?.m || !FER[m.a] || !ok(m.e) || !ok(m.q) || !ok(m.d)) return true; const pl = lierFantome(m); if (!pl) return true; if (f) { S.remove(f.m); FANT.delete(c); } const g = ARMES[m.a].m.clone(); g.visible = true; S.add(g); const n = { a: m.a, de, i: m.i | 0, m: g, F: FER[m.a], p: g.position, q: g.quaternion, v: V(), w: V(), t: 0, z: m.z, pl }; if (suivreFantome(n)) FANT.set(c, n); else S.remove(g); return true; } if (f && m.k === 'alv' && f.a === m.a && m.z === f.z && ok(m.p) && ok(m.q) && ok(m.v) && ok(m.w)) { f.p.set(...m.p); f.q.set(...m.q).normalize(); f.v.set(...m.v).clampLength(0, 16); f.w.set(...m.w).clampLength(0, 26); f.repos = m.f ? P.zone : 0; f.fixe = m.f; f.calme = 0; f.pl = null; f.t = 0; return true; } if (f) { S.remove(f.m); FANT.delete(c); }
  if (m.k === 'alv' && m.z === P.zone && ARMES[m.a]?.m && FER[m.a] && ok(m.p) && ok(m.q) && ok(m.v) && ok(m.w)) { const g = ARMES[m.a].m.clone(); g.visible = true; S.add(g); g.position.set(...m.p); g.quaternion.set(...m.q).normalize(); FANT.set(c, { a: m.a, de, i: m.i | 0, m: g, F: FER[m.a], p: g.position, q: g.quaternion, v: V(...m.v).clampLength(0, 16), w: V(...m.w).clampLength(0, 26), t: 0, z: m.z, fixe: m.f, repos: m.f ? P.zone : 0 }); } return true;
}
export const listeFantomes = () => FANT.values();
export const fantomes = () => [...FANT.values()].map(f => f.p.toArray().map(rd).join()).join(' ; ');
