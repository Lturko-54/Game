/* le treuil du piège à rondins : après le lâcher, les rondins pendent ; on les remonte à la manivelle, un cliquet retient ce qui est gagné */
import * as T from './lib/three.module.js';
import * as Son from './son.js';
import { INCL } from './persos.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const TOURS = 4, ANGLE = 1.25, REPOS = 5.5;
const R = .27, C = V(), pris = V(), a0 = V(), HAUT = new T.Vector3(0, 1, 0);
let W = null, vu = 1, tour = 0, cran = 0, reste = 0;

/** L'angle des rondins : ils se balancent après le lâcher, puis ne remontent qu'avec le treuil */
export const angleRondin = (t, tendu) => (t >= 0 && t < 22 ? ANGLE * Math.cos(t * 1.9) * Math.exp(-t * .22) * Math.max(0, 1 - tendu * 8) : 0) + ANGLE * Math.min(1, tendu);

export function batirTreuil(gJ, sol, bois, rondins) {
  const y = sol(-4.6, -21), fer = new T.MeshStandardMaterial({ color: '#4c4742', roughness: .55, metalness: .8 }), use = new T.MeshStandardMaterial({ color: '#8b6a45', roughness: .8 }), chanvre = new T.MeshLambertMaterial({ color: '#b08a55' });
  const g = new T.Group(); C.set(-4.58, y + 1.12, -20.32); g.position.copy(C); gJ.add(g);
  const m = (p, geo, mat, x = 0, yy = 0, z = 0) => { const q = new T.Mesh(geo, mat); q.position.set(x, yy, z); p.add(q); return q; }, long = (r, l, n = 18, r2 = r) => new T.CylinderGeometry(r, r2, l, n).rotateX(Math.PI / 2);
  /* deux montants ronds dans la terre et une traverse liée au poteau */
  for (const s of [-1, 1]) { const p = m(g, new T.CylinderGeometry(.055, .075, 1.55, 10), bois, s * .2, -.5, -.2); p.rotation.z = s * .14; }
  m(g, new T.CylinderGeometry(.05, .05, .5, 10).rotateZ(Math.PI / 2), bois, 0, .1, -.2); m(g, long(.05, .5, 10), bois, 0, .1, -.42);
  const t = new T.Group(); g.add(t);
  m(t, long(.1, .2), bois, 0, 0, -.05); m(t, long(.15, .025, 22), fer, 0, 0, .06); m(t, long(.15, .02, 22), fer, 0, 0, -.16); m(t, long(.022, .46, 10), fer, 0, 0, .02);
  const enroule = m(t, long(1, .17, 20), chanvre, 0, 0, -.05);
  { /* roue à dents du cliquet */ const s = new T.Shape(), n = 14; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, b = (i + .85) / n * Math.PI * 2; i ? s.lineTo(Math.cos(a) * .1, Math.sin(a) * .1) : s.moveTo(.1, 0); s.lineTo(Math.cos(b) * .135, Math.sin(b) * .135); } m(t, new T.ExtrudeGeometry(s, { depth: .022, bevelEnabled: false }), fer, 0, 0, .085); }
  { const b = m(t, new T.CylinderGeometry(.017, .021, R, 10), fer, 0, R / 2, .22); b.scale.z = .7; m(t, new T.SphereGeometry(.036, 12, 10), fer, 0, 0, .22); m(t, new T.SphereGeometry(.026, 12, 10), fer, 0, R, .22); m(t, long(.026, .15, 14, .021), use, 0, R, .305); m(t, new T.SphereGeometry(.027, 12, 8), use, 0, R, .38); }
  const doigt = m(g, new T.CapsuleGeometry(.014, .1, 4, 8), fer, .16, .07, .096); doigt.rotation.z = -.9;
  /* deux mâts qui tiennent les rondins relevés, et le chemin des cordes */
  const corde = (r = .016) => { const q = new T.Mesh(new T.CylinderGeometry(r, r, 1, 6).translate(0, .5, 0), chanvre); q.frustumCulled = false; gJ.add(q); return q; }, tendre = (q, a, b) => { a0.subVectors(b, a); const l = a0.length(); q.position.copy(a); q.scale.set(1, l, 1); q.quaternion.setFromUnitVectors(HAUT, a0.divideScalar(l || 1)); };
  const tete = V(-4.42, y + 5.2, -20.85), mats = rondins.map((r, i) => { const x = r.position.x, z = -21 + (i ? 5.6 : -5.6), b = sol(x, z), h = r.position.y - 1.1; const p = m(gJ, new T.CylinderGeometry(.08, .13, h - b + .4, 10), bois, x, (h + b) / 2 - .1, z); p.rotation.x = i ? .03 : -.03; m(gJ, new T.TorusGeometry(.075, .02, 8, 16).rotateY(Math.PI / 2), fer, x, h - .02, z + (i ? -.1 : .1)); const s = V(x, h - .02, z + (i ? -.1 : .1)); tendre(corde(), tete, s); return s; });
  tendre(corde(), V(C.x - .1, C.y, C.z - .05), tete);
  const lien = mats.map(() => corde(.02));
  W = { t, enroule, doigt, tendre, lien, mats, rondins }; return mats.map((s, i) => ({ x: s.x, z: -21 + (i ? 5.6 : -5.6), y: s.y }));
}
/** le point à saisir : la poignée, là où elle se trouve */
export const poignee = () => pris.set(C.x + Math.sin(tour) * R, C.y + Math.cos(tour) * R, C.z + .31);
export const saisirTreuil = h => { h.treuil = { a: Math.atan2(h.p.x - C.x, h.p.y - C.y) }; };
/** la main dessinée reste sur la poignée, la manivelle la porte */
const am = V(), bm = V(), qm = new T.Quaternion(); export function mainManivelle(h) { const p = (h.vp ||= V()).copy(poignee()), q = h.vq ||= new T.Quaternion(); am.set(0, 1, 0).applyQuaternion(qm.setFromAxisAngle(bm.set(1, 0, 0), INCL)).applyQuaternion(h.q); bm.set(0, 0, am.z < 0 ? -1 : 1); q.copy(h.q).premultiply(qm.setFromUnitVectors(am, bm)); return { p, q }; }
/** la main tourne : rend la part de tension gagnée depuis l'image d'avant */
export function tourner(h) {
  const dx = h.p.x - C.x, dy = h.p.y - C.y, d = Math.hypot(dx, dy); if (d > .75 || Math.abs(h.p.z - C.z - .3) > .5) return -1; if (d < .06) return 0;
  const a = Math.atan2(dx, dy); let e = a - h.treuil.a; e = Math.atan2(Math.sin(e), Math.cos(e)); h.treuil.a = a; return e / (Math.PI * 2 * TOURS);
}
/** la manivelle ne revient jamais en arrière : le cliquet claque dent après dent */
export function animerTreuil(dt, t, tendu, ici) {
  if (!W) return; if (tendu < vu) { vu += (tendu - vu) * Math.min(1, dt * 5); if (vu - tendu < .002) vu = tendu; } else vu += (tendu - vu) * Math.min(1, dt * 14);
  tour = vu * TOURS * Math.PI * 2; W.t.rotation.z = -tour; const e = .102 + vu * .03; W.enroule.scale.set(e, e, 1);
  const n = Math.floor(vu * TOURS * 14); if (n !== cran) { if (n > cran && ici && (reste -= 1) <= 0) { Son.jouer('clic', C, .5); reste = 2; } cran = n; } W.doigt.rotation.z = -.9 + (vu * TOURS * 14 % 1) * .22 * (vu < 1 ? 1 : 0);
  const tenu = tendu > .004; W.lien.forEach((q, i) => { q.visible = tenu; if (!tenu) return; const r = W.rondins[i]; W.tendre(q, a0.set(0, -4.1, 0).applyEuler(r.rotation).add(r.position).clone(), W.mats[i]); });
}
export const lieuTreuil = () => C;
