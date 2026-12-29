/* gros disjoncteur mural à abaisser (leviers du laboratoire) */
import * as T from './lib/three.module.js';
const M = (color, metalness = .6, roughness = .5, o = {}) => new T.MeshStandardMaterial({ color, metalness, roughness, ...o });
function plaque(l, h, e, r, mat) { const s = new T.Shape(), x = l / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return new T.Mesh(new T.ExtrudeGeometry(s, { depth: e, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2, curveSegments: 4 }), mat); }
function danger() { const c = document.createElement('canvas'); c.width = 256; c.height = 96; const x = c.getContext('2d'); x.fillStyle = '#c99a16'; x.fillRect(0, 0, 256, 96); x.fillStyle = '#17140f'; for (let i = -96; i < 256; i += 48) { x.beginPath(); x.moveTo(i, 96); x.lineTo(i + 24, 96); x.lineTo(i + 120, 0); x.lineTo(i + 96, 0); x.fill(); } x.fillRect(22, 20, 212, 56); x.fillStyle = '#e8c23a'; x.font = 'bold 34px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('⚡ 400 V', 128, 50); for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(60,30,10,${Math.random() * .35})`; x.fillRect(Math.random() * 256, Math.random() * 96, 3, 2); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
/** g : scène du labo ; p : point d'action ; sens : +1 mur de gauche, -1 mur de droite ; rend le levier (angle dans rotation.z) */
export function disjoncteur(g, p, sens) {
  const coffre = M('#3d4440', .65, .55), acier = M('#8b918f', .9, .35), cuivre = M('#a9622f', .9, .4), noir = M('#141414', .2, .6), rouge = M('#8e1a12', .3, .5);
  const fond = new T.Group(); fond.position.copy(p); fond.rotation.y = sens * Math.PI / 2; g.add(fond);
  const pose = (m, x, y, z) => { m.position.set(x, y, z); fond.add(m); return m; }, cyl = (r, h, mat, x, y, z, rx = 0, rz = 0) => { const m = pose(new T.Mesh(new T.CylinderGeometry(r, r, h, 14), mat), x, y, z); m.rotation.set(rx, 0, rz); return m; };
  pose(plaque(.52, .86, .07, .05, coffre), 0, 0, -.04);
  for (const x of [-.22, .22]) for (const y of [-.38, .38]) cyl(.018, .02, acier, x, y, .045, Math.PI / 2);
  pose(new T.Mesh(new T.PlaneGeometry(.36, .135), new T.MeshStandardMaterial({ map: danger(), roughness: .6 })), 0, .33, .046);
  for (const x of [-.11, .11]) { pose(plaque(.08, .11, .03, .015, noir), x, -.27, .04); pose(plaque(.08, .09, .03, .015, noir), x, .17, .04); for (const d of [-.017, .017]) pose(plaque(.012, .07, .05, .004, cuivre), x + d, .17, .07); cyl(.022, .09, acier, x, -.27, .1, 0, Math.PI / 2); }
  /* gaine qui monte au plafond */
  cyl(.028, 1.9, noir, .14, 1.4, 0); cyl(.04, .06, acier, .14, .47, 0);
  const lev = new T.Group(); lev.position.set(0, -.27, .11); lev.rotation.order = 'XYZ'; fond.add(lev);
  for (const x of [-.11, .11]) { const l = plaque(.022, .46, .012, .008, cuivre); l.position.set(x, .23, -.006); lev.add(l); const b = new T.Mesh(new T.CylinderGeometry(.03, .03, .05, 14), acier); b.rotation.z = Math.PI / 2; b.position.set(x, 0, 0); lev.add(b); }
  const barre = new T.Mesh(new T.CylinderGeometry(.022, .022, .3, 14), noir); barre.rotation.z = Math.PI / 2; barre.position.y = .45; lev.add(barre);
  const poignee = new T.Mesh(new T.CapsuleGeometry(.038, .17, 6, 14), rouge); poignee.rotation.z = Math.PI / 2; poignee.position.y = .45; lev.add(poignee);
  lev.rotation.x = HAUT; return lev;
}
export const HAUT = .32, BAS = 2.35;
/** descente lente et lourde, remontée pareille */
export function animerLevier(lev, bas, dt) { const but = bas ? BAS : HAUT, e = but - lev.rotation.x; lev.rotation.x += Math.sign(e) * Math.min(Math.abs(e), dt * (1.2 + 3.2 * (bas ? (lev.rotation.x - HAUT) / (BAS - HAUT) : .4))); }
