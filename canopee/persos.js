// La Canopée — zombies démembrables, singes et armes (tout est modelé en code)
import * as T from './lib/three.module.js';
import { mergeGeometries } from './lib/BufferGeometryUtils.js';
import { tube, bruit } from './monde.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), K = h => new T.Color(h);
const sph = (r, c, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, f = 1) => { const g = new T.SphereGeometry(r, 12, 9); g.scale(sx, sy, sz); g.translate(x, y, z); return peint(g, c, f); };
function peint(g, c, f = 1) { const n = g.attributes.position.count, a = new Float32Array(n * 3), k = K(c), p = g.attributes.position; for (let i = 0; i < n; i++) { const b = f * (.86 + .28 * bruit(p.getX(i) * 22 + 4, p.getY(i) * 22 + p.getZ(i) * 13)); a.set([k.r * b, k.g * b, k.b * b], i * 3); } g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; }
const tige = (a, b, r, c, r2 = r) => { const d = V().subVectors(b, a), g = new T.CylinderGeometry(r2, r, d.length(), 8, 1); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); return peint(g, c); };
const pave = (w, h, d, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const g = new T.BoxGeometry(w, h, d); g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz))); g.translate(x, y, z); return peint(g, c); };
const unir = l => mergeGeometries(l.map(g => { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(k)) g.deleteAttribute(k); return g; }));

