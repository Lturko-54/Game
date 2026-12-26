// Hard Monkey — deux mains sur la même chose : on tire, la chair se tend, puis l'endroit le plus faible cède. Rien ne part sur le réseau avant cet instant
import * as T from './lib/three.module.js';
import * as Son from './son.js';
import { PAR, PLAN, ZV } from './chair.js';
import { CORPS, detachable, detacher, eclaterCrane, moignon, frapperZ, lacherZ } from './zombis.js';
import { goutter } from './sang.js';
import { romprePiece, corpsJ } from './corps.js';
import { H, OBJ, vibrer, lacher } from './jeu.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), clamp = T.MathUtils.clamp, al = (a, b) => a + (b - a) * Math.random();
/** de combien de mètres il faut étirer chaque articulation, encore saine, avant qu'elle cède : taille, cou, épaules, coudes, poignets, hanches, genoux, chevilles */
export const RES = { 1: .3, 3: .2, 5: .19, 8: .19, 6: .2, 9: .2, 7: .22, 10: .22, 11: .26, 14: .26, 12: .22, 15: .22, 13: .24, 16: .24 };
/** au-delà, sans rien à rompre, la seconde main glisse */
const GLISSE = .22, TENUE = .07;
/* ================= la mesure : l'écart des deux poings, et la vitesse à laquelle il grandit ================= */
export function ecarter(t, a, b, dt) { const D = a.distanceTo(b), v = t.D === undefined ? 0 : clamp((D - t.D) / Math.max(dt, .004), -6, 6); t.v = (t.v || 0) + (v - (t.v || 0)) * Math.min(1, dt * 22); t.D = D; return t; }
/** 0 : mou ; 1 : ça cède. Ce que la chair est étirée au-delà de sa longueur, et l'élan d'un geste sec */
export const traction = (e, R, v) => e < .012 ? 0 : e / R + .35 * clamp((v - .8) / 2.6, 0, 1);
/** 0 : intacte ; 1 : ne tient plus qu'à un fil. Ce que les coups ont pris, et les plaies qu'on voit autour de l'articulation */
export function fragile(c, j) { const q = PLAN[c.va]?.c[j], a = c.pv && c.pv0 ? 1 - clamp(c.pv[j] / (c.pv0[j] || 1), 0, 1) : 0; let b = 0; if (q) for (const w of c.pl || []) if (Math.hypot(w[0] - q.x, w[1] - q.y, w[2] - q.z) - w[3] < .09) b += .42 * w[4] * clamp(w[3] / .09, .3, 1.4); return clamp(Math.max(a, b) + .5 * Math.min(a, b), 0, 1); }
const monter = b => { const l = []; while (b >= 0) { l.push(b); b = PAR[b]; } return l; };
/** les articulations qu'on traverse d'un os à l'autre */
function chemin(a, b) { const A = monter(a), B = monter(b); while (A.length && B.length && A[A.length - 1] === B[B.length - 1]) { A.pop(); B.pop(); } return [...A, ...B.reverse()]; }
/** ce qui ne change pas tant que les deux prises tiennent : les articulations entre elles, et la longueur du corps tendu de l'une à l'autre */
function preparer(c, A, B) {
  const C = ZV[c.va].C, J = chemin(A.b, B.b), g = o => V().copy(o.g).applyMatrix4(C[o.b]), l = [g(A), ...J.filter(j => j !== 1 && j !== 2 && j !== 17).map(j => V().setFromMatrixPosition(C[j])), g(B)]; let L = 0; for (let i = 1; i < l.length; i++) L += l[i].distanceTo(l[i - 1]);
  return { J, L: J.length ? L * c.s : undefined, tete: A.b === 3 && B.b === 3, s: clamp(c.s, .85, 1.5) };
}
/** on le sent dans les deux mains, on l'entend, ça saigne */
function ressentir(t, dt, p, a, b) { const k = clamp(t.k, 0, 1); if (k < .08) return; if ((t.vb = (t.vb || 0) - dt) < 0) { t.vb = .075 - .035 * k; vibrer(a, .12 + .7 * k, 30); vibrer(b, .12 + .7 * k, 30); } if (k > .2 && (t.cr = (t.cr || 0) - dt) < 0) { t.cr = al(.13, .32); Son.jouer(k > .55 ? 'dechire' : 'tend', p); goutter(p, 3 + 14 * k | 0, null, 1.4); } }
/** assez longtemps au-dessus du seuil : un tremblement du suivi ne compte pas */
const cede = (t, dt) => (t.l = t.k >= 1 ? (t.l || 0) + dt : 0) > TENUE;
const choc2 = (a, b) => { vibrer(a, 1, 220); vibrer(b, 1, 220); };
/* ================= corps morts, membres et têtes ================= */
function tendre(c, dt, s) {
  const a = c.pris, b = s || c.pris2, A = a.objet, B = b.objet; if (A?.c !== c || B?.c !== c) return; const t = c.tz ||= preparer(c, A, B); ecarter(t, a.ext, b.ext, dt); t.L ??= t.D; let j = 0, R = GLISSE;
  if (t.tete) { j = 3; R = .15 * (1 - .55 * fragile(c, 3)) * t.s; } else { let m = 1e9; for (const q of t.J) if (detachable(c, q)) { const r = RES[q] * (1 - .6 * fragile(c, q)) * t.s; if (r < m) { m = r; j = q; } } if (j) R = m; } if (c.el) R *= c.el;
  t.j = j; t.R = R; t.k = traction(t.D - t.L, R, j ? t.v : 0); t.p = j ? moignon(c, j).p : a.ext.clone().lerp(b.ext, .5); if (j) ressentir(t, dt, t.p, a, b); if (!cede(t, dt)) return; c.tz = null; const d = V().subVectors(b.ext, a.ext).normalize();
  if (!j) return lacher(s ? a : b, 1); if (t.tete) { eclaterCrane(c, d); choc2(a, b); } else if (detacher(c, j, d, null, 1)) choc2(a, b);
}
/* ================= morceaux de singe : une tête éclate, un bras entier cède au coude ================= */
function tendrePiece(o, dt) { const a = o.pris, b = o.pris2, t = o.tz ||= {}; ecarter(t, a.ext, b.ext, dt); t.L ??= t.D; const quoi = romprePiece(o); t.R = quoi === 'tete' ? .16 : quoi ? .2 : GLISSE; t.j = quoi ? 3 : 0; t.k = traction(t.D - t.L, t.R, quoi ? t.v : 0); t.p = o.p.clone(); if (quoi) ressentir(t, dt, t.p, a, b); if (!cede(t, dt)) return; o.tz = null; if (!quoi) return lacher(b, 1); romprePiece(o, V().subVectors(b.ext, a.ext).normalize()); choc2(a, b); }
/* ================= la tête d'un zombie debout, entre deux mains ================= */
let TV = null;
function tendreTete(dt) {
  const [a, b] = H, z = a.tenu?.z; if (!z?.M || b.tenu?.z !== z || a.tenu.j !== 3 || b.tenu.j !== 3 || z.type === 'boss' || z.fini) { TV = null; return; } if (TV?.z !== z) TV = { z }; const t = TV; ecarter(t, a.ext, b.ext, dt); t.L ??= t.D; t.j = 3; t.R = .15 * (1 - .55 * fragile(z, 3)); t.k = traction(t.D - t.L, t.R, t.v); t.p = V(0, .1, .02).applyMatrix4(z.M[3]); ressentir(t, dt, t.p, a, b);
  if (!cede(t, dt)) return; TV = null; frapperZ(z, 3, 999, V().subVectors(b.ext, a.ext), b.i, t.p, 'eclate'); lacherZ(a); lacherZ(b); choc2(a, b);
}
/** un corps sanglé sur la table : la sangle la plus proche de la main tient l'autre bout. [point du corps, os] */
function ancre(c) { const b = c.pris.objet?.b, bas = b >= 11 && b <= 16 || b === 0, o = [bas ? 0 : 2, bas ? 2 : 0, 1].find(i => i !== b && c.sg.some(e => e[0] === i) && c.pan.act[i] && c.pan.vis[i]); if (o === undefined) return null; const s = c.sa_ ||= { ext: V(), objet: { c, b: o, g: V() } }; if (s.objet.b !== o) { s.objet = { c, b: o, g: V() }; c.tz = null; } c.pan.pt(o, s.ext); return s; }
/** une seule main tient et le reste est coincé (sous la table, derrière un mur, sanglé) : la chair ne s'étire jamais sur des mètres. L'articulation la plus tendue cède ; si rien ne peut céder, la main lâche ; après une téléportation, le corps suit d'un bloc */
const TROP = .26;
function retenir(c, dt) {
  const v = c.pan, t = v.tenu, p = v.p; if (!t?.m) return; let m = 0, n = 0, f = null; for (const [a, b, , L] of v.li) { const e = b < 18 && PAR[b] === a ? b : a < 18 && PAR[a] === b ? a : -1; if (e < 0) continue; const d = Math.hypot(p[a * 3] - p[b * 3], p[a * 3 + 1] - p[b * 3 + 1], p[a * 3 + 2] - p[b * 3 + 2]); if (d - L > m) { m = d - L; n = e; f = [a, b, 1 - L / d]; } }
  if (m > 1.6 && !c.sg?.length) { const pris = new Set(t.l.map(q => q[0])), [a, b, k] = chemin(t.b, f[0]).length <= chemin(t.b, f[1]).length ? f : [f[1], f[0], f[2]], D = [0, 1, 2].map(i => (p[a * 3 + i] - p[b * 3 + i]) * k); for (let i = 0; i < 23; i++) if (v.act[i] && !pris.has(i)) for (let q = 0; q < 3; q++) { p[i * 3 + q] += D[q]; v.q[i * 3 + q] += D[q]; } c.trop = 0; return; }
  c.trop = m > TROP * clamp(c.s, .85, 1.5) * (c.el || 1) || c.trop < 0 ? (c.trop || 0) + dt : 0; if (c.trop < .08) return; c.trop = 0; const h = c.pris, l = chemin(t.b, n), j = [n === 17 ? 3 : n, ...[...l].reverse()].find(j => detachable(c, j)); if (!j) { vibrer(h, .8, 90); return lacher(h, 1); }
  const q = moignon(c, j).p; if (detacher(c, j, V().subVectors(h.ext, q).normalize(), null, 1)) vibrer(h, 1, 220);
}
/** chaque image, après les mains */
export function majTension(dt) { if (dt <= 0) return; for (const c of [...CORPS]) if (c.pris && c.pris2) tendre(c, dt); else if (c.pris) { if (c.sg?.length) { const s = ancre(c); if (s) tendre(c, dt, s); } if (c.pris && !c.pris2) retenir(c, dt); } for (const o of [...OBJ]) if (o.pris2 && o.pris) tendrePiece(o, dt); tendreTete(dt); }
/** ce qui est tendu en ce moment, pour le panneau d'essai : { a, b, k, j, p, v, e } */
export function tensions() { const l = [], m = (t, a, b) => t?.D !== undefined && l.push({ a, b, k: t.k || 0, j: t.j | 0, p: t.p, v: t.v, e: t.D - (t.L ?? t.D), R: t.R }); for (const c of CORPS) if (c.pris2) m(c.tz, c.pris.ext, c.pris2.ext); else if (c.pris && c.sg?.length && c.sa_) m(c.tz, c.pris.ext, c.sa_.ext); for (const o of OBJ) if (o.pris2) m(o.tz, o.pris.ext, o.pris2.ext); if (TV) m(TV, H[0].ext, H[1].ext); for (const c of corpsJ()) if (c.tv && c.pins.length > 1) l.push(c.tv); for (const h of H) { const t = h.tenu, o = t?.o; if (t?.tz?.a) l.push(t.tz); if (o?.anc && t.j && !(TV && t.j === 3)) l.push({ a: o.anc, b: h.ext, k: (o.et || 0) / (o.max || .29), j: t.j, p: o.anc, v: 0, e: o.et || 0, R: o.max || .29 }); } return l; }
/* ================= deux mains sur un objet rigide ================= */
const va = V(), vb = V(), qr = new T.Quaternion();
/** a, b : les poings ; g : la seconde prise dans le repère de l'objet ; p, q : la pose voulue par la première main seule. L'objet s'aligne sur les deux poings et se place entre eux */
export function axer(a, b, g, p, q) { va.copy(g).applyQuaternion(q).add(p).sub(a); vb.subVectors(b, a); const L = va.length(), D = vb.length(); if (L < .04 || D < .04) return; vb.divideScalar(D); qr.setFromUnitVectors(va.divideScalar(L), vb); q.premultiply(qr); p.sub(a).applyQuaternion(qr).add(a).addScaledVector(vb, clamp((D - L) * .5, -.15, .15)); }
