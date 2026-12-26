// Hard Monkey — les ballons du décor : on les pousse, on les prend, on les lance ; les ballons gonflés éclatent. Aussi : ce qu'une balle peut toucher en dehors des corps
import * as T from './lib/three.module.js';
import * as Son from './son.js';
import { N, diffuser } from './reseau.js';
import { NIVEAUX } from './niveau.js';
import { distance, normale, lieuDe } from './monde.js';
import { P, H, S, autres, temps, vibrer, memeLieu, eclabousse } from './jeu.js';
import { bruit, enJeu, chNoirs, lancerObjet } from './chasse.js';
import { tirerStand, majStand, msgStand, interStand } from './stand.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), Qn = () => new T.Quaternion(), clamp = T.MathUtils.clamp, rd = x => Math.round(x * 100) / 100, a0 = V(), b0 = V(), c0 = V(), n0 = V(), q0 = Qn(), Y = V(0, 1, 0);
const CART = {}, TETE = 1.40, RT = .19, COUL = ['#ff4f7a', '#ffd23a', '#4fd0ff', '#7ddc3a', '#ff9a3a', '#c78bff'];
/** ceux d'une carte : une ligne par ballon, dessinés par les objets répétés du niveau */
function carte(z) {
  if (CART[z]) return CART[z]; const n = NIVEAUX[z]; if (!n) return null; const l = [], vus = new Map();
  for (const m of n.groupe.children) { if (!/^(bal\d|ballon)$/.test(m.nom || '')) continue; const g = m.geometry, p = g.attributes.iP; m.frustumCulled = false; if (vus.has(m.nom)) { vus.get(m.nom).forEach(b => b.g.push(g)); continue; } const c = m.material.uniforms.uC.value, Q = g.attributes.position; let bas = 9, haut = -9; for (let i = 0; i < Q.count; i++) { bas = Math.min(bas, Q.getY(i) - c.y); haut = Math.max(haut, Q.getY(i) - c.y); }
    const L = []; for (let i = 0; i < p.count; i++) { const s = p.getW(i), fil = m.nom !== 'ballon', q = g.attributes.iQ; L.push({ i: l.length, k: i, g: [g], z, fil, r: fil ? RT : (haut - bas) / 2 * s, mi: (haut + bas) / 2 * s, s, x: V(p.getX(i), p.getY(i), p.getZ(i)), o: V(p.getX(i), p.getY(i), p.getZ(i)), c: V(), v: V(), w: V(), q: new T.Quaternion(q.getX(i), q.getY(i), q.getZ(i), q.getW(i)), qo: new T.Quaternion(q.getX(i), q.getY(i), q.getZ(i), q.getW(i)), et: fil ? 'fil' : 'pose', par: null, t: -9, u: g.attributes.iU.array.slice(i * 4, i * 4 + 4), d: g.attributes.iC.array.slice(i * 4, i * 4 + 4) }); l.push(L[L.length - 1]); } vus.set(m.nom, L); }
  for (const b of l) { b.c.copy(b.x).y += b.fil ? TETE : b.mi; b.lu = lum(n, b.x); } return CART[z] = l;
}
const lum = (n, p) => { const l = n.lumiere(p.x, p.z); return .02 + l.r + l.g + l.b; };
const NU = z => ({ planque: 'planque', bac: 'planque', bloc: 'planque' }[z] || z), ici = () => carte(NU(P.zone)) || [];
/** écrit sa place, son angle et sa lumière */
function poser(b) {
  const s = b.et === 'mort' ? 0 : b.s, u = clamp(lum(NIVEAUX[b.z], b.x) / b.lu, .1, 4); if (b.fil) b.x.copy(c0.set(0, -TETE, 0).applyQuaternion(b.q)).add(b.c); else b.x.copy(c0.set(0, -b.mi, 0).applyQuaternion(b.q)).add(b.c);
  for (const g of b.g) { const A = g.attributes; A.iP.setXYZW(b.k, b.x.x, b.x.y, b.x.z, s); A.iQ.setXYZW(b.k, b.q.x, b.q.y, b.q.z, b.q.w); for (let j = 0; j < 4; j++) { A.iU.array[b.k * 4 + j] = b.u[j] * u; A.iC.array[b.k * 4 + j] = b.d[j] * u; } A.iP.needsUpdate = A.iQ.needsUpdate = A.iU.needsUpdate = A.iC.needsUpdate = true; }
}
const dit = (b, e, x = {}) => diffuser({ k: 'ballo', z: b.z, i: b.i, e, c: b.c.toArray().map(rd), v: b.v.toArray().map(rd), ...x });
function eclater(b, muet) { if (b.et === 'mort') return; b.et = 'mort'; b.par = null; b.t = temps; poser(b); Son.jouer('eclatb', b.c); eclabousse(b.c, 14, COUL[b.i % 6], 3.4); if (!muet) { dit(b, 'x'); if (enJeu()) bruit(b.c, 14, 'objet', null); } }
function partir(b, v) { b.v.copy(v); b.w.set(v.z, 0, -v.x).divideScalar(Math.max(.05, b.r)); b.et = b.fil ? b.par || b.et === 'libre' ? 'libre' : 'fil' : 'vol'; b.par = null; b.t = temps; }
/** une main, une tête, un pied qui passe */
function pousser(b, x, v, r) { a0.subVectors(b.c, x); const d = a0.length(); if (d > b.r + r || d < 1e-4) return 0; a0.divideScalar(d); const f = v.dot(a0) - b.v.dot(a0); b.c.addScaledVector(a0, b.r + r - d); if (f > .05) { b.v.addScaledVector(a0, f * (b.fil ? 1.05 : 1.3)); b.v.lerp(v, .25); if (b.et === 'pose') { b.et = 'vol'; } } return Math.max(f, .01); }
const PI = [{ p: V(), v: V(), a: V() }, { p: V(), v: V(), a: V() }];
export function majDecor(dt) {
  majStand(dt); const l = ici(); if (!l.length || !lieuVisible()) return; const corps = [];
  if (!P.vue && !P.dehors) { for (const h of H) if (!(P.perdu & 1 << h.i) && h.objet?.k !== 'balle') corps.push([h.ext, h.v, .07, h]); const t = PI[0]; t.v.subVectors(P.tete.p, t.a).divideScalar(Math.max(dt, .004)).clampLength(0, 6); t.a.copy(P.tete.p); corps.push([a0.clone().copy(P.tete.p).setY(P.tete.p.y - .28), t.v.clone(), .24, null]); }
  for (const b of l) {
    if (b.et === 'mort') { if (temps - b.t > 40 && b.o.distanceTo(P.tete.p) > 6) { b.et = b.fil ? 'fil' : 'pose'; b.x.copy(b.o); b.q.copy(b.qo); b.c.copy(b.o).y += b.fil ? TETE : b.mi; b.v.set(0, 0, 0); poser(b); } continue; }
    if (b.et === 'main') { const [id, k] = b.par, h = id === N.moi ? H[k] : autres.get(id)?.mains[k], p = id === N.moi ? h?.ext : h?.p; if (!p || id === N.moi && h.objet?.o !== b) { partir(b, b.v.clone()); continue; } if (b.fil) { /* la ficelle dans le poing, le ballon au-dessus qui traîne un peu */ a0.copy(p); a0.y += TETE - .1; b.v.multiplyScalar(1 - Math.min(1, 2.2 * dt)); b.v.addScaledVector(b0.subVectors(a0, b.c), 26 * dt); b.c.addScaledVector(b.v, dt); b0.subVectors(b.c, p).normalize(); b.c.copy(p).addScaledVector(b0, TETE - .1); q0.setFromUnitVectors(Y, b0); b.q.copy(q0).multiply(b.qo); murs(b, .4); } else { b.c.lerp(a0.set(0, -.02, -b.r * .8).applyQuaternion(h.q).add(p), id === N.moi ? 1 : .5); b.q.copy(h.q); b.v.copy(h.v || b0.set(0, 0, 0)); } poser(b); continue; }
    if (b.c.distanceToSquared(P.tete.p) < 9) for (const [x, v, r, h] of corps) { const f = pousser(b, x, v, r); if (!f) continue; if (h && f > .2 && temps - (h.balT || 0) > .12) { h.balT = temps; vibrer(h, clamp(f * .12, .05, .5), 22); if (!b.fil && f > 1) Son.jouer('rebond', b.c, clamp(f / 6, .1, 1)); else if (b.fil && f > .6) Son.jouer('frotteb', b.c, clamp(f / 4, .1, .8)); } if (f > .25 && temps - b.t > .18) { b.t = temps; dit(b, 'p'); } }
    if (b.et === 'fil') { /* retenu au sol par sa ficelle : il penche et revient, comme un culbuto */
      b.v.y += 2.6 * dt; b.v.multiplyScalar(1 - Math.min(1, 1.3 * dt)); a0.copy(b.o); a0.y += TETE; b.v.addScaledVector(b0.subVectors(a0, b.c).setY(0), 1.5 * dt); if (b.v.lengthSq() < 2e-5 && b.c.distanceToSquared(a0) < 4e-5) continue; b.c.addScaledVector(b.v, dt); murs(b, .5); b0.subVectors(b.c, b.o); const L = b0.length(); if (L > TETE) { b0.divideScalar(L); b.c.copy(b.o).addScaledVector(b0, TETE); const k = b.v.dot(b0); if (k > 0) b.v.addScaledVector(b0, -k); } else b0.normalize(); q0.setFromUnitVectors(Y, b0); b.q.copy(q0).multiply(b.qo); poser(b);
    } else if (b.et === 'libre') { /* la ficelle lâchée : il monte et se colle au plafond */ b.v.y += (1.1 - b.v.y) * Math.min(1, 1.6 * dt); b.v.x *= 1 - Math.min(1, .8 * dt); b.v.z *= 1 - Math.min(1, .8 * dt); b.c.addScaledVector(b.v, dt); murs(b, .35); if (b.c.y > 14) eclater(b, 1); b0.set(-b.v.x * .25, 1, -b.v.z * .25).normalize(); q0.setFromUnitVectors(Y, b0).multiply(b.qo); b.q.slerp(q0, Math.min(1, 3 * dt)); poser(b);
    } else if (b.et === 'vol') { const m = clamp(Math.ceil(b.v.length() * dt / .05), 1, 6); let sol = 0; for (let i = 0; i < m; i++) { b.v.y -= 9.8 * dt / m; b.c.addScaledVector(b.v, dt / m); sol = Math.max(sol, murs(b, .72)); } if (sol > .6) { /* il roule */ b.v.multiplyScalar(1 - Math.min(1, .55 * dt)); b.w.set(b.v.z, 0, -b.v.x).divideScalar(b.r); if (b.v.length() < .06) { b.et = 'pose'; b.v.set(0, 0, 0); } } const w = b.w.length(); if (w > .02) b.q.premultiply(q0.setFromAxisAngle(a0.copy(b.w).divideScalar(w), w * dt)); if (b.c.y < -12) { b.et = 'mort'; b.t = temps; } poser(b); }
  }
}
/** contre un mur ou le sol : il rebondit. Rend la verticale de la surface touchée */
function murs(b, e) { const d = distance(b.c.x, b.c.y, b.c.z); if (d >= b.r) return 0; normale(b.c.x, b.c.y, b.c.z, n0); b.c.addScaledVector(n0, b.r - d); const k = b.v.dot(n0); if (k < 0) { const vif = k < -.7; b.v.addScaledVector(n0, -(1 + (vif ? e : 0)) * k); if (vif && !b.fil) { Son.jouer('rebond', b.c, clamp(-k / 7, .08, 1)); if (enJeu() && b.lanceur === N.moi) bruit(b.c, 10 * clamp(-k / 4, .3, 1.1), 'objet', null); } } return n0.y; }
const lieuVisible = () => !!NIVEAUX[NU(P.zone)]?.groupe.visible;
/** prendre un ballon à la main */
export function interDecor() {
  const l = interStand(); if (P.terre || P.tenu || P.vue) return l; const t = P.tete.p; for (const b of ici()) { if (['mort', 'main'].includes(b.et)) continue; const p = b.fil && b.et === 'fil' ? b.c.clone().addScaledVector(b0.subVectors(b.c, b.o).normalize(), -.55) : b.c; if (p.distanceToSquared(t) > 12) continue; l.push({ p, r: b.fil ? .2 : b.r + .07, mot: b.fil ? 'prendre la ficelle' : 'prendre le ballon', agir: h => { if (!h || h.objet) return; saisir(b, N.moi, h.i); h.objet = { k: 'balle', o: b, maj: () => { }, lacher: q => { b.lanceur = N.moi; partir(b, b.fil ? b.v.clone().multiplyScalar(.4) : q.v.clone().multiplyScalar(1.25)); dit(b, 'l'); } }; h.neuf = 1; Son.jouer('prise'); vibrer(h, .3, 35); dit(b, 'm', { m: h.i }); } }); }
  return l;
}
const saisir = (b, id, m) => { b.par = [id, m]; b.et = 'main'; b.t = temps; };
/** une balle : une cible du stand, un ballon gonflé, un ballon de cuir. Rend le point touché */
export function tirDecor(o, d, max) {
  const s = tirerStand(o, d, max); if (s) return s; let m = max, q = null; for (const b of ici()) { if (b.et === 'mort') continue; a0.subVectors(b.c, o); const t = a0.dot(d); if (t < 0 || t > m) continue; if (a0.addScaledVector(d, -t).length() < b.r) { m = t; q = b; } } for (const b of chNoirs.LEU) { if (b.y !== 'ballon' || !['pose', 'vol'].includes(b.et) || !b.m.visible) continue; a0.subVectors(b.p, o); const t = a0.dot(d); if (t > 0 && t < m && a0.addScaledVector(d, -t).length() < Math.max(.11, b.h)) { const p = o.clone().addScaledVector(d, t); lancerObjet(b, d.clone().multiplyScalar(5.5).add(b0.set(0, 1.6, 0))); Son.jouer('rebond', p, 1); return p; } }
  if (!q) return null; const p = o.clone().addScaledVector(d, m - q.r * .8); if (q.fil) eclater(q); else { q.lanceur = N.moi; partir(q, q.v.clone().addScaledVector(d, 5.5).add(b0.set(0, 1.6, 0))); Son.jouer('rebond', p, 1); dit(q, 'l'); } return p;
}
/** une lame qui passe : les ballons gonflés éclatent. a, b : la lame */
export function lameDecor(x, y, vit) { if (vit < 1.2) return false; for (const b of ici()) { if (!b.fil || b.et === 'mort') continue; a0.subVectors(y, x); const L = a0.lengthSq() || 1, k = clamp(b0.subVectors(b.c, x).dot(a0) / L, 0, 1); if (c0.copy(x).addScaledVector(a0, k).distanceTo(b.c) < b.r) { eclater(b); return true; } } return false; }
export function msgDecor(m, de) {
  if (m.k === 'stir') return msgStand(m, de); if (m.k !== 'ballo') return false; const b = CART[m.z]?.[m.i]; if (!b || !memeLieu(m.z)) return true; if (m.e === 'x') { eclater(b, 1); return true; } if (!Array.isArray(m.c) || !m.c.every(Number.isFinite) || !Array.isArray(m.v) || !m.v.every(Number.isFinite)) return true; if (b.et === 'mort' || b.et === 'main' && b.par[0] === N.moi) return true;
  b.c.fromArray(m.c); b.v.fromArray(m.v).clampLength(0, 20); if (m.e === 'm') saisir(b, de, m.m ? 1 : 0); else if (m.e === 'l') { partir(b, b.v.clone()); if (b.fil) b.et = 'libre'; } else if (b.et === 'pose') b.et = 'vol'; return true;
}
export const essaiDecor = { carte, ici, eclater, poser };
