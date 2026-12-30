/* les articles du DÉPÔT : armes au prix de leur force, sérums et potions, payés avec les points gagnés sur les zombies ; la fenêtre est dans poignet.js */
import * as T from './lib/three.module.js';
import { ARMES } from './persos.js';

/* prix selon la puissance : dégâts, portée, nombre de cibles. Un chapitre rapporte environ 600 à 2500 points */
export const PRIX = { batte: 400, pied: 600, grenade: 900, hache: 1200, pompe: 1600, katana: 1800, masse: 2200, carabine: 3000 };
export const FORCE = { batte: 'Assomme', pied: 'Solide', grenade: '4 à lancer', hache: 'Tranche fort', pompe: 'De près, fauche', katana: 'Coupe net', masse: 'Écrase', carabine: 'Traverse 3 ennemis' };
/* sens de l'arme sur le panneau : [retournée de gauche à droite, retournée de haut en bas, inclinaison] */
const POSE = { batte: [0, 0, -.35], pied: [0, 0, .6], grenade: [0, 0, .9], hache: [0, 0, .6], pompe: [0, 0, -.4], katana: [0, 0, .5], masse: [0, 0, .6], carabine: [0, 0, -.4] };
function flacon(couleur, h) {
  const m = new T.Group(), k = h / .16, mat = (c, o) => new T.MeshBasicMaterial({ color: c, fog: false, toneMapped: false, transparent: true, ...o });
  const cyl = (r, R, l, mt, y, o = 0) => { const q = new T.Mesh(new T.CylinderGeometry(r * k, R * k, l * k, 18), mt); q.position.y = y * k; q.renderOrder = 61 + o; m.add(q); };
  cyl(.027, .027, .066, mat(couleur), -.042); cyl(.031, .031, .092, mat('#dff4f4', { transparent: true, opacity: .2, depthWrite: false }), -.034, 1); cyl(.026, .026, .016, mat('#1b2022'), .014);
  cyl(.03, .032, .02, mat('#8d949a'), .03); cyl(.012, .02, .012, mat('#a9b0b5'), .046); cyl(.005, .009, .03, mat('#c3cacf'), .066); return m;
}
/** l'arme, son grand axe couché en travers du panneau, son plat vers le joueur, éclairée par elle-même : on la voit même dans le noir */
function presenter(k, large, haut) {
  const a = ARMES[k].m.clone(); a.visible = true; a.position.set(0, 0, 0); a.quaternion.identity();
  a.traverse(q => { if (!q.isMesh) return; q.renderOrder = 62; const lum = mm => { const n = mm.clone(); n.transparent = true; /* dessinée après la fenêtre, même quand elle tourne derrière son plan */ if (n.emissive) { n.emissiveMap = n.map; n.emissive.set(n.map ? '#f2f2f2' : '#5a5a5a'); } return n; }; q.material = Array.isArray(q.material) ? q.material.map(lum) : lum(q.material); });
  a.updateMatrixWorld(true); const pt = []; a.traverse(q => { const p = q.isMesh && q.visible && q.geometry.attributes.position; if (p) for (let i = 0, n = Math.max(1, Math.floor(p.count / 700)); i < p.count; i += n) pt.push(new T.Vector3().fromBufferAttribute(p, i).applyMatrix4(q.matrixWorld)); });
  /* les modèles sont rangés de biais : on cherche leur grand axe, puis leur largeur, dans le nuage de points */
  const mo = pt.reduce((t, p) => t.add(p), new T.Vector3()).divideScalar(pt.length), P = POSE[k] || [0, 0, .4], v = [new T.Vector3(.3, .9, .4), new T.Vector3(.8, .1, .5), new T.Vector3()], q = new T.Vector3();
  for (let n = 0; n < 2; n++) for (let t = 0; t < 24; t++) { const w = new T.Vector3(); for (const p of pt) w.addScaledVector(q.subVectors(p, mo), q.dot(v[n])); if (n) w.addScaledVector(v[0], -w.dot(v[0])); v[n].copy(w.normalize()); }
  if (P[0]) v[0].negate(); if (P[1]) v[1].negate(); v[2].crossVectors(v[0], v[1]);
  const mm = v.map(u => { let i = 1e9, x = -1e9; for (const p of pt) { const e = p.dot(u); i = Math.min(i, e); x = Math.max(x, e); } return [i, x]; }), ce = new T.Vector3(); v.forEach((u, i) => ce.addScaledVector(u, (mm[i][0] + mm[i][1]) / 2));
  const c = Math.abs(Math.cos(P[2])), s = Math.abs(Math.sin(P[2])), w = mm[0][1] - mm[0][0], h = mm[1][1] - mm[1][0], e = Math.min(large / (w * c + h * s), haut / (w * s + h * c));
  a.position.copy(ce).negate(); const t = new T.Group(); t.add(a); t.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(...v).transpose()); t.scale.setScalar(e);
  const r = new T.Group(); r.rotation.z = P[2]; r.add(t); const g = new T.Group(); g.add(r); return g;
}
/* chaque modèle n'est fabriqué qu'une fois */
const FAITS = new Map();
export function modele(k, couleur, l, h) { const c = [k, l, h].join(); if (!FAITS.has(c)) FAITS.set(c, couleur ? flacon(couleur, h) : presenter(k, l, h)); return FAITS.get(c); }
