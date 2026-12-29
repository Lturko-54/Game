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
const LM = 2.40, HM = 1.48, YM = 1.96, MON = ['gorille', 'ecorche', 'traqueuse', 'recousu'];
/** la place de chaque skin : six sur la première rangée (la septième attend le prochain), puis sept et sept */
const place = i => i < 6 ? i : i + 1, skinDe = p => p < 6 ? p : p === 6 ? -1 : p - 1;
let im = null, pan = null, pam = null, dbl = null, vuM = 0, surT = null, vit = null, vitM = null, vitI = -1, chgT = -9; const CA = {};
const mot = (c, t, x, y, px, col, max, al = 'center', po = OS, gr = 700) => { c.textAlign = al; c.fillStyle = col; c.font = `${gr} ${px}px ${po}`; c.fillText(t, x, y, max); };
const planche = async () => { const f = 'mod/portraits.webp', r = await fetch(new URL(f, import.meta.url).href + h(f)); if (!r.ok) throw new Error(f); return createImageBitmap(await r.blob()); };
const teinte = s => { const k = { h: 0, s: 0, l: 0 }, a = new T.Color(s.poil2 ?? 0x7a4a2a).getHSL(k), b = new T.Color(s.poil ?? 0x7a4a2a), q = {}; b.getHSL(q); const u = a.s > q.s * .8 ? a : q; return [`hsl(${u.h * 360 | 0} ${Math.min(62, 16 + u.s * 60) | 0}% 46%)`, `hsl(${u.h * 360 | 0} ${Math.min(50, 12 + u.s * 46) | 0}% 13%)`]; };
function affiche(c, x, y, w, l, s) { const [a, b] = s ? teinte(s) : ['#4a4038', '#181310'], g = c.createLinearGradient(0, y, 0, y + l); g.addColorStop(0, a); g.addColorStop(1, b); c.save(); c.shadowColor = 'rgba(0,0,0,.75)'; c.shadowBlur = 14; c.shadowOffsetY = 6; c.fillStyle = g; c.beginPath(); c.roundRect(x, y, w, l, 12); c.fill(); c.restore(); }
const portrait = (c, i, x, y, w, l) => { if (im) c.drawImage(im, i % 6 * 300, (i / 6 | 0) * 330, 300, 330, x, y, w, l); };
function halo(c, x, y, r) { const g = c.createRadialGradient(x, y, 4, x, y, r); g.addColorStop(0, 'rgba(255,248,230,.42)'); g.addColorStop(1, 'rgba(255,248,230,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
/** la rareté suit le prix validé : gris gratuit, vert 0,99 €, bleu 1,99 €, or 2,99 € ; turquoise : épreuve seulement. Aucun paiement, tout reste portable */
export const rarete = s => !s ? null : s.prix >= 2.99 ? { c: '#ffc93a', f: ['#8a6410', '#241802'], n: 'LÉGENDAIRE', or: 1 } : s.prix >= 1.99 ? { c: '#5aa6ff', n: 'ÉPIQUE' } : s.prix ? { c: '#5fd47a', n: 'RARE' } : s.ep ? { c: '#48d6d0', n: 'ÉPREUVE' } : { c: '#b9b0a2', n: 'CLASSIQUE' };
export const prixDe = s => s.prix ? s.prix.toFixed(2).replace('.', ',') + ' €' : s.ep ? 'VAGUE 10' : 'GRATUIT';
/** une carte de skin, dessinée une fois pour toutes sur le panneau */
function carteSkin(c, p, X, Y) {
  const i = skinDe(p), s = SKINS[i], w = CL * E, l = CH * E, x = X ?? (p % NC_ + .5) * PASX * E - w / 2, y = Y ?? ((p / NC_ | 0) + .5) * PASY * E - l / 2, q = rarete(s); affiche(c, x, y, w, l, q?.or ? null : s); c.save(); c.beginPath(); c.roundRect(x, y, w, l, 12); c.clip();
  if (!s) { mot(c, '?', x + w / 2, y + 176, 170, 'rgba(255,240,210,.22)', w); c.fillStyle = 'rgba(10,8,6,.84)'; c.fillRect(x, y + l - 66, w, 66); mot(c, 'BIENTÔT', x + w / 2, y + l - 24, 32, '#9a8d78', w - 20); c.restore(); return; }
  if (q.or) { const g = c.createLinearGradient(x, y, x + w, y + l); g.addColorStop(0, '#d9a628'); g.addColorStop(.45, '#7a540c'); g.addColorStop(.6, '#b98b1c'); g.addColorStop(1, '#2c1d03'); c.fillStyle = g; c.fillRect(x, y, w, l); }
  halo(c, x + w / 2, y + 96, 150); portrait(c, i, x + (w - 236) / 2, y + 4, 236, 260); c.fillStyle = 'rgba(10,8,6,.86)'; c.fillRect(x, y + l - 80, w, 80); c.fillStyle = q.c; c.fillRect(x, y + l - 83, w, 5);
  mot(c, s.n.toUpperCase(), x + w / 2, y + l - 47, 30, '#fff3da', w - 20); mot(c, prixDe(s), x + w / 2, y + l - 13, 28, q.c, w - 20);
  if (q.or) { c.fillStyle = 'rgba(255,246,200,.9)'; for (const [u, v, t] of [[34, 40, 13], [w - 40, 78, 9], [w - 62, 30, 6]]) { c.beginPath(); c.moveTo(x + u, y + v - t); c.quadraticCurveTo(x + u, y + v, x + u + t, y + v); c.quadraticCurveTo(x + u, y + v, x + u, y + v + t); c.quadraticCurveTo(x + u, y + v, x + u - t, y + v); c.quadraticCurveTo(x + u, y + v, x + u, y + v - t); c.fill(); } }
  c.restore(); c.lineWidth = q.or ? 9 : 5; c.strokeStyle = q.c; c.beginPath(); c.roundRect(x + 2, y + 2, w - 4, l - 4, 11); c.stroke();
}
/** la vitrine derrière le double : le skin visé, sinon celui qu'on porte */
function vitrine(c, w, h, i) {
  const s = SKINS[i] || SKINS[0], q = rarete(s); habiller(c, 0, 0, w, h, { teinte: q.c, fond: q.or ? ['#4a3506', '#120c01'] : undefined });
  mot(c, q.n, 56, 92, 40, q.c, 420, 'left', OS, 600); mot(c, s.n.toUpperCase(), 56, 196, 84, '#fff3da', w - 500, 'left'); mot(c, s.t, 56, 258, 34, '#d8c6a2', w - 500, 'left', SY, 600);
  c.fillStyle = q.c; c.beginPath(); c.roundRect(w - 420, 62, 364, 140, 26); c.fill(); mot(c, prixDe(s), w - 238, 160, 76, '#1a1204', 330);
  mot(c, s.prix ? (s.ep ? 'ou par une épreuve' : 'Boutique : bientôt') : s.ep ? 'Survie : atteindre la vague 10' : 'Offert à tous', w - 238, 252, 32, '#e8dcc2', 390, 'center', SY, 600);
  c.fillStyle = q.c; c.fillRect(56, 296, w - 112, 4); halo(c, 220, h - 220, 200); portrait(c, i, 70, h - 400, 300, 330);
  mot(c, i === (OPT.skin || 0) ? '✓ PORTÉ' : 'Touche la carte', w - 190, h - 190, 38, i === (OPT.skin || 0) ? '#7dffb8' : '#e8dcc2', 300);
  if (i !== (OPT.skin || 0)) mot(c, 'pour l\'essayer', w - 190, h - 140, 34, '#cbb89a', 300, 'center', SY, 600);
}
/** la carte visée se soulève, grossie, avec son prix */
let lp = null, lpI = -1, lpT = 0;
function loupe(sur) {
  if (sur?.k !== 'skin') { lp.m.visible = false; lpI = -1; return; } if (sur.v !== lpI) { lpI = sur.v; lpT = temps; const c = lp.q.x; c.clearRect(0, 0, lp.q.w, lp.q.h); c.save(); c.shadowColor = rarete(SKINS[lpI]).c; c.shadowBlur = 34; c.fillStyle = '#000'; c.beginPath(); c.roundRect(36, 36, CL * E, CH * E, 14); c.fill(); c.restore(); carteSkin(c, place(lpI), 36, 36); lp.q.t.needsUpdate = true; }
  const t = Math.min(1, (temps - lpT) / .14), e = 1 + .30 * t * (2 - t); lp.m.visible = true; lp.m.position.set(sur.x, sur.y, .02 + .06 * t); lp.m.scale.setScalar(e);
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
function cadre(L, l, porte, mur, texte) { const b = .035, q = toile(L + 2 * b, l + 2 * b), c = q.x; c.lineWidth = porte ? 15 : 7; c.strokeStyle = porte ? '#ffb43a' : '#fff3da'; c.beginPath(); c.roundRect(9, 9, q.w - 18, q.h - 18, 18); c.stroke(); if (porte) { c.fillStyle = '#ffb43a'; c.beginPath(); c.roundRect(9, 9, 118, 44, [18, 0, 18, 0]); c.fill(); mot(c, texte, 66, 42, 28, '#2a1403', 104); } const m = plan(q, L + 2 * b, l + 2 * b, 0, 0, .012, mur, porte ? 4 : 5); m.visible = false; return m; }
/** le vrai portrait d'un skin, pour l'écran du groupe ; une silhouette tant qu'il n'est pas chargé */
export function portraitSkin(c, i, x, y, w, l) { if (im) { halo(c, x + w / 2, y + l * .45, w * .6); portrait(c, SKINS[i] ? i : 0, x, y, w, l); } else { c.fillStyle = '#5a5148'; c.beginPath(); c.arc(x + w / 2, y + l * .36, w * .19, 0, 7); c.fill(); c.beginPath(); c.ellipse(x + w / 2, y + l * .86, w * .36, l * .30, 0, Math.PI, 0); c.fill(); } }
/** le portrait du monstre joué, pour les cartes de La Chasse */
export const portraitMonstre = (c, m, x, y, w, l) => { const i = singeDe(m); if (!im || i < 0) return; const g = c.createRadialGradient(x + w / 2, y + l * .45, 6, x + w / 2, y + l * .45, w * .62); g.addColorStop(0, 'rgba(226,96,62,.85)'); g.addColorStop(.6, 'rgba(150,38,24,.5)'); g.addColorStop(1, 'rgba(110,20,14,0)'); c.fillStyle = g; c.fillRect(x, y, w, l); c.filter = 'brightness(1.08)'; portrait(c, i, x, y, w, l); c.filter = 'none'; };
/** l'écran du coin : un monstre à la fois, où il vit et ce qu'il sait faire */
export function ecranMonstre(c, w, h, k, ou) { const m = MON[k % 4], s = SKINS[singeDe(m)], q = POUVOIR[m]; c.clearRect(0, 0, w, h); habiller(c, 0, 0, w, h, { teinte: '#b4452c', fond: ['#2a0f0b', '#070506'] }); portraitMonstre(c, m, 20, h - 376, 320, 352); mot(c, 'DOSSIER MONSTRE ' + (k % 4 + 1) + ' / 4', 46, 52, 22, '#ff8a6a', 300, 'left', OS, 600); mot(c, s.n, 330, 108, 60, '#ffe3d2', w - 350, 'left'); mot(c, ou, 332, 146, 24, '#ffb43a', w - 350, 'left', OS, 600); mot(c, q.n ? q.n.toUpperCase() : 'SANS ATOUT', 332, 206, 28, '#ffd9a0', w - 350, 'left', OS, 600); q.v.forEach((t, j) => mot(c, t, 332, 244 + j * 32, 24, '#e2d0b4', w - 350, 'left', SY, 500)); mot(c, 'Touche l\'écran : monstre suivant', w - 46, h - 30, 20, '#a08c78', w - 350, 'right', SY, 600); }
/** o : { ouvrirMur, bouton, zone } de la planque ; ouvrirMur rend le mur */
export async function batirVestiaire({ ouvrirMur, bouton, zone }) {
  im = await planche().catch(e => (console.warn('portraits', e), null));
  pan = ouvrirMur(PX, .66, Math.PI / 2); { const q = toile(LP, HP); for (let p = 0; p < NC_ * NR; p++) carteSkin(q.x, p); plan(q, LP, HP, 0, YP, 0, pan, 3); }
  bouton('titre', 0, 0, 2.84, 3.3, .28, (c, w, h) => { c.clearRect(0, 0, w, h); habiller(c, 0, 0, w, h, { r: 20 }); mot(c, 'TON SINGE', 46, 51, 38, '#ffcf7a', 240, 'left'); mot(c, (SKINS[OPT.skin] || SKINS[0]).n, w - 46, 51, 38, '#fff3da', w - 300, 'right', OS, 600); });
  for (let i = 0; i < NSK; i++) { const p = place(i); zone('skin', i, (p % NC_ + .5) * PASX - LP / 2, YP + HP / 2 - ((p / NC_ | 0) + .5) * PASY, CL, CH); } CA.skin = cadre(CL, CH, 1, pan, 'PORTÉ'); CA.surS = cadre(CL, CH, 0, pan);
  pam = ouvrirMur(PX, EZ, Math.PI / 2); vit = toile(LM + .24, HM + .26); vitM = plan(vit, LM + .24, HM + .26, 0, YM, .004, pam, 3); vitI = -1;
  const ql = toile(CL + .17, CH + .17); lp = { q: ql, m: plan(ql, CL + .17, CH + .17, 0, 0, .02, pan, 8) }; lp.m.visible = false;
  dbl = new Singe(0); dbl.solY = 0;
}
/** un clic sur le vestiaire ; vrai si c'était pour lui */
export function presserVestiaire(b) {
  if (b.k === 'skin') { OPT.skin = b.v; vuM = 0; memoriser(); message(`${SKINS[b.v].n} : ${SKINS[b.v].t}`, 2.5); return true; }
  if (b.k === 'mon') { OPT.mon = b.v; vuM = temps + 25; memoriser(); message(`${SKINS[singeDe(b.v)].n}. ${POUVOIR[b.v].t}`, 3.5); Son.jouer(CRI(b.v), V(EX, 1, EZ)); return true; } return b.k === 'vitrine';
}
/** sur : le bouton visé, ou rien */
export function majVestiaire(sur) {
  if (!pan) return; const poser = (m, b) => { m.visible = !!b; if (b) m.position.set(b.x, b.y, m.position.z); }, bt = (k, v) => BZ.find(b => b.k === k && b.v === v); poser(CA.skin, bt('skin', OPT.skin || 0)); poser(CA.mon, bt('mon', OPT.mon)); poser(CA.surS, sur?.k === 'skin' ? sur : null); poser(CA.surM, sur?.k === 'mon' ? sur : null); loupe(sur); const vi = sur?.k === 'skin' ? sur.v : OPT.skin || 0, cle = vi * 100 + (OPT.skin || 0); if (cle !== vitI) { vitI = cle; vit.x.clearRect(0, 0, vit.w, vit.h); vitrine(vit.x, vit.w, vit.h, vi); vit.t.needsUpdate = true; }
}
export const BZ = [];
/** le double tourne sur l'estrade : ton singe, ou le monstre que tu viens de choisir ; il salue de temps en temps */
export function dessinerVestiaire(horde, dt) {
  if (!dbl) return; if (P.zone !== 'planque' || G.ph !== 'planque' || !voitVote()) { vuM = 0; return dbl.ranger(); }
  const mo = vuM > temps, k = mo ? singeDe(OPT.mon) : OPT.skin || 0, e = SKINS[k].ech || 1; if (k !== surT) { surT = k; chgT = temps; dbl.pit = undefined; } dbl.skin = k; dbl.ech = e; dbl.solY = EY; dbl.vip = !mo && OPT.vip; dbl.acc = mo ? '' : OPT.acc;
  const d = temps - chgT, tour = d < .9 ? (1 - d / .9) ** 2 : 0, saut = d < .6 ? Math.sin(d / .6 * Math.PI) * .12 : 0;
  const a = -Math.PI / 2 + .55 * Math.sin(temps * .45) + tour * Math.PI * 2, q = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), a), c = Math.cos(a), s = Math.sin(a);
  const w = temps % 12, f = (de, au) => Math.max(0, Math.min(1, (w - de) * 2.5, (au - w) * 2.5)), sal = f(.4, 3.2), poit = f(3.8, 6.6), muscles = f(7.2, 10), men = mo ? .5 + .5 * Math.sin(temps * 1.1) : 0; dbl.cy = a;
  const mains = [0, 1].map(i => { const g = i ? 1 : -1, repos = V(g * .3, .05, -.16), pose = repos.clone(), lever = (v, p) => pose.lerp(v, p);
    if (i) lever(V(.42 + .07 * Math.sin(temps * 9), .95, -.2), sal); const bat = Math.max(0, Math.sin(temps * 11 + i * Math.PI)); lever(V(g * (.09 + .05 * bat), .62, -.24 - .1 * bat), poit); lever(V(g * .44, .9 + .04 * Math.sin(temps * 5), -.08), muscles); lever(V(g * .42, .47, -.32), men);
    const l = pose.multiplyScalar(e); l.y += EY + saut; const haut = Math.max(i ? sal : 0, muscles), r = new T.Quaternion().setFromEuler(new T.Euler(1.35 * haut, i ? .25 * Math.sin(temps * 9) * sal : 0, g * 1.35 * (1 - haut) * (1 - poit) * (1 - .6 * men), 'YXZ')); return { p: V(EX + l.x * c + l.z * s, l.y, EZ - l.x * s + l.z * c), q: q.clone().multiply(r) }; });
  dbl.maj({ p: V(EX, EY + saut + (.84 + .008 * Math.sin(temps * 1.7) + .02 * poit * Math.abs(Math.sin(temps * 11))) * e, EZ), q }, mains, 0, dt, 0); dbl.dessiner(horde);
}
