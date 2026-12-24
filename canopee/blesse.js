// Hard Monkey — les monstres saignent : mêmes os, mêmes plaies, mêmes coupes et mêmes corps mous que les zombies
import * as T from './lib/three.module.js';
import * as Son from './son.js';
import { ZV, PLAN, ZDEC, BITS, PAR } from './chair.js';
import { vitesses, impact } from './mouv.js';
import { trancheLibre } from './tranche.js';
import { Gorille, donneesGorille } from './gorille.js';
import { Bete, donneesBete } from './monstres.js';
import { NIVEAUX } from './niveau.js';
import { NPL } from './peau.js';
import { creerCorps, CORPS, MORTS, moignon, blessure, jointDe, osCorps, PLAIE, EXTRA, visiere } from './zombis.js';
import { gicler, goutter, jet, morceaux, organe, poserTache } from './sang.js';
import { appui } from './monde.js';
import { P, S, temps, fumee } from './jeu.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), Qn = () => new T.Quaternion(), al = (a, b) => a + (b - a) * Math.random(), clamp = T.MathUtils.clamp, rd = x => Math.round(x * 1000) / 1000;
/** les os d'un monstre, dans l'ordre des dix-huit os des zombies */
const NOMS = ['bassin', 'dos', 'torse', 'tete', 'machoire', 'brasG', 'avantG', 'mainG', 'brasD', 'avantD', 'mainD', 'cuisseG', 'tibiaG', 'piedG', 'cuisseD', 'tibiaD', 'piedD', 'cou'];
/** le membre auquel appartient chaque os : 1 et 2 les bras, 3 et 4 les jambes, 5 la tête */
const CH = { 5: 1, 6: 1, 7: 1, 8: 2, 9: 2, 10: 2, 11: 3, 12: 3, 13: 3, 14: 4, 15: 4, 16: 4, 3: 5, 4: 5, 17: 5 }, FI = {}, K = 44, SO = { 5: 1, 8: 1, 11: 1, 14: 1, 3: 2 };
const m1 = new T.Matrix4(), m2 = new T.Matrix4(), v1 = V(), v2 = V(), v3 = V(), q1 = Qn(), sc = V();
const goril = k => k === 'gorille', donnees = k => goril(k) ? donneesGorille() : donneesBete(k);
/* ================= la fiche d'un monstre : repères, capsules, plans de coupe ================= */
export function fiche(k) {
  if (FI[k]) return FI[k]; const D = donnees(k), J = D.J, g = D.g, n0 = D.os.length, num = new Uint8Array(n0), A = n => J[D.NO[n]];
  for (let i = 0; i < n0; i++) { let j = i, e = 0; while (NOMS.indexOf(D.os[j]) < 0 && e++ < 9) j = goril(k) ? D.NO[D.os[j].endsWith('G') ? 'mainG' : 'mainD'] : D.par[j]; num[i] = Math.max(0, NOMS.indexOf(D.os[j])); }
  /* repère de repos de chaque os : l'axe des membres est -y, celui du dos est +y, z regarde devant */
  const av = V(0, 0, -1), rep = (p, y, z = av) => { const Y = y.clone().normalize(), Z = z.clone().addScaledVector(Y, -z.dot(Y)); if (Z.lengthSq() < .02) Z.set(0, 1, 0).addScaledVector(Y, -Y.y); Z.normalize(); return new T.Matrix4().makeBasis(V().crossVectors(Y, Z), Y, Z).setPosition(p); }, vers = (a, b) => V().subVectors(A(b), A(a)), C = [];
  C[0] = rep(A('bassin'), vers('bassin', 'dos')); C[1] = rep(A('dos'), vers('dos', 'torse')); C[2] = rep(A('torse'), vers('torse', 'cou')); C[17] = rep(A('cou'), vers('cou', 'tete')); C[3] = rep(A('tete'), V(0, 1, 0)); C[4] = rep(A('machoire'), V(0, 1, 0));
  for (const [c, a, j] of [['G', 5, 11], ['D', 8, 14]]) { C[a] = rep(A('bras' + c), vers('avant' + c, 'bras' + c)); C[a + 1] = rep(A('avant' + c), vers('main' + c, 'avant' + c)); C[a + 2] = rep(A('main' + c), D.NO['doigts' + c] !== undefined ? vers('doigts' + c, 'main' + c) : vers('main' + c, 'avant' + c)); C[j] = rep(A('cuisse' + c), vers('tibia' + c, 'cuisse' + c)); C[j + 1] = rep(A('tibia' + c), vers('pied' + c, 'tibia' + c)); C[j + 2] = rep(A('pied' + c), V(0, 1, 0)); }
  const inv = C.map(m => m.clone().invert()), Pp = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, nv = Pp.count, os2 = new Float32Array(nv * 2), po = new Float32Array(nv), ch = new Float32Array(nv), w = new Float32Array(18);
  for (let i = 0; i < nv; i++) { w.fill(0); for (let a = 0; a < 4; a++) w[num[si.getComponent(i, a)]] += sw.getComponent(i, a); let b = 0, c = -1; for (let a = 1; a < 18; a++) if (w[a] > w[b]) b = a; for (let a = 0; a < 18; a++) if (a !== b && w[a] > .02 && (c < 0 || w[a] > w[c])) c = a; os2[i * 2] = b; os2[i * 2 + 1] = c < 0 ? b : c; po[i] = c < 0 ? 1 : w[b] / (w[b] + w[c]); ch[i] = b === 3 || b === 4 ? 6 : CH[b] || 0; }
  /* capsules : longueur et épaisseur mesurées sur la peau */
  const pris = Array.from({ length: 18 }, () => []), chair = Array.from({ length: 18 }, () => []), pc = (l, q) => l.length ? l[Math.min(l.length - 1, l.length * q | 0)] : 0;
  /* chair : sans les cheveux, la jupe, les boyaux, les bobines ni les bras en plus, qui ne portent pas le corps quand il est par terre */ const VAIN = /^(bras2|avant2|main2|doigts2|bouts2|pouce2|h\d\d$|jupe|boyau|l[HB][GD]|bobine)/, vain = Array.from({ length: n0 }, (_, j) => VAIN.test(D.os[j])); for (let i = 0; i < nv; i += 2) { const b = os2[i * 2]; pris[b].push(i); let a = 0; for (let k = 1; k < 4; k++) if (sw.getComponent(i, k) > sw.getComponent(i, a)) a = k; if (!vain[si.getComponent(i, a)]) chair[b].push(i); }
  /* qt, qm : quelle part de la peau du tronc et des membres doit tenir dedans ; mt, mm : épaisseurs maximales */
  const mesurer = (pris, qt, qm, mt, mm) => { const seg = []; for (let i = 0; i < 18; i++) { const y = [], z = [], q = []; for (const j of pris[i]) { v1.fromBufferAttribute(Pp, j).applyMatrix4(inv[i]); y.push(v1.y); z.push(v1.z); q.push(v1.clone()); } y.sort((a, b) => a - b); z.sort((a, b) => a - b);
    if (i === 13 || i === 16) { const y0 = pc(y, .5), a = pc(z, .12), b = Math.max(a + .02, pc(z, .88)), r = q.map(p => Math.hypot(p.x, p.y - y0, p.z - clamp(p.z, a, b))).sort((c, d) => c - d), R = clamp(pc(r, qm), .05, mm); seg[i] = [y0, y0, R, 0, 0, a + R * .5, Math.max(a + R * .5 + .01, b - R * .5)]; continue; }
    const mb = i > 4 && i < 17, zm = mb ? 0 : pc(z, .5), r = q.map(p => Math.hypot(p.x, p.z - zm)).sort((a, b) => a - b), R = clamp(pc(r, mb ? qm : qt), .035, mb ? mm : mt); seg[i] = mb ? [-R * .3, Math.min(-.06, pc(y, .06) + R * .5), R] : [pc(y, .12) + R * .3, Math.max(pc(y, .12) + R * .3 + .02, pc(y, .9) - R * .5), R, 0, zm]; } return seg; };
  /* seg : ce que touchent les coups, les balles et les mains ; cap : ce qui porte le corps quand il est par terre */
  const vrais = pris.map((l, i) => chair[i].length > 12 ? chair[i] : l), seg = mesurer(vrais, .74, .74, .36, .17), cap = mesurer(vrais, .5, .62, .24, .13);
  /* plans par défaut, pour ce qui est arraché */
  const c = Array.from({ length: 18 }, () => V()), n = Array.from({ length: 18 }, () => V(0, 1, 0)), cou = vers('cou', 'tete').normalize(), pose = (j, a, d, t) => { n[j] = d.clone().normalize(); c[j] = a.clone().addScaledVector(d, t); }; pose(3, A('cou'), vers('cou', 'tete'), .5); c[1].copy(A('dos'));
  for (const [s, a, j] of [['G', 5, 11], ['D', 8, 14]]) { pose(a, A('bras' + s), vers('bras' + s, 'avant' + s), .42); pose(a + 1, A('avant' + s), vers('avant' + s, 'main' + s), .4); pose(a + 2, A('main' + s), vers('avant' + s, 'main' + s), .02); pose(j, A('cuisse' + s), vers('cuisse' + s, 'tibia' + s), .42); pose(j + 1, A('tibia' + s), vers('tibia' + s, 'pied' + s), .42); pose(j + 2, A('pied' + s), V(0, -1, 0), 0); }
  /* la gorge : là où la peau suit vraiment l'os du cou, entre les épaules et la mâchoire */
  const tc = []; { const o = A('cou'); for (let i = 0; i < nv; i++) if (os2[i * 2] === 17 && !(D.m?.chev && i >= D.m.chev[2])) tc.push((Pp.getX(i) - o.x) * cou.x + (Pp.getY(i) - o.y) * cou.y + (Pp.getZ(i) - o.z) * cou.z); tc.sort((a, b) => a - b); } const Lc = A('tete').distanceTo(A('cou')), couR = tc.length > 20 ? [pc(tc, .3), pc(tc, .7)] : [Lc * .2, Lc * 1.1]; /* un tronc sans cou (DARKMONKEY) : la tête part là où elle pèse la moitié dans la peau */
  const poids = tc.length <= 20 ? new Float32Array(nv) : null, at = Float32Array.from(ch); if (poids) for (let i = 0; i < nv; i++) { for (let a = 0; a < 4; a++) { const o = num[si.getComponent(i, a)]; if (o === 3 || o === 4) poids[i] += sw.getComponent(i, a); } }
  /* dents, langue, fond de la gueule : ils partent avec la tête, coupés net au ras du cou */
  if (poids) { const rac = ilots(g), M = new Map(); for (let i = 0; i < nv; i++) { const r = rac(i), m = M.get(r) || [0, 0]; m[0]++; m[1] += poids[i]; M.set(r, m); } let gros = 0, ng = 0; for (const [r, m] of M) if (m[0] > ng) { ng = m[0]; gros = r; } /* une bosse du dos qui suivrait la tête par endroits resterait percée : on ne garde que la vraie tête */ const I = g.index.array, q = new Int32Array(nv).fill(-1), co = new Map(), A_ = Pp.array, ra2 = i => { while (q[i] !== i) i = q[i] = q[q[i]]; return i; }; for (let i = 0; i < nv; i++) if (poids[i] > .5 && rac(i) === gros) { const k = `${A_[i * 3] * 5e3 | 0},${A_[i * 3 + 1] * 5e3 | 0},${A_[i * 3 + 2] * 5e3 | 0}`, a = co.get(k); q[i] = a === undefined ? (co.set(k, i), i) : a; } for (let t = 0; t < I.length; t += 3) for (const [a, b] of [[0, 1], [1, 2]]) { const x = I[t + a], y = I[t + b]; if (q[x] >= 0 && q[y] >= 0) q[ra2(x)] = ra2(y); } const T_ = new Map(); for (let i = 0; i < nv; i++) if (q[i] >= 0) { const r = ra2(i); T_.set(r, (T_.get(r) || 0) + 1); } let tete = -1, nt = 0; for (const [r, k] of T_) if (k > nt) { nt = k; tete = r; } for (let i = 0; i < nv; i++) if (q[i] >= 0 && ra2(i) !== tete) poids[i] = .3;
    for (let i = 0; i < nv; i++) { const r = rac(i); if (r !== gros) { const m = M.get(r); poids[i] = m[1] / m[0] > .5 ? 1 : 0; } if (ch[i] === 0 || ch[i] === 6) { ch[i] = poids[i] > .5 ? 5 : 0; at[i] = r !== gros && ch[i] ? 5 : 8 + clamp(poids[i], 0, 1); } } } c[3].copy(A('cou')).addScaledVector(cou, (couR[0] + couR[1]) / 2);
  if (!g.attributes.aCh) g.setAttribute('aCh', new T.BufferAttribute(at, 1));
  const m = V().setFromMatrixPosition(C[4]).applyMatrix4(inv[3]); PLAN[k] = { c, n }; ZDEC[k] = []; ZDEC[k][4] = m; ZV[k] = { bete: k, C, inv, seg, cap, cou, couR, couT: [tc.length, tc[0], pc(tc, .1), pc(tc, .5), pc(tc, .9), Lc], long: new Array(18).fill(0), g: { attributes: { position: Pp, normal: g.attributes.normal, aOs: new T.BufferAttribute(os2, 2), aPo: new T.BufferAttribute(po, 1) } } };
  const F = { k, D, num, ch, poids, Rc: C.map(q => Qn().setFromRotationMatrix(q)), Ri: C.map(q => Qn().setFromRotationMatrix(q).invert()), KG: goril(k) ? C.map((q, i) => new T.Matrix4().makeTranslation(...A(NOMS[i]).clone().negate().toArray()).multiply(q)) : null, tri: {}, geo: {}, tr: new Map() }; if (poids && (F.bord = bordTete(F))) PLAN[k].c[3].copy(F.bord.c); return FI[k] = F;
}
/** morceaux de peau séparés les uns des autres : rend la racine de chaque point */
function ilots(g) { const I = g.index.array, A = g.attributes.position.array, n = A.length / 3, p = new Int32Array(n), cle = new Map(), rac = i => { while (p[i] !== i) i = p[i] = p[p[i]]; return i; }; for (let i = 0; i < n; i++) { const k = `${A[i * 3] * 5e3 | 0},${A[i * 3 + 1] * 5e3 | 0},${A[i * 3 + 2] * 5e3 | 0}`, a = cle.get(k); p[i] = a === undefined ? (cle.set(k, i), i) : a; } for (let t = 0; t < I.length; t += 3) { const a = rac(I[t]), b = rac(I[t + 1]), c = rac(I[t + 2]); p[b] = a; p[rac(c)] = rac(a); } return rac; }
/** robe et jupe : les nappes qui tiennent aux deux cuisses sans aller jusqu'aux pieds. Elles se coupent, mais ne comptent pas dans l'épaisseur du membre */
function tissu(F) {
  if (F.tis) return F.tis; const rac = ilots(F.D.g), n = F.ch.length;
  const J = ZV[F.k].g.attributes.aOs.array, vu = new Map(); for (let i = 0; i < n; i++) { const r = rac(i); vu.set(r, (vu.get(r) || 0) | 1 << J[i * 2]); } const T3 = 1 << 11 | 1 << 12, T4 = 1 << 14 | 1 << 15, NON = 1 << 13 | 1 << 16 | 1 << 3 | 1 << 7 | 1 << 10; F.tis = new Uint8Array(n); for (let i = 0; i < n; i++) { const b = vu.get(rac(i)); F.tis[i] = b & T3 && b & T4 && !(b & NON) ? 1 : 0; } return F.tis;
}
/** triangles d'un membre, une fois pour toutes */
function triangles(F, c) { if (F.tri[c]) return F.tri[c]; const I = F.D.g.index.array, l = [], n = F.D.m?.chev ? F.D.m.chev[0] : I.length, ti = tissu(F); for (let t = 0; t < n; t += 3) if (!ti[I[t]] && (F.ch[I[t]] === c || F.ch[I[t + 1]] === c || F.ch[I[t + 2]] === c)) l.push(t); return F.tri[c] = l; }
/** le même corps, réduit aux triangles d'un membre : les morceaux ne coûtent presque rien */
function geoMembre(F, c) {
  if (F.geo[c]) return F.geo[c]; const g = F.D.g, I = g.index.array, G = g.isInstancedBufferGeometry ? new T.InstancedBufferGeometry() : new T.BufferGeometry(); for (const k in g.attributes) G.setAttribute(k, g.attributes[k]); if (g.isInstancedBufferGeometry) G.instanceCount = g.instanceCount;
  const ix = [], gr = g.groups.length ? g.groups : [{ start: 0, count: I.length, materialIndex: 0 }]; const ici = i => F.ch[i] === c || c === 5 && F.ch[i] === 6; for (const q of gr) { const d = ix.length; for (let t = q.start; t < q.start + q.count; t += 3) if (ici(I[t]) || ici(I[t + 1]) || ici(I[t + 2])) ix.push(I[t], I[t + 1], I[t + 2]); if (g.groups.length) G.addGroup(d, ix.length - d, q.materialIndex); } G.setIndex(ix); G.boundingSphere = g.boundingSphere; return F.geo[c] = G;
}
/* ================= du corps vivant aux dix-huit repères, et retour ================= */
/** les repères suivent le monstre animé */
export function suivre(z, g, dt) {
  const F = fiche(z.va), M = z.M; z.s = g.s || g.e; if (F.KG) for (let i = 0; i < 18; i++) M[i].multiplyMatrices(g.W[F.D.NO[NOMS[i]]], F.KG[i]); else for (let i = 0; i < 18; i++) { const n = NOMS[i]; M[i].compose(g.P[n], q1.multiplyQuaternions(g.Q[n], F.Rc[i]), sc.set(z.s, z.s, z.s)); }
  const e = M[0].elements; z.x = e[12]; z.y = (g.g?.y ?? e[13] - .9); z.z = e[14]; z.osc !== z.cou && (z.osc = undefined); if (dt > 0) vitesses(z, dt);
}
/* ================= les plans et les plaies, envoyés à la peau ================= */
const planDe = (c, j) => { const q = c.pc?.[j]; if (q) return [q.n[0], q.n[1], q.n[2], q.d]; const p = PLAN[c.va]; return [p.n[j].x, p.n[j].y, p.n[j].z, p.n[j].dot(p.c[j])]; }, BOUTS = [7, 6, 5, 10, 9, 8, 13, 12, 11, 16, 15, 14, 3];
/** c : le vivant, le cadavre ou un morceau (cou : ce qui est coupé, r : la racine du morceau) */
export function habiller(U, c) {
  for (let i = 1; i < 6; i++) U.uCo.value[i].set(0, 0, 0, 1); for (const j of BOUTS) if (c.cou >> j & 1 && j !== c.r && !(c.r >= 0 && !(BITS[c.r] >> j & 1))) U.uCo.value[CH[j]].set(...planDe(c, j)); if (c.r > 2) { U.uCa.value.set(...planDe(c, c.r)); U.uMc.value = CH[c.r]; } else U.uMc.value = 0;
  const l = c.pl.length > NPL ? [...c.pl].sort((a, b) => b[3] * b[4] - a[3] * a[4]) : c.pl; for (let i = 0; i < NPL; i++) { const w = l[i], b = U.uBl.value[i], n = U.uBn.value[i]; if (!w) { b.w = 0; continue; } const f = w.length > 8; b.set(w[0], w[1], w[2], Math.min(.2, w[3] * (f ? 1.5 : 1.25))); if (f) n.set(w[5], w[6], w[7], 1 / (w[8] * w[8]) - 1); else n.set(0, 0, 0, 0); }
}
/* ---------- la tranche : le vrai contour du membre dans le plan de la lame ---------- */
/** parmi plusieurs contours emboîtés (peau, manche, sangle), celui qui serre l'os de plus près ; au cou, le plus large */
function boucle(sg, px, py, large) {
  const id = new Map(), p = [], rac = i => { while (p[i] !== i) i = p[i] = p[p[i]]; return i; }, cle = (x, y) => { const k = Math.round(x * 2e4) + ',' + Math.round(y * 2e4); let i = id.get(k); if (i === undefined) { i = p.length; p.push(i); id.set(k, i); } return i; }, e = sg.map(s => { const a = cle(s[0], s[1]), b = cle(s[2], s[3]); p[rac(a)] = rac(b); return a; }), G = new Map(); sg.forEach((s, i) => { const k = rac(e[i]); G.has(k) ? G.get(k).push(s) : G.set(k, [s]); });
  let bon = null, br = large ? 0 : 1e9; for (const l of G.values()) { const vu = new Set(); let R = 0, L = 0; for (const [a, b, x, y] of l) { const m = Math.max(1, Math.ceil(Math.hypot(x - a, y - b) / .004)); for (let i = 0; i <= m; i++) { const u = a + (x - a) * i / m - px, w = b + (y - b) * i / m - py; vu.add(Math.floor((Math.atan2(w, u) / 6.28319 + .5) * 23.99)); R += Math.hypot(u, w); L++; } } const r = R / L; if (vu.size > 17 && (large ? r > br && r < .13 : r > .014 && r < br)) { br = r; bon = l; } } return bon || sg;
}
function contour(F, c, n, d, j) {
  const g = F.D.g, I = g.index.array, A = g.attributes.position.array, e1 = Math.abs(n.x) > .75 ? V(0, 0, 1) : V(1, 0, 0); e1.addScaledVector(n, -e1.dot(n)).normalize(); const e2 = V().crossVectors(e1, n).normalize(), sg = [], h = [0, 0, 0], o = n.clone().multiplyScalar(d); let S_ = sg;
  for (const t of triangles(F, c)) { for (let a = 0; a < 3; a++) { const i = I[t + a] * 3; h[a] = A[i] * n.x + A[i + 1] * n.y + A[i + 2] * n.z - d; } const k = (h[0] > 0) + (h[1] > 0) + (h[2] > 0); if (!k || k === 3) continue; const q = []; for (let a = 0; a < 3; a++) { const b = (a + 1) % 3; if (h[a] > 0 === h[b] > 0) continue; const i = I[t + a] * 3, j = I[t + b] * 3, u = h[a] / (h[a] - h[b]); v1.set(A[i] + (A[j] - A[i]) * u, A[i + 1] + (A[j + 1] - A[i + 1]) * u, A[i + 2] + (A[j + 2] - A[i + 2]) * u).sub(o); q.push(v1.dot(e1), v1.dot(e2)); } if (q.length === 4) sg.push(q); }
  if (sg.length < 5) return null; if (F.k === 'traqueuse' || F.k === 'recousu') { const { C, cou } = ZV[F.k], A = i => V().setFromMatrixPosition(C[i]), os = j === 3 ? 17 : j, B = A(os), ax = j === 3 ? cou.clone() : j === 13 || j === 16 ? V(0, -1, 0) : j === 7 || j === 10 ? B.clone().sub(A(j - 1)) : A(j + 1).sub(B), k = n.dot(ax); if (Math.abs(k) > .01) { B.addScaledVector(ax, (d - n.dot(B)) / k).sub(o); S_ = boucle(sg, B.dot(e1), B.dot(e2), j === 3); } }
  let cu = 0, cw = 0, L = 0; for (const [a, b, x, y] of S_) { const l = Math.hypot(x - a, y - b); cu += (a + x) / 2 * l; cw += (b + y) / 2 * l; L += l; } cu /= L; cw /= L; const R = new Float32Array(K);
  for (const [a, b, x, y] of S_) { const m = Math.max(1, Math.ceil(Math.hypot(x - a, y - b) / .006)); for (let i = 0; i <= m; i++) { const u = a + (x - a) * i / m - cu, w = b + (y - b) * i / m - cw, k = Math.round(((Math.atan2(w, u) / 6.28318 + 1) % 1) * K) % K; R[k] = Math.max(R[k], Math.hypot(u, w)); } }
  const s = [...R].filter(x => x).sort((a, b) => a - b), md = s[s.length >> 1] || .05; for (let k = 0; k < K; k++) if (!R[k] || R[k] > md * 2.1) { let a = 1, b = 1; while (a < K && !(R[(k - a + K) % K] && R[(k - a + K) % K] <= md * 2.1)) a++; while (b < K && !(R[(k + b) % K] && R[(k + b) % K] <= md * 2.1)) b++; R[k] = a >= K ? md : (R[(k - a + K) % K] * b + R[(k + b) % K] * a) / (a + b); } const Q = Array.from(R, (x, k) => (x * 2 + R[(k + 1) % K] + R[(k + K - 1) % K]) / 4 * 1.012);
  return { R: Q, prof: F.k === 'ecorche' && j === 3 ? 1.5 : undefined, m: new T.Matrix4().makeBasis(e1, n.clone(), e2).setPosition(o.addScaledVector(e1, cu).addScaledVector(e2, cw)), r: md };
}
/** le bord de la tête, là où elle se détache d'un tronc sans cou : une boucle qui n'est pas plate */
function bordTete(F) {
  const g = F.D.g, I = g.index.array, A = g.attributes.position.array, W = F.poids, n = ZV[F.k].cou, c = V(); let L = 0, sg = []; for (let t = 0; t < I.length; t += 3) { const h = [0, 1, 2].map(a => W[I[t + a]] - .5), k = (h[0] > 0) + (h[1] > 0) + (h[2] > 0); if (!k || k === 3) continue; const q = []; for (let a = 0; a < 3; a++) { const b = (a + 1) % 3; if (h[a] > 0 === h[b] > 0) continue; const i = I[t + a] * 3, j = I[t + b] * 3, u = h[a] / (h[a] - h[b]); q.push(V(A[i] + (A[j] - A[i]) * u, A[i + 1] + (A[j + 1] - A[i + 1]) * u, A[i + 2] + (A[j + 2] - A[i + 2]) * u)); } if (q.length === 2) sg.push(q); }
  if (sg.length < 5) return null; /* une seule boucle : la plus longue */
  { const id = new Map(), p = [], rac = i => { while (p[i] !== i) i = p[i] = p[p[i]]; return i; }, cle = v => { const k = [v.x, v.y, v.z].map(x => Math.round(x * 1e4)).join(); let i = id.get(k); if (i === undefined) { i = p.length; p.push(i); id.set(k, i); } return i; }, e = sg.map(([a, b]) => { const x = cle(a), y = cle(b); p[rac(x)] = rac(y); return x; }), G = new Map(); sg.forEach((s, i) => { const k = rac(e[i]), o = G.get(k) || { l: [], L: 0 }; o.l.push(s); o.L += s[0].distanceTo(s[1]); G.set(k, o); }); sg = [...G.values()].sort((a, b) => b.L - a.L)[0].l; for (const [a, b] of sg) { const l = a.distanceTo(b); c.addScaledVector(a, l / 2).addScaledVector(b, l / 2); L += l; } } c.divideScalar(L); const e1 = V(1, 0, 0).addScaledVector(n, -n.x).normalize(), e2 = V().crossVectors(e1, n).normalize(), R = new Float32Array(K), Hh = new Float32Array(K); for (const [a, b] of sg) { const m = Math.max(1, Math.ceil(a.distanceTo(b) / .008)); for (let i = 0; i <= m; i++) { v1.copy(a).lerp(b, i / m).sub(c); const u = v1.dot(e1), w = v1.dot(e2), r = Math.hypot(u, w), k = Math.round(((Math.atan2(w, u) / 6.28318 + 1) % 1) * K) % K; if (r > R[k]) { R[k] = r; Hh[k] = v1.dot(n); } } }
  for (let k = 0; k < K; k++) if (!R[k]) { let a = 1, b = 1; while (a < K && !R[(k - a + K) % K]) a++; while (b < K && !R[(k + b) % K]) b++; const x = (k - a + K) % K, y = (k + b) % K; R[k] = -(R[x] * b + R[y] * a) / (a + b); Hh[k] = (Hh[x] * b + Hh[y] * a) / (a + b); } for (let k = 0; k < K; k++) R[k] = Math.abs(R[k]);
  return { R: Array.from(R, (x, k) => Math.max(x, (R[(k + 1) % K] + R[(k + K - 1) % K]) / 2) * 1.04), H: Array.from(Hh), m: new T.Matrix4().makeBasis(e1, n.clone(), e2).setPosition(c), c, prof: .06 };
}
/** FERROX n'a pas de cou : son crâne est posé dans un trou. Un vrai bout de cou le remplit, des deux côtés */
function bouchon(F, n, d) { const { C, cou } = ZV[F.k], B = V().setFromMatrixPosition(C[17]), e1 = V(1, 0, 0).addScaledVector(n, -n.x).normalize(), e2 = V().crossVectors(e1, n).normalize(); B.addScaledVector(cou, (d - n.dot(B)) / (n.dot(cou) || 1)); return { R: Array.from({ length: K }, (_, k) => { const a = k / K * 6.28318; return .073 * (1 + .05 * Math.sin(a * 3 + 1) + .035 * Math.cos(a * 5)); }), m: new T.Matrix4().makeBasis(e1, n.clone(), e2).setPosition(B), prof: 1.35 }; }
/** les deux tranches d'une coupe ; gardées tant qu'un corps s'en sert */
function tranches(F, c, j) {
  const q = planDe(c, j), k = j + ':' + q.map(x => x.toFixed(4)).join(); let t = F.tr.get(k); if (!t) { const n = V(q[0], q[1], q[2]), L = F.bord && j === 3 ? F.bord : F.k === 'recousu' && j === 3 ? bouchon(F, n, q[3]) : contour(F, CH[j], n, q[3], j); t = { A: null, B: null, u: 0 }; if (L) { const so = SO[j] ?? 0; t.A = trancheLibre(L.R, so, L.prof, L.H); const R2 = L.R.map((_, i) => L.R[(K - i) % K]); t.B = trancheLibre(R2, so === 2 ? 3 : so, L.prof, L.H?.map((_, i) => -L.H[(K - i) % K])); t.mA = L.m; t.mB = L.m.clone().multiply(new T.Matrix4().makeRotationX(Math.PI)); for (const m of [t.A, t.B]) if (m) { m.visible = false; S.add(m); } } F.tr.set(k, t); } t.u = image; return t;
}
let image = 0; const jeter = t => { for (const m of [t.A, t.B]) if (m) { S.remove(m); m.geometry.dispose(); m.dispose(); } };
function montrer(m, l, M, os, va) { if (!m) return; m.setMatrixAt(0, m1.multiplyMatrices(M[os], ZV[va].inv[os]).multiply(l)); m.instanceMatrix.needsUpdate = true; m.visible = true; }
/** pose les tranches d'un corps ; à appeler une fois par image et par corps */
function chairs(F, c, M) { for (const j of BOUTS) { if (!(c.cou >> j & 1)) continue; if (j === c.r) { const t = tranches(F, c, j); montrer(t.B, t.mB, M, j === 3 ? 3 : j, c.va); continue; } if (c.r >= 0 && !(BITS[c.r] >> j & 1)) continue; const pl = BOUTS.some(q => q !== j && q !== c.r && c.cou >> q & 1 && BITS[q] >> j & 1); if (pl) continue; const t = tranches(F, c, j); montrer(t.A, t.mA, M, j === 3 ? 17 : [7, 10, 13, 16].includes(j) ? j - 1 : j, c.va); } }
/* ================= le monstre vivant, vu par les armes ================= */
let nz = 0; const J0 = [30, 30, 60, 60, 40, 22, 16, 9, 22, 16, 9, 30, 21, 11, 30, 21, 11, 60];
/** crée la cible : elle se comporte comme un zombie pour les lames, les balles et les armes plantées */
export function cible(k, n, surCoup, zone) { fiche(k); const z = { id: -5000 - n, n, type: 'bete', bete: k, va: k, s: 1, x: 0, y: 0, z: 0, yaw: 0, zone, et: 'm', M: Array.from({ length: 18 }, () => new T.Matrix4()), Mv: null, Ma: null, cou: 0, pc: {}, pl: [], tir: [], r: -1, choc: 0, pv: [...J0], pv0: [...J0], surCoup, graine: (++nz * .37) % 1 }; MORTS.set(z.id, z); return z; }
export const visible = z => { EXTRA.length = 0; if (z) EXTRA.push(z); };
/** plaie ramenée sur la peau au repos : ce que le joueur envoie à l'hôte */
export function plaie(z, os, pt, dn, y, ext, x) { const q = impact(z, os, pt, dn), [r, p] = PLAIE[y] || PLAIE.lame; return x?.fe ? [rd(q.x), rd(q.y), rd(q.z), rd(x.fe.r), rd(x.fe.p), rd(x.fe.n.x), rd(x.fe.n.y), rd(x.fe.n.z), x.fe.o] : [rd(q.x), rd(q.y), rd(q.z), rd(r * ext * al(.95, 1.25)), rd(p)]; }
export { jointDe, blessure };
/** chaque image : la peau du vivant porte ses coupes et ses plaies */
export function dessinerVif(z, g, dt) { const F = fiche(z.va); g.coupable(1); suivre(z, g, dt); if (g.C) habiller(g.C, z); chairs(F, z, z.M); }
/* ================= un membre part, le corps tombe ================= */
const eclat = (p, n, d) => { gicler(p, n, d, 4.2); gicler(p, n * .4 | 0, V(0, 1, 0), 3); fumee(p, 2, '#6a0a12', .2, 1., .55, .5, .5); };
/** z perd le membre j ; pn : [nx, ny, nz, d] ou rien si c'est arraché. Rend le morceau */
export function trancher(z, j, pn, brut, dir) {
  const d = V(...dir), M = z.M.map(m => m.clone()), av = z.cou; z.pc = { ...z.pc }; if (pn && !(j === 3 && fiche(z.va).poids)) z.pc[j] = { n: pn.slice(0, 3), d: pn[3], brut: brut ? 1 : 0 }; z.cou |= 1 << j; z.osc = undefined; const q = moignon(z, j), c = creerCorps({ ...z, M, fini: 0, surCoup: null, pl: z.pl }, j, av & BITS[j] | 1 << j, { v: V(d.x * 2.4 + al(-.7, .7), 1.6 + al(0, 1.7), d.z * 2.4 + al(-.7, .7)) }, { ori: z.id, pv: J0.map(a => a * .5) }); (z.bouts ||= []).push({ j, c }); eclat(q.p, j === 3 ? 90 : 64, d);
  jet(() => { const w = z.fini ? z.cad_ && CORPS.includes(z.cad_) ? z.cad_ : null : z; return w ? moignon(w, j) : null; }, j === 3 ? 6.5 : 4.6, j === 3 ? 4 : 3, j === 3 ? 1.8 : 1.3); jet(() => CORPS.includes(c) ? moignon(c, j, 1) : null, 2.6, 1.7, .8); morceaux(q.p, brut ? 6 : 3, d, 2.4, z.zone, .75); if (brut) organe('os', q.p, V(d.x * 2 + al(-1, 1), al(1.5, 3), d.z * 2 + al(-1, 1)), z.zone, .9); if (P.tete.p.distanceTo(q.p) < 1.6) visiere(.7);
  Son.jouer('coupe', q.p); Son.jouer('dechire', q.p); Son.jouer('os', q.p); const h = appui(q.p.x, q.p.y, q.p.z); poserTache(V(q.p.x, h, q.p.z), V(0, 1, 0), .9, 2, null, 5); return c;
}
/** la mort : le corps devient mou et reste là, on peut le prendre et le découper */
export function abattre(z, dir, os, f) { const c = creerCorps(z, -1, z.cou, { d: V(...dir), o: os ?? 2, f }, { ori: z.id, garde: 1, pv: J0.map(a => a * .5) }); z.fini = 1; z.et = 'x'; z.cad_ = c; c.bouts = z.bouts; return c; }
/* ================= cadavres et morceaux à l'écran ================= */
const POOL = {}, PRIS = new Map();
function louer(c) { const k = c.va, l = POOL[k] ||= [], g = l.pop() || (goril(k) ? new Gorille(S, 1.16) : new Bete(S, k)); g.coupable(1); g.m0 ||= g.m.geometry; g.m.geometry = c.r > 2 ? geoMembre(fiche(k), CH[c.r]) : g.m0; g.neuf = 1; const q = { g, c, t: 0 }; PRIS.set(c, q); return q; }
/** les os qui manquent suivent, sans bouger, l'os présent le plus proche : la peau ne s'étire jamais jusqu'à l'autre moitié */
function completer(c) { const { C, inv } = ZV[c.va], M = c.M; let b = osCorps(c); if (b >> 3 & 1 && !(c.cou >> 4 & 1)) b |= 16; for (let i = 0; i < 18; i++) { if (b >> i & 1) continue; let a = PAR[i]; while (a >= 0 && !(b >> a & 1)) a = PAR[a]; if (a < 0) a = c.r >= 0 ? c.r : 0; if (b >> a & 1) M[i].copy(M[a]).multiply(inv[a]).multiply(C[i]); } }
/** les os qui ne sont pas parmi les dix-huit gardent leur place par rapport au parent */
function ranger(q, M, s) {
  const { g, c } = q, F = fiche(c.va); if (F.KG) { F.KI ||= F.KG.map(m => m.clone().invert()); for (let i = 0; i < 18; i++) g.W[F.D.NO[NOMS[i]]].multiplyMatrices(M[i], F.KI[i]); for (const x of ['G', 'D']) { const a = F.D.NO['main' + x], b = F.D.NO['doigts' + x]; g.W[b].copy(g.W[a]).multiply(m2.makeTranslation(...v1.subVectors(F.D.J[b], F.D.J[a]).toArray())).multiply(m1.makeRotationX(-.5)); } for (let i = 0; i < g.W.length; i++) g.os[i].matrixWorld.copy(g.W[i]); g.m.visible = true; return; }
  g.s = s; const vu = new Set(NOMS); for (let i = 0; i < 18; i++) { const n = NOMS[i]; g.P[n].setFromMatrixPosition(M[i]); g.Q[n].setFromRotationMatrix(m1.extractRotation(M[i])).multiply(F.Ri[i]); } const D = F.D; for (let i = 0; i < D.os.length; i++) { const n = D.os[i]; if (vu.has(n)) continue; const p = D.os[D.par[i]]; if (/^h\d/.test(n) && c.r !== 5) { meche(g, D, n, p); continue; } g.bout(n, p); g.Q[n].copy(g.Q[p]); } g.ecrire(); g.m.visible = true;
}
/** les cheveux d'un corps couché tombent vers le sol au lieu de rester droits */
function meche(g, D, n, p) { g.bout(n, p); const i = D.NO[n], e = D.os.findIndex((_, k) => D.par[k] === i), t = v1.copy(e >= 0 ? D.J[e] : D.J[i]).sub(e >= 0 ? D.J[i] : D.J[D.par[i]]).normalize(), w = v2.copy(t).applyQuaternion(g.Q[p]), A = g.P[n], h = A.y - appui(A.x, A.y + .1, A.z), b = v3.set(w.x * .5, h > .12 ? -1 : -.02, w.z * .5).normalize(); g.Q[n].setFromUnitVectors(w, b).multiply(g.Q[p]); }
export function dessinerCorps(c, dt) {
  const q = PRIS.get(c) || louer(c), g = q.g, F = fiche(c.va); q.t = image; completer(c); ranger(q, c.M, c.s); habiller(g.C, c); chairs(F, c, c.M); const e = c.M[c.r >= 0 ? c.r : 0].elements, x = e[12], y = e[13], z = e[14];
  if (g.ecl) { g.U.uYe.value = g.lum.value = Math.max(0, .5 - c.t * .25); g.eclairer(v1.set(x, y + .35, z).clone(), P.zone, dt, null); } else { const n = NIVEAUX[P.zone]; g.eclairer(n ? cl.copy(n.lumiere(x, z)).multiplyScalar(.2) : cl.setScalar(0)); } if (c.t < 5 && Math.random() < dt * 4) goutter(v2.set(x, y, z).clone(), 2, null, .5);
}
const cl = new T.Color();
/** début et fin d'image : ce qui n'a pas été redessiné est rendu */
export function debut() { image++; for (const k in FI) for (const [n, t] of FI[k].tr) { if (t.A) t.A.visible = t.B.visible = false; if (image - t.u > 240) { jeter(t); FI[k].tr.delete(n); } } }
export function fin() { for (const [c, q] of PRIS) if (q.t !== image) { q.g.cacher(); q.g.m.geometry = q.g.m0; (POOL[c.va] ||= []).push(q.g); PRIS.delete(c); } }
/** on quitte la sandbox : tout est rendu à la carte graphique */
export function liberer() { visible(null); for (const [c, q] of PRIS) { q.g.cacher(); PRIS.delete(c); q.g.m.geometry = q.g.m0; (POOL[c.va] ||= []).push(q.g); } for (const k in FI) { for (const t of FI[k].tr.values()) jeter(t); FI[k].tr.clear(); } }
