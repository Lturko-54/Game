// Hard Monkey — les leviers se tiennent pour de vrai : la main se ferme sur la poignée, elle pousse un levier lourd qui a un cran, des frottements et une butée
import * as T from './lib/three.module.js';
import * as Son from './son.js';
import { INCL } from './persos.js';
import { P, temps, vibrer, enMain, Rendu } from './jeu.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), clamp = T.MathUtils.clamp, xr = () => Rendu.xr.isPresenting, v0 = V(), v1 = V(), v2 = V(), q1 = new T.Quaternion();
/** rappel de la main, sa force, frein, frottement sec, poids, cran du haut, mâchoires du bas */
const K = 120, FORCE = 38, FREIN = 8.5, SEC = 4.6, POIDS = 3.4, CRAN = 11, MACHOIRE = 13, GLISSE = .42;
/** lev : groupe qui tourne sur x ; r : où est la poignée, dans son repère ; min, max : angles ; long : demi-largeur de la poignée ; retient : ne remonte jamais ; bas(h) : arrivé en butée */
export const faireLevier = (lev, r, min, max, o = {}) => ({ lev, r, min, max, a: min, w: 0, h: null, long: .07, retient: 0, cl: 0, enBas: 0, ...o });
export const lieuPoignee = (L, o = V()) => { L.lev.updateWorldMatrix(true, false); return o.copy(L.r).applyMatrix4(L.lev.matrixWorld); };
export const partLevier = L => clamp((L.a - L.min) / (L.max - L.min), 0, 1);
/** la main se referme dessus ; l'arme qu'elle tenait est rangée, puis reprise quand elle lâche */
export function saisirLevier(h, L) {
  if (L.h || P.perdu & 1 << h.i || P.terre) return false; const arme = h.objet?.k === 'arme' ? h.objet : null; enMain(h, null); L.h = h; L.d = undefined; L.t = 0;
  h.objet = { k: 'levier', L, lacher: () => { if (L.h === h) L.h = null; Son.jouer('paume', h.ext, .4); if (arme && xr() && arme.et === 'sac' && !h.objet) enMain(h, arme); } }; h.neuf = 1; L.x = clamp(L.lev.worldToLocal(v0.copy(h.p)).x - L.r.x, -L.long, L.long); Son.jouer('prise', h.ext); vibrer(h, .6, 50); return true;
}
export function lacherLevier(L) { const h = L.h; if (!h) return; L.h = null; const o = h.objet; if (o?.k === 'levier' && o.L === L) { h.objet = null; h.neuf = 1; o.lacher(h); } }
/** la main dessinée reste collée à la poignée, le poignet garde le mouvement du joueur */
export function mainLevier(h) {
  const L = h.objet.L, p = h.vp ||= V(), q = h.vq ||= new T.Quaternion(); L.lev.updateWorldMatrix(true, false); p.copy(L.r); p.x += L.x; p.applyMatrix4(L.lev.matrixWorld); v1.setFromMatrixColumn(L.lev.matrixWorld, 0).normalize(); v2.copy(axeMain()).applyQuaternion(h.q); if (v1.dot(v2) < 0) v1.negate(); q.copy(h.q).premultiply(q1.setFromUnitVectors(v2, v1)); return { p, q };
}
const Y = V(); /* le long du manche, dans le repère de la main */ const axeMain = () => Y.lengthSq() ? Y : Y.set(0, 1, 0).applyQuaternion(q1.setFromAxisAngle(v0.set(1, 0, 0), INCL));
/** où la main voudrait mettre le levier */
function vise(L, h) { v0.copy(h.p); L.lev.parent.worldToLocal(v0).sub(L.lev.position); let a = Math.atan2(v0.z, v0.y) - Math.atan2(L.r.z, L.r.y); if (a < -Math.PI / 2) a += Math.PI * 2; return clamp(a, L.min - .5, L.max + .5); }
/** remonte : le mécanisme le relève tout seul ; pousse : angle voulu sans casque, ou undefined */
export function majLevier(L, dt, { remonte = 0, pousse } = {}) {
  if (dt <= 0) return; let h = L.h; if (h && (h.objet?.k !== 'levier' || h.objet.L !== L || P.terre || P.perdu & 1 << h.i)) { L.h = h = null; }
  let but; if (h) { L.t += dt; h.glisse = temps + .15; if (xr()) { but = vise(L, h); L.d ??= L.a - but; L.d *= Math.exp(-dt * 6); but += L.d; if (lieuPoignee(L, v1).distanceTo(h.p) > GLISSE && L.t > .15) { vibrer(h, .8, 60); lacherLevier(L); h = null; but = undefined; } } else but = Math.min(L.max + .3, L.min + L.t * 2.6); } else but = pousse;
  const n = clamp(Math.ceil(dt * 160), 1, 8), d = dt / n; let choc = 0; for (let i = 0; i < n; i++) {
    let c = POIDS * Math.sin(L.a); if (but !== undefined) c += clamp(K * (but - L.a), -FORCE, FORCE); if (remonte && !h) c -= 13; else { if (L.a < L.min + .12) c -= CRAN * (1 - (L.a - L.min) / .12); if (L.a > L.max - .24) c += MACHOIRE; }
    /* il ne bouge que si l'effort dépasse le frottement */ if (Math.abs(L.w) < .02 && (Math.abs(c) < SEC || c < 0 && L.a <= L.min || c > 0 && L.a >= L.max)) { L.w = 0; continue; } c -= Math.sign(L.w || c) * SEC; const w = L.w; L.w += (c - FREIN * L.w) * d; if (w * L.w < 0) L.w = 0; L.a += L.w * d;
    if (L.a > L.max) { choc = Math.max(choc, L.w); L.a = L.max; L.w *= -.16; } else if (L.a < L.min) { choc = Math.max(choc, -L.w); L.a = L.min; L.w *= -.2; }
  }
  if (L.retient && L.a < L.plancher) { L.a = L.plancher; L.w = Math.max(0, L.w); } L.plancher = Math.max(L.min, L.retient ? L.a : L.min); L.lev.rotation.x = L.a;
  /* ce que la main sent : l'effort, puis le claquement */ if (h) { const e = Math.min(1, Math.abs(but - L.a) * 1.6 + Math.abs(L.w) * .1); if (e > .08 && (L.vt = (L.vt || 0) - dt) < 0) { L.vt = .045; vibrer(h, e * .7, 35); } }
  L.cl += Math.abs(L.w) * dt; if (L.cl > .3) { L.cl = 0; if (Math.abs(L.w) > .5 && lieuPoignee(L, v1).distanceTo(P.tete.p) < 12) Son.jouer('cric', v1.clone(), .5); }
  if (choc > .9 && lieuPoignee(L, v1).distanceTo(P.tete.p) < 14) { if (h) vibrer(h, 1, 110); if (choc > 1.2) Son.jouer('clic', v1.clone(), 1); }
  const b = L.a > L.max - .05; if (b && !L.enBas) { L.enBas = 1; L.bas?.(h); } else if (L.enBas && L.a < L.max - .3) L.enBas = 0;
}