/* ordre : 0 bassin 1 torse 2 tête 3 brasG 4 avant-brasG 5 brasD 6 avant-brasD 7 cuisseG 8 tibiaG 9 cuisseD 10 tibiaD */
export const ENFANT = [null, null, null, 4, null, 6, null, 8, null, 10, null], PARENT = [-1, 0, 1, 1, 3, 1, 5, 0, 7, 0, 9];
export const SEG = [[0, .12, .19], [0, .5, .2], [.02, .24, .14], [0, -.29, .075], [0, -.42, .075], [0, -.29, .075], [0, -.42, .075], [0, -.42, .1], [0, -.46, .09], [0, -.42, .1], [0, -.46, .09]];
const DEC = [V(0, .92), V(0, .08), V(0, .56, .02), V(.24, .47), V(0, -.29), V(-.24, .47), V(0, -.29), V(.1, -.04), V(0, -.42), V(-.1, -.04), V(0, -.42)];
const CHAIR = '#7d1420';
function corps(o) {
  const P = [], sang = K('#5a0d14'), peau = K(o.peau), hau = K(o.haut), bas = K(o.bas);
  const sale = (c, s = .5) => (i, k, a) => { const b = bruit(k * 6 + a[1] * 9, a[1] * 14 + i); return c.clone().multiplyScalar(.75 + .5 * bruit(a[1] * 20, k * 9)).lerp(sang, b > .62 ? Math.min(1, (b - .62) * 5 * s) : 0); };
  const opt = { bosse: .22, coulBout: K(CHAIR) }, T2 = (an, c, s, seg = 11) => tube(an, seg, sale(c, s), opt);
  P[0] = unir([T2([[0, -.1, 0, .13, .1], [0, 0, 0, .165, .12], [0, .1, 0, .155, .11]], bas), ...(o.blouse ? [T2([[0, -.34, -.02, .24, .19], [0, -.1, 0, .19, .15], [0, .1, 0, .165, .125]], hau, 1.3, 14)] : [pave(.3, .05, .23, '#241a12', 0, .06, 0)])]);
  P[1] = unir([T2([[0, 0, 0, .155, .11], [0, .12, .01, .165, .12], [0, .28, .02, .2, .14], [0, .42, 0, .205, .13], [0, .5, -.01, .15, .1], [0, .545, 0, .065, .06]], hau, 1.2, 14), tige(V(0, .5, 0), V(0, .6, .02), .055, o.peau, .05), ...[0, 1, 2].map(i => tige(V(.02, .2 + i * .055, .148), V(.13, .21 + i * .055, .118), .012, '#d9cfae')), sph(.055, CHAIR, .08, .24, .115, 1.3, 1.3, .5), sph(.06, CHAIR, .215, .465, 0), sph(.06, CHAIR, -.215, .465, 0), ...(o.blouse ? [pave(.07, .1, .012, '#e9e4d2', -.1, .34, .148), pave(.05, .3, .02, '#33414d', 0, .33, .148, .05)] : []), ...(o.garde ? [T2([[0, .08, 0, .19, .145], [0, .3, .02, .23, .17], [0, .46, 0, .22, .15]], K('#232a2c'), .6, 14), pave(.13, .1, .05, '#3a4445', -.09, .2, .17), pave(.13, .1, .05, '#3a4445', .09, .2, .17)] : []), ...(o.boss ? Array.from({ length: 9 }, (_, i) => sph(.05 + .02 * (i % 3), i % 2 ? '#7fe04a' : '#6b7a3a', Math.cos(i * 2.4) * .16, .15 + i * .04, Math.sin(i * 2.4) * .1 - .03, 1, 1, 1, i % 2 ? 1.8 : 1)) : [])]);
  const oeil = o.boss ? '#b8ff3d' : '#ffe04a';
  P[2] = unir([T2([[0, 0, 0, .05, .055], [0, .05, .02, .082, .09], [0, .11, .015, .098, .112], [0, .18, 0, .108, .122], [0, .25, -.005, .092, .105], [0, .29, -.01, .05, .055]], peau, .9, 14), sph(.03, '#15100c', .042, .165, .108, 1.1, .9, .5), sph(.03, '#15100c', -.042, .165, .108, 1.1, .9, .5), sph(.017, oeil, .042, .166, .118, 1, 1, .7, 3.5), sph(.015, oeil, -.042, .163, .118, 1, 1, .7, 3.5), sph(.02, o.peau, 0, .13, .122, .8, 1.4, 1), pave(.2, .022, .03, o.peau, 0, .198, .105, .3), sph(.05, '#1c0709', 0, .075, .085, 1.05, .75, .6), ...Array.from({ length: 6 }, (_, i) => pave(.011, .02, .008, '#d8caa0', (i - 2.5) * .015, .092 - (i % 2) * .03, .115)), sph(.03, o.peau, .105, .15, 0, .4, 1.2, .9), sph(.03, o.peau, -.105, .15, 0, .4, 1.2, .9), ...(o.garde ? [T2([[0, .16, 0, .128, .142], [0, .24, 0, .124, .138], [0, .31, 0, .075, .085], [0, .325, 0, .02, .02]], K('#2b3436'), .3, 14)] : Array.from({ length: 13 }, (_, i) => { const a = i * 2.4, r = .1 * Math.sqrt(i / 13); return tige(V(Math.cos(a) * r, .27, Math.sin(a) * r - .02), V(Math.cos(a) * (r + .05), .27 + (i % 3) * .015, Math.sin(a) * (r + .05) - .05), .013, o.poil, .003); })), ...(o.lunettes ? [new T.TorusGeometry(.034, .006, 6, 14).translate(.042, .165, .128), new T.TorusGeometry(.034, .006, 6, 14).translate(-.042, .165, .128)].map(g => peint(g, '#0d0d10')) : [])]);
  const bras = (m) => [unir([T2([[0, .03, 0, .062, .062], [0, -.1, 0, .06, .062], [0, -.22, 0, .053, .055], [0, -.29, 0, .046, .046]], hau, 1, 9), sph(.078, o.haut, 0, .008, 0, 1, 1, 1, .85)]), unir([T2([[0, .02, 0, .047, .047], [0, -.08, 0, o.blouse ? .055 : .046, o.blouse ? .055 : .046]], o.blouse ? hau : peau, 1.4, 9), sph(.054, o.blouse ? o.haut : o.peau, 0, .002, 0, 1, 1, 1, .85), T2([[0, -.06, 0, .043, .043], [0, -.16, 0, .036, .036], [0, -.24, 0, .028, .03]], peau, 1, 9), sph(.04, o.peau, 0, -.28, 0, .65, 1.25, 1.05), ...[-1.5, -.5, .5, 1.5].flatMap(k => [tige(V(0, -.31, k * .018), V(.008 * m, -.36, k * .023), .0095, o.peau), tige(V(.008 * m, -.36, k * .023), V(-.012 * m, -.41, k * .025), .0085, '#4d4a35', .003)]), tige(V(0, -.27, .03), V(-.015 * m, -.33, .062), .011, o.peau, .005)])];
  [P[3], P[4]] = bras(1);[P[5], P[6]] = bras(-1);
  const cu = unir([sph(.092, o.bas, 0, .02, 0, 1, 1, 1, .85), T2([[0, .05, 0, .085, .09], [0, -.12, 0, .085, .088], [0, -.3, 0, .068, .072], [0, -.42, 0, .058, .06]], bas, .8)]), ti = unir([T2([[0, .02, 0, .06, .062], [0, -.12, -.008, .062, .066], [0, -.34, 0, .055, .058]], bas, 1), sph(.064, o.bas, 0, .004, .004, 1, 1, 1, .85), tige(V(0, -.32, 0), V(0, -.43, 0), .035, o.peau), pave(.085, .06, .22, o.garde ? '#17191a' : '#2c2018', 0, -.44, .05), sph(.045, o.garde ? '#17191a' : '#2c2018', 0, -.435, .15, 1, .75, .9)]);
  P[7] = P[9] = unir([cu]); P[8] = P[10] = ti; P[11] = unir([sph(.075, CHAIR, 0, .02, 0, 1, .8, 1), tige(V(0, .04, 0), V(0, .115, 0), .02, '#e2d8bc')]); return P;
}
export const VARIANTES = [
  { peau: '#7f9a6a', haut: '#c9cdc4', bas: '#39424d', poil: '#2a2320', blouse: 1, lunettes: 1 },
  { peau: '#8c8f78', haut: '#7a4a35', bas: '#4d4632', poil: '#51402c' },
  { peau: '#6d8f78', haut: '#39474a', bas: '#262d30', poil: '#111', garde: 1 },
  { peau: '#7fa04c', haut: '#d6d8cf', bas: '#2b2a35', poil: '#d9d9d9', blouse: 1, lunettes: 1, boss: 1 }];
