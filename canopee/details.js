// Hard Monkey — le détail des murs : plinthes, corniches, prises, interrupteurs, grilles d'aération, papiers au sol et câbles qui pendent.
// Tout est posé d'après les murs de la carte, et éclairé par la même lumière cuite qu'eux.
import * as T from './lib/three.module.js';
import { mergeGeometries } from './lib/BufferGeometryUtils.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const h = (x, z, k) => { const s = Math.sin(x * 127.1 + z * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };

/** les arêtes de pied et de haut des grands murs, avec leur lumière */
function aretes(g, m) {
  const P = g.attributes.position, L = g.attributes.uvl, I = g.index.array, H = m.H, pied = new Map(), haut = new Map(), suite = new Set(), a = V(), b = V(), c = V(), n = V();
  for (const [mt, d, k] of m.lots) {
    if (mt === 'neon' || mt === 'decal' || mt === 'vitre') continue;
    for (let t = d; t < d + k; t += 3) {
      const s = [I[t], I[t + 1], I[t + 2]]; a.fromBufferAttribute(P, s[0]); b.fromBufferAttribute(P, s[1]); c.fromBufferAttribute(P, s[2]); n.subVectors(b, a).cross(c.clone().sub(a)).normalize();
      if (Math.abs(n.y) > .1) continue;
      for (const [liste, y] of [[pied, 0], [haut, H]]) {
        const q = s.filter(i => Math.abs(P.getY(i) - y) < .03); if (q.length !== 2) continue;
        const p0 = V().fromBufferAttribute(P, q[0]), p1 = V().fromBufferAttribute(P, q[1]); if (p0.distanceTo(p1) < .08) continue;
        const cle = [p0, p1].map(p => `${p.x.toFixed(2)},${p.z.toFixed(2)}`).sort().join(' ') + n.x.toFixed(1) + n.z.toFixed(1); /* un mur qui continue plus haut ne reçoit pas de corniche */ if (y && P.getY(s.find(i => !q.includes(i))) > y + .03) { suite.add(cle); continue; }
        liste.set(cle, { p0, p1, n: V(n.x, 0, n.z).normalize(), l0: [L.getX(q[0]), L.getY(q[0])], l1: [L.getX(q[1]), L.getY(q[1])] });
      }
    }
  }
  return { pied: [...pied.values()], haut: [...haut].filter(([k]) => !suite.has(k)).map(e => e[1]) };
}

/** ajoute à une forme posée les attributs attendus par la matière des murs */
function habiller(geo, l) {
  const q = geo.index ? geo.toNonIndexed() : geo, n = q.attributes.position.count, uvl = new Float32Array(n * 2), uv = new Float32Array(n * 2), P = q.attributes.position;
  for (let i = 0; i < n; i++) { uvl[i * 2] = l[0]; uvl[i * 2 + 1] = l[1]; uv[i * 2] = (P.getX(i) + P.getZ(i)) * .8; uv[i * 2 + 1] = P.getY(i) * .8; }
  q.setAttribute('uv', new T.BufferAttribute(uv, 2)); q.setAttribute('uvl', new T.BufferAttribute(uvl, 2)); return q;
}

/** une moulure le long d'une arête : profil [avancée, hauteur] */
function moulure(e, profil) {
  const pos = [], nor = [], uv = [], uvl = [], long = e.p0.distanceTo(e.p1), dir = V().subVectors(e.p1, e.p0).normalize(), bout = Math.max(...profil.map(p => p[0]));
  /* dépasse un peu aux deux bouts pour fermer les angles */ const A = e.p0.clone().addScaledVector(dir, -bout), B = e.p1.clone().addScaledVector(dir, bout);
  const sens = V().subVectors(B, A).cross(V(0, 1, 0)).dot(e.n) > 0;
  for (let i = 0; i < profil.length - 1; i++) {
    const [d0, y0] = profil[i], [d1, y1] = profil[i + 1], no = V().copy(e.n).multiplyScalar(y1 - y0).setY(d0 - d1).normalize(); if (no.dot(e.n) < -.01) no.negate();
    const pt = (s, d, y) => (s ? B : A).clone().addScaledVector(e.n, d).setY((s ? e.p1 : e.p0).y + y), Q = [pt(0, d0, y0), pt(1, d0, y0), pt(1, d1, y1), pt(0, d1, y1)], S = [0, 1, 1, 0];
    const ordre = V().subVectors(Q[1], Q[0]).cross(V().subVectors(Q[2], Q[0])).dot(no) > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2];
    for (const k of ordre) { pos.push(Q[k].x, Q[k].y, Q[k].z); nor.push(no.x, no.y, no.z); uv.push(S[k] * (long + 2 * bout), k > 1 ? (i + 1) * .08 : i * .08); uvl.push(...(S[k] ? e.l1 : e.l0)); }
  }
  const g = new T.BufferGeometry(); for (const [nom, t, n] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['uvl', uvl, 2]]) g.setAttribute(nom, new T.Float32BufferAttribute(t, n)); return g;
}

