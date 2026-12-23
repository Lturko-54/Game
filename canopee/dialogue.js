// Hard Monkey — parler à Morvan pendant le dernier combat : la même oreille et le même cerveau que les monstres de la chasse. L'hôte pense, tout le monde entend.
import * as T from './lib/three.module.js';
import * as Son from './son.js';
import * as Ce from './cerveau.js';
import { N, hote } from './reseau.js';
import { P, G, H, ZJ, autres, temps, nb, gBoss, emettre, message } from './jeu.js';
import { brancherOreille } from './chasse.js';
import { emettreZ } from './zombis.js';
import { rayon } from './monde.js';
const M = { fin: 0, dit: '', doT: 0, doV: 0, rode: 0 }, p0 = new T.Vector3(), e0 = new T.Vector3(), f0 = new T.Vector3();
const vivant = () => { const z = gBoss(); return G.ph === 'boss' && z && ZJ.has(z.id) && !z.pan && z.et !== 'x' ? z : null; }, bouche = (z, o = p0) => z.M ? o.set(0, .02, .12).applyMatrix4(z.M[3]) : o.set(z.x, z.y + 1.7 * z.s, z.z);
/** le combat commence : sa voix se charge, le micro s'ouvre */
export function ouvrirMorvan() { M.fin = 0; M.dit = ''; M.rode = 30; Ce.installer('morvan', null); Ce.manche(); Son.chargerMonstre('morvan').then(l => { if (l && G.ph === 'boss') Ce.installer('morvan', l); }).catch(e => console.warn('voix', e)); brancherOreille(direMorvan, 'MORVAN', 'il', () => !!vivant(), 'morvan'); }
/** ma phrase part chez l'hôte ; sa propre voix revenue dans mon micro ne compte pas */
export function direMorvan(t, ecrit) { if (!vivant() || P.terre || !ecrit && M.fin > temps - 1.2 && Ce.echo(M.dit, t)) return; hote({ k: 'mdit', t: t.slice(0, 120), ...(ecrit ? { w: 1 } : {}) }); }
const tete = id => id === N.moi ? P.tete.p : autres.get(id)?.tete.p;
/** l'hôte : il répond, et sa façon de se battre change */
export function ecouterMorvan(de, t, ecrit) { const z = vivant(), p = tete(de); if (!N.hote || !z || !p) return; const r = Ce.repondre(t, { id: de, d: Math.hypot(p.x - z.x, p.z - z.z), tenu: false, n: nb(), ecrit }, temps); if (!r?.l) return; emettre({ k: 'mvoix', l: r.l, id: z.id, a: de, ...(r.acte === 'trouble' ? { f: 1 } : {}) }); if (r.acte === 'furie') facher(z, 7); else if (r.acte === 'pause' && z.et === 'm') z.cad = Math.max(z.cad, 1.9); /* il adore s'écouter parler */ else if (r.acte === 'trouble') { z.et = 'm'; z.t = 0; z.att = 0; z.cad = 2.2; z.choc = 2; z.vul = temps + 2; emettreZ(z, { k: 'vul', id: z.id }); } }
const facher = (z, s) => { z.fache = temps + s; z.cad = Math.min(z.cad, .15); };
export function doigtMorvan(de) { const z = vivant(); if (!N.hote || !z) return; Ce.C.hum = 3; const l = Ce.choisirLigne('doigt'); if (l) emettre({ k: 'mvoix', l, id: z.id }); facher(z, 9); }
/** chez chacun : sa voix sort de sa bouche */
export function entendreMorvan(m) { const z = ZJ.get(m.id); if (!z) return; const d = Son.direMonstre(m.l, bouche(z)), t = Son.texteMonstre(m.l); M.fin = temps + d; M.dit = t; z.crie = d; if (t && P.zone === 'jungle') message(`MORVAN${m.f && m.a === N.moi ? ' se fige, frappe' : ''} : « ${t} »`, Math.max(2.4, d + .8)); }
export const morvanParle = () => temps < M.fin;
/** à chaque image pendant le combat */
export function majMorvan(dt) {
  const z = vivant(); if (!z) return; if (temps < M.fin) Son.levres(bouche(z));
  if (N.hote && Ce.C.relance && temps > Ce.C.relance) { Ce.C.relance = 0; const l = Ce.choisirLigne('relance'); if (l && temps > M.fin) emettre({ k: 'mvoix', l, id: z.id }); }
  /* un doigt d'honneur bien en face */
  const h = H.find(h => h.doigt && !(P.perdu & 1 << h.i)); let ok = 0; if (h && temps > M.doT && !P.terre) { const e = e0.subVectors(bouche(z), P.tete.p), L = e.length(); e.divideScalar(L || 1); if (L < 16 && e.dot(f0.set(0, 0, -1).applyQuaternion(P.tete.q)) > .72 && rayon(P.tete.p, e, L) > L - 1.4) ok = 1; } M.doV = ok ? M.doV + dt : 0; if (M.doV > .4) { M.doV = 0; M.doT = temps + 9; hote({ k: 'mdoigt' }); }
}
