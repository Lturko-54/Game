// Hard Monkey — chapitre 2 : ce qui dort dans les cuves du laboratoire. Les mêmes petits Ratés que chez FERROX, mais tout juste nés. Il faut deux coups de lame ou trois coups de poing ; une lame leur coupe un bras, un pied, puis la tête
import * as T from './lib/three.module.js';
import * as Son from './son.js';
import { Rates, membre } from './rates.js';
import { ARMES } from './persos.js';
import { liquide } from './cuves.js';
import { chargerNav, chargerSol } from './nav.js';
import { D } from './zombis.js';
import { N, hote } from './reseau.js';
import { P, G, H, S, autres, temps, OPT, CROC, Rendu, emettre, blesser, eclabousse, fumee, choc, vibrer, message, gagner } from './jeu.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), rd = x => Math.round(x * 100) / 100, al = (a, b) => a + (b - a) * Math.random(), VIFS = new Set(['m', 'guette', 'saute', 'fuit', 'sort', 'sonne']), xr = () => Rendu.xr.isPresenting;
/** le fusible repose sur le socle, tout en bas */
export const FOND = .456;
const uTe = { value: 0 }, uK = { value: 1 }; let R_ = null, pret = false, LC = null, V_ = null, suite = 0, tape = 2, chuch = 3; export const peur = { t: 0 };
const cassee = i => i === 2 ? G.lab.cuve <= 0 : !!(G.lab.vide >> i & 1), RESTE = [4, 3, 1, 0];
/** le verre fendu : des éclats en étoile, dessinés une fois */
let felure = null; function fendu() { if (felure) return felure; const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d'); x.lineCap = 'round'; for (const [cx, cy] of [[140, 230], [400, 330], [640, 180], [890, 290]]) for (let k = 0; k < 13; k++) { let a = k / 13 * 6.283 + al(-.2, .2), px = cx, py = cy; x.beginPath(); x.moveTo(px, py); for (let j = 0, n = 3 + Math.random() * 5 | 0; j < n; j++) { a += al(-.45, .45); const l = al(14, 44); px += Math.cos(a) * l; py += Math.sin(a) * l; x.lineTo(px, py); } x.strokeStyle = `rgba(225,255,238,${al(.45, .95)})`; x.lineWidth = al(1, 3.4); x.stroke(); } const t = new T.CanvasTexture(c); return felure = new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: T.DoubleSide }); }
/** les cinq verres : liquide qui luit, bulles, fêlures ; rend de quoi les cacher et les ouvrir */
export function verres(g, cuves, p) { const { g: geo, liq } = liquide(uTe, uK), M = new T.Matrix4(), gf = new T.CylinderGeometry(.507, .507, 1.9, 30, 1, true); LC = cuves; return V_ = cuves.map(([x, z], i) => { const v = new T.InstancedMesh(geo, liq, 1); v.setMatrixAt(0, M.makeTranslation(x, 0, z)); v.frustumCulled = false; v.renderOrder = 5; const f = new T.Mesh(gf, fendu()); f.position.set(x, 1.42, z); f.rotation.y = i * 1.7; f.renderOrder = 6; f.visible = false; g.add(v, f); return { v, f, p: p[i] }; }); }
export async function preparer() { if (R_) return; R_ = new Rates('labo'); R_.cle = 'labo'; R_.portee = 18; R_.lieu = { k: uK, /* dans leur bain ils sont éclairés de l'intérieur ; dehors, à peine */ lumiere: (x, z) => LC.some((c, i) => !cassee(i) && Math.hypot(c[0] - x, c[1] - z) < .2) ? { r: 1.5, g: 1.5, b: 1.3 } : { r: .46, g: .54, b: .46 } }; R_.poser(LC.map(([x, z], i) => ({ x, y: 1.06, z, yaw: x < -12.5 ? Math.PI / 2 : Math.PI, g: i }))); try { await Promise.all([R_.charger(S), chargerNav('labo').then(() => chargerSol('labo'))]); pret = true; } catch (e) { console.warn('cuves', e); } }
/** tout se remet en place, ou s'aligne sur l'état reçu */
export function remettre() { R_?.raz(); suite = 1.7; peur.t = 0; aligner(); }
export function aligner() { V_?.forEach((q, i) => { const c = cassee(i); q.v.visible = !c; q.p.off = c; q.f.visible = !c && (i === 2 ? G.lab.cuve === 1 : G.lab.cuve <= 0); }); }
export const essai = () => ({ R: R_, pret, peur });
const ev = (e, f, id) => { emettre({ k: 'lratm', e, i: f.i, a: id }); if (e === 'tient') { /* trop faible pour s'accrocher : il mord et retombe */ blesser(id, 9 * D().deg, V(f.p.x, f.p.y, f.p.z)); f.prot[id] = 2.2; f.et = 'fuit'; f.t = 0; f.tf = 1; f.but = null; f.l = []; f.id = -1; } };
/** la cuve i éclate, chez tout le monde */
export function eclater(i, ici) { const [x, z] = LC[i], p = V(x, 1.4, z); aligner(); if (ici) { Son.jouer('verre', p); Son.jouer('plouf', V(x, .3, z)); eclabousse(p, 70, '#3aff8a', 5); fumee(p, 4, '#3a8a5a', .5, 2, 1.4, .6, .4); choc(.2); } if (N.hote) R_?.sortir(i); }
/** celle du fusible vient de céder : les autres se fendent, et ça se voit */
export function instable(ici) { suite = 1.7; if (!ici) return; peur.t = 7; aligner(); Son.jouer('tole', V(LC[1][0], 2, LC[1][1])); [300, 700, 1100].forEach((t, k) => setTimeout(() => G.ph === 'labo' && Son.jouer('verre', V(LC[RESTE[k]][0], 1.4, LC[RESTE[k]][1]), .4), t)); message('Les autres cuves se fendent… Ils sortent. Tue-les !', 4); }
export function msg(m, de) {
  switch (m.k) {
    case 'lratg': if (!N.hote) R_?.recevoir(m.l); return true;
    case 'lratf': if (N.hote) { const f = R_?.l[m.i]; if (f && VIFS.has(f.et)) { if (f.et === 'sort') f.et = 'm'; f.par = de; R_.frapper(f, V(...m.d), m.f ?? 1.5, (e, q, id) => emettre({ k: 'lratm', e, i: q.i, a: id, par: de }), m.o ?? -1, m.n | 0); } } return true;
    case 'lratm': { const f = R_?.l[m.i]; if (!f || P.zone !== 'labo') return true; const p = V(f.vp.x, Math.max(0, f.vp.y) + .3, f.vp.z); if (m.e === 'mort') { Son.jouer('coup', p); Son.jouer('ratcri', p, .7); eclabousse(p, 34, '#7a0c0c', 3.4); if (m.par === N.moi) gagner(30); } else if (m.e === 'tient') { Son.jouer('chit', p); if (m.a === N.moi) { choc(.3); H.forEach(h => vibrer(h, .9, 160)); } } else if (m.e === 'sort' || m.e === 'saute') Son.jouer('ratcri', p); else if (m.e === 'fuit') Son.jouer('chit', p); return true; }
  } return false;
}
const a0 = V(), b0 = V(); function touche(i, d, f, o, n) { hote({ k: 'lratf', i, d: [rd(d.x), rd(d.y), rd(d.z)], f, o, n }); }
/** une balle : de o, dans la direction d, sur L mètres au plus */
function balle(o, d, L) { let b = null, m = L; if (R_) for (const f of R_.l) if (VIFS.has(f.et)) { a0.set(f.vp.x, f.vp.y + .27, f.vp.z).sub(o); const u = a0.dot(d); if (u < 0 || u > m || a0.addScaledVector(d, -u).length() > .3) continue; m = u; b = f; } if (!b) return null; const pt = o.clone().addScaledVector(d, m); touche(b.i, d, 1.5, membre(b, pt), 0); return { pt }; }
/** le bout d'une lame ou d'un poing passe en p ; sans casque, le coup va à celui qu'on regarde */
function lame(p, h) { if (!R_ || temps < (h.tR || 0)) return false; const av = V(0, 0, -1).applyQuaternion(P.tete.q); for (const f of R_.l) if (VIFS.has(f.et)) { a0.set(f.vp.x, f.vp.y + .27, f.vp.z); if (xr() ? a0.distanceTo(p) > .36 : (b0.subVectors(a0, P.tete.p), b0.length() > 2.1 || Math.hypot(b0.x, b0.z) > .5 && b0.setY(0).normalize().dot(a0.set(av.x, 0, av.z).normalize()) < .7)) continue; h.tR = temps + .3; const A = h.objet?.k === 'arme' && ARMES[h.objet.a], net = A?.lame && !A.contond ? 1 : 0; touche(f.i, av, A ? 1.5 : 1, membre(f, xr() ? p : null), net); Son.jouer(net ? 'coupe' : 'choc', p.clone()); vibrer(h, 1, 90); return true; } return false; }
function boum(p) { if (N.hote && R_) for (const f of R_.l) if (VIFS.has(f.et) && f.p.distanceTo(p) < 4.2) msg({ k: 'lratf', i: f.i, d: [f.p.x - p.x, 0, f.p.z - p.z], f: 3, o: 1 + Math.random() * 4 | 0, n: 1 }, N.moi); }
export function maj(dt, sc, lum) {
  uTe.value = temps; uK.value = .75 + .35 * lum; peur.t = Math.max(0, peur.t - dt); if (!pret) return; const L = G.lab, t = P.tete.p, vif = R_.vivants();
  if (N.hote && L.cuve <= 0 && !L.libre) { const i = RESTE.find(i => !cassee(i)); if (i !== undefined && (suite -= dt) < 0) { suite = al(.55, 1); emettre({ k: 'lcass', i }); } }
  if (N.hote && vif) { const J = [{ id: N.moi, p: t, dir: V(0, 0, -1).applyQuaternion(P.tete.q), lampe: P.lampe, lib: !P.terre && P.zone === 'labo' }, ...[...autres.values()].filter(a => a.zone === 'labo' && !a.absent).map(a => ({ id: a.id, p: a.tete.p, dir: V(0, 0, -1).applyQuaternion(a.tete.q), lampe: a.lampe, lib: !a.terre }))].filter(j => j.lib); R_.hote(dt, J, 0, ev, l => emettre({ k: 'lratg', l }, 1), null, null); } else if (N.hote) { /* la mort du dernier part aussi chez les autres */ const l = R_.l.filter(f => f.ann); if (l.length && (R_.env -= dt) < 0) R_.hote(dt, [], 0, ev, l => emettre({ k: 'lratg', l }, 1)); }
  /* dans leur bain, ils se tournent vers toi ; de tout près, ils cognent au verre */ let pr = null, d0 = 2.6; for (const f of R_.l) if (f.et === 'dort') { if (cassee(f.i)) { f.p.y = f.vp.y = -99; continue; } const d = Math.hypot(t.x - f.h.x, t.z - f.h.z); if (d < 7) f.yaw = Math.atan2(t.x - f.h.x, t.z - f.h.z); if (d < d0) { d0 = d; pr = f; } }
  if (pr && (tape -= dt) < 0) { tape = al(2.2, 5); const p = V(pr.h.x, 1.3, pr.h.z); Son.jouer('toc', p); if (Math.random() < .5) Son.jouer('chit', p); pr.hb += .10; pr.bend = -.5; pr.m.forEach(q => { q.p.x += al(-.12, .12); q.p.y += al(0, .16); }); }
  if ((chuch -= dt) < 0) { chuch = al(1.4, 4); const l = R_.l.filter(f => VIFS.has(f.et) || sc === 'C' && f.et === 'dort' && !cassee(f.i)); if (l.length) Son.jouer('chit', l[Math.random() * l.length | 0].vp.clone()); if (vif && !OPT.calme) Son.jouer('coeur'); }
}
/** à chaque image, partout : on range tout dès qu'on n'est plus au chapitre 2 */
export function dessinerCuves(dt) { const ici = G.ph === 'labo' && P.zone === 'labo'; for (const [k, f] of [['balle', balle], ['lame', lame], ['boum', boum]]) if (ici) CROC[k] = f; else if (CROC[k] === f) delete CROC[k]; if (!pret) return; if (!ici) { R_.cacher(); return; } R_.dessiner(dt, temps, P.tete.p, i => i === N.moi ? P.tete.p : autres.get(i)?.tete.p, true); }