export class Horde {
  constructor(scene) { this.g = VARIANTES.map(corps); const m = new T.MeshLambertMaterial({ vertexColors: true }); this.m = this.g.map(l => l.map((g, i) => { const q = new T.InstancedMesh(g, m, 60); q.frustumCulled = false; q.count = 0; scene.add(q); return q; })); }
  debut() { this.m.forEach(l => l.forEach(q => q.count = 0)); }
  poser(v, p, mat) { const q = this.m[v][p]; if (q.count < 60) q.setMatrixAt(q.count++, mat); }
  fin() { this.m.forEach(l => l.forEach(q => { q.visible = q.count > 0; q.instanceMatrix.needsUpdate = true; })); }
}
const E = new T.Euler(), L = new T.Matrix4(), Qa = new T.Quaternion(), S1 = V(1, 1, 1);
const manque = (m, p) => m >> p & 1;
export { manque };
/** remplit z.M (11 matrices monde) selon l'état d'animation */
export function pose(z, t) {
  const M = z.M ||= Array.from({ length: 11 }, () => new T.Matrix4()), s = z.s || 1, ph = z.ph, m = z.mask, R = Array.from({ length: 11 }, () => [0, 0, 0]);
  if (z.type === 'bras') { const w = Math.sin(t * 1.7 + z.id), b = Math.max(0, Math.sin(t * 2.3)); M[5].makeTranslation(z.x, z.y + 1.25, z.z).multiply(L.makeRotationFromEuler(E.set(0, z.yaw + w * .55, 0))).multiply(L.makeRotationX(-1.45 - b * .45)).scale(V(s, s, s)); M[6].copy(M[5]).multiply(L.compose(DEC[6], Qa.setFromEuler(E.set(-.25 - b * .5, 0, 0)), S1)); return M; }
  const rampe = (m >> 7 & 15) !== 0, marche = z.et === 'm' ? 1 : .15; let py = .92, pit = .1, rol = Math.sin(ph) * .05 * marche, by = 0;
  R[1] = [.14 + .04 * Math.sin(ph * 2), Math.sin(ph) * .12 * marche, Math.sin(t * 1.3 + z.id) * .06]; R[2] = [-.08 + .1 * Math.sin(t * 1.1 + z.id), .15 * Math.sin(t * .7 + z.id * 2), .22 * Math.sin(t * .9 + z.id)];
  const ba = z.type === 'coureur' ? .55 : 1; R[3] = [-1.25 * ba + .16 * Math.sin(t * 2 + z.id), 0, .1]; R[5] = [-1.05 * ba + .2 * Math.sin(t * 1.7 + z.id), 0, -.1]; R[4] = [-.3, 0, 0]; R[6] = [-.45, 0, 0];
  if (z.type === 'coureur') { R[3][0] += Math.sin(ph) * .7; R[5][0] -= Math.sin(ph) * .7; }
  const am = (z.type === 'coureur' ? .75 : .42) * marche; R[7][0] = Math.sin(ph) * am; R[9][0] = -Math.sin(ph) * am; R[8][0] = Math.max(0, Math.cos(ph)) * am * 1.3 + .06; R[10][0] = Math.max(0, -Math.cos(ph)) * am * 1.3 + .06; py += Math.abs(Math.cos(ph)) * .03 * marche;
  if (z.et === 'a') { const k = Math.sin(Math.min(1, z.t / .75) * Math.PI); R[3][0] = -1.3 - k * 1.1; R[5][0] = -1.2 - k * 1.2; R[1][0] += .35 * k; R[4][0] = -.9 * (1 - k); R[6][0] = -.9 * (1 - k); }
  if (z.et === 'g') { const k = Math.sin(t * 6 + z.id); R[3][0] = -2.6 + k * .4; R[5][0] = -2.6 - k * .4; R[7][0] = -.7 - k * .5; R[9][0] = -.7 + k * .5; R[8][0] = R[10][0] = 1; }
  if (rampe) { py = .17; pit = 1.32; const k = Math.sin(ph * 1.2); R[1] = [.1, k * .2, 0]; R[2] = [-1.1, k * .2, 0]; R[3] = [-2.7 + k * .5, 0, .2]; R[5] = [-2.7 - k * .5, 0, -.2]; R[4][0] = -.4; R[6][0] = -.4; R[7][0] = .1 + k * .1; R[9][0] = .1 - k * .1; R[8][0] = R[10][0] = .1; if (z.et === 'a') { const q = Math.sin(Math.min(1, z.t / .75) * Math.PI); pit -= q * .4; } }
  if (z.choc > 0) { R[1][0] -= .5 * Math.min(1, z.choc * 3); R[2][0] -= .3; }
  if (z.et === 's') by = -(1 - Math.min(1, z.t / 1.4)) * (z.trou ? 0 : 1.9);
  if (z.et === 'x') { const k = Math.min(1, z.t * 2.1), q = k * k; if (!rampe) { pit = T.MathUtils.lerp(pit, z.id % 2 ? -1.5 : 1.5, q); py = T.MathUtils.lerp(.92, .16, q); } R[3] = [-.4 * (1 - q), 0, 1.1 * q]; R[5] = [-.4, 0, -.9 * q]; R[7][0] = .15; R[9][0] = -.2; R[8][0] = .3; R[10][0] = .15; by = -Math.max(0, z.t - 5) * .3; }
  M[0].makeTranslation(z.x, z.y + by, z.z).multiply(L.makeRotationY(z.yaw)).scale(V(s, s, s)).multiply(L.makeTranslation(0, py, 0)).multiply(L.makeRotationFromEuler(E.set(pit, 0, rol)));
  for (let i = 1; i < 11; i++) M[i].copy(M[PARENT[i]]).multiply(L.compose(DEC[i], Qa.setFromEuler(E.set(...R[i])), S1));
  return M;
}
export function segment(M, p, a, b) { a.set(0, SEG[p][0], 0).applyMatrix4(M); b.set(0, SEG[p][1], 0).applyMatrix4(M); return SEG[p][2]; }
export const relatif = (p) => new T.Matrix4().makeTranslation(DEC[p].x, DEC[p].y, DEC[p].z);

