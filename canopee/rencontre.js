// Hard Monkey — la canopée, première zone : DARKMONKEY sort du bois dès qu'on a une pièce de la radio. Il est aveugle, il écoute.
// On ne le tue pas : on lui fait assez mal pour qu'il s'enfuie. On le retrouve plus tard, accroché au patin de l'hélico.
// C'est le même monstre que dans les chasses et la sandbox (chasse.js le fait penser, parler et attraper) ; ici on règle seulement quand il vient, ce qu'il encaisse et quand il part
import * as T from './lib/three.module.js';
import * as Son from './son.js';
import { N, hote } from './reseau.js';
import { chargerNav, nav } from './nav.js';
import { sol, distance, rayon } from './monde.js';
import { evt } from './succes.js';
import { pointer } from './histoire.js';
import { gicler } from './sang.js';
import { B as CB } from './chabot.js';
import { quitter, BR, chargerBot, naitreBot, installerBot, hoteBot, lacherBot, sonnerBot, alerterBot, fuirBot, retirerBot, peauxEntieres, corpsBot, etatBot, preparerObjets, sync, objets, moiJoue, bruit, jouerEntree, enScene, finirEntree } from './chasse.js';
import { cible, visible, plaie, jointDe, blessure, dessinerVif, liberer } from './blesse.js';
import { P, G, H, temps, joueurs, presents, emettre, objectifSet, choc, vibrer, relever, annoncerCanopee, gagner_, message } from './jeu.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), clamp = T.MathUtils.clamp, al = (a, b) => a + (b - a) * Math.random(), rd = x => Math.round(x * 100) / 100, Z = 'jungle', ici = () => P.zone === Z;
/** e : 0 pas encore, 1 il arrive, 2 il est là, 3 il s'enfuit, 4 il est parti ; pv : ce qu'il peut encore encaisser avant de fuir */
export const RE = { e: 0, n: 0, pv: 0, pvm: 1, z: null, t: 0, t0: 0, cas: 0, rec: [], prets: null, p: null, aide: 0, pr: null };
const PVM = 62, LAME = { lame: 1, hache: 1, fil: 1 }, fini = a => Array.isArray(a) && a.every(Number.isFinite), enJ1 = () => G.ph === 'j1';
/** de quoi le distraire, posé autour de la clairière */
const LEURRES = [['bidon', -6.5, 3.4], ['boite', 3.4, 4.6], ['bidon', 7.6, -1.2], ['boite', -9.6, -2.6], ['bidon', -18.5, 2.9], ['boite', 12.4, 7.2], ['reveil', 1.2, 7.6]].map(([k, x, z]) => [k, x, sol(x, z), z]);
/** d'où il vient, par où il part : des coins sombres de la première zone */
const COINS = [[-27, -17], [13, -25], [23, 15], [-22, 18], [25, -20], [-34, -22]];
const vide = () => ({ jeu: 'bac', niveau: Z, monstre: 'gorille', ago: {}, e: 'jeu', t: 0, m: [], vies: Object.fromEntries(Array.from({ length: 32 }, (_, i) => [i, 99])), sc: {}, ban: [], obj: LEURRES.map(o => [...o]), pris: 0, besoin: 0, ouvert: 0, dehors: [], r: 1 });
/** au début du chapitre ; parti : il a déjà fui, on reprend après */
export function debutRencontre(parti) { rangerRencontre(); RE.e = parti ? 4 : 0; }
/** tout ranger : on change de zone, on rentre à la planque, ou il est loin */
export function rangerRencontre() { finirEntree(); if (RE.e > 0 && RE.e < 4) { retirerBot(); peauxEntieres(); visible(null); liberer(); quitter(); if (G.ch?.niveau === Z) G.ch = null; } Object.assign(RE, { e: 0, z: null, prets: null, rec: [], p: null, pr: null }); if (G.barre?.re) G.barre = null; }
export const rencontreLa = () => enJ1() && RE.e > 0 && RE.e < 4, rencontreFinie = () => RE.e === 4;
/** hôte : une pièce vient d'être prise */
export function appelerDK() { if (N.hote && enJ1() && !RE.e) emettre({ k: 'dka', n: ++RE.n }); }
async function preparer() { await chargerNav(Z); await preparerObjets(); await chargerBot('gorille'); }
/** pour celui qui arrive en cours de route */
export const etatRencontre = () => ({ e: RE.e, n: RE.n, pv: RE.pv, pvm: RE.pvm, pl: (RE.z?.pl || []).slice(-10) });
export function recevoirRencontre(o) { if (!o || !enJ1() || RE.e || !o.e) return; if (o.e === 4) { RE.e = 4; return; } RE.n = o.n; G.ch = vide(); RE.e = 1; preparer().then(() => { if (!enJ1() || RE.n !== o.n) return; hote({ k: 'dkp', n: o.n }); if (o.e > 1 && RE.e === 1) { entrer({ n: o.n, pv: o.pv, pvm: o.pvm }); RE.e = o.e; RE.z.pl = o.pl || []; } }).catch(e => console.error(e)); }
function entrer(m) { RE.e = 2; RE.pv = m.pv; RE.pvm = m.pvm; RE.t0 = temps; G.ch ||= vide(); G.ch.monstre = 'gorille'; sync(); installerBot(); RE.z = cible('gorille', 9000 + m.n, frapper, Z); RE.z.re = 1; visible(RE.z); }
/** chez celui qui frappe : la plaie est calculée sur ce qu'il voit, l'hôte compte */
function frapper(z, os, d, dn, main, pt, y, ext, x) { if (z !== RE.z || RE.e !== 2 || y === 'arrache') return; if (d > .4) gagner_(5); hote({ k: 'dkh', n: RE.n, os, d: rd(Math.min(d, 60)), dir: [rd(dn.x), rd(dn.y), rd(dn.z)], w: pt ? plaie(z, os, pt, dn, y, ext, x) : 0, y, kf: rd(Math.min(9, x?.kf || 0)) }); }
/** hôte : il encaisse ; un gros choc le sonne et lui fait lâcher sa proie ; à bout, il s'enfuit */
function encaisser(m, par) {
  if (!N.hote || RE.e !== 2 || m.n !== RE.n || !Number.isFinite(m.d) || !fini(m.dir)) return; const tete = jointDe(m.os | 0) === 3, d = clamp(m.d, 0, 60) * (tete ? 1.6 : 1) * (LAME[m.y] ? 1 + .8 * clamp(m.kf || 0, 0, 2) : 1); RE.pv = Math.max(0, RE.pv - d);
  emettre({ k: 'dkd', n: m.n, os: m.os | 0, d: rd(d), dir: m.dir, w: fini(m.w) ? m.w : 0, y: m.y, pv: rd(RE.pv), a: par }); if (RE.pv <= 0) return deguerpir(); if (par >= 0) alerterBot(par);
  RE.rec = RE.rec.filter(r => temps - r[0] < 2); RE.rec.push([temps, d]); const s = RE.rec.reduce((a, r) => a + r[1], 0); if (CB.et === 'capture' && s > RE.pvm * .05) { lacherBot(1); RE.rec = []; } else if (s > RE.pvm * .22 && temps > RE.cas) { RE.cas = temps + 7; RE.rec = []; sonnerBot(); }
}
/** hôte : le coin sombre le plus loin des joueurs */
const loin = (min = 0) => { const J = joueurs(Z).map(j => j.p), d = q => Math.min(80, ...J.map(p => Math.hypot(p.x - q[0], p.z - q[1]))), l = COINS.filter(q => d(q) > min); return (l.length ? l : COINS).reduce((a, b) => min && l.length ? Math.abs(d(b) - min - 6) < Math.abs(d(a) - min - 6) ? b : a : d(b) > d(a) ? b : a); };
/** hôte : un sol dégagé à une dizaine de mètres devant un joueur, visible de lui, et une branche au-dessus : il fait son entrée là */
export function devant() {
  const J = joueurs(Z), j = J.find(j => j.moi) || J[0]; if (!j) return null; const q = j.moi ? P.tete.q : null, g = q ? V(0, 0, -1).applyQuaternion(q) : V(-j.p.x, 0, -j.p.z), a0 = Math.atan2(g.x, g.z);
  for (const r of [8, 7, 9.5, 11.5]) for (const o of [0, .25, -.25, .5, -.5, .8, -.8, 1.2, -1.2, 1.8, -1.8]) { const a = a0 + o, x = j.p.x + Math.sin(a) * r, z = j.p.z + Math.cos(a) * r, y = sol(x, z); if (Math.hypot(x, z) > 42 || y < -.3 || Math.abs(y - j.p.y) > 3.5 || distance(x, y + 1.3, z) < .85) continue; const c = V(x, y + 1.2, z), d = V().subVectors(c, j.p), L = d.length(); if (rayon(j.p, d.divideScalar(L), L) < L - 1.4) continue; if (J.some(k => Math.hypot(k.p.x - x, k.p.z - z) < 5.5)) continue; const f = [j.p.x - x, 0, j.p.z - z]; return { a: [x, z], de: [x + Math.sin(a) * 4.2, y + 7.5, z + Math.cos(a) * 4.2], f }; }
  return null;
}
function deguerpir() { if (RE.e !== 2) return; const [x, z] = loin(); emettre({ k: 'dkf', n: RE.n }); fuirBot(V(x, sol(x, z) + .8, z)); RE.t = temps; }
/** hôte : une explosion près de lui */
export function boumRencontre(p) { const z = RE.z; if (!N.hote || RE.e !== 2 || !z) return; const c = V(z.x, z.y + 1, z.z), L = c.distanceTo(p); if (L > 4.8) return; const f = 1 - L / 5; encaisser({ n: RE.n, os: 2, d: 26 * f, dir: c.sub(p).setY(1.2).normalize().toArray(), w: 0, y: 'boum' }, -1); if (RE.e === 2) sonnerBot(); }
/** un coup de feu s'entend de loin */
export const tirEntendu = p => { if (rencontreLa() && ici()) bruit(p, 24, 'tir'); };
export function msgRencontre(m, de) {
  if (!/^dk[a-z]$/.test(m.k)) return false; if (!enJ1()) return true;
  switch (m.k) {
    case 'dka': RE.e = 1; RE.n = m.n; RE.t = temps; RE.prets = new Set(); G.ch = vide(); G.ch.monstre = null; /* plus de voix ici : la forêt se tait, on l'entend au loin */ if (ici()) { Son.jouer('rug', V(...[al(-1, 1), 0, al(-1, 1)].map(v => v * 26)).add(P.tete.p)); H.forEach(h => vibrer(h, .5, 500)); } preparer().then(() => { if (enJ1() && RE.n === m.n) hote({ k: 'dkp', n: m.n }); }).catch(e => { console.error(e); hote({ k: 'dkp', n: m.n, x: 1 }); }); break;
    case 'dkp': if (N.hote && RE.e === 1 && m.n === RE.n) { RE.prets.add(de); if (m.x && de === N.moi) emettre({ k: 'dkz', n: RE.n }); } break;
    case 'dki': entrer(m); if (m.br) { jouerEntree(V(...m.br), V(...m.p), V(...m.f)); if (ici()) message('DARKMONKEY', 2.6); } /* Léa ne parle qu'après lui, une seule phrase */ RE.la = 1; break;
    case 'dkh': encaisser(m, de); break;
    case 'dkd': if (m.n === RE.n && RE.z) { const z = RE.z; RE.pv = m.pv; if (fini(m.w) && m.w.length >= 5) blessure(z, m.w); reculer(z, m); } break;
    case 'dkf': if (m.n === RE.n && RE.e === 2) { RE.e = 3; RE.t = temps; finirEntree(); if (P.tenu?.par === 9) { P.tenu = null; P.protege = temps + 2; } Son.jouer('rug', etatBot().p.clone()); if (ici()) choc(.2); } break;
    case 'dkz': if (RE.e && RE.e < 4) { rangerRencontre(); RE.e = 4; if (!m.x) evt('morvan'); pointer(3, { go: 1 }); annoncerCanopee('parti'); if (P.terre) relever(80); } break;
  } return true;
}
/** il accuse le coup */
function reculer(z, m) { const d = V(...m.dir), k = clamp(m.d * .035, .04, .32); (z.cp ||= { a: 0, v: 0, ax: V(1, 0, 0) }); z.cp.v += k * 6; const e = z.M[m.os < 18 ? m.os : 2].elements, p = V(e[12], e[13], e[14]); if (ici()) { gicler(p, 8 + m.d | 0, d, 2.4); if (m.a !== undefined && p.distanceTo(P.tete.p) < 18) { Son.jouer(LAME[m.y] ? 'coupe' : 'choc', p); if (Math.random() < .35) Son.jouer('gron', p); } } }
/** à chaque image, tant qu'il est là */
export function majRencontre(dt) {
  if (!rencontreLa()) return;
  if (N.hote) {
    if (RE.e === 1) { const L = [N.moi, ...presents().map(a => a.id)]; if (temps - RE.t > 6 && nav(Z) && (L.every(i => RE.prets.has(i)) || temps - RE.t > 18)) { const en = devant(), [x, z] = en ? en.a : loin(15), p = [x, sol(x, z), z], f = [.75, 1, 1.35][G.diff ?? 0] * (.62 + .38 * Math.max(1, joueurs(Z).length)), pv = Math.round(PVM * f); emettre({ k: 'dki', n: RE.n, pv, pvm: pv, p: p.map(rd), ...(en ? { br: en.de.map(rd), f: en.f.map(rd) } : {}) }); naitreBot(p); RE.aide = 19; /* il vient droit sur le bruit */ } }
    else { hoteBot(dt, enScene() ? { calme: 1 } : {}); /* il ne perd pas la trace de tout le monde : au bout d'un moment, il revient vers les joueurs */ if (RE.e === 2 && ['rode', 'ecoute'].includes(CB.et) && (RE.aide += dt) > 22) { RE.aide = 0; const J = joueurs(Z), j = J[Math.random() * J.length | 0]; if (j) alerterBot(j.id); } if (RE.e === 3 && (CB.et === 'absent' || temps - RE.t > 14)) emettre({ k: 'dkz', n: RE.n }); }
  }
  if (RE.la && !enScene()) { RE.la = 0; if (RE.e === 2) annoncerCanopee('la'); }
  if (!rencontreLa()) return; if (RE.e > 1) { if (ici()) { if (P.tenu || P.mortCh) BR.v = Math.max(0, BR.v - dt * 1.1); moiJoue(dt); } if (G.ch) objets(dt); }
  if (ici() && !P.mortCh && !P.terre) objectifSet(RE.e === 1 ? 'Plus un oiseau ne chante…' : RE.e === 2 ? `Fais fuir DARKMONKEY : ${Math.round(100 - RE.pv / RE.pvm * 100)} %` : 'Il s\'enfuit !');
}
/** la peau du monstre, après son mouvement */
export function dessinerRencontre(dt) { const z = RE.z, g = z && RE.e > 1 && RE.e < 4 ? corpsBot() : null; if (!z) return; if (!g) { visible(null); return; } visible(z); dessinerVif(z, g, dt); }
