// Hard Monkey — d'une salle à l'autre à pied : la salle de vote, le couloir, la sandbox et sa salle d'opération ne font qu'un seul lieu, coupé par des portes battantes
// Aucun chargement, aucune téléportation : passer la porte change les règles (dégâts, monstres), et ce qu'on ne peut pas voir n'est pas dessiné
import * as T from './lib/three.module.js';
import * as Son from './son.js';
import { tex } from './charge.js';
import { NIVEAUX, BRUME } from './niveau.js';
import { PORTE, BLOC, lieuDe } from './monde.js';
import { gelerSucces } from './succes.js';
import { entrouverte, entrouverteB } from './portes.js';
import { lunaire, bacPret } from './bac.js';
import { blocPret, LB } from './bloc.js';
import { fondOuvert } from './anneau.js';
import { noirOuvert } from './noirceur.js';
import { P, G, S, message } from './jeu.js';
const clamp = T.MathUtils.clamp, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), d_ = V(), f_ = V(), C0 = new T.Color('#120b06'), C1 = new T.Color('#0b0d10'), C2 = new T.Color('#9fadb0');
const VU = { p: 0, b: 0, o: 0 }; let fonds = null, lots = null, dit = 0, ditB = 0;
/** la sandbox, la salle de vote : dessinées en ce moment ? */
export const voitBac = () => !!VU.b, voitBloc = () => !!VU.o, voitPlanque = () => !!VU.p, voitZone = z => z === 'bac' ? !!VU.b : z === 'bloc' ? !!VU.o : z === 'planque' ? !!VU.p || lieuDe(P.zone) !== 'planque' : true;
/** je change de côté : rien ne bouge, seules les règles changent */
export function changerDeCote(z) {
  if (P.zone === z) return; const av = P.zone; P.zone = z; gelerSucces(z === 'planque' ? 0 : 1); G.grav = z === 'bac' ? lunaire() : 0; Son.ambiance(z); G.peur = 0;
  if (z === 'bac' && !dit) { dit = 1; message('SANDBOX. Tout droit, le poste de commande : les monstres et les armes. Derrière la porte, personne ne te touche. À gauche, la porte blanche : la salle d\'opération.', 8); }
  if (z === 'bloc') { P.vel.y = Math.min(P.vel.y, 0); if (!ditB) { ditB = 1; message('SALLE D\'OPÉRATION. Choisis un élément sur le poste, POSER, puis FIXER LE CORPS si tu veux couper et étire. Le règlement est au mur.', 8); } } else if (av === 'bloc' && LB.sale) message('Règle 5 : on nettoie avant de sortir.', 3);
}
/** ce qu'on aperçoit par les hublots quand l'autre côté n'est pas dessiné : une image, une seule surface de chaque côté */
function batirFonds() {
  fonds = []; const m = (c, x, a) => { const q = new T.Mesh(new T.PlaneGeometry(PORTE.l * 2, 2.55), new T.MeshBasicMaterial({ color: c, fog: false })); q.position.set(x, 1.275, PORTE.z); q.rotation.y = a; q.visible = false; q.matrixAutoUpdate = false; q.updateMatrix(); S.add(q); fonds.push(q); return q; };
  const a = m('#241f19', PORTE.x - .34, Math.PI / 2); m('#1a120b', PORTE.x + .34, -Math.PI / 2); tex('sasvue.webp', true).then(t => { a.material.map = t; a.material.color.set('#8a8a8a'); a.material.needsUpdate = true; const u = a.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, 1 - u.getY(i)); }).catch(() => { });
}
/** la même chose pour la porte de la salle d'opération : une lueur blanche d'un côté, la pénombre de l'autre */
let fondB = null; function batirFondB() { const m = (c0, c1, z, a) => { const g = new T.PlaneGeometry(BLOC.l * 2, 2.55), k = new Float32Array(12); new T.Color(c0).toArray(k, 0); new T.Color(c0).toArray(k, 3); new T.Color(c1).toArray(k, 6); new T.Color(c1).toArray(k, 9); g.setAttribute('color', new T.BufferAttribute(k, 3)); const q = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, fog: false })); q.position.set(BLOC.x, 1.275, z); q.rotation.y = a; q.visible = false; q.matrixAutoUpdate = false; q.updateMatrix(); S.add(q); return q; }; fondB = [m('#dbe8e8', '#8fa3a4', BLOC.z + .34, Math.PI), m('#1b1f23', '#3a3a38', BLOC.z - .34, 0)]; }
/** les objets répétés de la planque, rangés par endroit : ceux d'une pièce qu'on ne voit pas ne coûtent rien */
function ranger() {
  lots = { vote: [], anneau: [] }; for (const m of NIVEAUX.planque.groupe.children) { const a = m.geometry?.attributes?.iP; if (!a) continue; let v = 1, r = 1; for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i); if (z > 5.2) v = 0; if (z < 14.4 || x > -1.3) r = 0; } if (v) lots.vote.push(m); else if (r) lots.anneau.push(m); }
}
/** la salle de vote et ses panneaux se voient-ils d'ici ? pas depuis le bras de la sandbox, ni depuis la salle de l'anneau */
export const voitVote = () => !!VU.p && !(P.tete.p.x < -1.7 && P.tete.p.z > 5.3), voitAnneau = () => !!fondOuvert() && P.zone === 'planque' && P.tete.p.z > 11 && P.tete.p.x < 1.5 && !(P.tete.p.x < -1.7 && P.tete.p.z < 14.2);
export function majPassage() {
  if (lieuDe(P.zone) !== 'planque') { VU.b = VU.p = VU.o = 0; if (fonds) fonds[0].visible = fonds[1].visible = false; if (fondB) fondB[0].visible = fondB[1].visible = false; if (NIVEAUX.bloc) NIVEAUX.bloc.groupe.visible = false; return; } const t = P.tete.p, pret = bacPret() && !noirOuvert();
  /* tenu par un monstre contre la porte, on reste de son côté */
  const bl = blocPret(), chez = P.zone === 'bloc'; if (!P.tenu && G.ph === 'planque') changerDeCote(pret && t.x < PORTE.x + (P.zone === 'planque' ? -.12 : .12) ? bl && t.z > BLOC.z + (chez ? -.12 : .12) && t.x > BLOC.x0 - .2 ? 'bloc' : 'bac' : 'planque');
  const bac = P.zone === 'bac', bloc = P.zone === 'bloc', dO = d_.set(BLOC.x - t.x, 1.25 - t.y, BLOC.z - t.z).length(), viseO = dO < 1.5 || Math.acos(clamp(d_.dot(f_.set(0, 0, -1).applyQuaternion(P.tete.q)) / dO, -1, 1)) < 1.02 + Math.atan(1.5 / dO), presO = dO < 4.6 || entrouverteB(), d = d_.set(PORTE.x - t.x, 1.25 - t.y, PORTE.z - t.z).length(), vise = d < 1.6 || Math.acos(clamp(d_.dot(f_.set(0, 0, -1).applyQuaternion(P.tete.q)) / d, -1, 1)) < 1.02 + Math.atan(1.6 / d), pres = d < 5.5 || entrouverte(), bras = t.z > 10.6 && t.z < 15.1 && t.x < 1.6;
  VU.o = bl && (bloc || bac && viseO && presO) ? 1 : 0; /* la sandbox est une seule carte avec la salle de vote : toujours dessinée, rien n'apparaît en marchant (sauf porte fermée de la salle d'opération) */ VU.b = pret && (!bloc || viseO && presO) ? 1 : 0; VU.p = bloc ? 0 : !bac || vise && pres && d < 36 ? 1 : 0; NIVEAUX.planque.groupe.visible = !!VU.p; if (NIVEAUX.bac) NIVEAUX.bac.groupe.visible = !!VU.b; if (NIVEAUX.bloc) NIVEAUX.bloc.groupe.visible = !!VU.o; if (!fondB) batirFondB(); fondB[0].visible = !!VU.b && !VU.o; fondB[1].visible = bloc && !VU.b;
  if (!fonds) batirFonds(); fonds[0].visible = !bac && bras && !VU.b && !noirOuvert(); fonds[1].visible = (bac || bloc) && !VU.p; if (!lots) ranger(); { const v = voitVote(), a = voitAnneau(); for (const m of lots.vote) m.visible = v; for (const m of lots.anneau) m.visible = a; }
  /* la brume du couloir s'éclaircit en approchant de la porte */
  const k = bac || bloc || bras && t.x < 0 ? clamp((-6.5 - t.x) / 7, 0, 1) : 0, e = k * k * (3 - 2 * k); BRUME.density = .03 + (.006 - .03) * e; BRUME.color.copy(C0).lerp(C1, e); /* dans la salle blanche, l'air est clair */ const u = bl && (bloc || bac && Math.abs(t.x - BLOC.x) < 1.6) ? clamp((t.z - BLOC.z + 1) / 2, 0, 1) : 0; if (u) { BRUME.density += (.0015 - BRUME.density) * u; BRUME.color.lerp(C2, u); }
}
/** remet la visite à zéro quand on quitte la planque */
export const oublierPassage = () => { VU.b = VU.p = VU.o = 0; gelerSucces(0); };
