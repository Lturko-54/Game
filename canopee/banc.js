// Hard Monkey — le banc d'essai de la sandbox : zombies immortels, zombies remis à neuf, et les forces dessinées dans l'air
import * as T from './lib/three.module.js';
import { tensions } from './tension.js';
import { MESURE } from './ancrage.js';
import { FER } from './poigne.js';
import { P, H, S, temps, panneau } from './jeu.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), clamp = T.MathUtils.clamp, fr = (v, n = 1) => v.toFixed(n).replace('.', ',');
/** les boutons : [clé, couleur] */
export const ESSAIS = [['vite', '#ff9a2a'], ['imm', '#ff5a3a'], ['neufs', '#7ddc3a'], ['vect', '#3ad2ff']];
export const nomE = (b, BA) => ({ vite: BA.vite ? `ZOMBIES RAPIDES : X${BA.vite + 1}` : 'ZOMBIES RAPIDES : NON', imm: BA.imm ? 'ZOMBIES IMMORTELS : OUI' : 'ZOMBIES IMMORTELS : NON', neufs: 'RESET BRAS / ZOMBIES', vect: BA.vect ? 'VOIR LES FORCES : OUI' : 'VOIR LES FORCES : NON' })[b];
export const motE = (b, BA) => ({ vite: ['zombies deux fois plus rapides', 'zombies trois fois plus rapides', 'zombies à leur vitesse normale'][BA.vite | 0], imm: BA.imm ? 'les zombies peuvent mourir' : 'zombies immortels, pour tester les coupes', neufs: 'rendre leurs membres aux zombies', vect: BA.vect ? 'cacher les forces' : 'voir les forces et l\'ancrage' })[b];
/* ================= le petit pupitre, à droite du grand ================= */
const PX = 2.86, LG = 1.98, HT = .42, PAS = .48, LC = 1352;
/** repP place un point dans le repère d'un pupitre ; rend les boutons à ajouter et la plaque à écrire */
export function batirBanc(G, q, repP, q0, mat) {
  const n = V(0, 1, 0).applyQuaternion(q0), up = V(0, 0, -1).applyQuaternion(q0), c = repP(q, PX, .562, .03), m = (g, p, r) => { const o = new T.Mesh(g, mat); o.position.copy(p); if (r) o.quaternion.copy(r); G.add(o); }, y = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), q[3]);
  m(new T.BoxGeometry(LG + .06, .05, HT + .06), c.clone().addScaledVector(n, -.027), q0); m(new T.BoxGeometry(.13, .5, .13), repP(q, PX, .27, -.03), y); m(new T.BoxGeometry(.6, .03, .42), repP(q, PX, .015, -.03), y);
  const f = panneau(LC, 287, LG); f.m.material.depthTest = true; f.m.material.transparent = false; f.m.renderOrder = 0; f.m.position.copy(c).addScaledVector(n, .003); f.m.quaternion.copy(q0).multiply(new T.Quaternion().setFromAxisAngle(V(1, 0, 0), -Math.PI / 2)); f.m.removeFromParent(); G.add(f.m);
  return { f, l: ESSAIS.map(([b, col], i) => ({ b, c: col, p: c.clone().add(repP([0, 0, 0, q[3]], (i - (ESSAIS.length - 1) / 2) * PAS, 0, 0)).addScaledVector(up, -.004).addScaledVector(n, .004), q: q0.clone(), n: n.clone(), k: 0, but: 0, t: 0 })) };
}
export function ecrireBanc(l, BA) { const cle = [BA.imm, BA.vect, BA.vite].join(); if (l.cle === cle) return; l.cle = cle; for (const f of l) { const x = f.x; x.fillStyle = '#15181b'; x.fillRect(0, 0, LC, 287); x.strokeStyle = '#ffb52a'; x.lineWidth = 5; x.strokeRect(6, 6, LC - 12, 275); x.textAlign = 'center'; x.fillStyle = '#ffb52a'; x.font = '700 32px Oswald,system-ui,sans-serif'; x.fillText('BANC D\'ESSAI', LC / 2, 47); let s = 34; const N = ESSAIS.map(([b]) => nomE(b, BA)); do x.font = `700 ${s}px Oswald,system-ui,sans-serif`; while (N.some(t => x.measureText(t).width > 304) && --s > 16); ESSAIS.forEach(([b, col], i) => { const t = N[i], on = b === 'imm' && BA.imm || b === 'vect' && BA.vect || b === 'vite' && BA.vite; x.fillStyle = on ? col : '#e8e4d8'; x.fillText(t, LC / 2 + (i - (ESSAIS.length - 1) / 2) * PAS / LG * LC, 262); }); f.t.needsUpdate = true; } }
/* ================= les forces, dessinées par-dessus tout ================= */
const NS = 72, pos = new Float32Array(NS * 6), cou = new Float32Array(NS * 6), a = V(), b = V(), c = V(), col = new T.Color(); let L = null, n = 0;
function creer() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(cou, 3)); L = new T.LineSegments(g, new T.LineBasicMaterial({ vertexColors: true, depthTest: false, depthWrite: false, transparent: true, toneMapped: false, fog: false })); L.frustumCulled = false; L.renderOrder = 60; S.add(L); }
const trait = (p, q, t) => { if (n >= NS) return; const i = n++ * 6; pos[i] = p.x; pos[i + 1] = p.y; pos[i + 2] = p.z; pos[i + 3] = q.x; pos[i + 4] = q.y; pos[i + 5] = q.z; col.set(t); for (const k of [0, 3]) { cou[i + k] = col.r; cou[i + k + 1] = col.g; cou[i + k + 2] = col.b; } };
/** une flèche de p, dans la direction d */
const fleche = (p, d, t) => { const l = d.length(); if (l < .02) return; const e = b.copy(p).add(d).clone(); trait(p, e, t); const x = Math.abs(d.y) < .9 * l ? c.set(0, 1, 0) : c.set(1, 0, 0), s = x.cross(d).normalize().multiplyScalar(Math.min(.05, l * .25)).clone(), r = e.clone().addScaledVector(d, -Math.min(.07, l * .35) / l); trait(e, r.clone().add(s), t); trait(e, r.sub(s), t); };
const croix = (p, r, t) => { for (const k of ['x', 'y', 'z']) { a.copy(p); b.copy(p); a[k] -= r; b[k] += r; trait(a, b, t); } };
const teinte = k => k < .5 ? '#3dff6a' : k < .85 ? '#ffd23a' : '#ff3322';
/** vert : loin de céder ; jaune ; rouge : va céder. Bleu : le mur ; orange : l'arme plantée ; violet : ce poing ne porte pas le corps ; cyan : vitesse du bout ; blanc : vitesse du corps */
export function majForces(vu) {
  if (!vu) { if (L) L.visible = false; return; } if (!L) creer(); n = 0;
  for (const t of tensions()) { trait(t.a, t.b, teinte(t.k)); if (t.j) croix(t.p, .035 + .05 * clamp(t.k, 0, 1), teinte(t.k)); }
  for (const h of H) {
    const o = h.objet?.k === 'arme' ? h.objet : null; if (h.bas && h.touche) { const p = h.ext; for (let i = 0; i < 8; i++) { const u = i * .785, w = u + .785; trait(a.set(p.x + .09 * Math.cos(u), p.y, p.z + .09 * Math.sin(u)), b.set(p.x + .09 * Math.cos(w), p.y, p.z + .09 * Math.sin(w)), '#c26bff'); } } if (!o || o.et !== 'main' || !o.x) continue;
    if (o.mur) { const m = o.mur; croix(m.s, .06, '#ffffff'); fleche(m.s, a.copy(m.n).multiplyScalar(.28).clone(), '#4aa8ff'); trait(m.s, o.x, '#ff9a2a'); if (h.pm) { trait(h.pm, h.p, '#ff4ad2'); } continue; }
    const f = FER[o.a], p = a.copy(f.pt || f.a1).applyQuaternion(o.q).add(o.p).clone(), v = b.crossVectors(o.w, c.subVectors(p, o.x)).add(o.v).multiplyScalar(.09).clampLength(0, .8).clone(); fleche(p, v, '#3ad2ff');
  }
  if (temps - MESURE.t < 2.5) { croix(MESURE.p, .045, MESURE.ok === 'plantée' ? '#3dff6a' : '#ff3322'); fleche(MESURE.p, a.copy(MESURE.n).multiplyScalar(.22).clone(), '#4aa8ff'); }
  fleche(a.copy(P.tete.p).add(c.set(0, -.4, 0)).clone(), b.copy(P.vel).multiplyScalar(.14).clone(), '#ffffff'); L.visible = n > 0; L.geometry.setDrawRange(0, n * 2); L.geometry.attributes.position.needsUpdate = L.geometry.attributes.color.needsUpdate = true;
}
const NJ = { 1: 'taille', 3: 'cou', 5: 'épaule', 8: 'épaule', 6: 'coude', 9: 'coude', 7: 'poignet', 10: 'poignet', 11: 'hanche', 14: 'hanche', 12: 'genou', 15: 'genou', 13: 'cheville', 16: 'cheville' };
/** deux lignes pour le poignet : ce qu'on tire, et le dernier choc contre un mur */
export function texteForces() {
  const t = tensions().sort((x, y) => y.k - x.k)[0], u = t ? `${NJ[t.j] || 'rien à rompre'} ${Math.round(clamp(t.k, 0, 1) * 100)} % · ${Math.round(Math.max(0, t.e) * 100)} cm · ${fr(Math.max(0, t.v))} m/s` : 'aucune traction', o = H.map(h => h.objet?.k === 'arme' && h.objet.mur).find(Boolean), M = MESURE;
  return [u, o ? `ancrée : ${Math.round(o.prof * 100)} cm · ${fr(o.v)} m/s · ${Math.round(o.a)}°` : H.some(h => h.bas && h.touche) ? 'lame vers le sol : aucun appui' : temps - M.t < 6 ? `mur : ${fr(M.v)} m/s · ${Math.round(M.a)}° · ${M.ok}` : 'aucun choc contre un mur'];
}