/* ---------- singes ---------- */
export const COULEURS = [['#8a5a34', '#ff8a2a'], ['#4d5a68', '#35c8ff'], ['#9a8a55', '#7be04a'], ['#6b3f4a', '#ff5fa2']];
function main_(poil, peau, s) { return unir([sph(.045, peau, 0, 0, 0, .95, .5, 1.15), ...[-1.4, -.45, .45, 1.4].flatMap((k, i) => [tige(V(k * .021, 0, -.04), V(k * .025, -.004, -.085), .0125, peau), tige(V(k * .025, -.004, -.085), V(k * .025, -.022, -.115 + Math.abs(k) * .006), .011, peau, .008)]), tige(V(-s * .035, -.005, .01), V(-s * .068, -.01, -.035), .013, peau, .009), sph(.047, poil, 0, .012, .03, .95, .6, 1.1), tige(V(0, .004, .03), V(0, .004, .085), .037, poil, .04)]); }
export class Singe {
  constructor(i, local) {
    const [poil, accent] = COULEURS[i % 4], peau = '#d9a47c', mat = this.mat = new T.MeshLambertMaterial({ vertexColors: true }), g = this.g = new T.Group(), me = q => { const m = new T.Mesh(q, mat); m.frustumCulled = false; g.add(m); return m; };
    this.mains = [me(main_(poil, peau, -1)), me(main_(poil, peau, 1))]; const br = () => unir([tube([[0, 0, 0, .05, .05], [0, .5, 0, .046, .046], [0, 1, 0, .038, .038]], 9, K(poil), { bosse: .2, coulBout: K(CHAIR) })]);
    this.bras = [0, 1].map(() => [me(br()), me(br())]); this.local = local;
    if (!local) {
      this.tete = me(unir([sph(.135, poil, 0, .02, .02, 1, 1, 1), sph(.075, peau, .048, .035, -.095, 1, 1.05, .6), sph(.075, peau, -.048, .035, -.095, 1, 1.05, .6), sph(.08, peau, 0, -.045, -.105, 1.1, .8, .85), sph(.012, '#2a1512', .02, -.02, -.172), sph(.012, '#2a1512', -.02, -.02, -.172), pave(.075, .008, .01, '#4a1f1c', 0, -.068, -.168), sph(.028, '#fff', .047, .045, -.13, 1, 1.15, .6, 1.4), sph(.028, '#fff', -.047, .045, -.13, 1, 1.15, .6, 1.4), sph(.015, '#1b0f08', .045, .044, -.148), sph(.015, '#1b0f08', -.045, .044, -.148), sph(.055, poil, .14, .03, .02, .45, 1.1, 1), sph(.055, poil, -.14, .03, .02, .45, 1.1, 1), sph(.036, peau, .155, .03, .008, .4, 1.1, 1), sph(.036, peau, -.155, .03, .008, .4, 1.1, 1), pave(.2, .02, .03, poil, 0, .088, -.118, .2), ...[-2, -1, 0, 1, 2].map(k => tige(V(k * .022, .13, .01), V(k * .05, .23 - Math.abs(k) * .018, .05), .02, accent, .004)), pave(.05, .012, .012, accent, .075, .005, -.143, 0, .5, .2), pave(.05, .012, .012, accent, -.075, .005, -.143, 0, -.5, -.2)]));
      this.torse = me(unir([tube([[0, -.42, 0, .1, .09], [0, -.32, 0, .15, .135], [0, -.18, -.01, .155, .14], [0, -.04, 0, .15, .115], [0, .04, 0, .07, .07]], 14, K(poil), { bosse: .16, coulBout: K(CHAIR) }), sph(.11, peau, 0, -.24, -.06, 1, 1.4, .85), tube([[0, -.045, 0, .162, .13], [0, -.005, 0, .13, .11]], 14, K(accent), {}), ...[1, -1].flatMap(s => [tige(V(s * .08, -.38, 0), V(s * .15, -.48, -.12), .055, poil, .045), tige(V(s * .15, -.48, -.12), V(s * .13, -.62, -.02), .042, poil, .034), sph(.045, peau, s * .13, -.635, -.05, .8, .55, 1.5)]), ...Array.from({ length: 7 }, (_, k) => tige(V(Math.sin(k * .5) * .05, -.38 + k * k * .012, .1 + k * .06), V(Math.sin((k + 1) * .5) * .05, -.38 + (k + 1) ** 2 * .012, .1 + (k + 1) * .06), .026, k === 6 ? accent : poil))]));
    }
    this.cy = 0;
  }
  /** t: {p,q}, m: [{p,q}..], perdu: bits 1 G, 2 D, 4 tête */
  maj(t, m, perdu, dt, aTerre) {
    const f = V(0, 0, -1).applyQuaternion(t.q), y = Math.atan2(-f.x, -f.z); let d = y - this.cy; d = Math.atan2(Math.sin(d), Math.cos(d)); this.cy += Math.abs(d) > .5 ? d * Math.min(1, dt * 6) : 0;
    const base = V(t.p.x, t.p.y - .17, t.p.z).addScaledVector(V(Math.sin(this.cy), 0, Math.cos(this.cy)), .06);
    if (this.tete) { this.tete.position.copy(t.p); this.tete.quaternion.copy(t.q); this.tete.visible = !(perdu & 4); this.torse.position.copy(base); this.torse.rotation.set(aTerre ? 1.2 : 0, this.cy, 0); }
    this.ep = [-1, 1].map(s => V(Math.cos(this.cy) * .15 * s, -.05, -Math.sin(this.cy) * .15 * s).add(base));
    for (let i = 0; i < 2; i++) { const o = this.mains[i], a = this.ep[i], b = m[i].p, vis = !(perdu & (1 << i)); o.visible = vis; this.bras[i][1].visible = vis; this.bras[i][0].visible = !this.local && true; o.position.copy(b); o.quaternion.copy(m[i].q);
      const dir = V().subVectors(b, a), L_ = Math.max(.05, dir.length()), l = Math.max(.32, L_ * .5 + .004), h = Math.sqrt(Math.max(0, l * l - L_ * L_ / 4)), pole = V((i ? 1 : -1) * Math.cos(this.cy) * .7, -.8, -(i ? 1 : -1) * Math.sin(this.cy) * .7 + .1); dir.normalize(); pole.addScaledVector(dir, -pole.dot(dir)).normalize(); const c = V().lerpVectors(a, b, .5).addScaledVector(pole, h); this.coude = c;
      const os = (x, p, q) => { x.position.copy(p); const w = V().subVectors(q, p), n = w.length(); x.quaternion.setFromUnitVectors(V(0, 1, 0), w.normalize()); x.scale.set(1, n, 1); }; os(this.bras[i][0], a, c); const w = V(0, 0, .07).applyQuaternion(m[i].q).add(b); os(this.bras[i][1], this.local ? V().lerpVectors(c, w, .35) : c, w); if (!vis) this.bras[i][0].scale.y *= .6; }
  }
}
export function brasCoupe(i) { const [poil] = COULEURS[i % 4]; return unir([tube([[0, 0, .33, .046, .046], [0, .002, .33, .046, .046]], 8, K(CHAIR), {}), peint(new T.CylinderGeometry(.038, .046, .28, 9).rotateX(-Math.PI / 2).translate(0, .004, .2), poil), sph(.04, CHAIR, 0, .004, .34, 1, 1, .4), main_(poil, '#d9a47c', 1)]); }

