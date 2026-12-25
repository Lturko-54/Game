// Hard Monkey — d'une salle à l'autre à pied : la salle de vote, le couloir et la sandbox ne font qu'un seul lieu, coupé par une porte battante
// Aucun chargement, aucune téléportation : passer la porte change les règles (dégâts, monstres), et ce qu'on ne peut pas voir n'est pas dessiné
import * as T from './lib/three.module.js';
import * as Son from './son.js';
import { tex } from './charge.js';
import { NIVEAUX, BRUME } from './niveau.js';
import { PORTE, lieuDe } from './monde.js';
import { gelerSucces } from './succes.js';
import { entrouverte } from './portes.js';
import { lunaire, bacPret } from './bac.js';
import { fondOuvert } from './anneau.js';
import { P, G, S, message } from './jeu.js';
const clamp = T.MathUtils.clamp, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), d_ = V(), f_ = V(), C0 = new T.Color('#120b06'), C1 = new T.Color('#0b0d10');
const VU = { p: 0, b: 0 }; let fonds = null, lots = null, dit = 0;
/** la sandbox, la salle de vote : dessinées en ce moment ? */
export const voitBac = () => !!VU.b, voitPlanque = () => !!VU.p, voitZone = z => z === 'bac' ? !!VU.b : z === 'planque' ? !!VU.p || lieuDe(P.zone) !== 'planque' : true;
/** je change de côté : rien ne bouge, seules les règles changent */
export function changerDeCote(z) {
  if (P.zone === z) return; P.zone = z; gelerSucces(z === 'bac' ? 1 : 0); G.grav = z === 'bac' ? lunaire() : 0; Son.ambiance(z); G.peur = 0;
  if (z === 'bac' && !dit) { dit = 1; message('SANDBOX. Armes au mur à ta gauche, boutons des monstres au pupitre du fond. Derrière la porte, personne ne te touche.', 7); }
}
/** ce qu'on aperçoit par les hublots quand l'autre côté n'est pas dessiné : une image, une seule surface de chaque côté */
function batirFonds() {
  fonds = []; const m = (c, x, a) => { const q = new T.Mesh(new T.PlaneGeometry(PORTE.l * 2, 2.55), new T.MeshBasicMaterial({ color: c, fog: false })); q.position.set(x, 1.275, PORTE.z); q.rotation.y = a; q.visible = false; q.matrixAutoUpdate = false; q.updateMatrix(); S.add(q); fonds.push(q); return q; };
  const a = m('#241f19', PORTE.x - .34, Math.PI / 2); m('#1a120b', PORTE.x + .34, -Math.PI / 2); tex('sasvue.webp', true).then(t => { a.material.map = t; a.material.color.set('#8a8a8a'); a.material.needsUpdate = true; const u = a.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, 1 - u.getY(i)); }).catch(() => { });
}
/** les objets répétés de la planque, rangés par endroit : ceux d'une pièce qu'on ne voit pas ne coûtent rien */
function ranger() {
  lots = { vote: [], anneau: [] }; for (const m of NIVEAUX.planque.groupe.children) { const a = m.geometry?.attributes?.iP; if (!a) continue; let v = 1, r = 1; for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i); if (z > 5.2) v = 0; if (z < 14.4 || x > -1.3) r = 0; } if (v) lots.vote.push(m); else if (r) lots.anneau.push(m); }
}
/** la salle de vote et ses panneaux se voient-ils d'ici ? pas depuis le bras de la sandbox, ni depuis la salle de l'anneau */
export const voitVote = () => !!VU.p && !(P.tete.p.x < -1.7 && P.tete.p.z > 5.3), voitAnneau = () => !!fondOuvert() && P.zone === 'planque' && P.tete.p.z > 11 && P.tete.p.x < 1.5 && !(P.tete.p.x < -1.7 && P.tete.p.z < 14.2);
export function majPassage() {
  if (lieuDe(P.zone) !== 'planque') { VU.b = VU.p = 0; if (fonds) fonds[0].visible = fonds[1].visible = false; return; } const t = P.tete.p, pret = bacPret();
  /* tenu par un monstre contre la porte, on reste de son côté */
  if (!P.tenu && G.ph === 'planque') changerDeCote(pret && t.x < PORTE.x + (P.zone === 'bac' ? .12 : -.12) ? 'bac' : 'planque');
  const bac = P.zone === 'bac', d = d_.set(PORTE.x - t.x, 1.25 - t.y, PORTE.z - t.z).length(), vise = d < 1.6 || Math.acos(clamp(d_.dot(f_.set(0, 0, -1).applyQuaternion(P.tete.q)) / d, -1, 1)) < 1.02 + Math.atan(1.6 / d), pres = d < 5.5 || entrouverte(), bras = t.z > 10.6 && t.z < 15.1 && t.x < 1.6;
  VU.b = pret && (bac || bras && vise && pres) ? 1 : 0; VU.p = !bac || vise && pres && d < 36 ? 1 : 0; NIVEAUX.planque.groupe.visible = !!VU.p; if (NIVEAUX.bac) NIVEAUX.bac.groupe.visible = !!VU.b;
  if (!fonds) batirFonds(); fonds[0].visible = !bac && bras && !VU.b; fonds[1].visible = bac && !VU.p; if (!lots) ranger(); { const v = voitVote(), a = voitAnneau(); for (const m of lots.vote) m.visible = v; for (const m of lots.anneau) m.visible = a; }
  /* la brume du couloir s'éclaircit en approchant de la porte */
  const k = bac || bras && t.x < 0 ? clamp((-6.5 - t.x) / 7, 0, 1) : 0, e = k * k * (3 - 2 * k); BRUME.density = .03 + (.006 - .03) * e; BRUME.color.copy(C0).lerp(C1, e);
}
/** remet la visite à zéro quand on quitte la planque */
export const oublierPassage = () => { VU.b = VU.p = 0; gelerSucces(0); };
