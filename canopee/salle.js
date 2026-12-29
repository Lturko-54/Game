// Hard Monkey — ce qu'on fait dans la sandbox en dehors des monstres : parcours chronométré, mannequins, armurerie, tableau du groupe, succès ; et le rideau qui ferme le couloir
import * as T from './lib/three.module.js';
import * as Son from './son.js';
import { N, hote } from './reseau.js';
import { NIVEAUX } from './niveau.js';
import { aller, lieu, boite, PORTE, lieuDe } from './monde.js';
import { SKINS } from './skins.js';
import { batirPortes, majPortes } from './portes.js';
import { evt, dessinerSucces, ACC, accLibres, total } from './succes.js';
import { COULEURS, ARMES } from './persos.js';
import { creerZ } from './zombis.js';
import { BA, bacPret, compteZ } from './bac.js';
import { voitBac } from './passage.js';
import { majNoirceur } from './noirceur.js';
import { P, G, H, S, OPT, memoriser, ZJ, temps, nb, emettre, message, vibrer, teleporter, pieds, Rendu, nomDe, autres, presents, prendreArme, armeDe } from './jeu.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), al = (a, b) => a + (b - a) * Math.random(); let pts = null, rideau = null, fleche = null, outils = null, GA = null; const MAN = [];
/** de l'autre côté de la porte */
export const dansSalle = x => x < PORTE.x;
const PA = { e: 0, k: 0, t: 0, der: 0 }; const REC = {}; /* meilleurs temps du groupe : id -> secondes */
const lireRecord = () => { try { return +localStorage.hmParcours2 || 0; } catch (e) { return 0; } };
/** le rideau du fond du couloir, peint en porte blindée : tôles rivetées, renforts, voyant rouge, bande de danger */
function porteBlindee() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 640; const q = c.getContext('2d');
  const g = q.createLinearGradient(0, 0, 512, 640); g.addColorStop(0, '#565b58'); g.addColorStop(.5, '#3a3f3d'); g.addColorStop(1, '#252927'); q.fillStyle = g; q.fillRect(0, 0, 512, 640);
  for (let i = 0; i < 2600; i++) { q.fillStyle = Math.random() < .5 ? 'rgba(120,70,35,.16)' : 'rgba(0,0,0,.14)'; const r = 1 + Math.random() * 5; q.fillRect(Math.random() * 512, 640 - Math.random() ** 2 * 640, r, r * 2.2); }
  const rivet = (x, y) => { q.fillStyle = '#171a19'; q.beginPath(); q.arc(x + 2, y + 2, 7, 0, 7); q.fill(); q.fillStyle = '#8b928e'; q.beginPath(); q.arc(x, y, 6, 0, 7); q.fill(); };
  for (const y of [20, 210, 410]) { q.fillStyle = '#2c312f'; q.fillRect(0, y - 16, 512, 34); q.fillStyle = 'rgba(255,255,255,.14)'; q.fillRect(0, y - 16, 512, 3); for (let x = 24; x < 512; x += 58) rivet(x, y); }
  for (const x of [16, 256, 496]) { q.fillStyle = 'rgba(10,12,11,.75)'; q.fillRect(x - 3, 0, 6, 640); for (let y = 60; y < 560; y += 64) { rivet(x - 14, y); if (x < 490) rivet(x + 14, y); } }
  q.fillStyle = '#c9a227'; q.fillRect(0, 560, 512, 60); q.fillStyle = '#1b1a16'; for (let x = -60; x < 512; x += 80) { q.beginPath(); q.moveTo(x, 620); q.lineTo(x + 40, 620); q.lineTo(x + 100, 560); q.lineTo(x + 60, 560); q.fill(); }
  q.fillStyle = '#14100e'; q.fillRect(150, 280, 212, 74); q.fillStyle = '#d9d2c0'; q.font = '700 34px system-ui,sans-serif'; q.textAlign = 'center'; q.fillText('ZONE FERMÉE', 256, 329);
  const l = q.createRadialGradient(256, 130, 2, 256, 130, 46); l.addColorStop(0, '#fff0e8'); l.addColorStop(.25, '#ff4a2a'); l.addColorStop(1, 'rgba(255,40,20,0)'); q.fillStyle = l; q.fillRect(200, 74, 112, 112);
  return c;
}
/** à la planque : le rideau du couloir et la porte battante. L'aile elle-même arrive avec la sandbox */
export function batirSalle(o) {
  outils = o; PA.der = lireRecord(); batirPortes(S).catch(e => console.error(e));
  { const [x, h, z, l] = NIVEAUX.planque.pts.rideau, av = lieu.v; aller('planque'); const p = boite(x, h / 2, z, .06, h / 2 + .02, l + .03, 0, { off: 0 }); aller(av); const c = porteBlindee(); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const m = new T.Mesh(new T.BoxGeometry(.05, h, l * 2), new T.MeshStandardMaterial({ map: t, metalness: .55, roughness: .55 })); m.position.set(x, h * .5, z); S.add(m); rideau = { p, m, h, k: 0 }; }
}
export function batirAile(q_) {
  if (pts || !outils) return; pts = q_; const { ouvrirMur, bouton, cadre } = outils, gr = GA = new T.Group(); S.add(GA);
  /* le tableau du groupe et de ses temps, à côté du départ du parcours */
  { const [x, y, z, a] = pts.tableau; ouvrirMur(x, z, a, gr); bouton('tableau', 0, 0, y, 3.7, 2.3, dessinerTableau); }
  /* l'armurerie, derrière le pupitre : on touche une arme, elle vient en main */
  ouvrirMur(...pts.ratelier, gr); for (const [k, x, y] of pts.armesR) { const b = bouton('arme', k, x, y - .13, ['carabine', 'pompe'].includes(k) ? 1.34 : 1.12, 1.4, (c, w, h, a, sur) => { if (a || sur) { c.lineWidth = 10; c.strokeStyle = a ? '#ffcf7a' : 'rgba(244,230,200,.75)'; c.beginPath(); c.roundRect(8, 8, w - 16, h - 78, 18); c.stroke(); } c.fillStyle = a ? '#a8501a' : 'rgba(20,14,10,.92)'; c.beginPath(); c.roundRect(6, h - 62, w - 12, 56, 14); c.fill(); c.textAlign = 'center'; c.fillStyle = '#fff3da'; c.font = '700 32px system-ui,sans-serif'; c.fillText(ARMES[k].nom, w / 2, h - 23, w - 24); }); /* le fusil à pompe n'a pas de fichier de modèle : le même qu'en main est accroché ici */ if (k === 'pompe' && ARMES.pompe.m) { const g = ARMES.pompe.m.clone(), a = new T.Group(); g.visible = true; g.traverse(o => { o.visible = true; o.layers.set(0); o.frustumCulled = false; if (o.isMesh) { const c = o.material; o.material = new T.MeshBasicMaterial({ map: c.map || null, color: c.color.clone().multiplyScalar(c.map ? 1.1 : .55), fog: false }); } }); g.rotation.y = -Math.PI / 2; g.position.set(-.16, .10, .10); a.add(g); b.m.updateWorldMatrix(true, false); b.m.matrixWorld.decompose(a.position, a.quaternion, a.scale); a.scale.setScalar(1); gr.add(a); } }
  /* le tableau des défis et des succès, au coin repos, et l'accessoire qu'on a gagné */
  const petit = (b, k) => { b.m.scale.setScalar(k); b.L *= k; b.l *= k; };
  ouvrirMur(...pts.trophees, gr); petit(bouton('succes', 0, 0, 2.3, 4.9, 3.66, dessinerSucces), .8); petit(bouton('acc', 0, 0, .58, 4.9, .46, (c, w, h, a, sur) => { cadre(c, w, h, sur ? '#4a3a2a' : 'rgba(20,14,10,.92)', '#ffcf7a'); const l = accLibres(), q = ACC.find(o => o[0] === (OPT.acc || '')) || ACC[0], s = ACC[l.length]; c.textAlign = 'center'; c.fillStyle = '#fff3da'; c.font = '700 40px system-ui,sans-serif'; c.fillText(l.length > 1 ? `Accessoire : ${q[1]} (touche pour changer)` : `Accessoire : ${s[1]} à ${s[2]} succès`, w / 2, 58); if (l.length > 1 && s) { c.fillStyle = '#c9b590'; c.font = '500 26px system-ui,sans-serif'; c.fillText(`Prochain : ${s[1]}, à ${s[2]} succès · tu en as ${total()}`, w / 2, 98); } }), .8);
  /* la flèche qui montre la prochaine étape du parcours */
  fleche = new T.Mesh(new T.ConeGeometry(.16, .42, 4).rotateX(Math.PI), new T.MeshBasicMaterial({ color: '#7dffb8', fog: false, transparent: true, opacity: .92 })); fleche.visible = false; gr.add(fleche); G.rec = REC;
}
const lignes = () => [N.moi, ...presents().map(a => a.id)].sort((a, b) => a - b).map(i => { const a = autres.get(i), moi = i === N.moi; return { i, n: moi ? nomDe(i) + ' (toi)' : nomDe(i), s: moi ? P.skinT ?? 0 : a?.skin || 0, v: moi ? P.vipT : a?.vip, r: REC[i] || 0, e: moi ? '' : a?.absent ? 'en pause' : lieuDe(a?.zone) !== 'planque' ? 'en jeu' : '' }; });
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
/** baissé pendant l'histoire (les zombies arrivent par là) et tant que la sandbox se prépare */
/** chapitre 1 : la porte se lève un peu avant les premiers morts, et retombe quand ils sont finis */
let noirT = 0; function versNoir(dt) { if (G.ph !== 'salon1' || !G.ens || !G.arme) { noirT = 0; return false; } noirT += dt; if (noirT < 22) for (const z of ZJ.values()) if (z.zone === 'planque' && z.et !== 'x') { noirT = 22; break; } return noirT >= 22; }
function majRideau(dt) { const ouvert = G.ph === 'planque' && bacPret(), noir = versNoir(dt); rideau.p.off = ouvert ? 1 : 0; if (!ouvert && G.ph === 'planque' && P.tete.p.x < -7.5 && Math.abs(P.tete.p.z - PORTE.z) < 1.3 && temps > (rideau.mT || 0)) { rideau.mT = temps + 7; message(BA.rate ? 'La sandbox n\'a pas pu être chargée. Recharge la page pour réessayer.' : 'La sandbox finit de se préparer : le rideau se lève dans un instant.', 4); } if (!ouvert && lieuDe(P.zone) === 'planque' && (dansSalle(P.tete.p.x) || dansSalle(P.tete.p.x - .5) && Math.abs(P.tete.p.z - PORTE.z) < 1.3)) { const p = NIVEAUX.planque.pts.departs[N.moi % 4]; P.zone = 'planque'; teleporter(p[0], p[2], 0, 1.4); } const c = ouvert || noir ? 1 : 0, a = rideau.k; majNoirceur(S, dt, noir, rideau.k > 0 && !ouvert, lieuDe(P.zone) === 'planque'); rideau.k += Math.max(-dt * 1.6, Math.min(dt * 1.6, c - rideau.k)); rideau.m.visible = lieuDe(P.zone) === 'planque' && rideau.k < .98 && (P.tete.p.z > 10.6 || dansSalle(P.tete.p.x)); /* toutes les cartes partagent le même repère : ailleurs qu'à la planque, il se verrait au milieu du décor */ rideau.m.position.y = rideau.h * (.5 + rideau.k); if (a !== rideau.k && (a === 0 || a === 1)) Son.jouer('levier', rideau.m.position); }
/** l'hôte tient quatre mannequins debout quand quelqu'un s'entraîne ; ils laissent la place dès qu'il y a foule */
function majMannequins(dt) {
  if (!N.hote || !pts) return; const C = pts.mannequins, X = C.reduce((s, q) => s + q[0], 0) / 4, Z = C.reduce((s, q) => s + q[1], 0) / 4, la = compteZ() <= 12 && [P.zone === 'bac' ? P.tete.p : null, ...presents().filter(a => a.zone === 'bac').map(a => a.tete.p)].some(p => p && Math.hypot(p.x - X, p.z - Z) < 13); G.manT = la ? 12 : compteZ() > 12 ? -1 : (G.manT || 0) - dt; if (G.manT < 0) { if (MAN.length) { for (const m of MAN) m.z && ZJ.delete(m.z.id); MAN.length = 0; } return; }
  if (!MAN.length) C.forEach((q, i) => MAN.push({ z: null, t: i * .5 })); MAN.forEach((m, i) => { if (m.z && ZJ.get(m.z.id) === m.z && m.z.et !== 'x') return; m.z = null; if ((m.t -= dt) > 0) return; m.t = 3.5; P.zoneH = 'bac'; const [x, z, a] = C[i]; m.z = creerZ(['marcheur', 'marcheur', 'blinde', 'coureur'][i], x, .05, z, a, ZJ, { et: 'l', leve: 'levV', lt: 2.6, terre: 1, mann: [x, z, a], dum: 1, zone: 'bac' }); });
}
/** disque vert, quatre étapes dans l'ordre, puis la cloche */
function majParcours(dt) {
  const Q = pts.parcours, t = P.tete.p, y = pieds(), d = Math.hypot(t.x - Q.depart[0], t.z - Q.depart[2]), xr = Rendu.xr.isPresenting, C = V(...Q.cloche); fleche.visible = true; let but = null;
  if (d < Q.depart[3] && y < .4) { if (PA.e !== 1) { PA.e = 1; PA.k = 0; PA.t = 0; message('Prêt ? Le chrono part quand tu quittes le disque.', 2.5); Son.jouer('tic', null); } } else if (PA.e === 1) { PA.e = 2; PA.t = 0; Son.jouer('tic2', null); }
  const sonne = H.some(h => h.ext.distanceTo(C) < .42 && (h.vCl = h.v.length()) > .3) || !xr && t.distanceTo(C) < .95; if (sonne && temps > (PA.cT || 0)) { PA.cT = temps + 1; hote({ k: 'gong' }); vibrer(H[1], 1, 160); if (PA.e === 2 && PA.k >= Q.etapes.length) { const s = PA.t; if (s < 90) evt('agile', 1, { libre: 1 }); PA.e = 0; const mieux = !PA.der || s < PA.der; if (mieux) { PA.der = s; try { localStorage.hmParcours2 = s.toFixed(2); } catch (e) { } } message(`Parcours fini en ${sec(s)}${mieux ? ' : ton record !' : ''}`, 5); Son.jouer('gagne'); hote({ k: 'parc', t: Math.round(s * 100) / 100 }); } else if (PA.e === 2) message('Il manque une étape : suis la flèche.', 2.5); }
  if (PA.e === 2) { PA.t += dt; const q = Q.etapes[PA.k]; if (q && Math.hypot(t.x - q[0], t.z - q[2]) < q[3] && y > q[1] - .4 && y < q[1] + 1.6) { PA.k++; Son.jouer('argent'); vibrer(H[0], .5, 60); vibrer(H[1], .5, 60); } if (PA.t > 240) PA.e = 0; but = q ? V(q[0], q[1] + 1.5, q[2]) : C.clone().add(V(0, 1, 0)); } else but = V(Q.depart[0], 1.9, Q.depart[2]);
  fleche.position.copy(but); fleche.position.y += .1 * Math.sin(temps * 4); fleche.rotation.y = temps * 2; fleche.visible = PA.e === 2 || !PA.e && d < 26;
}
/** ce que l'objectif affiche pendant le parcours */
export const texteParcours = () => PA.e === 2 ? `Parcours : ${sec(PA.t)} · ${PA.k < 4 ? `étape ${PA.k + 1}/5` : 'fais sonner la cloche !'}` : PA.e === 1 ? 'Parcours : quitte le disque pour partir' : '';
export function msgSalle(m, de) {
  if (m.k === 'gong') { if (N.hote) emettre({ k: 'gong2' }); return true; } if (m.k === 'gong2') { if (pts && lieuDe(P.zone) === 'planque') Son.jouer('gong', V(...pts.parcours.cloche)); return true; }
  if (m.k === 'parc') { if (N.hote && m.t > 5) emettre({ k: 'parc2', a: de, t: m.t }); return true; } if (m.k === 'parc2') { const av = REC[m.a]; if (!av || m.t < av) REC[m.a] = m.t; if (m.a !== N.moi) message(`${nomDe(m.a)} finit le parcours en ${sec(m.t)}`, 4); return true; }
  if (m.k === 'recs') { Object.assign(REC, m.l); return true; } return false;
}
/** l'hôte redonne les temps à ceux qui arrivent ; les places libérées sont vidées */
export function presenceSalle(ids) { for (const k in REC) if (!ids.includes(+k)) delete REC[k]; if (N.hote && Object.keys(REC).length) emettre({ k: 'recs', l: { ...REC } }); }
/** de loin, ou de la salle de vote, ces panneaux ne coûtent rien */
const pres = m => { const p = m.parent.position; return Math.hypot(p.x - P.tete.p.x, p.z - P.tete.p.z); };
export function majSalle(dt) {
  if (!rideau) return; majRideau(dt); majPortes(dt); if (GA) GA.visible = voitBac(); if (G.ph !== 'planque') { if (MAN.length) MAN.length = 0; if (fleche) fleche.visible = false; return; }
  if (!pts || !bacPret()) return; majMannequins(dt); if (P.zone === 'bac') majParcours(dt); else { fleche.visible = false; if (PA.e) PA.e = 0; }
}
export const loinDuMur = b => pres(b.m) > (b.k === 'arme' ? 9 : 30);
