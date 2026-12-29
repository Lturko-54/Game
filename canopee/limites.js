// Les limites des cartes : personne n'en sort, ni en se penchant, ni en trichant
import * as T from './lib/three.module.js';
import { aller, lieu, distance, pousser, boite, sol, solA, solE, loinE, lieuDe, PORTE, BLOC, dansBloc } from './monde.js';
import { BORNES } from './nav.js';
const V = () => new T.Vector3(), q = V(), d = V(), clamp = T.MathUtils.clamp;
/** remplit de plein tout ce qui, dans le grand rectangle, n'est pas dans une des pièces */
export function combler(x0, z0, x1, z1, y0, y1, vides) { const X = [...new Set([x0, x1, ...vides.flatMap(v => [v[0], v[2]])].filter(x => x >= x0 && x <= x1))].sort((a, b) => a - b); for (let i = 0; i + 1 < X.length; i++) { const a = X[i], b = X[i + 1], m = (a + b) / 2; let l = [[z0, z1]]; for (const v of vides) if (v[0] < m && m < v[2]) l = l.flatMap(([p, r]) => [[p, Math.min(r, v[1])], [Math.max(p, v[3]), r]].filter(w => w[1] - w[0] > .001)); for (const [p, r] of l) boite(m, (y0 + y1) / 2, (p + r) / 2, (b - a) / 2, (y1 - y0) / 2, (r - p) / 2, 0, { sol: 1 }); } }
/** plafond invisible des lieux à ciel ouvert, au-dessus du sol du centre */
export const PLAFOND = { jungle: 27, arene: 20, epave: 20 }, RAYON = { jungle: 53, arene: 27, epave: 34 }, SOLO = { jungle: sol, arene: solA, epave: solE };
/** de combien de mètres (x, z) dépasse le bord d'un lieu à ciel ouvert */
export const dehors = (z, x, w) => z === 'epave' ? loinE(x, w) : Math.hypot(x, w) - RAYON[z];
const BO = { ...BORNES, /* jusqu'au bout du couloir de sortie, dont la carte des chemins n'a pas besoin */ labo: [-28.2, 0, -67, 28.2, 4.1, 10], planque: [-12.3, -.4, -5.2, 6.2, 5.6, 29], bac: [-74.4, -.5, -21.4, -11.9, 12, 21.4], /* la galerie de tir, derrière le mur sud */ stand: [-29.7, -.4, 20.9, -21.2, 3.3, 41.1], bloc: [BLOC.x0 - .05, -.4, BLOC.z - .4, BLOC.x1 + .05, 3.3, BLOC.z1 + .05] };
/** à quel point ce point est-il interdit ? 0 : permis ; en mètres sinon */
export function hors(z, p) {
  if (RAYON[z]) return Math.max(0, dehors(z, p.x, p.z) - .6, p.y - PLAFOND[z] - .6, SOLO[z](p.x, p.z) - p.y - .25); /* la porte de la sandbox se passe à pied : chacun des deux côtés vaut pour l'autre */ if (lieuDe(z) === 'planque') z = p.x < PORTE.x ? dansBloc(p.x, p.z) ? 'bloc' : p.z > 21.3 && p.x < -21 ? 'stand' : 'bac' : 'planque'; const b = BO[z]; if (!b) return 0; let m = Math.max(0, b[0] - p.x, p.x - b[3], b[1] - p.y, p.y - b[4] - .3, b[2] - p.z, p.z - b[5]); if (z === 'labo') m = Math.max(m, -p.y, p.y - 3.7); return Math.max(m, -distance(p.x, p.y, p.z) - .02);
}
/** peut-on se poser là ? du vide pour le corps, dans la carte */
export const permis = (z, p) => { if (RAYON[z] && dehors(z, p.x, p.z) > -1.5) return false; for (const h of [.38, .8]) { q.set(p.x, p.y + h, p.z); if (hors(z, q) > 0 || distance(q.x, q.y, q.z) < .16) return false; } return true; };
const sur = { p: V(), z: null, mal: 0, rep: 0 };
export const oublier = () => { sur.z = null; sur.mal = 0; };
/** arrivée quelque part : la tête monte depuis le sol, elle ne traverse donc pas le plafond */
export function arrivee(z, x, y, w) { oublier(); if (distance(x, y + .55, w) > .1) { sur.p.set(x, y + .55, w); sur.z = lieuDe(z); } }
/** la tête suit un trajet continu : elle bute sur les murs, même si on avance en vrai. Rend le décalage à appliquer, ou « sortie » */
export function retenir(z, t, dt) {
  z = lieuDe(z); let r = null; sur.rep -= dt; if (sur.z !== z) { sur.z = z; sur.p.copy(t); sur.mal = 0; if (hors(z, t) > .1 && sur.rep < 0) { sur.rep = 1; oublier(); return 'sortie'; } } else {
    const L = d.subVectors(t, sur.p).length(); q.copy(sur.p); if (L > 2.6) { r = d.copy(sur.p).sub(t).clone(); } else if (L > .004) { const n = Math.ceil(L / .06); d.divideScalar(n); for (let i = 0; i < n; i++) { q.add(d); pousser(q, .115); } if (q.distanceToSquared(t) > .0004) r = q.clone().sub(t); } }
  q.copy(t); if (r) q.add(r); if (PLAFOND[z] && q.y > PLAFOND[z]) { r = r || V(); r.y += PLAFOND[z] - q.y; q.y = PLAFOND[z]; }
  if (hors(z, q) > .05) { sur.mal += dt; if (sur.mal > .25) { oublier(); return 'sortie'; } } else { sur.mal = Math.max(0, sur.mal - dt); if (distance(q.x, q.y, q.z) > .06) sur.p.copy(q); } return r;
}
/** l'hôte vérifie aussi les invités : hors de la carte ou trop rapide, retour au départ */
const VU = new Map();
export function surveiller(dt, invites, zones, renvoyer) {
  for (const a of invites) { let v = VU.get(a.id); if (!v) VU.set(a.id, v = { p: V(), z: null, t: 0, m: 0, n: 0, L: 0 }); if (a.absent || a.terre || !zones(a.zone)) { v.z = null; v.m = 0; continue; } if (v.z !== lieuDe(a.zone)) { v.z = lieuDe(a.zone); v.p.copy(a.tete.p); v.t = v.L = 0; v.m = -2; continue; } v.t += dt; if (v.t < .5) continue; const av = lieu.v; aller(a.zone); const h = hors(a.zone, a.tete.p); aller(av); v.L = v.p.distanceTo(a.tete.p); v.p.copy(a.tete.p); const vite = v.L / v.t > 22; v.m = clamp(v.m + (h > .35 ? v.t : 0) + (vite ? .7 : 0) - (h <= .35 && !vite ? v.t * .5 : 0), -2, 9); v.t = 0; if (v.m > 1.6) { v.m = -2; v.n++; renvoyer(a, v.n); } }
}
export const oublierInvite = id => { const v = VU.get(id); if (v) v.z = null; };
