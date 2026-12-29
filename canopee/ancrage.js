// Hard Monkey — planter une arme dans un mur : elle y reste, et sa poignée devient une prise. On se hisse dessus, comme sur une griffe
import * as T from './lib/three.module.js';
import * as Son from './son.js';
import { contact, distance, glissant } from './monde.js';
import { AX, TR, QI, caler, prevenir } from './poigne.js';
import { bruit } from './chasse.js';
import { H, P, OPT, temps, hors, vibrer, eclabousse, fumee, message } from './jeu.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), clamp = T.MathUtils.clamp, pt = V(), dir = V(), nn = V(), w = V();
/** ce qui se plante. l : l'endroit qui entre ; t : par le tranchant (sinon par la pointe) ; v : vitesse d'impact minimale, en m/s vers le mur ; a : cosinus du plus grand angle avec la normale ; p : profondeur, d'un coup juste assez fort à un très gros coup */
const PLANTE = { katana: { l: [.81, .032], v: 2.2, a: .5, p: [.08, .22] }, machette: { l: [.6, .008], v: 2.2, a: .5, p: [.06, .16] }, hache: { l: [.485, -.112], t: 1, v: 2.8, a: .5, p: [.045, .085] }, pied: { l: [.42, -.092], t: 1, v: 2.6, a: .45, p: [.03, .055] } };
/** 10.18, demande de Fatih : plus aucune arme ne se plante dans un mur (trop de défauts selon la surface). Le code reste, pour les essais ou un retour */
export const ANCRAGE = { actif: false };
/** un sol n'est pas un mur : on y pose, on y frappe, rien ne s'y accroche */
const SOL = .55;
/** ce que mesure le dernier choc, pour le panneau d'essai */
export const MESURE = { t: -9, v: 0, a: 0, ok: '', p: V(), n: V() };
/** l'arme vient de buter à `choc` m/s : assez vite, assez droit, contre un mur, et parce que la main l'y envoie ? Alors elle est prise : EMBEDDED_WALL. vm, wm : vitesse et rotation de la manette */
export function essayerMur(o, h, choc, vm, wm) {
  if (!ANCRAGE.actif) return 0; const K = PLANTE[o.a]; if (!K || o.mur || o.pl || !hors() || P.zone === 'vol') return 0; pt.copy(K.V ||= V(0, ...K.l).applyQuaternion(QI)).applyQuaternion(o.q).add(o.p); dir.copy(K.t ? TR : AX).applyQuaternion(o.q); const d = contact(pt.x, pt.y, pt.z, .3, nn); if (d > .1) return 0; const ca = -dir.dot(nn), M = MESURE, elan = -w.crossVectors(wm, w.subVectors(pt, o.x)).add(vm).dot(nn); /* ce que ferait le bout s'il ne tenait qu'à la main : une arme qui tombe ou qui revient ne se plante pas */ M.t = temps; M.v = choc; M.a = Math.acos(clamp(ca, -1, 1)) * 57.3; M.p.copy(pt).addScaledVector(nn, -d); M.n.copy(nn);
  M.ok = nn.y > SOL ? 'sol' : glissant(M.p.x, M.p.y, M.p.z) ? 'mur trop lisse' : choc < K.v || elan < K.v * .55 ? 'trop lent' : ca < K.a ? 'trop de travers' : temps < (o.murT || 0) || !h.grip || P.terre || P.tenu ? 'main ouverte' : 'plantée'; if (M.ok !== 'plantée') return 0;
  const prof = clamp(K.p[0] + (choc - K.v) * .03, ...K.p); /* le bout s'arrête sous la surface, dans l'axe du coup */ o.p.add(w.copy(M.p).addScaledVector(dir, prof).sub(pt)); o.v.set(0, 0, 0); o.w.set(0, 0, 0); caler(o, 1); /* le poing garde sa place devant le mur : le manche s'en écarte s'il le faut */ { const r = w.subVectors(o.x, M.p), L = r.length(), g = r.dot(nn); if (g < .1 && L > .15) { const k = V().crossVectors(r, nn).normalize(), q = new T.Quaternion().setFromAxisAngle(k, Math.asin(.1 / L) - Math.asin(clamp(g / L, -1, 1))); o.q.premultiply(q); o.p.sub(M.p).applyQuaternion(q).add(M.p); caler(o, 1); } } o.mur = { etat: 'EMBEDDED_WALL', z: P.zone, t: temps, n: nn.clone(), d: dir.clone(), q: o.q.clone(), p: o.p.clone(), s: M.p.clone(), prof, v: choc, a: M.a }; h.pm = null; h.arr = 0; o.coince = 0;
  Son.jouer('planter', M.p); bruit(M.p, 9, 'objet', null); vibrer(h, 1, 55); if (o.g2) vibrer(o.g2.h, 1, 55); eclabousse(M.p, 9, '#ffd890', 2.2, nn); fumee(M.p.clone().addScaledVector(nn, .04), 3, '#8d877c', .05, .28, .7, .4, .45); if ((P.ditMur || 0) < 2) { P.ditMur = (P.ditMur || 0) + 1; message('Plantée ! Tire sur la poignée pour te hisser. Gâchette, ou coup sec en arrière, pour la sortir.', 6); } return 1;
}
/** une main qui tient l'arme plantée tient le mur. Rend 0 quand l'arme vient de sortir */
export function tenirMur(o, dt) {
  const m = o.mur, l = [o.g.h, o.g2?.h].filter(Boolean); if (m.z !== P.zone || P.terre || P.tenu || P.mortCh || P.vue) return decrocher(o, 1); if ((m.c = (m.c || 0) - dt) < 0) { m.c = .5; const s = w.copy(m.s).addScaledVector(m.n, -.02); if (distance(s.x, s.y, s.z) > .1) return decrocher(o); /* le mur n'est plus là */ }
  o.q.copy(m.q); o.p.copy(m.p); o.v.set(0, 0, 0); o.w.set(0, 0, 0); caler(o, 1); o.tx0 = null; o.coince = 0; o.hv = [];
  { /* celui qui marche au stick n'a qu'à s'en aller : elle sort toute seule */ const s = H[0].ax; m.st = OPT.dep === 'marche' && s && Math.hypot(s[0], s[1]) > .6 ? (m.st || 0) + dt : 0; if (m.st > .4) return decrocher(o); }
  for (const h of l) {
    if (h.tir && !h.tav || !OPT.lache && !h.grip) return decrocher(o); /* le coup finit sa course avant que la main ne devienne une prise : le corps ne recule pas */
    if (!h.pm) { if (temps - m.t < (P.sol || H.some(q => q !== h && (q.prise || q.touche)) ? .13 : .03)) continue; h.pm = h.p.clone(); h.prise = h.pm; h.touche = false; h.arr = 0; continue; } if (h.prise !== h.pm) { h.pm = null; continue; }
    /* arracher : un coup sec droit en arrière, ou la main qui s'éloigne du mur alors que le corps ne peut plus suivre */
    const s = h.vt ? -h.vt.dot(m.n) : 0, L = h.vt ? h.vt.length() : 0; h.arr = (h.arr || 0) + ((s > .7 * L ? s : 0) - (h.arr || 0)) * Math.min(1, dt * 16); w.subVectors(h.p, h.pm); if (h.arr > 1.9 || w.dot(m.n) > .2 || w.length() > .8) return decrocher(o);
  } return 1;
}
const oublier = o => { o.mur = null; for (const h of H) if (h.pm && (o.g?.h === h || o.g2?.h === h || h.prise !== h.pm)) { if (h.prise === h.pm) h.prise = null; h.pm = null; h.arr = 0; } };
/** elle sort du mur dans l'axe où elle est entrée, et revient dans la main */
export function decrocher(o, muet) { const m = o.mur; if (!m) return 0; oublier(o); o.murT = temps + .4; if (o.et === 'main') { o.p.copy(m.p).addScaledVector(m.d, -m.prof - .015); o.q.copy(m.q); caler(o, 1); o.tx0 = null; o.vient = .3; } if (!muet) { Son.jouer('retirer', m.s); for (const h of [o.g?.h, o.g2?.h]) if (h) vibrer(h, .5, 45); fumee(m.s.clone().addScaledVector(m.n, .04), 2, '#8d877c', .04, .2, .6, .4, .4); } return 0; }
/** la main s'ouvre : l'arme reste dans le mur, on peut la reprendre ou s'y raccrocher */
export function laisserMur(o) { const m = o.mur, h = o.g?.h; if (h) { if (h.prise === h.pm) h.prise = null; h.pm = null; } o.g = null; o.et = 'plante'; o.t = 0; o.p.copy(m.p); o.q.copy(m.q); o.v.set(0, 0, 0); o.w.set(0, 0, 0); prevenir(o); }
/** rangée, reprise de loin : le mur l'oublie */
export const quitterMur = o => { if (o.mur) oublier(o); };
/* ================= une arme qui pointe vers le sol ne porte pas le corps ================= */
/** vrai si ce poing tient une arme tournée vers le bas, ou dont la lame touche le sol : il avance le corps, il ne le soulève jamais */
export function versLeSol(h, F) { const b = h.objet, o = b?.k === 'arme' ? b : b?.k === 'appui' ? b.o : null; if (!o || o.et !== 'main' || !F) return h.bas = 0; const y = w.copy(F.a1).sub(F.a0).applyQuaternion(o.q).normalize().y; return h.bas = y < (h.bas ? -.18 : -.34) || temps - (o.solT ?? -9) < .15 ? 1 : 0; }
