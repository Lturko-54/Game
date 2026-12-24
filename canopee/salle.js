// Hard Monkey — la grande salle au bout du tunnel : parcours chronométré, mannequins d'entraînement, armes, tableau du groupe
import * as T from './lib/three.module.js';
import * as Son from './son.js';
import { N, hote } from './reseau.js';
import { NIVEAUX } from './niveau.js';
import { aller, lieu, boite } from './monde.js';
import { SKINS } from './skins.js';
import { batirPortes, majPortes } from './portes.js';
import { evt, dessinerSucces, ACC, accLibres, total } from './succes.js';
import { COULEURS, ARMES } from './persos.js';
import { creerZ, simuler } from './zombis.js';
import { P, G, H, S, OPT, memoriser, ZJ, temps, nb, emettre, message, vibrer, teleporter, pieds, Rendu, nomDe, autres, presents, prendreArme, armeDe, grenadesPlanque } from './jeu.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), al = (a, b) => a + (b - a) * Math.random(); let pts = null, rideau = null, fleche = null, texteF = null; const MAN = [];
/** à droite du rideau : la petite planque ; à gauche : la grande salle */
export const dansSalle = x => x < -8;
const PA = { e: 0, k: 0, t: 0, der: 0 }; const REC = {}; /* meilleurs temps du groupe : id -> secondes */
const lireRecord = () => { try { return +localStorage.canopeeParcours || 0; } catch (e) { return 0; } };
export function batirSalle({ ouvrirMur, bouton, cadre, gr, versSandbox }) {
  pts = NIVEAUX.planque.pts; if (!pts.parcours) return; PA.der = lireRecord();
  { const [x, h, z, l] = pts.rideau, av = lieu.v; aller('planque'); const p = boite(x, h / 2, z, .06, h / 2 + .02, l + .03, 0, { off: 1 }); aller(av); const c = document.createElement('canvas'); c.width = 16; c.height = 256; const q = c.getContext('2d'); for (let i = 0; i < 32; i++) { const g = q.createLinearGradient(0, i * 8, 0, i * 8 + 8); g.addColorStop(0, '#6d7274'); g.addColorStop(.5, '#4a4e50'); g.addColorStop(1, '#23272a'); q.fillStyle = g; q.fillRect(0, i * 8, 16, 8); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const m = new T.Mesh(new T.BoxGeometry(.05, h, l * 2), new T.MeshStandardMaterial({ map: t, metalness: .55, roughness: .55 })); m.position.set(x, h * 1.5, z); m.visible = false; gr.add(m); rideau = { p, m, h, k: 1 }; }
  /* le tableau du groupe, sur la tour */
  { const [x, y, z] = pts.tableau; ouvrirMur(x + .02, z, Math.PI / 2); bouton('tableau', 0, 0, y, 3.7, 2.3, dessinerTableau); }
  /* le râtelier : on touche une arme, elle vient en main */
  ouvrirMur(-19.7, 2.5 + .06, 0); for (const [k, x] of pts.armes) bouton('arme', k, x + 19.7, 1.44, k === 'carabine' ? 1.36 : 1.08, 1.4, (c, w, h, a, sur) => { if (a || sur) { c.lineWidth = 10; c.strokeStyle = a ? '#ffcf7a' : 'rgba(244,230,200,.75)'; c.beginPath(); c.roundRect(8, 8, w - 16, h - 78, 18); c.stroke(); } c.fillStyle = a ? '#a8501a' : 'rgba(20,14,10,.92)'; c.beginPath(); c.roundRect(6, h - 62, w - 12, 56, 14); c.fill(); c.textAlign = 'center'; c.fillStyle = '#fff3da'; c.font = '700 32px system-ui,sans-serif'; c.fillText(ARMES[k].nom, w / 2, h - 23, w - 24); });
  /* le tableau des succès, près des armes, et l'accessoire qu'on a gagné */
  ouvrirMur(-11.05, 2.5 + .06, 0); bouton('succes', 0, 0, 2.77, 4.9, 3.66, dessinerSucces); bouton('acc', 0, 0, .64, 4.9, .46, (c, w, h, a, sur) => { cadre(c, w, h, sur ? '#4a3a2a' : 'rgba(20,14,10,.92)', '#ffcf7a'); const l = accLibres(), q = ACC.find(o => o[0] === (OPT.acc || '')) || ACC[0], s = ACC[l.length]; c.textAlign = 'center'; c.fillStyle = '#fff3da'; c.font = '700 40px system-ui,sans-serif'; c.fillText(l.length > 1 ? `Accessoire : ${q[1]} (touche pour changer)` : `Accessoire : ${s[1]} à ${s[2]} succès`, w / 2, 58); if (l.length > 1 && s) { c.fillStyle = '#c9b590'; c.font = '500 26px system-ui,sans-serif'; c.fillText(`Prochain : ${s[1]}, à ${s[2]} succès · tu en as ${total()}`, w / 2, 98); } });
  /* l'entrée de la sandbox, à côté du couloir : deux battants, le sas derrière, et son enseigne au-dessus. Pousser la porte et entrer, ou viser l'enseigne, c'est pareil */
  batirPortes(gr, { entrer: versSandbox }).catch(e => console.error(e)); ouvrirMur(-8.33, 7.6, -Math.PI / 2); bouton('versbac', 0, 0, 3.32, 3.3, 1.3, (c, w, h, a, sur) => { c.fillStyle = '#14171a'; c.fillRect(0, 0, w, h); c.save(); c.beginPath(); c.rect(0, 0, w, 46); c.rect(0, h - 46, w, 46); c.clip(); c.fillStyle = '#e2a41e'; c.fillRect(0, 0, w, h); c.fillStyle = '#15130f'; for (let x = -h; x < w + h; x += 92) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + 46, h); c.lineTo(x + 46 + h, 0); c.lineTo(x + h, 0); c.fill(); } c.restore(); c.textAlign = 'center'; c.fillStyle = '#ffb52a'; c.font = '700 132px Oswald,system-ui,sans-serif'; c.fillText('SANDBOX', w / 2, 174); c.fillStyle = '#f4e6c8'; c.font = '600 36px system-ui,sans-serif'; c.fillText('Monstres au bouton, arène, pièges, sauts', w / 2, 226, w - 60); c.fillStyle = sur ? '#9dffc4' : '#7dffb8'; c.font = '700 34px system-ui,sans-serif'; c.fillText('Pousse la porte et entre', w / 2, 272, w - 60); });
  /* la flèche qui montre la prochaine étape du parcours */
  fleche = new T.Mesh(new T.ConeGeometry(.16, .42, 4).rotateX(Math.PI), new T.MeshBasicMaterial({ color: '#7dffb8', fog: false, transparent: true, opacity: .92 })); fleche.visible = false; gr.add(fleche); G.rec = REC;
}
const lignes = () => [N.moi, ...presents().map(a => a.id)].sort((a, b) => a - b).map(i => { const a = autres.get(i), moi = i === N.moi; return { i, n: moi ? nomDe(i) + ' (toi)' : nomDe(i), s: moi ? P.skinT ?? 0 : a?.skin || 0, v: moi ? P.vipT : a?.vip, r: REC[i] || 0, e: moi ? '' : a?.absent ? 'en pause' : a?.zone !== 'planque' ? 'en jeu' : '' }; });
export const cleTableau = () => JSON.stringify(lignes()) + N.code + N.seul + PA.der;
const sec = t => t.toFixed(1).replace('.', ',') + ' s';
function dessinerTableau(c, w, h) {
  c.fillStyle = 'rgba(12,9,6,.95)'; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, 26); c.fill(); c.lineWidth = 8; c.strokeStyle = '#6b4a2a'; c.stroke(); c.textAlign = 'left'; c.fillStyle = '#ffcf7a'; c.font = '700 54px Georgia,serif'; c.fillText('Le groupe', 40, 74); c.textAlign = 'right'; c.fillStyle = '#e9dcc0'; c.font = '700 38px system-ui,sans-serif'; c.fillText(N.seul ? 'partie seule' : 'code ' + N.code, w - 40, 70);
  const L = lignes(), m = L.filter(l => l.r).sort((a, b) => a.r - b.r)[0]; for (let k = 0; k < 4; k++) { const l = L[k], y = 106 + k * 104; c.fillStyle = l ? 'rgba(74,52,30,.75)' : 'rgba(40,30,20,.45)'; c.beginPath(); c.roundRect(28, y, w - 56, 90, 18); c.fill(); if (!l) { c.textAlign = 'left'; c.fillStyle = '#8d8069'; c.font = 'italic 500 34px system-ui,sans-serif'; c.fillText('place libre', 122, y + 57); continue; } const q = SKINS[l.s] || SKINS[0], col = n => '#' + (n ?? 0x5e3a22).toString(16).padStart(6, '0'); c.fillStyle = col(q.poil); c.beginPath(); c.arc(76, y + 45, 32, 0, 7); c.fill(); c.lineWidth = 5; c.strokeStyle = '#' + new T.Color(COULEURS[l.i % 4]).multiplyScalar(2.2).getHexString(); c.stroke(); c.fillStyle = col(q.motif === 4 ? q.poil2 : q.peau ?? 0x4a2c1c); c.beginPath(); c.ellipse(76, y + 51, 17, 20, 0, 0, 7); c.fill();
    c.textAlign = 'left'; c.fillStyle = '#fff3da'; c.font = '700 42px system-ui,sans-serif'; c.fillText(l.n, 126, y + 59, 400); const L1 = Math.min(400, c.measureText(l.n).width); if (l.v) { const x = 146 + L1, Y = y + 58; c.fillStyle = '#ffd23a'; c.beginPath(); c.moveTo(x, Y); c.lineTo(x - 4, Y - 30); c.lineTo(x + 12, Y - 16); c.lineTo(x + 24, Y - 36); c.lineTo(x + 36, Y - 16); c.lineTo(x + 52, Y - 30); c.lineTo(x + 48, Y); c.fill(); } c.textAlign = 'right'; c.fillStyle = l.e ? '#ffb07a' : l.r ? l === m ? '#7dffb8' : '#e9dcc0' : '#8d8069'; c.font = '700 38px system-ui,sans-serif'; c.fillText(l.e || (l.r ? (l === m ? '★ ' : '') + sec(l.r) : 'parcours à faire'), w - 52, y + 58); }
  c.textAlign = 'center'; c.fillStyle = '#c9b590'; c.font = '500 32px system-ui,sans-serif'; c.fillText(PA.der ? `Ton record : ${sec(PA.der)}` : 'Pars du disque vert, finis par la cloche', w / 2, h - 34);
}
export function presserArme(b, h) { const o = armeDe(h); prendreArme(o === b.v ? null : b.v, h); vibrer(h, .6, 60); Son.jouer(o === b.v ? 'prise' : 'recharge', b.m.getWorldPosition(V())); }
export function presserAcc() { const l = accLibres(); if (l.length < 2) { message(`Il faut ${ACC[1][2]} succès pour gagner le premier accessoire.`, 3); return; } OPT.acc = l[(Math.max(0, l.indexOf(OPT.acc || '')) + 1) % l.length]; memoriser(); message(`Accessoire : ${ACC.find(a => a[0] === OPT.acc)[1]}`, 2.5); }
export const armeTenue = k => H.some(h => armeDe(h) === k);
/** fermé pendant l'histoire : les zombies arrivent par là */
function majRideau(dt) { const ouvert = G.ph === 'planque' || G.ph === 'attente'; rideau.p.off = ouvert ? 1 : 0; if (!ouvert && dansSalle(P.tete.p.x + .5) && P.zone === 'planque') { const p = pts.departs[N.moi % 4]; teleporter(p[0], p[2], 0, 1.4); } const c = ouvert ? 1 : 0, a = rideau.k; rideau.k += Math.max(-dt * 1.6, Math.min(dt * 1.6, c - rideau.k)); rideau.m.visible = rideau.k < .98; rideau.m.position.y = rideau.h * (.5 + rideau.k); if (a === 1 && rideau.k < 1) Son.jouer('levier', rideau.m.position); }
/** l'hôte fait tenir les mannequins debout, seulement quand quelqu'un est dans la salle */
function majMannequins(dt) {
  if (!N.hote) return; const la = [P.zone === 'planque' ? P.tete.p : null, ...[...autres.values()].filter(a => a.zone === 'planque').map(a => a.tete.p)].some(p => p && p.x < -6); G.manT = la ? 12 : (G.manT || 0) - dt; if (G.manT < 0) { if (MAN.length) { for (const m of MAN) m.z && ZJ.delete(m.z.id); MAN.length = 0; } return; }
  if (!MAN.length) pts.mannequins.forEach((q, i) => MAN.push({ z: null, t: i * .5 })); MAN.forEach((m, i) => { if (m.z && ZJ.get(m.z.id) === m.z && m.z.et !== 'x') return; m.z = null; if ((m.t -= dt) > 0) return; m.t = 3.5; P.zoneH = 'planque'; const [x, z] = pts.mannequins[i]; m.z = creerZ(['marcheur', 'marcheur', 'blinde', 'coureur'][i], x, .05, z, Math.PI / 2, ZJ, { et: 'l', leve: 'levV', lt: 2.6, terre: 1, mann: [x, z, Math.PI / 2], zone: 'planque' }); }); simuler(ZJ, 'planque', dt);
}
function majTrampoline() { const [x, y, z, r] = pts.trampoline, t = P.tete.p, d = Math.hypot(t.x - x, t.z - z); if (d < r && pieds() < y + .16 && P.vel.y < .6 && temps > (P.traT || 0)) { P.traT = temps + .3; P.vel.y = 8.4; P.sol = false; Son.jouer('saut'); Son.jouer('tend', V(x, y, z)); vibrer(H[0], .8, 90); vibrer(H[1], .8, 90); } }
/** disque vert, quatre étapes dans l'ordre, puis la cloche */
function majParcours(dt) {
  const Q = pts.parcours, t = P.tete.p, y = pieds(), d = Math.hypot(t.x - Q.depart[0], t.z - Q.depart[2]), xr = Rendu.xr.isPresenting, C = V(...Q.cloche); fleche.visible = true; let but = null;
  if (d < Q.depart[3] && y < .4) { if (PA.e !== 1) { PA.e = 1; PA.k = 0; PA.t = 0; message('Prêt ? Le chrono part quand tu quittes le disque.', 2.5); Son.jouer('tic', null); } } else if (PA.e === 1) { PA.e = 2; PA.t = 0; Son.jouer('tic2', null); }
  const sonne = H.some(h => h.ext.distanceTo(C) < .42 && (h.vCl = h.v.length()) > .3) || !xr && t.distanceTo(C) < .95; if (sonne && temps > (PA.cT || 0)) { PA.cT = temps + 1; hote({ k: 'gong' }); vibrer(H[1], 1, 160); if (PA.e === 2 && PA.k >= Q.etapes.length) { const s = PA.t; if (s < 45) evt('agile'); PA.e = 0; const mieux = !PA.der || s < PA.der; if (mieux) { PA.der = s; try { localStorage.canopeeParcours = s.toFixed(2); } catch (e) { } } message(`Parcours fini en ${sec(s)}${mieux ? ' : ton record !' : ''}`, 5); Son.jouer('gagne'); hote({ k: 'parc', t: Math.round(s * 100) / 100 }); } else if (PA.e === 2) message('Il manque une étape : suis la flèche.', 2.5); }
  if (PA.e === 2) { PA.t += dt; const q = Q.etapes[PA.k]; if (q && Math.hypot(t.x - q[0], t.z - q[2]) < q[3] && y > q[1] - .4 && y < q[1] + 1.6) { PA.k++; Son.jouer('argent'); vibrer(H[0], .5, 60); vibrer(H[1], .5, 60); } if (PA.t > 240) PA.e = 0; but = q ? V(q[0], q[1] + 1.5, q[2]) : C.clone().add(V(0, 1, 0)); } else but = V(Q.depart[0], 1.9, Q.depart[2]);
  fleche.position.copy(but); fleche.position.y += .1 * Math.sin(temps * 4); fleche.rotation.y = temps * 2; fleche.visible = PA.e !== 1;
}
/** ce que l'objectif affiche dans la salle */
export const texteSalle = () => PA.e === 2 ? `Parcours : ${sec(PA.t)} · ${PA.k < 4 ? `étape ${PA.k + 1}/5` : 'fais sonner la cloche !'}` : PA.e === 1 ? 'Parcours : quitte le disque pour partir' : 'Entraînement : prends une arme au mur, ou va sur le disque vert';
export function msgSalle(m, de) {
  if (m.k === 'gong') { if (N.hote) emettre({ k: 'gong2' }); return true; } if (m.k === 'gong2') { if (P.zone === 'planque') Son.jouer('gong', V(...pts.parcours.cloche)); return true; }
  if (m.k === 'parc') { if (N.hote && m.t > 5) emettre({ k: 'parc2', a: de, t: m.t }); return true; } if (m.k === 'parc2') { const av = REC[m.a]; if (!av || m.t < av) REC[m.a] = m.t; if (m.a !== N.moi) message(`${nomDe(m.a)} finit le parcours en ${sec(m.t)}`, 4); return true; }
  if (m.k === 'recs') { Object.assign(REC, m.l); return true; } return false;
}
/** l'hôte redonne les temps à ceux qui arrivent ; les places libérées sont vidées */
export function presenceSalle(ids) { for (const k in REC) if (!ids.includes(+k)) delete REC[k]; if (N.hote && Object.keys(REC).length) emettre({ k: 'recs', l: { ...REC } }); }
export function majSalle(dt) { if (!rideau) return; majRideau(dt); majPortes(dt); if (G.ph !== 'planque') { if (MAN.length) MAN.length = 0; fleche.visible = false; return; } majMannequins(dt); if (P.zone !== 'planque') return; if (dansSalle(P.tete.p.x)) { majTrampoline(); majParcours(dt); grenadesPlanque(dt); } else { fleche.visible = false; if (PA.e === 1) PA.e = 0; } }
