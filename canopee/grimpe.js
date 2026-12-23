// Hard Monkey — les grands arbres où l'on grimpe : troncs, branches en spirale, ponts, champignons plats, lianes
import * as T from './lib/three.module.js';
import { cyl, capsule, boule, tube, LEGER, entre, alea } from './monde.js';
import { couronne, racines } from './foret.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), clamp = T.MathUtils.clamp, lin = h => new T.Color(h);
/** at : l'atelier du lieu ; sol(x, z) : son relief */
export function grimpe(at, sol) {
  const { mettre, peindre, touffe } = at, EC = lin('#7a6250'), MO = lin('#5f7a34'), arbres = [];
  /** branche qui s'affine de a vers b ; dure : on peut s'y tenir */
  function branche(a, b, r, dure = 1) { const p = [a.clone(), a.clone().lerp(b, .5).add(V(0, .12, 0)), b.clone()], q = new T.TubeGeometry(new T.CatmullRomCurve3(p), 9, r, 8), at_ = q.attributes.position, u = q.attributes.uv; for (let i = 0; i < at_.count; i++) { const t = Math.floor(i / 9) / 9, m = new T.CatmullRomCurve3(p).getPoint(t), k = 1 - .35 * t; at_.setXYZ(i, m.x + (at_.getX(i) - m.x) * k, m.y + (at_.getY(i) - m.y) * k, m.z + (at_.getZ(i) - m.z) * k); u.setXY(i, u.getY(i) * .9, u.getX(i) * a.distanceTo(b) * .4); } q.computeVertexNormals(); mettre('ecorce', peindre(q, '#6a5038', .25)); if (dure) capsule(a, b, r * .97, { f: .35 }); }
  /** tronc avec n branches en escalier tournant ; o.R, o.L : ampleur de la couronne */
  function arbre(x, z, r, h, n, o = {}) { const y = sol(x, z), an = [], N_ = 14, bo = []; for (let i = 0; i <= N_; i++) { const t = i / N_, e = 1 + 1.1 * Math.pow(1 - t, 9) - .3 * t; an.push([0, h * t, 0, r * e, r * e]); } mettre('ecorce', tube(an, 18, (i, k, a) => EC.clone().lerp(MO, clamp(1.1 - a[1] / (h * .4) + .5 * Math.sin(k * 6.3), 0, .85)), { bosse: .28, bouts: false, uv: 2 }), x, y - .3, z); cyl(x, z, r * .97, y - 2, y + h * .95, { arbre: 1 }); const a0 = alea() * 6; for (let i = 0; i < n; i++) { const a = a0 + i * 2.05, hy = y + 1.5 + i * 1.02, L = entre(1.5, 2.6) + r, c = Math.cos(a), s = Math.sin(a), f = V(x + c * L, hy + entre(.1, .5), z + s * L); branche(V(x + c * r * .7, hy, z + s * r * .7), f, entre(.15, .22)); bo.push(f); if (i > 2 && i % 2) touffe(x + c * (L + .3), hy + .7, z + s * (L + .3), entre(.8, 1.2), alea()); } for (let i = 0; i < 5; i++) { entre(0, 1); entre(0, 1); alea(); } alea(); couronne(at, x, y, z, r, h, { n: LEGER ? 5 : 6, L: o.L || 4.4, R: o.R || 1.7, bas: .74 }); racines(at, sol, x, z, r, 7); arbres.push({ x, z, r, y, h, bo }); return arbres.length - 1; }
  /** champignon plat : une marche, un tremplin */
  const champi = (x, z, h, r) => { const y = sol(x, z); mettre('chaume', tube([[0, 0, 0, r * .2, r * .2], [.05, h * .5, 0, r * .15, r * .15], [0, h, 0, r * .2, r * .2]], 12, lin('#cdb58c'), { bosse: .1 }), x, y - .1, z); const l = new T.SphereGeometry(r, 26, 14); l.scale(1, .3, 1); const p = l.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) p.setY(i, p.getY(i) * .35); l.computeVertexNormals(); mettre('bois', peindre(l, '#b0673a', .3, 2), x, y + h, z); boule(x, y + h, z, r, .3); cyl(x, z, r * .17, y - .5, y + h); };
  /** branche-autoroute d'un arbre à l'autre */
  const pont = (i, j, h, r = .24) => { const a = arbres[i], b = arbres[j], d = V(b.x - a.x, 0, b.z - a.z).normalize(); branche(V(a.x + d.x * a.r * .8, a.y + h, a.z + d.z * a.r * .8), V(b.x - d.x * b.r * .8, b.y + h + entre(-.4, .6), b.z - d.z * b.r * .8), r); };
  /** liane qui pend, de y0 à y1 */
  const liane = (x, z, y0, y1) => { const pts = []; for (let q = 0; q <= 8; q++) pts.push(V(x + Math.sin(q * 1.3) * .07, y0 + (y1 - y0) * q / 8, z + Math.cos(q * 1.7) * .07)); mettre('ecorce', peindre(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 18, .045, 5), '#6d8a35')); cyl(x, z, .1, y0, y1, { liane: 1 }); };
  return { arbres, branche, arbre, champi, pont, liane, EC, MO };
}