/** une petite plaque aux bords biseautés, plaquée sur un mur : x le long du mur, y en hauteur, z en avant */
function plaque(larg, haut, ep, rayon) {
  const s = new T.Shape(), x = larg / 2, y = haut / 2, r = rayon;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
  return new T.ExtrudeGeometry(s, { depth: ep, bevelEnabled: true, bevelThickness: ep * .5, bevelSize: ep * .5, bevelSegments: 2, curveSegments: 4 });
}

/** matiere(nom) : la matière des murs ; groupe : la carte */
export async function detailler(groupe, coque, m, matiere) {
  const { pied, haut: tous } = aretes(coque, m), Z = m.haut, haut = tous.filter(({ p0, p1 }) => { if (!Z) return true; const x = (p0.x + p1.x) / 2, z = (p0.z + p1.z) / 2; return x < Z[0] - .1 || z < Z[1] - .1 || x > Z[2] + .1 || z > Z[3] + .1; }) /* la salle haute n'a pas de plafond à cette hauteur */, lots = { bois: [], platre: [], tole: [] }, H = m.H;
  for (const e of pied) lots.bois.push(moulure(e, [[0, 0], [.022, 0], [.022, .08], [.013, .098], [0, .11]]));
  for (const e of haut) lots.platre.push(moulure(e, [[0, -.09], [.012, -.078], [.05, -.02], [.05, 0]]));
  for (const e of pied) {
    const long = e.p0.distanceTo(e.p1); if (long < .9) continue;
    const dir = V().subVectors(e.p1, e.p0).normalize(), face = new T.Matrix4().makeBasis(V(0, 1, 0).cross(e.n), V(0, 1, 0), e.n);
    const pose = (geo, k, y, mt, av = 0) => { const p = e.p0.clone().addScaledVector(dir, long * k).addScaledVector(e.n, av).setY(y); lots[mt].push(habiller(geo.applyMatrix4(face.clone().setPosition(p)), k < .5 ? e.l0 : e.l1)); };
    const r = h(e.p0.x, e.p0.z, 1), k = .2 + .6 * h(e.p1.x, e.p1.z, 2);
    if (r < .30) { pose(plaque(.085, .085, .008, .012), k, .32, 'platre'); for (const d of [-.018, .018]) { const t = new T.CircleGeometry(.006, 8); t.translate(d, 0, .0135); pose(t, k, .32, 'tole'); } }
    else if (r < .42) { pose(plaque(.08, .12, .008, .01), k, 1.15, 'platre'); pose(plaque(.022, .04, .008, .006), k, 1.15, 'tole', .012); }
    else if (r < .52 && long > 1.6) { pose(plaque(.55, .30, .014, .02), k, H - .42, 'tole'); for (let i = -2; i <= 2; i++) { const l = plaque(.49, .022, .012, .008); l.rotateX(.5); l.translate(0, i * .052, .022); pose(l, k, H - .42, 'platre'); } }
    /* des feuilles tombées près du mur */
    for (let i = 0; i < 2; i++) if (h(e.p0.x, e.p0.z, 10 + i) < .22) {
      const f = new T.PlaneGeometry(.21, .297, 3, 3), P = f.attributes.position; for (let v = 0; v < P.count; v++) { const x = P.getX(v), y = P.getY(v); P.setZ(v, Math.max(0, (x * x + y * y) * .5 - .006) + h(x * 9, y * 9, i) * .006); }
      f.rotateX(-Math.PI / 2); f.rotateY(h(e.p1.x, e.p1.z, 20 + i) * 6.3); f.computeVertexNormals();
      const p = e.p0.clone().addScaledVector(dir, long * h(e.p0.x, e.p1.z, 30 + i)).addScaledVector(e.n, .25 + .5 * h(e.p1.x, e.p0.z, 40 + i)); f.translate(p.x, .006 + i * .002, p.z); lots.platre.push(habiller(f, e.l0));
    }
  }
  /* des câbles arrachés pendent du plafond */
  for (const e of haut) if (h(e.p0.x, e.p0.z, 50) < .07) {
    const p = e.p0.clone().lerp(e.p1, h(e.p1.x, e.p1.z, 51)).addScaledVector(e.n, .12), q = h(p.x, p.z, 52);
    for (let i = 0; i < 2; i++) { const L = .35 + .7 * h(p.x, p.z, 53 + i), c = new T.CatmullRomCurve3([V(p.x + i * .03, H, p.z), V(p.x + (q - .5) * .2 + i * .06, H - L * .5, p.z + (q - .5) * .15), V(p.x + (q - .5) * .1 + i * .1, H - L, p.z + i * .04)]); lots.tole.push(habiller(new T.TubeGeometry(c, 10, .007, 5), e.l0)); }
  }
  for (const [mt, l] of Object.entries(lots)) {
    if (!l.length) continue; const mesh = new T.Mesh(mergeGeometries(l.map(g => { for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'uvl'].includes(k)) g.deleteAttribute(k); return g; })), await matiere(mt));
    mesh.matrixAutoUpdate = false; mesh.name = 'detail_' + mt; groupe.add(mesh);
  }
}
