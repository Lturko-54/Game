// Hard Monkey — la chair et l'os s'écrasent : un choc aplatit ce qui touche et le fait gonfler sur les côtés, comme un ballon. Une part revient en tremblant, l'autre reste
// Tout se passe dans les matrices des os : aucun triangle, aucune matière de plus à dessiner
import * as T from './lib/three.module.js';
const V = () => new T.Vector3(), p = V(), n = V(), a = V(), m = new T.Matrix4(), inv = new T.Matrix4(), clamp = T.MathUtils.clamp;
/** ce qu'une partie garde au plus, et ce qu'elle encaisse : la tête cède presque entière, le reste moins */
const tete = os => os === 3 || os === 4, GARDE = os => tete(os) ? .52 : os < 3 || os === 17 ? .12 : .2, MOU = os => tete(os) ? .62 : os < 3 || os === 17 ? .3 : .42;
/** c : corps ou zombie ; os : ce qui touche ; w : le point du contact, d : la direction du choc, dans le monde ; k : 0 à 1. Rend [os, point, direction] dans le repère de l'os, à envoyer aux amis */
export function enfoncer(c, os, w, d, k, t) {
  if (tete(os)) os = 3; const M = c.M?.[os]; if (!M) return null; inv.copy(M).invert(); p.copy(w).applyMatrix4(inv); n.copy(d).transformDirection(inv);
  if (os !== 3) { n.y = 0; if (n.lengthSq() < .05) return null; n.normalize(); } marquer(c, os, p, n, k, t); return [os, ...p.toArray(), ...n.toArray()].map(x => Math.round(x * 1000) / 1000);
}
/** la même chose, déjà dans le repère de l'os. Un nouveau choc s'ajoute à l'ancien et le fait tourner vers lui */
export function marquer(c, os, q, d, k, t) {
  const D = c.def ||= {}, o = D[os] ||= { p: q.clone(), n: d.clone(), a: 0, e: 0, t }; if (o.n.dot(d) < 0) a.copy(d).negate(); else a.copy(d); const u = k / (k + o.a + .01); o.p.lerp(q, u); o.n.lerp(a, u).normalize(); o.a = Math.min(1, o.a + k * (os === 3 ? .55 : .4)); o.e = Math.min(1, k * 1.1 + .15); o.t = t;
}
/** 0 : intacte ; 1 : broyée */
export const broyage = (c, os) => c.def?.[os]?.a || 0;
/** ce que l'os subit en ce moment, en matrice du monde ; null s'il est intact */
export function ecrasement(c, os, t, r) {
  const o = c.def?.[os === 4 ? 3 : os], M = c.M?.[os === 4 ? 3 : os]; if (!o || !M) return null; const dt = Math.max(0, t - o.t), A = clamp(o.a * GARDE(os) + (dt < 1.2 ? o.e * MOU(os) * Math.exp(-6.5 * dt) * Math.cos(26 * dt) : 0), -.14, MOU(os)); if (Math.abs(A) < .004) return null;
  p.copy(o.p).applyMatrix4(M); n.copy(o.n).transformDirection(M); const s = 1 + (tete(os) ? .8 : .5) * A, z = 1 - A - s, { x, y, z: w } = n; r.set(s + z * x * x, z * x * y, z * x * w, 0, z * x * y, s + z * y * y, z * y * w, 0, z * x * w, z * y * w, s + z * w * w, 0, 0, 0, 0, 1); a.copy(p).applyMatrix4(r); return r.setPosition(p.x - a.x, p.y - a.y, p.z - a.z);
}
/** les matrices à dessiner : celles du corps, plus l'écrasement. Rien à calculer, rien à copier quand rien n'est écrasé */
export function deformer(c, t) {
  if (!c.def || !c.M) return c.M; const L = c.Mdef ||= Array.from({ length: 18 }, () => new T.Matrix4()); let vu = 0; for (let i = 0; i < 18; i++) { const w = ecrasement(c, i, t, m); if (w) { L[i].multiplyMatrices(w, c.M[i]); vu = 1; } else L[i].copy(c.M[i]); } return vu ? L : c.M;
}
/** copie pour un morceau qui part : il garde ses marques */
export const copierDef = d => { if (!d) return null; const r = {}; for (const k in d) r[k] = { ...d[k], p: d[k].p.clone(), n: d[k].n.clone() }; return r; };
