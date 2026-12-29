/* les trois pièces de la radio de la canopée : pile, antenne, combiné ; les mêmes se montent sur le poste en haut du temple */
import * as T from './lib/three.module.js';
const M = (color, o = {}) => new T.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: .22, ...o });
const vert = () => M('#5c7a45'), noir = () => M('#1d211c'), alu = () => M('#c3c8c4'), cuivre = () => M('#d08a3c'), rouge = () => M('#c0392b');
function bloc(l, h, p, r, mat) { const s = new T.Shape(), x = l / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); const g = new T.ExtrudeGeometry(s, { depth: p, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, bevelSegments: 2, curveSegments: 4 }); g.translate(0, 0, -p / 2); return new T.Mesh(g, mat); }
function pose(g, m, x, y, z, rx = 0, rz = 0) { m.position.set(x, y, z); m.rotation.set(rx, 0, rz); g.add(m); return m; }
const cyl = (r, h, mat, n = 12) => new T.Mesh(new T.CylinderGeometry(r, r, h, n), mat);
function pile() {
  const g = new T.Group(); pose(g, bloc(.3, .2, .13, .03, vert()), 0, 0, 0); for (const y of [-.05, .05]) pose(g, bloc(.315, .018, .145, .006, noir()), 0, y, 0);
  pose(g, cyl(.028, .05, rouge()), -.08, .13, 0); pose(g, cyl(.028, .05, noir()), .08, .13, 0); pose(g, new T.Mesh(new T.TorusGeometry(.055, .009, 8, 16, Math.PI), alu()), 0, .108, 0);
  return g;
}
function antenne() {
  const g = new T.Group(); pose(g, cyl(.055, .07, vert()), 0, -.2, 0); pose(g, cyl(.062, .018, noir()), 0, -.16, 0);
  for (let k = 0; k < 3; k++) { pose(g, cyl(.02 - k * .005, .14, alu()), 0, -.08 + k * .135, 0); pose(g, cyl(.024 - k * .005, .014, noir()), 0, -.012 + k * .135, 0); }
  pose(g, new T.Mesh(new T.SphereGeometry(.022, 10, 8), rouge()), 0, .27, 0);
  return g;
}
function combine() {
  const g = new T.Group(); pose(g, bloc(.07, .26, .05, .03, noir()), 0, 0, 0); for (const y of [.14, -.14]) { pose(g, cyl(.062, .07, vert(), 16), .035, y, 0, 0, Math.PI / 2); pose(g, cyl(.04, .012, noir(), 16), .075, y, 0, 0, Math.PI / 2); }
  /* cordon en spirale */
  const P = []; for (let i = 0; i <= 120; i++) { const t = i / 120, a = t * 6.283 * 9; P.push(new T.Vector3(-.05 - .09 * Math.sin(Math.PI * t) + Math.cos(a) * .018, -.14 - .1 * Math.sin(Math.PI * t) + Math.sin(a) * .018, -.05 + .1 * t)); }
  g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(P), 160, .006, 5), cuivre()));
  return g;
}
export const PIECES_RADIO = [pile, antenne, combine];