/* ---------- armes : poignée à l'origine, avant = -Z ---------- */
const incl = l => unir(l).rotateX(-.75);
export const ARMES = {
  machette: { nom: 'Machette', lame: [.1, .62], deg: 3, geo: () => incl([tige(V(0, -.07, 0), V(0, .07, 0), .017, '#3a2416'), pave(.012, .02, .07, '#8f8a78', 0, .08, 0), ((g) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setZ(i, p.getZ(i) * (.62 + .55 * Math.max(0, y)) - y * y * .16); p.setX(i, p.getX(i) * (p.getZ(i) < -.02 ? .15 : 1)); } g.computeVertexNormals(); return peint(g.translate(0, .35, 0), '#c9d3d6', 1.1); })(new T.BoxGeometry(.008, .52, .075, 1, 8, 2))]) },
  hache: { nom: 'Hache', lame: [.38, .62], deg: 5, geo: () => incl([tige(V(0, -.14, 0), V(0, .58, 0), .018, '#6d4526', .015), tige(V(0, .5, .035), V(0, .5, -.05), .03, '#5a5f60'), ((g) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getZ(i) < 0) { p.setY(i, p.getY(i) * 1.9); p.setX(i, p.getX(i) * .08); } g.computeVertexNormals(); return peint(g.translate(0, .5, -.1), '#b9382c', 1); })(new T.BoxGeometry(.035, .1, .13, 1, 3, 2)), pave(.005, .19, .018, '#e4ecee', 0, .5, -.168)]) },
  pistolet: { nom: 'Pistolet', deg: 2, cad: .22, char: 10, plombs: 1, disp: .008, recul: .5, bout: [0, .06, -.2], geo: () => unir([pave(.032, .13, .05, '#2a211b', 0, -.03, .02, .25), pave(.034, .042, .23, '#767f84', 0, .058, -.075), pave(.03, .022, .2, '#23282b', 0, .03, -.07), pave(.006, .012, .01, '#ff7a2f', 0, .085, -.18), new T.TorusGeometry(.024, .004, 5, 12).rotateY(Math.PI / 2).translate(0, .002, -.035)].map((g, i) => i === 4 ? peint(g, '#23282b') : g)) },
  pompe: { nom: 'Fusil à pompe', deg: 1.4, cad: .8, char: 6, plombs: 9, disp: .055, recul: 1, bout: [0, .06, -.62], geo: () => unir([pave(.035, .12, .045, '#6b4325', 0, -.03, .02, .3), pave(.042, .065, .2, '#4a5054', 0, .045, -.05), tige(V(0, .06, -.12), V(0, .06, -.62), .015, '#343a3d'), tige(V(0, .03, -.12), V(0, .03, -.56), .014, '#343a3d'), pave(.045, .045, .16, '#7d4e2b', 0, .03, -.36), pave(.036, .085, .24, '#7d4e2b', 0, .01, .17, -.12), sph(.008, '#ff7a2f', 0, .08, -.61)]) },
  fusil: { nom: 'Fusil automatique', deg: 1.1, cad: .1, char: 30, plombs: 1, disp: .018, recul: .35, auto: 1, bout: [0, .06, -.58], geo: () => unir([pave(.033, .12, .042, '#1d2123', 0, -.03, .02, .3), pave(.045, .075, .3, '#4c5a41', 0, .05, -.08), tige(V(0, .06, -.2), V(0, .06, -.58), .013, '#1d2123'), pave(.042, .05, .19, '#3b4733', 0, .055, -.31), pave(.028, .17, .06, '#1d2123', 0, -.06, -.11, -.25), pave(.034, .09, .2, '#3b4733', 0, .035, .16), pave(.02, .03, .09, '#1d2123', 0, .105, -.06), sph(.01, '#ff3a2a', 0, .11, -.1, 1, 1, .3, 3)]) }
};
