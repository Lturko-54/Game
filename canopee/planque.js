// Silverdread — la planque : tout le monde se retrouve ici, le mur du fond choisit le niveau et le jeu
import * as T from './lib/three.module.js';
import * as Son from './son.js';
import { N, hote } from './reseau.js';
import { tex } from './charge.js';
import { chargerNiveau, NIVEAUX } from './niveau.js';
import { chargerNav } from './nav.js';
import { DIFF } from './zombis.js';
import { JEUX, NOMN } from './chasse.js';
import { P, G, H, S, OPT, temps, nb, emettre, message, dire, vibrer, teleporter, objectifSet, Rendu, phase, nomDe, memoriser, maison } from './jeu.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), Z = -4.93; let gr = null, vues, vis; const BT = [], NIV = ['arene', 'couloirs', 'ecole', 'labo'];
export const choix = () => G.choix ||= { jeu: 'chabot', niveau: 'couloirs', d: OPT.diff };
const toile = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return { x: c.getContext('2d'), t, w, h }; };
function bouton(k, v, x, y, L, l, dessine) { const q = toile(Math.round(L * 260), Math.round(l * 260)), m = new T.Mesh(new T.PlaneGeometry(L, l), new T.MeshBasicMaterial({ map: q.t, transparent: true, toneMapped: false, fog: false })); m.position.set(x, y, Z + .02); gr.add(m); const b = { k, v, m, q, L, l, x, y, dessine, cle: '' }; BT.push(b); return b; }
const lisible = () => choix().jeu !== 'histoire' && choix().jeu !== 'survie';
export async function batirPlanque() {
  if (gr) return; gr = new T.Group(); gr.visible = false; S.add(gr); vues = await tex('vues.webp', true); vues.wrapS = vues.wrapT = T.ClampToEdgeWrapping;
  NIV.forEach((n, i) => { const x = -4.35 + i * 2.9, g = new T.PlaneGeometry(2.42, 1.3), u = g.attributes.uv; for (let k = 0; k < u.count; k++) u.setXY(k, (i % 2 + .004 + u.getX(k) * .992) / 2, (i < 2 ? 0 : .5) + (1 - u.getY(k)) * .5); const im = new T.Mesh(g, new T.MeshBasicMaterial({ map: vues, toneMapped: false, fog: false })); im.position.set(x, 2.18, Z + .012); gr.add(im); const b = bouton('niveau', n, x, 2.18, 2.6, 1.5, (c, w, h, act, sur) => { c.lineWidth = act ? 22 : 12; c.strokeStyle = act ? '#ffb43a' : sur ? '#f4e6c8' : '#3a2616'; c.strokeRect(12, 12, w - 24, h - 24); if (!lisible()) { c.fillStyle = 'rgba(10,8,6,.72)'; c.fillRect(22, 22, w - 44, h - 44); } c.fillStyle = 'rgba(12,9,6,.86)'; c.fillRect(22, h - 98, w - 44, 76); c.fillStyle = act ? '#ffcf7a' : '#f4e6c8'; c.font = '700 50px Georgia,serif'; c.textAlign = 'center'; c.fillText(NOMN[n], w / 2, h - 44); }); b.im = im; });
  Object.keys(JEUX).forEach((k, i) => bouton('jeu', k, -4.64 + i * 2.32, 1.12, 2.2, .46, (c, w, h, act, sur) => { c.fillStyle = act ? '#a8501a' : sur ? '#4a3a2a' : 'rgba(20,14,10,.92)'; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, 20); c.fill(); c.lineWidth = 5; c.strokeStyle = act ? '#ffcf7a' : '#6b4a2a'; c.stroke(); c.textAlign = 'center'; c.fillStyle = '#fff3da'; c.font = '700 40px system-ui,sans-serif'; c.fillText(JEUX[k][0], w / 2, 52); c.fillStyle = act ? '#ffe2b0' : '#c9b590'; c.font = '500 28px system-ui,sans-serif'; c.fillText(JEUX[k][1], w / 2, 94); }));
  bouton('diff', 0, -2.9, .58, 2.9, .42, (c, w, h, a, sur) => { c.fillStyle = sur ? '#4a3a2a' : 'rgba(20,14,10,.92)'; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, 20); c.fill(); c.strokeStyle = '#6b4a2a'; c.lineWidth = 5; c.stroke(); c.fillStyle = '#fff3da'; c.textAlign = 'center'; c.font = '600 42px system-ui,sans-serif'; c.fillText('Difficulté : ' + DIFF[choix().d].n, w / 2, 70); });
  bouton('go', 0, 1.6, .58, 4.6, .5, (c, w, h, a, sur) => { const p = G.depart > 0; c.fillStyle = p ? '#b0301a' : sur ? '#2f9a55' : '#1f7a40'; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, 26); c.fill(); c.strokeStyle = '#9dffc4'; c.lineWidth = 6; c.stroke(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '800 62px system-ui,sans-serif'; c.fillText(p ? `Départ dans ${Math.ceil(G.depart)}…` : 'LANCER', w / 2, 88); });
  vis = new T.Mesh(new T.CylinderGeometry(.0025, .0025, 1, 6).translate(0, .5, 0), new T.MeshBasicMaterial({ color: '#ffd58a', transparent: true, opacity: .7, fog: false })); vis.visible = false; S.add(vis);
}
export async function entrerPlanque() { const p = NIVEAUX.planque.pts.departs[N.moi % 4]; teleporter(p[0], p[2], 0, 1.4); G.depart = 0; if (!P.pl) { P.pl = 1; setTimeout(() => P.zone === 'planque' && G.ph === 'planque' && dire('planque', 1), 1200); } for (const n of ['couloirs', 'ecole']) { try { await chargerNiveau(n, S); await chargerNav(n); } catch (e) { } } }
const act = b => b.k === 'niveau' ? choix().niveau === b.v && lisible() : b.k === 'jeu' ? choix().jeu === b.v : false;
export function presserPlanque(b) { const C = choix(); Son.jouer('touche', V(b.x, b.y, Z)); if (b.k === 'niveau') { C.niveau = b.v; if (!lisible()) C.jeu = 'chabot'; } if (b.k === 'jeu') C.jeu = b.v; if (b.k === 'diff') { C.d = (C.d + 1) % 3; if (N.hote) { OPT.diff = C.d; memoriser(); } } if (b.k === 'go') return hote({ k: 'lancer' }); emettre({ k: 'choix', c: { ...C } }); }
export function msgPlanque(m, de) {
  if (m.k === 'choix') { G.choix = { ...m.c }; G.depart = 0; return true; }
  if (m.k === 'lancer') { if (!N.hote || G.ph !== 'planque') return true; const C = choix(); if (G.depart > 0) { emettre({ k: 'dep', t: 0 }); return true; } if (['monstre', 'contagion'].includes(C.jeu) && nb() < 2) { message('Il faut être au moins deux. Seul, choisis « Chabot aveugle ».', 5); return true; } emettre({ k: 'dep', t: 4, c: { ...C } }); return true; }
  if (m.k === 'dep') { if (m.c) G.choix = { ...m.c }; G.depart = m.t; if (m.t) Son.jouer('levier', V(0, 1, Z)); return true; } return false;
}
/** l'hôte lance ce qui est choisi */
export function lancerChoix(c = choix()) { G.diff = OPT.diff = c.d; if (c.jeu === 'histoire') { if (!maison()) phase('salon1'); } else if (c.jeu === 'survie') phase('survie'); else phase('chasse', { jeu: c.jeu, niveau: c.niveau }); }
const o = V(), d = V(), nz = V(0, 0, 1);
export function majPlanque(dt) {
  if (!gr) return; gr.visible = P.zone === 'planque'; vis.visible = false; if (!gr.visible) return; const libre = G.ph === 'planque'; let sur = null; const xr = Rendu.xr.isPresenting;
  if (libre && G.depart > 0) { const a = Math.ceil(G.depart); G.depart -= dt; if (Math.ceil(G.depart) !== a && G.depart > 0) Son.jouer('touche', V(0, 1, Z)); if (G.depart <= 0) { G.depart = 0; if (N.hote) lancerChoix(); } }
  if (libre && !G.menu) for (const h of xr ? H : [H[1]]) { o.copy(xr ? h.p : P.tete.p); d.set(0, xr ? -.12 : 0, -1).applyQuaternion(xr ? h.q : P.tete.q).normalize(); let b = null, L = 0; const dz = Z - o.z; if (d.z < -.05 && dz < 0) { L = dz / d.z; const x = o.x + d.x * L, y = o.y + d.y * L; b = BT.find(q => Math.abs(x - q.x) < q.L / 2 && Math.abs(y - q.y) < q.l / 2) || null; } const tou = xr && h.ext.z < Z + .14 && BT.find(q => Math.abs(h.ext.x - q.x) < q.L / 2 && Math.abs(h.ext.y - q.y) < q.l / 2); if (tou && !h.tPl) { h.tPl = 1; vibrer(h, .6, 50); presserPlanque(tou); } else if (!tou) h.tPl = 0; if (b) { sur = b; if (h !== H[0] || xr && !vis.visible) { vis.visible = xr; vis.position.copy(o); vis.scale.y = L; vis.quaternion.setFromUnitVectors(V(0, 1, 0), d); } if (h.tir && !h.tirP) presserPlanque(b); } if (b && h.surP !== b) vibrer(h, .15, 12); h.surP = b; h.tirP = h.tir; }
  for (const b of BT) { const a = act(b), cle = [a, sur === b, lisible(), choix().d, b.k === 'go' ? Math.ceil(G.depart || 0) : 0].join(); if (cle !== b.cle) { b.cle = cle; const { x, w, h, t } = b.q; x.clearRect(0, 0, w, h); b.dessine(x, w, h, a, sur === b); t.needsUpdate = true; } if (b.im) b.im.material.color.setScalar(a ? 1 : .62); }
  if (libre && G.ph === 'planque') objectifSet(G.depart > 0 ? `Départ dans ${Math.ceil(G.depart)}` : `${JEUX[choix().jeu][0]}${lisible() ? ' · ' + NOMN[choix().niveau] : ''}. Choisis sur le mur, puis Lancer`);
}
/** zombies du chapitre 1 à plusieurs : le tunnel fait un coude */
export function cheminPlanque(x, z, px, pz, test) { const zo = (a, b) => b < 5.25 ? 0 : b < 11.6 ? 1 : a > -1.2 ? 2 : 3, a = zo(x, z), b = zo(px, pz); if (test) return Math.abs(a - b) < 2 ? 1 : null; if (a === b || Math.abs(a - b) === 1 && (a === 1 || b === 1) && Math.abs(x) < .8 && Math.abs(px) < .9) return null; if (a === 3 && b < 3) return [0, 12.85]; if (a === 2 && b < 2) return [0, 9]; if (a === 1) return b > 1 ? [0, 12.85] : [0, 4.3]; if (a === 0) return Math.abs(x) > .75 && z > 3.6 ? [0, 3.4] : [0, 7]; if (a === 2) return [-4, 12.85]; return null; }
export const boutonsP = BT;
