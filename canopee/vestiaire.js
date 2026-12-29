// Hard Monkey — le vestiaire : tout le mur de gauche. Les tenues sur le grand panneau de planches, la vitrine du skin sur la tôle, et le double qui pose sur l'estrade
import * as T from './lib/three.module.js';
import * as Son from './son.js';
import { h } from './empreintes.js';
import { SKINS, NSK, singeDe } from './skins.js';
import { POUVOIR, CRI } from './incarne.js';
import { Singe } from './persos.js';
import { P, G, OPT, temps, memoriser, message } from './jeu.js';
import { voitVote } from './passage.js';
import { habiller } from './cadres.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), OS = 'Oswald,"Arial Narrow",system-ui,sans-serif', SY = 'system-ui,sans-serif';
/** l'estrade, et les deux panneaux (centre z, largeur, bas, haut), tels que la carte les pose */
const EX = -4.88, EZ = -3.2, EY = .15, PX = -5.944, E = 445; // E : points par mètre
const NC_ = 7, NR = 3, LP = 4.60, HP = 2.20, YP = 1.48, PASX = LP / NC_, PASY = HP / NR, CL = .62, CH = .70;
const LM = 2.40, HM = 1.48, YM = 1.96, BX = (875 - 587) / E, BL = 470 / E, Bl = 130 / E, MON = ['gorille', 'ecorche', 'traqueuse', 'recousu'];
/** la place de chaque skin : six sur la première rangée (la septième attend le prochain), puis sept et sept */
const place = i => i < 6 ? i : i + 1, skinDe = p => p < 6 ? p : p === 6 ? -1 : p - 1;
let im = null, pan = null, pam = null, dbl = null, vuM = 0, surT = null, vit = null, vitM = null, vitI = -1, chgT = -9, voir = null, sel = null; const CA = {};
const mot = (c, t, x, y, px, col, max, al = 'center', po = OS, gr = 700) => { c.textAlign = al; c.fillStyle = col; c.font = `${gr} ${px}px ${po}`; c.fillText(t, x, y, max); };
const planche = async () => { const f = 'mod/portraits.webp', r = await fetch(new URL(f, import.meta.url).href + h(f)); if (!r.ok) throw new Error(f); return createImageBitmap(await r.blob()); };
const teinte = s => { const k = { h: 0, s: 0, l: 0 }, a = new T.Color(s.poil2 ?? 0x7a4a2a).getHSL(k), b = new T.Color(s.poil ?? 0x7a4a2a), q = {}; b.getHSL(q); const u = a.s > q.s * .8 ? a : q; return [`hsl(${u.h * 360 | 0} ${Math.min(62, 16 + u.s * 60) | 0}% 46%)`, `hsl(${u.h * 360 | 0} ${Math.min(50, 12 + u.s * 46) | 0}% 13%)`]; };
function affiche(c, x, y, w, l, s) { const [a, b] = s ? teinte(s) : ['#4a4038', '#181310'], g = c.createLinearGradient(0, y, 0, y + l); g.addColorStop(0, a); g.addColorStop(1, b); c.save(); c.shadowColor = 'rgba(0,0,0,.75)'; c.shadowBlur = 14; c.shadowOffsetY = 6; c.fillStyle = g; c.beginPath(); c.roundRect(x, y, w, l, 12); c.fill(); c.restore(); }
const portrait = (c, i, x, y, w, l) => { if (im) c.drawImage(im, i % 6 * 300, (i / 6 | 0) * 330, 300, 330, x, y, w, l); };
function halo(c, x, y, r) { const g = c.createRadialGradient(x, y, 4, x, y, r); g.addColorStop(0, 'rgba(255,248,230,.42)'); g.addColorStop(1, 'rgba(255,248,230,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
/** la rareté suit le prix validé : gris gratuit, vert 0,99 €, bleu 1,99 €, or 2,99 € ; turquoise : épreuve seulement. Aucun paiement, tout reste portable */
export const rarete = s => !s ? null : s.prix >= 2.99 ? { c: '#ffc93a', f: ['#8a6410', '#241802'], n: 'LÉGENDAIRE', or: 1 } : s.prix >= 1.99 ? { c: '#5aa6ff', n: 'ÉPIQUE' } : s.prix ? { c: '#5fd47a', n: 'RARE' } : s.ep ? { c: '#48d6d0', n: 'ÉPREUVE' } : { c: '#b9b0a2', n: 'CLASSIQUE' };
export const prixDe = s => s.prix ? s.prix.toFixed(2).replace('.', ',') + ' €' : s.ep ? 'VAGUE 10' : 'GRATUIT';
/** le métal des deux panneaux, d'après la maquette : cadre sombre, liseré bronze, rivets, bande jaune et noire */
function metal(c, w, h) {
  const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#3a332b'); g.addColorStop(.5, '#1b1815'); g.addColorStop(1, '#2c251e'); c.fillStyle = g; c.beginPath(); c.roundRect(3, 3, w - 6, h - 6, 44); c.fill(); c.lineWidth = 7; c.strokeStyle = '#8b6b3d'; c.stroke();
  c.fillStyle = '#0d0b0a'; c.beginPath(); c.roundRect(30, 30, w - 60, h - 60, 24); c.fill(); c.lineWidth = 3; c.strokeStyle = '#5d4a2e'; c.stroke();
  c.save(); c.beginPath(); c.rect(52, 40, w - 104, 24); c.clip(); c.fillStyle = '#f2b51f'; c.fillRect(52, 40, w - 104, 24); c.fillStyle = '#17120a'; for (let x = 30; x < w; x += 48) { c.beginPath(); c.moveTo(x, 64); c.lineTo(x + 24, 64); c.lineTo(x + 48, 40); c.lineTo(x + 24, 40); c.fill(); } c.restore();
  for (const [u, v] of [[18, 18], [w - 18, 18], [18, h - 18], [w - 18, h - 18], [18, h / 2], [w - 18, h / 2]]) { c.fillStyle = '#c9a46a'; c.beginPath(); c.arc(u, v, 8, 0, 7); c.fill(); c.fillStyle = '#4a3519'; c.beginPath(); c.arc(u + 1.5, v + 1.5, 4, 0, 7); c.fill(); }
}
function lanterne(c, x, y) {
  const g = c.createRadialGradient(x, y, 4, x, y, 90); g.addColorStop(0, 'rgba(255,186,80,.75)'); g.addColorStop(1, 'rgba(255,150,40,0)'); c.fillStyle = g; c.fillRect(x - 90, y - 90, 180, 180);
  c.fillStyle = '#ffd27a'; c.beginPath(); c.roundRect(x - 17, y - 28, 34, 56, 14); c.fill(); c.fillStyle = '#2a1f12'; c.fillRect(x - 24, y - 40, 48, 13); c.fillRect(x - 24, y + 27, 48, 13); c.fillRect(x - 3, y - 56, 6, 18); c.strokeStyle = '#2a1f12'; c.lineWidth = 4; for (const u of [-12, 0, 12]) { c.beginPath(); c.moveTo(x + u, y - 28); c.lineTo(x + u, y + 28); c.stroke(); }
}
/** une carte de skin, dessinée une fois pour toutes sur le panneau */
function carteSkin(c, p, X, Y) {
  const i = skinDe(p), s = SKINS[i], w = CL * E, l = CH * E, x = X ?? (p % NC_ + .5) * PASX * E - w / 2, y = Y ?? ((p / NC_ | 0) + .5) * PASY * E - l / 2, q = rarete(s); affiche(c, x, y, w, l, q?.or ? null : s); c.save(); c.beginPath(); c.roundRect(x, y, w, l, 12); c.clip();
  if (!s) { c.fillStyle = '#1d1b18'; c.fillRect(x, y, w, l); mot(c, '?', x + w / 2, y + 176, 150, '#6d675e', w); mot(c, 'BIENTÔT', x + w / 2, y + l - 24, 32, '#d8d2c6', w - 20); }
  else {
    if (q.or) { const g = c.createLinearGradient(x, y, x, y + l); g.addColorStop(0, '#f1b522'); g.addColorStop(1, '#7a520a'); c.fillStyle = g; c.fillRect(x, y, w, l); }
    halo(c, x + w / 2, y + 110, 150); portrait(c, i, x + (w - 250) / 2, y + 2, 250, 275); c.fillStyle = 'rgba(12,10,8,.92)'; c.fillRect(x, y + l - 60, w, 60); mot(c, s.n.toUpperCase(), x + w / 2, y + l - 20, 32, '#fff6e2', w - 16);
    if (!s.prix && !s.ep) { c.fillStyle = '#ffc93a'; c.beginPath(); c.roundRect(x + 10, y + 10, 160, 38, 9); c.fill(); mot(c, '✓ POSSÉDÉ', x + 90, y + 38, 27, '#241700', 148); }
  }
  c.restore(); c.lineWidth = 7; c.strokeStyle = s ? '#c8942e' : '#6d5a38'; c.beginPath(); c.roundRect(x + 2, y + 2, w - 4, l - 4, 11); c.stroke();
}
/** la fiche à droite, derrière le double : le dernier skin visé */
function vitrine(c, w, h, i, sur, attente) {
  const s = SKINS[i] || SKINS[0], q = rarete(s), porte = i === (OPT.skin || 0), bouton = (y, t, fond, trait, encre, vise) => { c.fillStyle = fond; c.beginPath(); c.roundRect(640, y, 470, 130, 20); c.fill(); c.lineWidth = vise ? 12 : 6; c.strokeStyle = vise ? '#ffffff' : trait; c.stroke(); mot(c, t, 875, y + 86, 60, encre, 430); };
  c.clearRect(0, 0, w, h); metal(c, w, h);
  c.fillStyle = '#17130f'; c.beginPath(); c.roundRect(48, 80, w - 96, 130, 18); c.fill(); c.lineWidth = 4; c.strokeStyle = '#8b6b3d'; c.stroke(); mot(c, s.n.toUpperCase(), 80, 172, 76, '#fff3da', w - 500, 'left');
  c.fillStyle = q.or ? '#ffc21f' : q.c; c.beginPath(); c.roundRect(w - 390, 98, 320, 96, 18); c.fill(); mot(c, prixDe(s), w - 230, 168, 66, '#1a1204', 290);
  halo(c, 310, 450, 290); portrait(c, i, 70, 225, 480, 528);
  bouton(300, attente ? 'VALIDER' : porte ? '✓ PORTÉ' : 'ESSAYER', '#0c2622', '#39e6c8', '#eafffb', sur?.k === 'essayer');
  if (attente) mot(c, 'pour le voir en 3D', 875, 505, 40, '#e8dcc2', 450, 'center', SY, 600); else if (s.prix) bouton(470, 'ACHETER', '#e9a813', '#ffdf7a', '#211600', sur?.k === 'acheter'); else mot(c, s.ep ? 'Survie : vague 10' : 'Offert à tous', 875, 550, 42, '#e8dcc2', 450, 'center', SY, 600);
  mot(c, q.n, 875, 665, 36, q.c, 450, 'center', OS, 600);
}
/** la carte visée se soulève un peu, dans un halo turquoise */
let lp = null, lpI = -1, lpT = 0;
function loupe(sur) {
  if (sur?.k !== 'skin') { lp.m.visible = false; lpI = -1; return; } if (sur.v !== lpI) { lpI = sur.v; lpT = temps; const c = lp.q.x; c.clearRect(0, 0, lp.q.w, lp.q.h); c.save(); c.shadowColor = '#39f0d0'; c.shadowBlur = 36; c.fillStyle = '#39f0d0'; c.beginPath(); c.roundRect(31, 31, CL * E + 10, CH * E + 10, 16); c.fill(); c.restore(); carteSkin(c, place(lpI), 36, 36); lp.q.t.needsUpdate = true; }
  const t = Math.min(1, (temps - lpT) / .14), e = 1 + .14 * t * (2 - t); lp.m.visible = true; lp.m.position.set(sur.x, sur.y, .02 + .05 * t); lp.m.scale.setScalar(e);
}
/** les quatre monstres à choisir, sous le mur d'information, onglet « Monstres » */
let choixM = null;
export function batirChoixMonstre({ mur, zone, y }) {
  const L = .54, l = .48, q = toile(4 * L, l), c = q.x; MON.forEach((m, k) => { const w = L * E, x = k * w, s = SKINS[singeDe(m)]; habiller(c, x + 4, 0, w - 8, q.h, { teinte: '#b4452c', fond: ['#3a130d', '#0d0605'], r: 20 }); portraitMonstre(c, m, x + 22, 12, w - 44, q.h - 56); mot(c, s.n, x + w / 2, q.h - 18, 27, '#ffe3d2', w - 30); });
  choixM = new T.Group(); choixM.visible = false; mur.add(choixM); plan(q, 4 * L, l, -.22, y, 0, choixM, 3);
  const z = MON.map((m, k) => zone('mon', m, (k - 1.5) * L - .22, y, L - .02, l)); CA.mon = cadre(L, l, 1, choixM, 'CHOISI'); CA.surM = cadre(L, l, 0, choixM); return z;
}
export const montrerChoixMonstre = v => { if (!choixM) return; choixM.visible = v; for (const b of BZ) if (b.k === 'mon') b.m.visible = v; };
const toile = (L, l) => { const c = document.createElement('canvas'); c.width = Math.round(L * E); c.height = Math.round(l * E); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return { x: c.getContext('2d'), t, w: c.width, h: c.height }; };
const plan = (q, L, l, x, y, z, mur, ordre) => { const m = new T.Mesh(new T.PlaneGeometry(L, l), new T.MeshBasicMaterial({ map: q.t, transparent: true, toneMapped: false, fog: false })); m.position.set(x, y, z); m.renderOrder = ordre; mur.add(m); return m; };
/** les cadres qui se posent sur une carte : celle qu'on porte, celle qu'on vise. Rien n'est redessiné quand on se promène dessus */
function cadre(L, l, porte, mur, texte, teinte) { const b = .035, q = toile(L + 2 * b, l + 2 * b), c = q.x; c.lineWidth = porte || teinte ? 15 : 7; c.strokeStyle = teinte || (porte ? '#ffb43a' : '#fff3da'); c.beginPath(); c.roundRect(9, 9, q.w - 18, q.h - 18, 18); c.stroke(); if (porte && texte) { c.fillStyle = '#ffb43a'; c.beginPath(); c.roundRect(9, 9, 118, 44, [18, 0, 18, 0]); c.fill(); mot(c, texte, 66, 42, 28, '#2a1403', 104); } const m = plan(q, L + 2 * b, l + 2 * b, 0, 0, .014, mur, porte ? 4 : 5); m.visible = false; return m; }
/** le vrai portrait d'un skin, pour l'écran du groupe ; une silhouette tant qu'il n'est pas chargé */
export function portraitSkin(c, i, x, y, w, l) { if (im) { halo(c, x + w / 2, y + l * .45, w * .6); portrait(c, SKINS[i] ? i : 0, x, y, w, l); } else { c.fillStyle = '#5a5148'; c.beginPath(); c.arc(x + w / 2, y + l * .36, w * .19, 0, 7); c.fill(); c.beginPath(); c.ellipse(x + w / 2, y + l * .86, w * .36, l * .30, 0, Math.PI, 0); c.fill(); } }
/** le portrait du monstre joué, pour les cartes de La Chasse */
export const portraitMonstre = (c, m, x, y, w, l) => { const i = singeDe(m); if (!im || i < 0) return; const g = c.createRadialGradient(x + w / 2, y + l * .45, 6, x + w / 2, y + l * .45, w * .62); g.addColorStop(0, 'rgba(226,96,62,.85)'); g.addColorStop(.6, 'rgba(150,38,24,.5)'); g.addColorStop(1, 'rgba(110,20,14,0)'); c.fillStyle = g; c.fillRect(x, y, w, l); c.filter = 'brightness(1.08)'; portrait(c, i, x, y, w, l); c.filter = 'none'; };
/** l'écran du coin : un monstre à la fois, où il vit et ce qu'il sait faire */
export function ecranMonstre(c, w, h, k, ou) { const m = MON[k % 4], s = SKINS[singeDe(m)], q = POUVOIR[m]; c.clearRect(0, 0, w, h); habiller(c, 0, 0, w, h, { teinte: '#b4452c', fond: ['#2a0f0b', '#070506'] }); portraitMonstre(c, m, 20, h - 376, 320, 352); mot(c, 'DOSSIER MONSTRE ' + (k % 4 + 1) + ' / 4', 46, 52, 22, '#ff8a6a', 300, 'left', OS, 600); mot(c, s.n, 330, 108, 60, '#ffe3d2', w - 350, 'left'); mot(c, ou, 332, 146, 24, '#ffb43a', w - 350, 'left', OS, 600); mot(c, q.n ? q.n.toUpperCase() : 'SANS ATOUT', 332, 206, 28, '#ffd9a0', w - 350, 'left', OS, 600); q.v.forEach((t, j) => mot(c, t, 332, 244 + j * 32, 24, '#e2d0b4', w - 350, 'left', SY, 500)); mot(c, 'Touche l\'écran : monstre suivant', w - 46, h - 30, 20, '#a08c78', w - 350, 'right', SY, 600); }
/** o : { ouvrirMur, bouton, zone } de la planque ; ouvrirMur rend le mur */
export async function batirVestiaire({ ouvrirMur, bouton, zone }) {
  im = await planche().catch(e => (console.warn('portraits', e), null));
  pan = ouvrirMur(PX, .66, Math.PI / 2);
  { const f = toile(LP + .5, 2.78), c = f.x; metal(c, f.w, f.h); lanterne(c, 58, f.h * .34); lanterne(c, f.w - 58, f.h * .34); plan(f, LP + .5, 2.78, 0, 1.69, .001, pan, 2); }
  { const q = toile(LP, HP); for (let p = 0; p < NC_ * NR; p++) carteSkin(q.x, p); plan(q, LP, HP, 0, YP, .006, pan, 3); }
  const ti = bouton('titre', 0, 0, 2.77, 4.3, .30, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#17130f'; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, 14); c.fill(); c.lineWidth = 4; c.strokeStyle = '#8b6b3d'; c.stroke(); mot(c, 'TON SINGE', w * .24, 55, 44, '#fff3da', w * .42); c.fillStyle = '#8b6b3d'; c.fillRect(w * .48, 16, 3, h - 32); mot(c, (SKINS[OPT.skin] || SKINS[0]).n, w * .74, 55, 44, '#fff3da', w * .44); }); ti.m.position.z = .008; ti.m.renderOrder = 4;
  for (let i = 0; i < NSK; i++) { const p = place(i); zone('skin', i, (p % NC_ + .5) * PASX - LP / 2, YP + HP / 2 - ((p / NC_ | 0) + .5) * PASY, CL, CH); } CA.skin = cadre(CL, CH, 1, pan, ''); CA.surS = cadre(CL, CH, 0, pan); CA.sel = cadre(CL, CH, 0, pan, '', '#39f0d0');
  pam = ouvrirMur(PX, EZ, Math.PI / 2); vit = toile(LM + .24, HM + .26); vitM = plan(vit, LM + .24, HM + .26, 0, YM, .004, pam, 3); vitI = '';
  zone('essayer', 0, BX, YM + (387 - 365) / E, BL, Bl); zone('acheter', 0, BX, YM + (387 - 535) / E, BL, Bl);
  const ql = toile(CL + .17, CH + .17); lp = { q: ql, m: plan(ql, CL + .17, CH + .17, 0, 0, .02, pan, 8) }; lp.m.visible = false;
  dbl = new Singe(0); dbl.solY = 0;
}
/** un clic sur le vestiaire ; vrai si c'était pour lui */
export function presserVestiaire(b) {
  if (b.k === 'skin') { sel = b.v; return true; }
  if (b.k === 'essayer' && sel !== null && sel !== (voir ?? OPT.skin ?? 0)) { voir = sel; vuM = 0; message(`${SKINS[sel].n} : ${SKINS[sel].t}`, 2.5); return true; }
  if (b.k === 'essayer') { OPT.skin = voir ?? OPT.skin ?? 0; vuM = 0; memoriser(); message(`${SKINS[OPT.skin].n} : porté`, 2.5); return true; }
  if (b.k === 'acheter') { message('La boutique ouvrira plus tard. Aucun paiement pour le moment.', 3.5); return true; }
  if (b.k === 'mon') { OPT.mon = b.v; vuM = temps + 25; memoriser(); message(`${SKINS[singeDe(b.v)].n}. ${POUVOIR[b.v].t}`, 3.5); Son.jouer(CRI(b.v), V(EX, 1, EZ)); return true; } return b.k === 'vitrine';
}
/** sur : le bouton visé, ou rien */
export function majVestiaire(sur) {
  if (!pan) return; const poser = (m, b) => { m.visible = !!b; if (b) m.position.set(b.x, b.y, m.position.z); }, bt = (k, v) => BZ.find(b => b.k === k && b.v === v); poser(CA.skin, bt('skin', OPT.skin || 0)); poser(CA.mon, bt('mon', OPT.mon)); poser(CA.surS, sur?.k === 'skin' ? sur : null); poser(CA.surM, sur?.k === 'mon' ? sur : null); loupe(sur); poser(CA.sel, sel === null ? null : bt('skin', sel)); const charge = voir ?? OPT.skin ?? 0, vi = sel ?? charge, att = vi !== charge, cle = [vi, att, OPT.skin || 0, sur?.k === 'essayer' || sur?.k === 'acheter' ? sur.k : ''].join(); if (cle !== vitI) { vitI = cle; vitrine(vit.x, vit.w, vit.h, vi, sur, att); vit.t.needsUpdate = true; } const ach = bt('acheter', 0); if (ach) ach.m.visible = !att && !!SKINS[vi].prix;
}
export const BZ = [];
/** le double tourne sur l'estrade : ton singe, ou le monstre que tu viens de choisir ; il salue de temps en temps */
export function dessinerVestiaire(horde, dt) {
  if (!dbl) return; if (P.zone !== 'planque' || G.ph !== 'planque' || !voitVote()) { vuM = 0; voir = sel = null; return dbl.ranger(); }
  const mo = vuM > temps, k = mo ? singeDe(OPT.mon) : voir ?? OPT.skin ?? 0, e = SKINS[k].ech || 1; if (k !== surT) { surT = k; chgT = temps; dbl.pit = undefined; } dbl.skin = k; dbl.ech = e; dbl.solY = EY; dbl.vip = !mo && OPT.vip; dbl.acc = mo ? '' : OPT.acc;
  const d = temps - chgT, tour = d < .9 ? (1 - d / .9) ** 2 : 0, saut = d < .6 ? Math.sin(d / .6 * Math.PI) * .12 : 0;
  const a = -Math.PI / 2 + .55 * Math.sin(temps * .45) + tour * Math.PI * 2, q = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), a), c = Math.cos(a), s = Math.sin(a);
  const w = temps % 12, f = (de, au) => Math.max(0, Math.min(1, (w - de) * 2.5, (au - w) * 2.5)), sal = f(.4, 3.2), poit = f(3.8, 6.6), muscles = f(7.2, 10), men = mo ? .5 + .5 * Math.sin(temps * 1.1) : 0; dbl.cy = a;
  const mains = [0, 1].map(i => { const g = i ? 1 : -1, repos = V(g * .3, .05, -.16), pose = repos.clone(), lever = (v, p) => pose.lerp(v, p);
    if (i) lever(V(.42 + .07 * Math.sin(temps * 9), .95, -.2), sal); const bat = Math.max(0, Math.sin(temps * 11 + i * Math.PI)); lever(V(g * (.09 + .05 * bat), .62, -.24 - .1 * bat), poit); lever(V(g * .44, .9 + .04 * Math.sin(temps * 5), -.08), muscles); lever(V(g * .42, .47, -.32), men);
    const l = pose.multiplyScalar(e); l.y += EY + saut; const haut = Math.max(i ? sal : 0, muscles), r = new T.Quaternion().setFromEuler(new T.Euler(1.35 * haut, i ? .25 * Math.sin(temps * 9) * sal : 0, g * 1.35 * (1 - haut) * (1 - poit) * (1 - .6 * men), 'YXZ')); return { p: V(EX + l.x * c + l.z * s, l.y, EZ - l.x * s + l.z * c), q: q.clone().multiply(r) }; });
  dbl.maj({ p: V(EX, EY + saut + (.84 + .008 * Math.sin(temps * 1.7) + .02 * poit * Math.abs(Math.sin(temps * 11))) * e, EZ), q }, mains, 0, dt, 0); dbl.dessiner(horde);
}
