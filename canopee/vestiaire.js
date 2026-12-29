// Hard Monkey — le vestiaire : tout le mur de gauche. Les tenues sur le grand panneau de planches, les monstres à incarner sur la tôle, et le double qui tourne sur l'estrade
import * as T from './lib/three.module.js';
import * as Son from './son.js';
import { h } from './empreintes.js';
import { SKINS, NSK, singeDe } from './skins.js';
import { POUVOIR, CRI } from './incarne.js';
import { Singe } from './persos.js';
import { P, G, OPT, temps, memoriser, message } from './jeu.js';
import { voitVote } from './passage.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), OS = 'Oswald,"Arial Narrow",system-ui,sans-serif', SY = 'system-ui,sans-serif';
/** l'estrade, et les deux panneaux (centre z, largeur, bas, haut), tels que la carte les pose */
const EX = -4.88, EZ = -3.2, EY = .15, PX = -5.944, E = 445; // E : points par mètre
const NC_ = 7, NR = 3, LP = 4.60, HP = 2.20, YP = 1.48, PASX = LP / NC_, PASY = HP / NR, CL = .62, CH = .70;
const LM = 2.40, HM = 1.48, YM = 1.96, ML = 1.165, MH_ = .71, MON = ['gorille', 'ecorche', 'traqueuse', 'recousu'];
/** la place de chaque skin : six sur la première rangée (la septième attend le prochain), puis sept et sept */
const place = i => i < 6 ? i : i + 1, skinDe = p => p < 6 ? p : p === 6 ? -1 : p - 1;
let im = null, pan = null, pam = null, dbl = null, vuM = 0, surT = null; const CA = {};
const mot = (c, t, x, y, px, col, max, al = 'center', po = OS, gr = 700) => { c.textAlign = al; c.fillStyle = col; c.font = `${gr} ${px}px ${po}`; c.fillText(t, x, y, max); };
const planche = async () => { const f = 'mod/portraits.webp', r = await fetch(new URL(f, import.meta.url).href + h(f)); if (!r.ok) throw new Error(f); return createImageBitmap(await r.blob()); };
const teinte = s => { const k = { h: 0, s: 0, l: 0 }, a = new T.Color(s.poil2 ?? 0x7a4a2a).getHSL(k), b = new T.Color(s.poil ?? 0x7a4a2a), q = {}; b.getHSL(q); const u = a.s > q.s * .8 ? a : q; return [`hsl(${u.h * 360 | 0} ${Math.min(62, 16 + u.s * 60) | 0}% 46%)`, `hsl(${u.h * 360 | 0} ${Math.min(50, 12 + u.s * 46) | 0}% 13%)`]; };
function affiche(c, x, y, w, l, s) { const [a, b] = s ? teinte(s) : ['#4a4038', '#181310'], g = c.createLinearGradient(0, y, 0, y + l); g.addColorStop(0, a); g.addColorStop(1, b); c.save(); c.shadowColor = 'rgba(0,0,0,.75)'; c.shadowBlur = 14; c.shadowOffsetY = 6; c.fillStyle = g; c.beginPath(); c.roundRect(x, y, w, l, 12); c.fill(); c.restore(); }
const portrait = (c, i, x, y, w, l) => { if (im) c.drawImage(im, i % 6 * 300, (i / 6 | 0) * 330, 300, 330, x, y, w, l); };
function halo(c, x, y, r) { const g = c.createRadialGradient(x, y, 4, x, y, r); g.addColorStop(0, 'rgba(255,248,230,.42)'); g.addColorStop(1, 'rgba(255,248,230,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
/** une carte de skin, dessinée une fois pour toutes sur le panneau */
function carteSkin(c, p) {
  const i = skinDe(p), s = SKINS[i], w = CL * E, l = CH * E, x = (p % NC_ + .5) * PASX * E - w / 2, y = ((p / NC_ | 0) + .5) * PASY * E - l / 2; affiche(c, x, y, w, l, s); c.save(); c.beginPath(); c.roundRect(x, y, w, l, 12); c.clip();
  if (!s) { mot(c, '?', x + w / 2, y + 176, 170, 'rgba(255,240,210,.22)', w); c.fillStyle = 'rgba(10,8,6,.84)'; c.fillRect(x, y + l - 66, w, 66); mot(c, 'BIENTÔT', x + w / 2, y + l - 24, 32, '#9a8d78', w - 20); c.restore(); return; }
  halo(c, x + w / 2, y + 96, 150); portrait(c, i, x + (w - 236) / 2, y + 4, 236, 260); c.fillStyle = 'rgba(10,8,6,.86)'; c.fillRect(x, y + l - 66, w, 66); mot(c, s.n.toUpperCase(), x + w / 2, y + l - 34, 30, '#fff3da', w - 20); mot(c, s.t, x + w / 2, y + l - 12, 18, '#cdb892', w - 20, 'center', SY, 600); c.restore();
}
function carteMonstre(c, k) {
  const m = MON[k], i = singeDe(m), s = SKINS[i], q = POUVOIR[m], w = ML * E, l = MH_ * E, x = ((k % 2) + .5) * LM / 2 * E - w / 2, y = ((k >> 1) + .5) * HM / 2 * E - l / 2; affiche(c, x, y, w, l, null); c.save(); c.beginPath(); c.roundRect(x, y, w, l, 12); c.clip(); const g = c.createRadialGradient(x + 140, y + 130, 10, x + 140, y + 130, 230); g.addColorStop(0, 'rgba(236,128,92,.95)'); g.addColorStop(.55, 'rgba(178,52,34,.72)'); g.addColorStop(1, 'rgba(120,24,16,0)'); c.fillStyle = g; c.fillRect(x, y, w, l); c.filter = 'brightness(1.35)'; portrait(c, i, x + 2, y + 10, 278, 306); c.filter = 'none';
  mot(c, s.n, x + 282, y + 74, 50, '#ffe3d2', w - 296, 'left'); mot(c, q.n ? q.n.toUpperCase() : 'SANS ATOUT', x + 284, y + 116, 28, q.n ? '#ffb43a' : '#a89a86', w - 300, 'left', OS, 600); const L = q.v; L.forEach((t, j) => mot(c, t, x + 284, y + 162 + j * 31, 24, '#e2d0b4', w - 298, 'left', SY, 500)); c.restore();
}
const toile = (L, l) => { const c = document.createElement('canvas'); c.width = Math.round(L * E); c.height = Math.round(l * E); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return { x: c.getContext('2d'), t, w: c.width, h: c.height }; };
const plan = (q, L, l, x, y, z, mur, ordre) => { const m = new T.Mesh(new T.PlaneGeometry(L, l), new T.MeshBasicMaterial({ map: q.t, transparent: true, toneMapped: false, fog: false })); m.position.set(x, y, z); m.renderOrder = ordre; mur.add(m); return m; };
/** les cadres qui se posent sur une carte : celle qu'on porte, celle qu'on vise. Rien n'est redessiné quand on se promène dessus */
function cadre(L, l, porte, mur, texte) { const b = .035, q = toile(L + 2 * b, l + 2 * b), c = q.x; c.lineWidth = porte ? 15 : 7; c.strokeStyle = porte ? '#ffb43a' : '#fff3da'; c.beginPath(); c.roundRect(9, 9, q.w - 18, q.h - 18, 18); c.stroke(); if (porte) { c.fillStyle = '#ffb43a'; c.beginPath(); c.roundRect(9, 9, 118, 44, [18, 0, 18, 0]); c.fill(); mot(c, texte, 66, 42, 28, '#2a1403', 104); } const m = plan(q, L + 2 * b, l + 2 * b, 0, 0, .012, mur, porte ? 4 : 5); m.visible = false; return m; }
/** le vrai portrait d'un skin, pour l'écran du groupe ; une silhouette tant qu'il n'est pas chargé */
export function portraitSkin(c, i, x, y, w, l) { if (im) { halo(c, x + w / 2, y + l * .45, w * .6); portrait(c, SKINS[i] ? i : 0, x, y, w, l); } else { c.fillStyle = '#5a5148'; c.beginPath(); c.arc(x + w / 2, y + l * .36, w * .19, 0, 7); c.fill(); c.beginPath(); c.ellipse(x + w / 2, y + l * .86, w * .36, l * .30, 0, Math.PI, 0); c.fill(); } }
/** le portrait du monstre joué, pour les cartes de La Chasse */
export const portraitMonstre = (c, m, x, y, w, l) => { const i = singeDe(m); if (!im || i < 0) return; const g = c.createRadialGradient(x + w / 2, y + l * .45, 6, x + w / 2, y + l * .45, w * .62); g.addColorStop(0, 'rgba(226,96,62,.85)'); g.addColorStop(.6, 'rgba(150,38,24,.5)'); g.addColorStop(1, 'rgba(110,20,14,0)'); c.fillStyle = g; c.fillRect(x, y, w, l); c.filter = 'brightness(1.08)'; portrait(c, i, x, y, w, l); c.filter = 'none'; };
/** l'écran du coin : un monstre à la fois, où il vit et ce qu'il sait faire */
export function ecranMonstre(c, w, h, k, ou) { const m = MON[k % 4], s = SKINS[singeDe(m)], q = POUVOIR[m]; const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#1c0b09'); g.addColorStop(1, '#070506'); c.fillStyle = g; c.fillRect(0, 0, w, h); portraitMonstre(c, m, 4, h - 352, 320, 352); mot(c, 'DOSSIER MONSTRE ' + (k % 4 + 1) + ' / 4', 26, 40, 22, '#ff8a6a', 300, 'left', OS, 600); mot(c, s.n, 330, 108, 60, '#ffe3d2', w - 350, 'left'); mot(c, ou, 332, 146, 24, '#ffb43a', w - 350, 'left', OS, 600); mot(c, q.n ? q.n.toUpperCase() : 'SANS ATOUT', 332, 206, 28, '#ffd9a0', w - 350, 'left', OS, 600); q.v.forEach((t, j) => mot(c, t, 332, 244 + j * 32, 24, '#e2d0b4', w - 350, 'left', SY, 500)); mot(c, 'Touche l\'écran : monstre suivant', w - 20, h - 18, 20, '#a08c78', w - 350, 'right', SY, 600); c.fillStyle = 'rgba(0,0,0,.16)'; for (let y = 0; y < h; y += 4) c.fillRect(0, y, w, 1); }
/** o : { ouvrirMur, bouton, zone } de la planque ; ouvrirMur rend le mur */
export async function batirVestiaire({ ouvrirMur, bouton, zone }) {
  im = await planche().catch(e => (console.warn('portraits', e), null));
  pan = ouvrirMur(PX, .66, Math.PI / 2); { const q = toile(LP, HP); for (let p = 0; p < NC_ * NR; p++) carteSkin(q.x, p); plan(q, LP, HP, 0, YP, 0, pan, 3); }
  bouton('titre', 0, 0, 2.84, 3.3, .28, (c, w, h) => { c.fillStyle = 'rgba(12,9,6,.86)'; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, 16); c.fill(); mot(c, 'TON SINGE', 26, 51, 38, '#ffcf7a', 240, 'left'); mot(c, (SKINS[OPT.skin] || SKINS[0]).n, w - 26, 51, 38, '#fff3da', w - 300, 'right', OS, 600); });
  for (let i = 0; i < NSK; i++) { const p = place(i); zone('skin', i, (p % NC_ + .5) * PASX - LP / 2, YP + HP / 2 - ((p / NC_ | 0) + .5) * PASY, CL, CH); } CA.skin = cadre(CL, CH, 1, pan, 'PORTÉ'); CA.surS = cadre(CL, CH, 0, pan);
  pam = ouvrirMur(PX, EZ, Math.PI / 2); { const q = toile(LM, HM); MON.forEach((m, k) => carteMonstre(q.x, k)); plan(q, LM, HM, 0, YM, 0, pam, 3); }
  bouton('titreM', 0, .08, 2.94, 2.2, .26, (c, w, h) => { c.fillStyle = 'rgba(12,9,6,.86)'; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, 16); c.fill(); mot(c, 'TON MONSTRE', 22, 47, 34, '#ff8a6a', 226, 'left'); mot(c, 'La Chasse et Contagion', w - 22, 45, 24, '#e2d0b4', w - 290, 'right', SY, 600); });
  MON.forEach((m, k) => zone('mon', m, ((k % 2) + .5) * LM / 2 - LM / 2, YM + HM / 2 - ((k >> 1) + .5) * HM / 2, ML, MH_)); CA.mon = cadre(ML, MH_, 1, pam, 'CHOISI'); CA.surM = cadre(ML, MH_, 0, pam);
  dbl = new Singe(0); dbl.solY = 0;
}
/** un clic sur le vestiaire ; vrai si c'était pour lui */
export function presserVestiaire(b) {
  if (b.k === 'skin') { OPT.skin = b.v; vuM = 0; memoriser(); message(`${SKINS[b.v].n} : ${SKINS[b.v].t}`, 2.5); return true; }
  if (b.k === 'mon') { OPT.mon = b.v; vuM = temps + 25; memoriser(); message(`${SKINS[singeDe(b.v)].n}. ${POUVOIR[b.v].t}`, 3.5); Son.jouer(CRI(b.v), V(EX, 1, EZ)); return true; } return b.k === 'titreM';
}
/** sur : le bouton visé, ou rien */
export function majVestiaire(sur) {
  if (!pan) return; const poser = (m, b) => { m.visible = !!b; if (b) m.position.set(b.x, b.y, m.position.z); }, bt = (k, v) => BZ.find(b => b.k === k && b.v === v); poser(CA.skin, bt('skin', OPT.skin || 0)); poser(CA.mon, bt('mon', OPT.mon)); poser(CA.surS, sur?.k === 'skin' ? sur : null); poser(CA.surM, sur?.k === 'mon' ? sur : null);
}
export const BZ = [];
/** le double tourne sur l'estrade : ton singe, ou le monstre que tu viens de choisir ; il salue de temps en temps */
export function dessinerVestiaire(horde, dt) {
  if (!dbl) return; if (P.zone !== 'planque' || G.ph !== 'planque' || !voitVote()) { vuM = 0; return dbl.ranger(); }
  const mo = vuM > temps, k = mo ? singeDe(OPT.mon) : OPT.skin || 0, e = SKINS[k].ech || 1; if (k !== surT) { surT = k; dbl.pit = undefined; } dbl.skin = k; dbl.ech = e; dbl.solY = EY; dbl.vip = !mo && OPT.vip; dbl.acc = mo ? '' : OPT.acc;
  const a = temps * .5, q = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), a), c = Math.cos(a), s = Math.sin(a), w = temps * 1.4 % 9, sal = mo ? 0 : w < 2.6 ? Math.min(1, w * 3, (2.6 - w) * 3) : 0, men = mo ? .5 + .5 * Math.sin(temps * 1.1) : 0; dbl.cy = a;
  const mains = [0, 1].map(i => { const g = i ? 1 : -1, l = V(g * (.3 + .1 * sal * i + .12 * men) * e, EY + (.05 + .85 * sal * i + .42 * men) * e, (-.16 - .16 * men) * e), r = new T.Quaternion().setFromEuler(new T.Euler(i ? 1.35 * sal : 0, i ? .25 * Math.sin(temps * 9) * sal : 0, g * 1.35 * (1 - sal * i) * (1 - .6 * men), 'YXZ')); return { p: V(EX + l.x * c + l.z * s, l.y, EZ - l.x * s + l.z * c), q: q.clone().multiply(r) }; });
  dbl.maj({ p: V(EX, EY + (.84 + .008 * Math.sin(temps * 1.7)) * e, EZ), q }, mains, 0, dt, 0); dbl.dessiner(horde);
}
