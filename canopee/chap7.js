// Hard Monkey — chapitre 7, « Numéro quatre » : l'épave en feu, Léa coincée, trois objets à ramener sans bruit, et DARKMONKEY à piéger
// L'hôte arbitre (hote), chacun dessine et agit (maj) ; l'état commun est G.ch.rc, envoyé avec celui de la chasse.
import { lutte, motLutte } from './lutte.js';
import * as T from './lib/three.module.js';
import * as Son from './son.js';
import { N, hote as versHote } from './reseau.js';
import { construireEpave, EPAVE as E } from './epave.js';
import { appui, RIV, TEX, rayon, solE } from './monde.js';
import { capter } from './eau.js';
import { Lea } from './lea.js';
import { Abysses } from './abysses.js';
import { extincteur, pince, trousse, collier, dictaphone } from './objets7.js';
import { objet, monter } from './charge.js';
import { mergeGeometries as uniG } from './lib/BufferGeometryUtils.js';
import { chair, visiere } from './zombis.js';
import { nettoyer, APPEL } from './cerveau.js';
import { B } from './chabot.js';
import { evt as reussite } from './succes.js';
import { pointer, secretTrouve } from './histoire.js';
import { P, G, H, S, autres, temps, nb, emettre, message, choc, vibrer, objectifSet, nomDe, Rendu, fumee, eclabousse, phase, poserEpave, explosion, lacher } from './jeu.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), clamp = T.MathUtils.clamp, al = (a, b) => a + (b - a) * Math.random(), rd = x => Math.round(x * 100) / 100, xr = () => Rendu.xr.isPresenting, tn = V(), td = V(), tq = new T.Quaternion(), HAUT = V(0, 1, 0);
export const enRecit = () => G.ph === 'chasse' && G.ch?.jeu === 'recit';
/** réglages : durée du feu, coups pour casser la sirène, secondes avant qu'il ne s'en prenne à Léa */
const RG = [{ feu: 620, sir: 3, lea: 16 }, { feu: 520, sir: 4, lea: 12 }, { feu: 430, sir: 5, lea: 9 }], D = () => RG[G.diff ?? 0], /* en Dur seulement : la sirène, Léa menacée, le réservoir qui saute. Ailleurs, sauver Léa ne fait jamais perdre */ dur = () => (G.diff ?? 0) > 1;
export const CLES = ['extincteur', 'pince', 'trousse'], FAB = { extincteur, pince, trousse }, BRUITS = { extincteur: 16, pince: 13, trousse: 6 };
let X = null; /** ce que la chasse prête au récit */ export const brancher = x => { X = x; };
const R = () => G.ch.rc, moiVif = () => !P.vue && !P.mortCh && !P.dehors && !P.terre && !P.tenu;
/* ================= la carte et ses habitants ================= */
let carte = null, lea = null, aby = null, col = null, dic = [], ban = null, cab = null, bou = new Son.Bouche({ vol: 1.9, ref: 2.4 }), recs = new Son.Bouche({ vol: 1.6, ref: 2.6 });
export async function preparer() {
  if (carte) return; const c = construireEpave(S); poserEpave(c); lea = new Lea(S); aby = new Abysses(); const [, bn] = await Promise.all([lea.charger(), objet('bananes'), bou.charger('lea').catch(() => { })]); recs.l = bou.l; recs.p = bou.p; recs.q = bou.q;
  col = collier(TEX.halo); dic = E.secrets.map(() => dictaphone(TEX.halo)); ban = monter(bn); const or = new T.MeshStandardMaterial({ color: '#ffc62a', emissive: '#6a4300', metalness: .95, roughness: .22 }); ban.traverse(o => { if (o.isMesh) o.material = or; }); { const b = new T.Box3().setFromObject(ban), m = b.getCenter(V()); const g = new T.Group(); ban.position.sub(m); g.add(ban); ban = g; }
  dic.forEach((d, i) => { d.position.copy(E.secrets[i]); d.rotation.y = i * 2 + .4; }); ban.position.copy(E.banane); c.groupe.add(col, ban, ...dic);
  cab = cables(c.groupe); capter(Rendu, S, c.groupe, c.fige);
  carte = c;
}
/* ---------- les câbles du treuil de secours : deux attachent la pale au siège, le troisième ficelle ses chevilles. Coupés, ils retombent par terre ---------- */
let txC = null; function acierTresse() { if (txC) return txC; const c = document.createElement('canvas'); c.width = 64; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#4b4f50'; x.fillRect(0, 0, 64, 128); for (let i = -4; i < 12; i++) { const g = x.createLinearGradient(0, i * 16, 0, i * 16 + 15); g.addColorStop(0, '#24272a'); g.addColorStop(.45, '#c4cacc'); g.addColorStop(1, '#2a2d2f'); x.fillStyle = g; x.beginPath(); x.moveTo(0, i * 16); x.lineTo(64, i * 16 + 32); x.lineTo(64, i * 16 + 47); x.lineTo(0, i * 16 + 15); x.fill(); } for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(${96 + 40 * Math.random() | 0},52,22,${.15 + .4 * Math.random()})`; x.beginPath(); x.arc(64 * Math.random(), 128 * Math.random(), 2 + 7 * Math.random(), 0, 7); x.fill(); } const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return txC = new T.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 1.2, metalness: .78, roughness: .4 }); }
function brin(pts, r = .0088, fin = 0) { const co = new T.CatmullRomCurve3(pts, false, 'centripetal'), L = co.getLength(), n = Math.min(420, Math.ceil(L / .012)), g = new T.TubeGeometry(co, n, r, 7), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getY(i) * 2, u.getX(i) * L * 15); const l = [g.toNonIndexed()]; if (fin) { const e = co.getPoint(1), d = co.getTangent(1); for (let k = 0; k < 9; k++) { const a = k * 2.4, w = V(Math.cos(a), Math.sin(a * 1.7) * .6 + .35, Math.sin(a)).multiplyScalar(.020 + .012 * (k % 3)), q = new T.TubeGeometry(new T.CatmullRomCurve3([e.clone().addScaledVector(d, -.02), e.clone().addScaledVector(d, .018).addScaledVector(w, .35), e.clone().addScaledVector(d, .045).add(w)]), 5, .0017, 4); l.push(q.toNonIndexed()); } } return l; }
function cables(G_) {
  const L = E.lea, ml = L.ml, m = acierTresse(), sol = (x, z) => { const p = ml(x, 0, z); return V(p.x, solE(p.x, p.z) + .012, p.z); }; lea.g.position.copy(L.p); lea.g.rotation.y = L.a; lea.g.visible = true; for (let i = 0; i < 8; i++) lea.animer(.03, i * .03, {}); lea.g.visible = false; const J = lea.wp.map(p => p.clone()), mail = l => { const q = new T.Mesh(uniG(l), m); G_.add(q); return q; }, R_ = [];
  /* deux boucles serrées : par-dessus la pale, sous le tube du siège */ for (const X_ of [.27, -.29]) { const y = E.lameH(X_), p = [], tz = .20, ty = .125, n = 3; { const s = Math.sign(X_); p.push(sol(X_ + s * 1.02, .30), sol(X_ + s * .90, .12), sol(X_ + s * .74, .16), sol(X_ + s * .62, -.02), sol(X_ + s * .44, -.06), sol(X_ + s * .26, .02), ml(X_ + s * .10, .05, .10)); } for (let k = 0; k < n; k++) { const d = (k - 1) * .021; p.push(ml(X_ + d, ty - .03, tz - .015), ml(X_ + d, ty + .06, tz - .030), ml(X_ + d, y + .020, .312), ml(X_ + d + .003, y + .034, .41), ml(X_ + d + .006, y + .028, .55), ml(X_ + d + .009, y - .004, .603), ml(X_ + d + .012, y - .052, .55), ml(X_ + d + .015, ty + .02, .30), ml(X_ + d + .018, ty - .03, tz + .018)); } { const s = Math.sign(X_); p.push(ml(X_ - s * .02, .05, .30), sol(X_ + s * .06, .44), sol(X_ + s * .20, .60), sol(X_ + s * .38, .60), sol(X_ + s * .50, .76), sol(X_ + s * .42, .94), sol(X_ + s * .58, 1.06)); } const s = Math.sign(X_), e = []; e.push(mail([...brin([sol(X_ + s * 1.02, .30), sol(X_ + s * .90, .12), sol(X_ + s * .74, .16), sol(X_ + s * .62, -.02), sol(X_ + s * .44, -.06), sol(X_ + s * .20, .02), ml(X_ + s * .02, .06, .12), ml(X_, ty + .03, .22), sol(X_ + s * .05, .40), sol(X_ + s * .22, .47)], .0088, 1), ...brin([sol(X_ + s * .58, 1.06), sol(X_ + s * .42, .94), sol(X_ + s * .50, .76), sol(X_ + s * .30, .66), sol(X_ + s * .10, .72), sol(X_ + s * .22, .86), sol(X_ + s * .02, .92)], .0088, 1)])); R_.push({ g: mail(brin(p)), e: e[0], p: ml(X_, y + .04, .38), t: 0 }); }
  /* autour des deux chevilles */ { const kG = J[12], aG = J[13], kD = J[15], aD = J[16], p = [], c = s => { const g = kG.clone().lerp(aG, s), d = kD.clone().lerp(aD, s); return { m: g.clone().add(d).multiplyScalar(.5), w: g.distanceTo(d) / 2, g, d }; }, N = 3.2, n = 40; p.push(sol(.96, .74), sol(.84, .56), sol(.66, .62), sol(.52, .50), sol(.36, .46)); for (let i = 0; i <= n * N / 3; i++) { const u = i / (n * N / 3), a = -.4 + u * N * 6.283, q = c(.50 + .26 * u), ra = .086 - .014 * u, x = Math.cos(a), y = Math.sin(a), P_ = ml(q.m.x + x * (q.w + ra) * (1 - .10 * Math.abs(y)), Math.max(.012, q.m.y + (q.g.y - q.d.y) / 2 * x + y * ra * 1.0), q.m.z + .018 * Math.sin(a * .5)); p.push(P_); } p.push(sol(-.30, .62), sol(-.46, .56), sol(-.60, .70), sol(-.78, .62), sol(-.90, .78)); const q = c(.62); R_.push({ g: mail(brin(p)), e: mail([...brin([sol(.96, .74), sol(.84, .56), sol(.66, .62), sol(.52, .50), sol(.34, .50), sol(.24, .60), sol(.33, .70), sol(.22, .78)], .0088, 1), ...brin([sol(-.90, .78), sol(-.78, .62), sol(-.60, .70), sol(-.46, .56), sol(-.32, .62), sol(-.22, .52), sol(-.30, .74), sol(-.12, .94)], .0088, 1)]), p: ml(q.m.x, q.m.y + .075, q.m.z), t: 0 }); }
  R_.forEach(q => q.e.visible = false); return R_;
}
export const ptsEpave = () => ({ departs: E.departs.map(q => [q.x, q.y, q.z, q.a]), monstre: [[E.tan.x - 2.4, E.tan.y, E.tan.z], [-21, appui(-21, 2, 15), 15], [13, appui(13, 2, -20), -20], [-14, appui(-14, 2, -18), -18]], sortie: [E.lea.p.x, E.lea.p.y, E.lea.p.z, 0] });
/** les objets posés au départ : ce que cherche Léa, puis de quoi faire du bruit ailleurs */
export function poses() {
  const r = R(), l = E.lea.p, pr = (dx, dz) => { const x = l.x + dx, z = l.z + dz; return [x, appui(x, l.y + 1.6, z), z]; }, o = []; o.push(['extincteur', ...(r.f > 0 ? [E.extincteur.x, E.extincteur.y - .23, E.extincteur.z] : pr(1.5, -.6))]); o.push(['pince', ...(r.c < 3 ? [E.pince.x, E.pince.y - .02, E.pince.z] : pr(1.2, .9))]); o.push(['trousse', ...(r.s ? pr(.5, .7) : [E.trousse.x, E.trousse.y - .12, E.trousse.z])]);
  for (const [y, x, z] of [['bidon', -7.4, -5.6], ['boite', -8.6, .6], ['bidon', -4.2, -2.2], ['boite', -12.8, 9.4], ['bidon', 14.4, -3.4], ['boite', 18.6, 8], ['reveil', 2.2, -4.4], ['bidon', -2.8, 6.4], ['boite', 24.6, 4.8]]) o.push([y, x, appui(x, 2.4, z), z]); return o.map(q => q.map((v, i) => i ? rd(v) : v));
}
/* ================= l'état, chez l'hôte ================= */
const etat0 = cp => ({ et: cp > 1 ? 4 : cp ? 1 : 0, cp, k: cp ? .5 : .1, f: cp ? 0 : 1, c: cp > 1 ? 3 : 0, s: cp > 1 ? 1 : 0, a: cp > 1 || !dur() ? 2 : 0, ah: 0, p: cp > 1 ? 1 : 0, t: 0, th: 1, sec: 0, dors: 1, col: null });
const HO = { t: 0, ne: 0, file: [], finL: 0, dit: {}, vient: 0, sT: 0, tT: 0, fin: 0, tA: 0, chut: 0, rap: 0 };
/** au début de chaque manche : l'état du point de reprise */
export function nouvelle() { const C = G.ch, a = C.rc, cp = a ? a.cp : C.cp0 || 0; C.rc = etat0(cp); if (a) { C.rc.sec = a.sec; C.rc.dors = 0; } Object.assign(HO, { t: 0, ne: 0, file: [], finL: 0, dit: {}, vient: 0, sT: 0, tT: 0, fin: 0, tA: 0, chut: 0, rap: temps + 70, ech: 0 }); aby?.raz(); B.fuit = 0; }
const dire = (k, o = {}) => { if (o.un && HO.dit[k]) return; HO.dit[k] = temps; if (o.vite) HO.file.length = 0; HO.file.push({ k, t: temps + (o.dans || 0), vite: o.vite }); };
/** la prochaine phrase part quand la précédente est finie */
function parler() { const q = HO.file[0]; if (!q || temps < q.t || temps < HO.finL && !q.vite) return; HO.file.shift(); const l = variante(q.k); if (!l) return; const d = bou.l?.[l]?.[3] || 2.5; HO.finL = temps + d + .35; emettre({ k: 'rl', l, d }); }
const recent = []; function variante(k) { const l = Object.keys(bou.l || {}).filter(q => q.replace(/\d+$/, '') === k || q === k); if (!l.length) return null; const n = l.filter(q => !recent.includes(q)), r = (n.length ? n : l)[Math.random() * (n.length || l.length) | 0]; recent.push(r); if (recent.length > 9) recent.shift(); return r; }
/** ce qu'il faut faire maintenant : la phrase de Léa qui aide */
const conseil = () => { const r = R(); return r.et >= 5 ? 'collier' : r.et === 4 ? r.t ? 'rate' : 'piege2' : r.a === 1 ? 'sirene2' : r.et === 3 ? 'pale1' : r.f > 0 ? 'ouext' : r.c < 3 ? 'oupin' : r.s ? 'pale1' : 'outro'; };
export function hote(dt, J) {
  const C = G.ch, r = R(), l = E.lea.p; HO.t += dt; parler(); if (HO.ech) { if (temps > HO.ech) { HO.ech = 0; X.manche(); } return; }
  if (r.et === 0) { if (HO.t > .6) dire('reveil1', { un: 1 }), dire('reveil2', { un: 1, dans: .2 }); if (HO.dit.reveil2 && !HO.file.length || HO.t > 9) { r.et = 1; X.etat(); dire('ouext', { dans: .8 }); } }
  if (r.et === 4 && !HO.dit.piege1) dire('piege1', { un: 1, dans: 1 });
  /* le numéro quatre arrive : d'abord une voix au loin */
  if (!HO.ne && (HO.t > (r.cp ? 9 : 34) || J.some(j => j.p.x > 12))) { HO.ne = 1; const p = r.et >= 4 ? V(E.tan.x - 2, E.tan.y + .8, E.tan.z) : J.some(j => j.p.x > 9) ? V(-22, appui(-22, 2, 12) + .8, 12) : V(E.tan.x - 2.4, E.tan.y + .8, E.tan.z); X.naitre(p); setTimeout(() => enRecit() && X.parole('rtombe', 1), 1500); }
  /* le feu gagne le réservoir */
  if (r.f > 0 && r.et > 0) { r.k = Math.min(1, r.k + dt * .9 / D().feu); if (!dur()) r.k = Math.min(r.k, .6); if (r.k > .61) dire('feu1', { un: 1 }); if (r.k > .8) dire('feu2', { un: 1, vite: 1 }); if (r.k >= 1) return echec('feu'); }
  /* deux objets sur trois : la sirène se déclenche toute seule */
  const faits = (r.f <= 0) + (r.c >= 3) + r.s; if (r.et === 1 && !r.a && faits >= 2) { HO.tA ||= temps + 7; if (temps > HO.tA) { r.a = 1; r.ah = 0; HO.vient = 0; X.etat(); emettre({ k: 'rev', e: 'sirene' }); dire('sirene1', { vite: 1 }); } }
  if (r.a === 1) { if ((HO.sT -= dt) < 0) { HO.sT = 1.2; X.entendre({ p: E.sirene.clone(), r: 95, y: 'sirene', pri: 2.2 }); } if (temps - (HO.dit.sirene1 || 0) > 14 && temps - (HO.dit.sirene2 || 0) > 13) dire('sirene2'); }
  /* il renifle Léa : il faut l'attirer ailleurs */
  const dl = B.et === 'absent' ? 99 : Math.hypot(B.p.x - l.x, B.p.z - l.z), chez = dl < 3.4 && Math.abs(B.p.y - l.y) < 2.4 && !['capture', 'sonne', 'chasse'].includes(B.et); if (r.et < 4 && r.et > 0) { if (chez && (r.a === 1 || HO.vient > 0)) { if (!HO.vient) { dire('vient', { vite: 1 }); emettre({ k: 'rev', e: 'vient' }); } HO.vient += dt; r.v = rd(HO.vient / D().lea); if (HO.vient > D().lea) return echec('lea'); } else if (HO.vient > 0) { HO.vient = Math.max(0, HO.vient - dt * (dl > 6 ? 3 : .6)); r.v = rd(HO.vient / D().lea); if (!HO.vient && r.a !== 1) dire('sauve', { un: 1 }); } }
  if (r.et === 1 && faits === 3 && r.a === 2) { r.et = 3; X.etat(); dire('pale1', { dans: 1.2 }); }
  if (B.et === 'chasse' && r.et < 4) r.dors = 0;
  /* le piège : il revient toujours vers l'épave, il entend Léa qui se traîne */
  if (r.et === 4 && HO.ne && B.et !== 'absent' && (HO.tT -= dt) < 0) { HO.tT = al(13, 20); if (B.et === 'rode' || B.et === 'ecoute') { const t = E.tronc.p; X.entendre({ p: V(t.x + al(-7, -2), t.y - 4, t.z + al(-4, 5)), r: 90, y: 'lea', pri: 1 }); } }
  if (r.t === 1 && r.ch && temps > r.ch) { r.ch = 0; impact(J); }
  if (r.et === 5 && HO.fuit && temps > HO.fuit) { HO.fuit = 0; B.fuit = 1; X.fuir(E.fuite); emettre({ k: 'rev', e: 'fuit', p: r.col }); dire('collier', { dans: 1.6 }); }
  if (r.et === 6 && temps > HO.fin) { HO.fin = 1e9; phase('planque', { c7: r.dors ? 2 : 1, q: HO.pris ?? N.moi }); return; }
  /* un conseil quand on tourne en rond */
  if (r.et > 0 && r.et < 5 && temps > HO.rap) { HO.rap = temps + 95; if (!HO.file.length) dire(conseil()); }
  aby.hote(dt, J, G.diff ?? 0, emettre); objetsCles();
}
/** le tronc touche le sol : sur lui, sur quelqu'un, ou sur rien */
function impact(J) {
  const r = R(), t = E.tronc, d = t.d, dist = p => { const x = p.x - t.p.x, z = p.z - t.p.z, u = clamp(x * d.x + z * d.z, -t.L / 2, t.L / 2); return Math.hypot(x - d.x * u, z - d.z * u); }; for (const j of J) if (j.lib && dist(j.p) < .8 && j.p.y < t.bas + 2) X.finir(j.id, 7);
  if (r.et >= 4 && !['absent', 'capture'].includes(B.et) && dist(B.p) < 1.45 && B.p.y < t.bas + 2.2) { r.et = 5; const p = B.p.clone().addScaledVector(V(-d.z, 0, d.x), 1.5); r.col = [rd(p.x), rd(appui(p.x, t.bas + 1, p.z) + .05), rd(p.z)]; B.et = 'sonne'; B.t = -9; B.l = []; B.r = null; B.fuit = 1; HO.fuit = temps + 5.2; emettre({ k: 'rev', e: 'touche', p: [rd(B.p.x), rd(B.p.y), rd(B.p.z)] }); dire('touche', { vite: 1 }); setTimeout(() => enRecit() && X.parole('rcollier', 1), 1500); X.etat(); }
  else if (r.et === 4) { dire('rate', { vite: 1 }); if (B.et !== 'absent') { X.entendre({ p: t.p.clone().setY(t.bas), r: 60, y: 'tronc' }); if (Math.random() < .5) setTimeout(() => enRecit() && X.parole('rpiege', 1), 2600); } }
}
/** l'hôte garde trace des objets utiles : posés ailleurs, tombés dans le vide, ou dans les mains de quelqu'un qui est parti */
function objetsCles() { const C = G.ch; for (const o of X.LEU) { if (!CLES.includes(o.y)) continue; if (o.et === 'main' && o.par && !X.ids().includes(o.par[0])) emettre({ k: 'cobj3', i: o.i, p: o.p.toArray().map(rd), v: [0, 0, 0], id: 0 }); if (o.et === 'pose') { const b = C.obj[o.i]; if (o.p.y < -8) { const q = poses()[o.i]; emettre({ k: 'cobj3', i: o.i, p: [q[1], q[2] + .4, q[3]], v: [0, 0, 0], id: 0 }); } else if (b && Math.hypot(b[1] - o.p.x, b[3] - o.p.z) > .05) C.obj[o.i] = [b[0], rd(o.p.x), rd(o.p.y - o.h), rd(o.p.z)]; } } }
const TXE = { feu: ['LE RÉSERVOIR A SAUTÉ', 'Trouve l\'extincteur plus vite'], lea: ['IL A EU LÉA', 'Attire-le loin d\'elle : lance, crie, cours'], morts: ['PLUS PERSONNE DEBOUT', 'On reprend au dernier point'] };
/** raté : tout le monde repart du dernier point de reprise */
export function echec(y) { if (HO.ech) return; HO.ech = temps + 5; HO.file.length = 0; B.et = 'absent'; if (y === 'lea') { const d = bou.l?.crie1?.[3] || 2; emettre({ k: 'rl', l: 'crie1', d }); } emettre({ k: 'rech', y }); }
const point = cp => { const r = R(); if (cp <= r.cp) return; r.cp = cp; X.etat(); emettre({ k: 'rcp', cp }); };
const pres = (id, p, d) => { const t = id === N.moi ? P.tete.p : autres.get(id)?.tete.p; return !!t && t.distanceTo(p) < d; };
/* ================= messages ================= */
export function msg(m, de) {
  const r = R(); if (!r) return true; const A = m.a === N.moi;
  switch (m.k) {
    case 'rl': entendreLea(m); return true;
    case 'rev': evenement(m); return true;
    case 'rcp': message('Point de reprise', 2.5); Son.jouer('soin', null); pointer(7, { cp: m.cp }); return true;
    case 'rech': { const [a, b] = TXE[m.y]; if (m.y === 'feu') { explosion(E.reservoir || E.feu); Son.jouer('boum', E.feu); choc(.9); H.forEach(h => vibrer(h, 1, 700)); } P.tenu = null; X.noir(a, b, 0, m.y === 'lea' ? 1.1 : 3); return true; }
    case 'rfeu': if (N.hote && r.f > 0 && pres(de, E.feu, 9)) { r.f = Math.max(0, r.f - clamp(m.d, 0, .6) / 5); if (r.f <= 0) { r.k = Math.min(r.k, .6); X.etat(); emettre({ k: 'rev', e: 'eteint' }); dire('eteint', { vite: 1 }); point(1); } } return true;
    case 'rcoupe': if (N.hote && r.c < 3 && pres(de, E.lea.p, 4)) { r.c++; X.etat(); emettre({ k: 'rev', e: 'coupe', n: r.c }); dire('coupe' + r.c, { vite: 1 }); } return true;
    case 'rsoin': if (N.hote && !r.s && pres(de, E.lea.p, 4)) { r.s = 1; X.etat(); emettre({ k: 'rev', e: 'soin' }); dire('soin', { dans: 1.4 }); if (Math.random() < .5) setTimeout(() => enRecit() && B.et !== 'absent' && X.parole('rnid', 1), 6000); } return true;
    case 'rsir': if (N.hote && r.a === 1 && pres(de, E.sirene, 4)) { r.ah++; emettre({ k: 'rev', e: 'coup', n: r.ah }); if (r.ah >= D().sir) { r.a = 2; X.etat(); emettre({ k: 'rev', e: 'silence' }); dire('calme', { dans: 1.2, vite: 1 }); } } return true;
    case 'rpale': if (N.hote && r.et === 3 && pres(de, E.lea.p, 5)) { r.p = Math.max(r.p, clamp(m.v, 0, 1)); if (m.v > .35) dire('pale2', { un: 1, vite: 1 }); if (r.p > .96) { r.p = 1; r.et = 4; HO.tT = 9; X.etat(); emettre({ k: 'rev', e: 'libre' }); dire('libre', { vite: 1 }); point(2); } } return true;
    case 'rtreuil': if (!N.hote) return true; if (m.y && r.t === 0 && r.th >= 1) { r.t = 1; r.th = 0; r.ch = temps + .96; X.etat(); emettre({ k: 'rev', e: 'tombe' }); } else if (!m.y && r.t === 1 && !r.ch && r.et < 5) { r.th = Math.min(1, r.th + clamp(m.d, 0, .5) / 4.6); if (r.th >= 1) { r.t = 0; X.etat(); emettre({ k: 'rev', e: 'arme' }); } } return true;
    case 'rcol': if (N.hote && r.et === 5 && r.col && pres(de, tn.set(...r.col), 3.4)) { r.et = 6; HO.pris = de; HO.fin = temps + 8.5; X.etat(); emettre({ k: 'rev', e: 'pris', a: de }); dire('fin', { vite: 1, dans: .5 }); } return true;
    case 'rsec': if (N.hote && !(r.sec >> m.i & 1)) { r.sec |= 1 << m.i; X.etat(); emettre({ k: 'rsec2', i: m.i, a: de }); } return true;
    case 'rsec2': trouver(m); return true;
    case 'rag': if (m.e === 'eveil') { const a = aby.l[m.i]; if (A) { message('Quelque chose a bougé au fond…', 2); vibrer(H[0], .4, 200); vibrer(H[1], .4, 200); } if (P.tete.p.distanceTo(a.p) < 8) Son.jouer('plainte', a.p); } else if (A && !P.noye) { P.noye = { i: m.i, t: temps, eff: 0 }; Son.jouer('mal'); H.forEach(h => { vibrer(h, 1, 500); h.prise = null; }); choc(.4); message(xr() ? `UN ABYSSÉ TE TIENT : ${motLutte(H, P.perdu)} !` : 'UN ABYSSÉ TE TIENT : MARTÈLE ESPACE !', 2.4); } return true;
    case 'rab': if (!N.hote) aby.recevoir(m.l); return true;
    case 'raglib': if (N.hote) aby.libere(de); return true;
    case 'rnoy': if (N.hote) { aby.libere(de); X.finir(de, 8); } return true;
    case 'rfort': if (N.hote && temps > HO.chut && r.et < 5) { HO.chut = temps + 13; dire('chut' + (1 + Math.random() * 4 | 0), { vite: 1 }); if (HO.ne && B.et !== 'absent' && Math.random() < .5) { setTimeout(() => enRecit() && X.parole('rchut', 1), 2300); if (!HO.dit.chut5) dire('chut5', { un: 1, dans: 5 }); } } return true;
    case 'rind': if (N.hote && !HO.file.length && temps > HO.finL + 4) dire(conseil()); return true;
    case 'rdit': if (N.hote) repondre(m.t, de); return true;
  } return false;
}
/* ================= Léa parle, écoute et répond ================= */
const LP = { fin: 0, dit: '', g: '', gT: 0 }, bL = V();
const VISE = { ouext: () => E.extincteur, oupin: () => E.pince, outro: () => E.trousse, piege: () => E.tronc.p, sirene: () => E.sirene, vient: () => X.BN.p };
function entendreLea(m) { if (P.zone !== 'epave') return; const p = lea.bouche(bL), d = p.distanceTo(P.tete.p), loin = d > 9; bou.vol = loin ? 1 : 2; const du = bou.dire(m.l, loin ? null : p), t = bou.texte(m.l), k = m.l.replace(/\d+$/, ''); LP.fin = temps + (m.d || du); LP.dit = t; if (k === 'chut') { LP.g = 'chut'; LP.gT = temps + 2.6; } else if (VISE[k]) { LP.g = 'montre'; LP.gT = temps + 3.4; LP.v = VISE[k]; } if (t) message(`LÉA : « ${t} »`, Math.max(2.6, (m.d || du) + .9)); }
/** ma phrase s'adresse-t-elle à elle ? */
export function pourLea(t) { if (!lea?.g.visible || P.zone !== 'epave' || R().et > 5) return false; const n = nettoyer(t), d = P.tete.p.distanceTo(E.lea.p); return / lea /.test(n) && d < 16 || d < 5.5 && !APPEL.test(n) && !/ (darkmonkey|gorille|monstre) /.test(n); }
export const direLea = t => { if (temps < LP.fin + .6 && LP.dit && nettoyer(LP.dit).includes(nettoyer(t).trim().slice(0, 14))) return; versHote({ k: 'rdit', t: t.slice(0, 120) }); };
const SUJ = [['ouext', / (extincteur|feu|flammes?|eteindre) /], ['oupin', / (pince|coupe boulons?|cables?|riviere) /], ['outro', / (trousse|soins?|taniere|nid|pansement) /], ['piege2', / (piege|tronc|treuil) /], ['aide', / (ou|quoi faire|on fait quoi|je fais quoi|comment|aide moi|aidez|cherche|objectif|besoin|prochain) /], ['qui', / (qui es tu|t es qui|tu es qui|ton nom|comment tu t appelles?|pilote) /], ['cava', / (ca va|tu vas bien|blessee?|t as mal|tu as mal|jambes?) /], ['merci', / merci /], ['peur', / (peur|flippe|angoisse) /], ['blague', / (blague|rigole|drole|raconte|chante|mdr|haha) /], ['lui', / (monstre|gorille|darkmonkey|aveugle|singe|il est|ou est il|c est quoi) /], ['salut', / (salut|bonjour|coucou|hello|hey|he) /]];
function repondre(t, de) { if (temps < HO.finL + .3 || HO.file.some(q => q.vite)) return; const n = nettoyer(t); let k = SUJ.find(([, x]) => x.test(n))?.[0] || (/ lea /.test(n) || Math.random() < .5 ? 'quoi' : null); if (!k) return; const r = R(); if (k === 'aide' || k === 'ouext' && r.f <= 0 || k === 'oupin' && r.c > 2 || k === 'outro' && r.s || k === 'piege2' && r.et !== 4) k = conseil(); dire(k, { vite: 1 }); }
/* ================= ce qui arrive, chez chacun ================= */
const EFF = { sT: 0, fall: 0, y0: 0, touche: 0 };
function evenement(m) {
  const p = E.lea.p; if (P.zone !== 'epave' && !P.vue) return; switch (m.e) {
    case 'sirene': Son.jouer('sirene', E.sirene); EFF.sT = 2.6; choc(.2); H.forEach(h => vibrer(h, .8, 300)); message('LA SIRÈNE ! Casse le boîtier rouge sur la coque', 4); break;
    case 'vient': message('IL RENIFLE LÉA : attire-le ailleurs !', 3); break;
    case 'eteint': Son.jouer('gagne'); for (let i = 0; i < 6; i++) fumee(E.feu.clone().add(V(al(-1, 1), al(-.4, .6), al(-1, 1))), 2, '#c8d0d2', .3, 1.6, 2.6, .7, .5); message('Feu éteint. Le réservoir tiendra', 3); break;
    case 'coupe': Son.jouer('cable', cab[m.n - 1].p); message(m.n < 3 ? `Câble coupé : ${m.n}/3` : 'Les trois câbles ont lâché', 2.5); cab[m.n - 1].t = temps; break;
    case 'soin': Son.jouer('soin', p); message('Léa est soignée', 2.5); for (const o of X.LEU) if (o.y === 'trousse') ranger(o); break;
    case 'coup': Son.jouer('tole', E.sirene); for (let i = 0; i < 3; i++) fumee(E.sirene.clone(), 1, '#ffd27a', .02, .1, .4, .8, .9); break;
    case 'silence': Son.jouer('gresil', E.sirene); message('Sirène cassée. Il cherche encore : éloigne-le', 3.5); break;
    case 'libre': Son.jouer('tole', p); Son.jouer('gagne'); message('Léa est libre !', 3); break;
    case 'tombe': EFF.fall = temps; EFF.y0 = E.tronc.m.position.y; EFF.touche = 0; Son.jouer('levier', E.treuil); Son.jouer('corde', E.treuil); break;
    case 'arme': Son.jouer('levier', E.treuil); message('Le tronc est remonté', 2); break;
    case 'touche': { const q = V(...m.p); Son.jouer('os', q); Son.jouer('rug', q); choc(.6); H.forEach(h => vibrer(h, 1, 600)); message('EN PLEIN DESSUS !', 2.6); break; }
    case 'fuit': { const q = V(...m.p); Son.jouer('chaine', q); Son.jouer('rug', X.BN.p); break; }
    case 'pris': Son.jouer('gagne'); message(m.a === N.moi ? 'Tu as le collier du numéro quatre' : `${nomDe(m.a)} a le collier`, 4); setTimeout(() => enRecit() && X.noir('', '', 0, .5), 5600); break;
  }
}
const ranger = o => { if (o.par?.[0] === N.moi) { const h = H[o.par[1]]; if (h.objet?.o === o) h.objet = null; } o.par = null; o.et = 'fini'; };
const TXS = ['Journal du gardien', 'Dossier de Morvan', 'Banane d\'or'];
function trouver(m) { const p = m.i < 2 ? dic[m.i].position : ban.position; Son.jouer('gagne', null); if (m.i < 2) { recs.dire(['garde1', 'dossier1'][m.i], p); LP.rec = temps + (recs.l?.[['garde1', 'dossier1'][m.i]]?.[3] || 8); if (p.distanceTo(P.tete.p) < 14) message(`« ${recs.texte(['garde1', 'dossier1'][m.i])} »`, 9); } const n = secretTrouve(7, m.i); if (n === 3) reussite('or7'); setTimeout(() => message(`Secret ${n}/3 : ${TXS[m.i]}`, 3.5), m.i < 2 ? 9200 : 200); }
/* ================= à portée de main ================= */
/** outil qui sert avec la gâchette ou le clic, au lieu d'être lancé */
export const outil = o => o?.k === 'leurre' && enRecit() && (o.o.y === 'extincteur' && R().f > 0 || o.o.y === 'pince' && R().c < 3 && P.tete.p.distanceTo(E.lea.p) < 3.4);
export function inter() {
  const l = [], r = R(); if (!r || P.zone !== 'epave' || G.ch.e !== 'jeu' || !moiVif()) return l;
  if (r.a === 1) l.push({ p: E.sirene, r: .3, mot: 'casser', agir: h => cogner(h) }); if (r.et === 3) { const q = E.lea.ml(.52, E.lameH(.52) + .02, .45); l.push({ p: q, r: .6, mot: 'soulever la pale', agir: h => { FA.pale = { h, y0: h.p.y, v: 0 }; vibrer(h, .5, 80); Son.jouer('tole', q); } }); }
  if (r.et >= 4 && r.et < 5 && !FA.cric) { const q = E.treuil.clone().add(V(0, .66, 0)); l.push({ p: q, r: .46, mot: r.t ? 'remonter le tronc' : 'lâcher le tronc', agir: h => { if (!r.t) { if (temps > (FA.trT || 0)) { FA.trT = temps + 1; versHote({ k: 'rtreuil', y: 1 }); vibrer(h, 1, 150); } } else FA.cric = { h, t: 0, n: 0 }; } }); }
  if (r.et === 5 && r.col) l.push({ p: V(...r.col).add(V(0, .06, 0)), r: .45, mot: 'prendre le collier', agir: h => { versHote({ k: 'rcol' }); vibrer(h, .8, 200); } });
  dic.forEach((d, i) => { if (!(r.sec >> i & 1)) l.push({ p: d.position, r: .3, mot: 'écouter', agir: () => versHote({ k: 'rsec', i }) }); }); if (!(r.sec >> 2 & 1)) l.push({ p: ban.position, r: .34, mot: 'prendre', agir: () => versHote({ k: 'rsec', i: 2 }) }); /* les deux mains servent : ces gestes marchent même avec un outil en main */ l.forEach(o => { o.plein = 1; }); return l;
}
const TR = { a: 0, l: 0 }, FA = { pale: null, cric: null, jet: 0, env: 0, som: 0, coupe: 0, soT: 0, br: 0, coT: 0 };
function cogner(h) { if (temps < FA.coT) return; FA.coT = temps + .34; versHote({ k: 'rsir' }); vibrer(h, 1, 90); X.bruit(E.sirene, 5, 'coup'); }
/** mes gestes : arroser, couper, soigner, soulever, tourner le treuil, cogner la sirène */
function gestes(dt) {
  const r = R(), X_ = xr(), vif = moiVif() && G.ch.e === 'jeu'; if (!vif) { FA.pale = FA.cric = null; FA.som = 0; return; }
  if (r.a === 1 && X_) for (const h of H) if (!(P.perdu & 1 << h.i) && h.ext.distanceTo(E.sirene) < .26 && h.v.length() > 1.1) cogner(h);
  for (const h of H) {
    const o = h.objet?.k === 'leurre' && h.objet.o; if (!o || !CLES.includes(o.y)) continue; const m = o.m, g = m.fab;
    if (o.y === 'extincteur') { if (!h.tir || r.f <= 0 && !X_) continue; m.updateMatrixWorld(true); const p = g.localToWorld(g.buse.clone()), d = X_ ? td.set(0, -.12, -1).applyQuaternion(h.q).normalize() : td.set(0, -.10, -1).applyQuaternion(P.tete.q).normalize(); if ((FA.jet -= dt) < 0) { FA.jet = .05; const f = fumee(p.clone().addScaledVector(d, .15), 1, '#eaf2f4', .05, .75, .75, .75, .55, d.clone().multiplyScalar(5.2)); } if ((FA.soT -= dt) < 0) { FA.soT = .34; Son.jouer('gaz', p); vibrer(h, .35, 300); X.bruit(p, 7.5, 'gaz'); }
      if (r.f > 0) { let ok = 0; E.flammes.forEach(f => { if (f.t > r.k) return; const e = tn.subVectors(f.p, p), L = e.length(); if (L < 4.2 && e.divideScalar(L).dot(d) > (X_ ? .80 : .76)) ok = 1; }); if (ok) { FA.som += dt; if ((FA.env -= dt) < 0) { FA.env = .2; versHote({ k: 'rfeu', d: FA.som }); FA.som = 0; } if (X.msgOK()) message(`Le feu baisse : ${Math.round(r.f * 100)} %`, .5); } } }
    else if (o.y === 'pince' && r.c < 3) { const c = cab[r.c], bout = X_ ? g.localToWorld(g.bout.clone()) : null, ok = X_ ? bout.distanceTo(c.p) < .34 : P.tete.p.distanceTo(c.p) < 2.4 && tn.subVectors(c.p, P.tete.p).normalize().dot(td.set(0, 0, -1).applyQuaternion(P.tete.q)) > .80; if (ok && h.tir) { FA.coupe += dt; g.ouvrir(1 - clamp(FA.coupe / .9, 0, 1)); if (Math.random() < dt * 14) { vibrer(h, .5 + FA.coupe * .4, 40); } if (FA.coupe > .95) { FA.coupe = -.5; versHote({ k: 'rcoupe' }); X.bruit(c.p, 9, 'pince'); } } else { FA.coupe = FA.coupe < 0 ? Math.min(0, FA.coupe + dt) : Math.max(0, FA.coupe - dt * 2); g.ouvrir(ok ? 1 : .3); if (ok && X.msgOK()) message(X_ ? 'Serre la gâchette pour couper' : 'Maintiens le clic pour couper', .5); } }
    else if (o.y === 'trousse' && !r.s) { const c = lea.main(tn), q = X_ ? Math.min(h.ext.distanceTo(c), h.ext.distanceTo(V(E.lea.p.x, E.lea.p.y + .5, E.lea.p.z))) < .62 : P.tete.p.distanceTo(E.lea.p) < 1.95; if (q && temps > (FA.sgT || 0)) { FA.sgT = temps + 1; versHote({ k: 'rsoin' }); vibrer(h, .6, 200); } }
  }
  if (FA.pale) { const f = FA.pale, h = f.h; if (r.et !== 3 || X_ && !h.grip || P.tete.p.distanceTo(E.lame.position) > 3.4) FA.pale = null; else { f.v = X_ ? clamp((h.p.y - f.y0) / .30, 0, 1) : f.v + dt / 1.7; if (Math.random() < dt * 9) vibrer(h, .4 + .5 * f.v, 40); if ((f.e = (f.e || 0) - dt) < 0) { f.e = .15; versHote({ k: 'rpale', v: rd(Math.min(1, f.v)) }); } if (X.msgOK()) message(X_ ? 'Soulève !' : 'Tu soulèves la pale…', .4); if (f.v > 1.2) FA.pale = null; } }
  if (FA.cric) { const f = FA.cric, h = f.h, q = E.treuil; if (r.t !== 1 || X_ && !h.grip || Math.hypot(P.tete.p.x - q.x, P.tete.p.z - q.z) > 2.4) FA.cric = null; else { const k = X_ ? clamp(h.v.length() / .8, 0, 1.3) : 1; f.t += dt * k; if (f.t > .22) { versHote({ k: 'rtreuil', y: 0, d: f.t }); f.t = 0; if (++f.n % 3 === 0) { Son.jouer('cric', q, .6); vibrer(h, .5, 60); X.bruit(q, 8, 'cric'); } } if (X.msgOK()) message(`${X_ ? 'Tourne la main : ' : ''}le tronc remonte ${Math.round(r.th * 100)} %`, .4); } }
  /* trop fort, trop près d'elle */ if ((P.voix || 0) > .40 && P.tete.p.distanceTo(E.lea.p) < 9) { FA.br += dt; if (FA.br > .3 && temps > (FA.brT || 0)) { FA.brT = temps + 10; FA.br = 0; versHote({ k: 'rfort' }); } } else FA.br = Math.max(0, FA.br - dt);
}
/** tenu sous l'eau : on se débat ; rend vrai tant que ça dure */
export function noyade(dt, clav) { const n = P.noye; if (!n) return false; if (!enRecit() || P.mortCh || P.tenu || !P.nage && temps - n.t > 1.4) { P.noye = null; versHote({ k: 'raglib' }); return false; } if (xr()) { const q = lutte(H, P.perdu, .9, 3); n.eff += Math.min(q.s, 3) * dt * .42 + q.coup * .17; } else if (clav && !n.esp) { n.eff += .17; Son.jouer('nage', P.tete.p); } n.esp = clav; n.eff = Math.max(0, n.eff - dt * .06); P.air -= dt * 1.6; P.vel.y += (-1.5 - P.vel.y) * Math.min(1, dt * 3); if (Math.random() < dt * 7) H.forEach(h => vibrer(h, .5, 50)); if (X.msgOK()) { const k = Math.min(12, n.eff * 12 | 0); message(`UN ABYSSÉ TE TIENT · ${xr() ? motLutte(H, P.perdu) : 'ESPACE'} ${'█'.repeat(k)}${'░'.repeat(12 - k)}`, .4); } if (n.eff >= 1) { P.noye = null; versHote({ k: 'raglib' }); P.vel.set(0, 3.2, 0); message('Libéré ! Remonte !', 2); Son.jouer('soin'); return false; } return true; }
export const noye = () => versHote({ k: 'rnoy' });
/* ================= à chaque image ================= */
export function maj(dt) {
  const r = R(); if (!r || !carte) return; const ici = P.zone === 'epave'; lea.g.visible = ici; if (!ici) return; const C = G.ch, l = E.lea.p; if (r.et === 0 && N.hote && (C.e === 'jeu')) { } gestes(dt);
  /* le feu, la sirène, la lumière */
  E.k = r.k; E.f += clamp(r.f - E.f, -dt * .5, dt * .5); E.fum = r.f > 0 ? 1 : .45; E.alarme += ((r.a === 1 ? 1 : 0) - E.alarme) * Math.min(1, dt * 6); if (r.a === 1 && (EFF.sT -= dt) < 0) { EFF.sT = 2.75; Son.jouer('sirene', E.sirene); } if (r.f > 0 && Math.random() < dt * (.25 + r.k)) Son.jouer(Math.random() < .5 ? 'gresil' : 'branche', E.feu);
  /* Léa */
  lea.g.position.copy(l).addScaledVector(td.set(Math.sin(E.lea.a), 0, Math.cos(E.lea.a)), .58 * lea.k); lea.g.rotation.y = E.lea.a; lea.pose = r.et >= 4 ? 'libre' : 'prise'; const dm = X.BN.e === 'absent' ? 99 : X.BN.p.distanceTo(l); let c = null, d0 = 9; for (const a of [{ tete: P.tete, zone: P.vue ? '' : P.zone }, ...autres.values()]) if (a.zone === 'epave') { const d = a.tete.p.distanceTo(l); if (d < d0) { d0 = d; c = a.tete.p; } } if (dm < 6 && dm < d0) c = X.BN.p; const porte = H.some(h => h.objet?.o?.y === 'trousse') || [...autres.values()].some(a => X.LEU.some(o => o.y === 'trousse' && o.par?.[0] === a.id)); if (temps > LP.gT) LP.g = ''; lea.geste = LP.g || (!r.s && porte && d0 < 2.6 ? 'tend' : ''); if (LP.g === 'montre' && LP.v) { lea.montre.subVectors(LP.v(), l).setY(clamp(LP.v().y - l.y - .7, -1, 5)).normalize(); c = d0 < 5 ? c : LP.v(); } const parle = temps < LP.fin; lea.animer(dt, temps, { bouche: parle ? bou.levres(bou.vol > 1.5 ? lea.bouche(bL) : null) : 0, danger: clamp(1.4 - dm / 9, r.a === 1 ? .6 : 0, 1), cible: c });
  /* la pale, les câbles, le tronc */
  const L0 = E.lame.p0 ??= E.lame.position.clone(); E.lame.position.copy(L0); if (r.et === 3) E.lame.position.y += .36 * r.p; if (r.et >= 4) { E.lame.position.add(tn.set(Math.sin(E.lea.a) * 1.15, -.10, Math.cos(E.lea.a) * 1.15)); } E.lameDur.off = r.et >= 3; if (N.hote && r.et === 3 && !FA.pale) r.p = Math.max(0, r.p - dt * .8); cab.forEach((q, i) => { q.g.visible = i >= r.c; q.e.visible = !q.g.visible; });
  const t = E.tronc, m = t.m; let y = t.bas + 4.7 * r.th; if (EFF.fall) { const s = temps - EFF.fall; y = Math.max(t.bas, EFF.y0 - 4.9 * s * s); if (y <= t.bas && !EFF.touche) { EFF.touche = 1; Son.jouer('tronc', t.p); choc(clamp(.8 - P.tete.p.distanceTo(t.p) * .035, 0, .7)); for (let i = -2; i <= 2; i++) fumee(V(t.p.x + t.d.x * i, t.bas - .4, t.p.z + t.d.z * i), 2, '#6d5f48', .3, 1.7, 1.4, .8, .5); if (P.tete.p.distanceTo(t.p) < 14) H.forEach(h => vibrer(h, .8, 260)); } if (s > 1.4) EFF.fall = 0; } else if (r.et === 5 && r.col && X.BN.e === 'sonne') y = t.bas + .42 + .06 * Math.sin(temps * 17); m.position.y += (y - m.position.y) * (EFF.fall ? 1 : Math.min(1, dt * 6)); /* couché, il épouse la pente du sol */ { t.pe ??= Math.atan2(solE(t.p.x + t.d.x * t.L * .45, t.p.z + t.d.z * t.L * .45) - solE(t.p.x - t.d.x * t.L * .45, t.p.z - t.d.z * t.L * .45), t.L * .9); const k = clamp(1 - (m.position.y - t.bas) / .5, 0, 1) * t.pe; m.quaternion.setFromAxisAngle(tn.set(-t.d.z, 0, t.d.x), k); for (const q of [t.dur.a, t.dur.b]) q.y = m.position.y + ((q.x - t.p.x) * t.d.x + (q.z - t.p.z) * t.d.z) * Math.tan(k); } t.cor.forEach(q => { q.position.y = m.position.y + t.r; q.scale.y = Math.max(.1, t.haut - q.position.y); q.visible = !EFF.fall || temps - EFF.fall < .1; });
  /* le treuil : le tambour suit la corde, le levier rouge bascule quand on lâche */ { const c_ = r.th * 17; TR.a += (c_ - TR.a) * Math.min(1, dt * (EFF.fall ? 9 : 5)); E.mTreuil.tourner(TR.a); TR.l += ((r.t ? 1.15 : 0) - TR.l) * Math.min(1, dt * 12); E.mTreuil.levier.rotation.x = TR.l; }
  /* le collier et sa pierre */
  col.visible = r.et === 5 && !!r.col && X.BN.e !== 'sonne'; if (col.visible) { col.position.set(...r.col); col.rotation.set(.12, temps * .25, .06); col.eclat(.5 + .5 * Math.sin(temps * 2.2)); E.eclair = { p: new T.Vector4(col.position.x, col.position.y + .3, col.position.z, 6), c: tcv.setRGB(.03, .52, .19).multiplyScalar(.7 + .3 * Math.sin(temps * 2.2)) }; } else E.eclair = null;
  dic.forEach((d, i) => { d.visible = !(r.sec >> i & 1) || temps < (LP.rec || 0); d.voyant.material.opacity = Math.sin(temps * 4 + i) > .2 ? 1 : .12; }); ban.visible = !(r.sec >> 2 & 1); ban.rotation.y = temps * .9; ban.position.y = E.banane.y + .05 * Math.sin(temps * 2);
  objectif(r);
}
/** entre le début et la fin du dessin des corps */
export function dessiner(dt) { if (!carte || P.zone !== 'epave' || !R()) return; aby.dessiner(dt, temps, chair, id => id === N.moi ? P.tete.p : autres.get(id)?.tete.p, P.tete.p, N.hote); for (const a of aby.l) if (a.et !== 'dort' && a.vu.distanceTo(P.tete.p) < 9 && Math.random() < dt * (a.et === 'tient' ? 6 : 2)) fumee(a.vu.clone().add(V(al(-.2, .2), .5, al(-.2, .2))), 1, '#bfeaf0', .03, .08, 1.2, .5, .5); }
const tcv = new T.Color();
/** ce que l'écran rappelle */
function objectif(r) {
  const C = G.ch; if (P.vue || P.dehors || C.e !== 'jeu') return; const v = C.vies[N.moi], vi = v < 90 ? ` · ${v} vie${v > 1 ? 's' : ''}` : '', f = r.f > 0 && dur() ? ` · le réservoir saute dans ${Math.max(1, Math.ceil((1 - r.k) / .9 * D().feu / 60))} min` : '';
  objectifSet(r.et === 0 ? 'Écoute Léa' : r.v > .02 && r.et < 4 ? `Il renifle Léa ! Attire-le ailleurs : ${Math.ceil((1 - r.v) * D().lea)} s` : r.a === 1 ? 'Casse la sirène : le boîtier rouge sur la coque' : r.et === 1 ? `${1 + (r.f <= 0) + (r.c >= 3) + r.s}/3 · ${r.f > 0 ? 'Trouve l\'extincteur, éteins le feu' : r.c < 3 ? r.c ? `Coupe les câbles : ${r.c}/3` : 'Trouve la pince, libère Léa' : 'Apporte la trousse à Léa'}${f}${vi}` : r.et === 3 ? 'Soulève la pale pour libérer Léa' : r.et === 4 ? (r.t ? `Remonte le tronc au treuil${vi}` : `Attire DARKMONKEY sous le tronc, puis lâche le treuil${vi}`) : r.et === 5 ? 'Prends le collier du numéro quatre' : 'On rentre');
}
/** où mènent les flèches */
export function but() {
  const r = R(); if (!r || G.ch.e !== 'jeu' || P.zone !== 'epave' || P.dehors) return null; const o = k => X.LEU.find(q => q.y === k), tient = k => o(k)?.par?.[0] === N.moi, L = E.lea.p.clone().add(V(0, .5, 0)), B_ = (p, txt) => ({ p, txt, v: txt, dire: () => versHote({ k: 'rind' }) });
  if (r.et === 0) return null; if (r.a === 1) return B_(E.sirene, 'Casse le boîtier rouge sur la coque'); if (r.et === 3) return B_(E.lame.position, 'Soulève la pale'); if (r.et === 4) return B_(E.treuil.clone().add(V(0, .9, 0)), r.t ? 'Remonte le tronc au treuil' : 'Attire-le sous le tronc, puis lâche le treuil'); if (r.et === 5 && r.col) return B_(V(...r.col), 'Le collier'); if (r.et !== 1) return null;
  if (r.f > 0) { if (tient('extincteur')) return B_(E.feu, xr() ? 'Vise la base du feu, serre la gâchette' : 'Vise la base du feu, maintiens le clic'); } else if (r.c < 3 && tient('pince')) return B_(cab[r.c].p, 'Coupe les câbles sur ses jambes'); if (!r.s && tient('trousse')) return B_(L, 'Donne la trousse à Léa');
  const l = [r.f > 0 && ['extincteur', 'L\'extincteur clignote en haut du grand arbre'], r.c < 3 && ['pince', 'La pince est au fond de la rivière, lueur verte'], !r.s && ['trousse', 'La trousse est dans sa tanière, de l\'autre côté']].filter(Boolean).map(([k, t]) => [o(k), t]).filter(([q]) => q && q.et !== 'fini'); const q = l.find(([q]) => !q.par) || l[0]; return q ? B_(q[0].p, q[1]) : null;
}
export const sonFeu = () => E.f > .05 ? P.tete.p.distanceTo(E.feu) / Math.max(.3, E.f) : 60, sonEau = () => Math.min(Math.hypot(P.tete.p.x - 3, P.tete.p.z + 28) * .8, 6 + Math.abs(P.tete.p.x - RIV.x(P.tete.p.z)) * 1.6);
/** on quitte : tout se range */
export function quitter() { if (lea) lea.g.visible = false; bou.taire(); recs.taire(); P.noye = null; FA.pale = FA.cric = null; E.eclair = null; B.fuit = 0; EFF.fall = 0; }
export const LEA = { get l() { return lea; }, get b() { return bou; }, HO, FA, E, aby: () => aby, etat0 };
