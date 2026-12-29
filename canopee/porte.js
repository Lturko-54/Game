// Hard Monkey — la sortie du laboratoire dans la jungle : une entrée de tunnel en arche, taillée en pierres, et sa porte blindée à deux battants
import * as T from './lib/three.module.js';

const lisse = (g, rep = .4) => { /* la photo posée à l'échelle du monde, comme sur les autres murs */ const q = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < q.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)); u.setXY(i, (ax > .5 ? q.getZ(i) : q.getX(i)) * rep, (ay > .5 ? q.getZ(i) : q.getY(i)) * rep); } return g; };

/** une plaque biseautée découpée dans le plan (z, y), épaisse selon x ; pts : [[z, y]] */
function taille(pts, ep, biseau = .03, n = 6) {
  const s = new T.Shape(); pts.forEach(([z, y], i) => i ? s.lineTo(z, y) : s.moveTo(z, y)); s.closePath();
  const g = new T.ExtrudeGeometry(s, { depth: ep, steps: Math.max(1, Math.round(ep / .4)), bevelEnabled: biseau > 0, bevelThickness: biseau, bevelSize: biseau, bevelOffset: -biseau, bevelSegments: 2, curveSegments: n });
  g.rotateY(-Math.PI / 2); g.translate(ep / 2, 0, 0); g.computeVertexNormals(); return g;
}
/** un rectangle découpé en petits carreaux, pour que la lumière des lampes s'y dégrade en douceur */
const pan = (z0, y0, z1, y1) => { const pts = [], n = 5; for (let i = 0; i < n; i++) pts.push([z0 + (z1 - z0) * i / n, y0]); for (let i = 0; i < n; i++) pts.push([z1, y0 + (y1 - y0) * i / n]); for (let i = 0; i < n; i++) pts.push([z1 - (z1 - z0) * i / n, y1]); for (let i = 0; i < n; i++) pts.push([z0, y1 - (y1 - y0) * i / n]); return pts; };

export function batirPorte({ mettre, peindre, lampe }, x, y) {
  const poser = (lot, g, col, dx, dy = 0, dz = 0, v = .1) => mettre(lot, peindre(lisse(g), col, v), x + dx, y + dy, dz);
  const R = 1.78, H = 2.25, arc = (r, a) => [Math.cos(a) * r, H + Math.sin(a) * r];
  /* les jambages : des blocs de pierre empilés, jamais tout à fait d'aplomb */
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const y0 = i * H / 5, y1 = y0 + H / 5 - .025, d = (i % 2) * .14, a = s * R, b = s * (R + 1.05 + d);
    poser('pierre', taille(pan(Math.min(a, b), y0, Math.max(a, b), y1), 1.5 + (i % 2) * .08, .06), i % 2 ? '#b9b6aa' : '#a5a296', .75); }
  /* l'arche : des claveaux, et une clé plus saillante */
  const N = 11; for (let i = 0; i < N; i++) { const a0 = Math.PI * i / N + .008, a1 = Math.PI * (i + 1) / N - .008, cle = i === (N - 1) / 2, r2 = R + (cle ? 1.02 : .82 + (i % 2) * .1), m = (a0 + a1) / 2;
    poser('pierre', taille([arc(R, a0), arc(r2, a0), arc(r2 + .04, m), arc(r2, a1), arc(R, a1), arc(R, m)], cle ? 1.75 : 1.5 + (i % 2) * .08, .05), cle ? '#c9c5b6' : i % 2 ? '#b3b0a4' : '#9f9c90', .75); }
  /* le passage voûté, en retrait, de plus en plus sombre */
  for (let k = 0; k < 3; k++) { const r = R - .02 - k * .09, pts = [[-r, 0]]; for (let i = 0; i <= 18; i++) pts.push(arc(r, Math.PI - Math.PI * i / 18)); pts.push([r, 0], [r - .09, 0]); for (let i = 18; i >= 0; i--) pts.push(arc(r - .09, Math.PI - Math.PI * i / 18)); pts.push([-r + .09, 0]);
    poser('beton', taille(pts, .34, .015), ['#77756c', '#5c5a53', '#44423c'][k], .55 - k * .42); }
  /* la porte : deux battants d'acier qui suivent la voûte */
  const rp = R - .2;
  for (const s of [-1, 1]) {
    const pts = [[s * .015, 0]]; for (let i = 0; i <= 10; i++) { const a = Math.PI / 2 - s * (Math.PI / 2) * i / 10; pts.push(arc(rp, a)); } pts.push([s * rp, 0]); if (s < 0) pts.reverse();
    poser('rouille', taille(pts, .14, .02), '#46524c', -.62);
    for (const [y0, y1] of [[.22, 1.05], [1.32, 2.15]]) { poser('rouille', taille(pan(Math.min(s * .2, s * 1.35), y0, Math.max(s * .2, s * 1.35), y1), .05, .035), '#59665e', -.53);
      for (const rz of [.28, .775, 1.27]) for (const ry of [y0 + .08, y1 - .08]) poser('rouille', new T.SphereGeometry(.028, 8, 6), '#c2c7bd', -.48, ry, s * rz); }
    for (const hy of [.5, 1.85]) { poser('rouille', taille(pan(Math.min(s * .72, s * rp), hy - .06, Math.max(s * .72, s * rp), hy + .06), .06, .02), '#3f443f', -.49); poser('rouille', new T.CylinderGeometry(.06, .06, .24, 10), '#2f332f', -.5, hy, s * rp); }
  }
  /* la bande jaune et noire, peinte à plat en travers des deux battants */
  const yb = 1.18, hb = .09, L = rp - .03;
  poser('rouille', taille(pan(-L, yb - hb, L, yb + hb), .03, .008), '#d9ab25', -.52);
  for (let z = -L + .06; z < L - .25; z += .3) poser('rouille', taille([[z, yb - hb], [z + .14, yb - hb], [z + .25, yb + hb], [z + .11, yb + hb]], .01, 0), '#181815', -.497);
  /* le volant */
  const volant = new T.TorusGeometry(.27, .032, 10, 32); volant.rotateY(Math.PI / 2); poser('rouille', volant, '#8f3424', -.4, 1.7, 0);
  for (let i = 0; i < 3; i++) { const r = new T.CylinderGeometry(.018, .018, .54, 8); r.rotateX(i * Math.PI / 3); poser('rouille', r, '#8f3424', -.4, 1.7, 0); }
  const axe = new T.CylinderGeometry(.06, .075, .18, 12); axe.rotateZ(Math.PI / 2); poser('rouille', axe, '#3a3e39', -.46, 1.7, 0);
  /* le seuil et une marche */
  poser('beton', taille(pan(-R - .15, 0, R + .15, .1), 1.9, .03), '#6d6b62', .7);
  /* la lampe rouge dans sa cage, au-dessus de la clé */
  const verre = new T.SphereGeometry(.11, 14, 10); poser('rouille', verre, '#ff3a22', 1.62, H + R + .42, 0, 0);
  for (let i = 0; i < 2; i++) { const c = new T.TorusGeometry(.14, .012, 6, 24); c.rotateY(i * Math.PI / 2); poser('rouille', c, '#2a2c28', 1.62, H + R + .42, 0); }
  lampe(x + 1.8, y + 4.2, 0, '#ff2a1c', 1.5, 9, false); lampe(x + 1.7, y + 1.6, 0, '#cfe0ff', .55, 7, false);
}
