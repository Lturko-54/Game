// Hard Monkey — la tête d'un monstre incarné : la vraie, celle du modèle d'origine, posée sur le cou du singe. Rien n'est redessiné ni déformé
import * as T from './lib/three.module.js';
import { chargerBete, donneesBete, Bete } from './monstres.js';
import { chargerGorille, donneesGorille, Gorille } from './gorille.js';
import { NIVEAUX } from './niveau.js';
import { VARIANTES } from './persos.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), M = () => new T.Matrix4(), m1 = M(), m2 = M(), p0 = V(), cl = new T.Color();
/** de : un point entre les yeux du modèle, à : le même sur le singe, e : taille, rx : inclinaison, j : mâchoire au repos, o : son ouverture */
const POSE = {
  ecorche: { de: [0, 1.854, .282], a: [0, 1.628, .094], e: .82, rx: .06, j: .05, o: .45, plie: [.25, .5], s: 1.5 },
  recousu: { de: [0, 1.890, .2275], a: [0, 1.628, .162], e: .82, rx: .03, j: -.30, o: .45, plie: [.12, .34], s: 1.5 },
  traqueuse: { de: [0, 1.163, .334], a: [0, 1.640, .098], e: .90, rx: 0, j: -.47, o: .85 },
  gorille: { de: [0, 1.40, .56], a: [0, 1.688, .074], e: .64, rx: .02, j: -.40, o: .78, plie: [0, 1.6], c: [0, 1.30, -.42], r: .80, s: .12 }
};
const DE_TETE = /^(cou|tete|machoire|h\d+)$/, GEO = {}, POSEE = {}; let image = 0; const PRIS = new Map();
const donnees = k => k === 'gorille' ? donneesGorille() : donneesBete(k);
let go = null; export const chargerTete = k => k === 'gorille' ? donneesGorille().g ? null : go ||= chargerGorille() : chargerBete(k);
/** la tête et le cou seulement */
function geometrie(k) {
  if (GEO[k]) return GEO[k]; const D = donnees(k), g = D.g, J = g.attributes.skinIndex, W = g.attributes.skinWeight, n = J.count, w = new Float32Array(n), est = D.os.map(q => DE_TETE.test(q)); for (let i = 0; i < n; i++) for (let q = 0; q < 4; q++) if (est[J.getComponent(i, q)]) w[i] += W.getComponent(i, q); if (k === 'gorille') { const X = g.attributes.position; for (let i = 0; i < n; i++) w[i] = w[i] > .5 || Math.abs(X.getX(i)) < .25 && X.getZ(i) < .06 && X.getY(i) > 1.02 ? 1 : 0; }
  if (k === 'traqueuse') { /* aucune mèche devant la bouche : celles du milieu du visage, sous les yeux, ne sont pas dessinées */ const X = g.attributes.position, d = POSE[k].de, ch = donnees(k).os.map(q => /^h\d/.test(q)); for (let i = 0; i < n; i++) { let c = 0; for (let q = 0; q < 4; q++) if (ch[J.getComponent(i, q)]) c += W.getComponent(i, q); if (c > .5 && Math.abs(X.getX(i)) < .062 && X.getZ(i) < -d[2] + .10 && X.getY(i) < d[1] + .005) w[i] = -9; } }
  const G = new g.constructor(), I = g.index.array, ix = [], bout = (a, b, m) => { const d = ix.length; for (let i = a; i < b; i += 3) if (w[I[i]] + w[I[i + 1]] + w[I[i + 2]] > (POSE[k].s ?? .12)) ix.push(I[i], I[i + 1], I[i + 2]); if (m >= 0) G.addGroup(d, ix.length - d, m); };
  for (const a in g.attributes) G.setAttribute(a, g.attributes[a]); if (g.groups.length) for (const q of g.groups) bout(q.start, q.start + q.count, q.materialIndex); else bout(0, I.length, -1); G.setIndex(new T.BufferAttribute(n < 65536 ? new Uint16Array(ix) : new Uint32Array(ix), 1)); if (g.isInstancedBufferGeometry) G.instanceCount = g.instanceCount; G.boundingSphere = new T.Sphere(V(), 60); return GEO[k] = G;
}
/** du modèle debout au singe debout : même endroit entre les yeux, demi-tour (l'un regarde vers -z, l'autre vers +z) */
function pose(k) { if (POSEE[k]) return POSEE[k]; const q = POSE[k]; return POSEE[k] = M().makeTranslation(...q.a).multiply(M().makeRotationX(q.rx)).multiply(M().makeScale(-q.e, q.e, -q.e)).multiply(M().makeTranslation(q.de[0], -q.de[1], q.de[2])); }
export const reglerTete = (k, o) => { Object.assign(POSE[k], o); delete POSEE[k]; };
/** le cou : une vraie colonne de chair entre les épaules et le crâne, là où les deux modèles ne se rejoignent pas. Des muscles tendus pour SKINLESS, une peau cousue pour FERROX, un cou pâle pour MORDÉLIA */
const COU = { ecorche: [['#6b2a24', '#94584c', '#3a0a08'], .046, .098], recousu: [['#b0a19b', '#94807c', '#5b2420'], .056, .105], traqueuse: [['#cdbfb8', '#b9a6a2', '#7a3a36'], .036, .066] }, GC = {};
function cou(k) {
  if (GC[k]) return GC[k]; const [C, rh, rb] = COU[k], N = k === 'recousu' ? 96 : 40, L = k === 'recousu' ? 48 : 16, p = [], c = [], ix = [], q = C.map(x => new T.Color(x)), t = new T.Color(), y0 = k === 'traqueuse' ? 1.47 : 1.40, y1 = 1.60;
  for (let j = 0; j <= L; j++) for (let i = 0; i <= N; i++) { const v = j / L, a = i / N * Math.PI * 2, corde = Math.sin(a * 9 + v * 2.2) * .5 + Math.sin(a * 5 - v * 3) * .5, r = (rb + (rh - rb) * Math.min(1, v * 1.7) ** .7) * (1 + (k === 'ecorche' ? .075 : k === 'recousu' ? .025 : .02) * corde), z = -.045 + (k === 'recousu' ? .095 : .035) * v; p.push(Math.sin(a) * r, y0 + (y1 - y0) * v, z + Math.cos(a) * r * .92); const bruit = .5 + .5 * Math.sin(a * 23 + v * 31) * Math.sin(a * 7 - v * 17); t.copy(q[0]).lerp(q[1], Math.max(0, corde) * .8 * bruit + .1).lerp(q[2], Math.max(0, -corde) * (k === 'ecorche' ? .75 : .3)); if (k === 'recousu') { const couture = v - .68 - .03 * Math.sin(a * 3); if (Math.abs(couture) < .025 || Math.abs(couture) < .07 && Math.sin(a * 34) > .8) t.lerp(q[2], .85); /* un collier de cuir clouté tient le cou sur les épaules */ if (v < .46) { t.set(v > .40 || v < .06 ? '#2b201b' : '#4c3b32').multiplyScalar(.85 + .3 * bruit); if (Math.abs(v - .25) < .06 && Math.sin(a * 16) > .86) t.set('#98704d'); } } t.multiplyScalar(k === 'recousu' ? .42 + .62 * Math.max(0, Math.cos(a - .6)) : .55 + .45 * Math.max(0, Math.cos(a - .9)) + .15 * (1 - v)); c.push(t.r, t.g, t.b); }
  for (let j = 0; j < L; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(ix); return GC[k] = g;
}
/** DARKMONKEY : deux yeux blancs opaques d'aveugle, au fond des orbites (repère du modèle) */
let OEILS = null;
function yeux() {
  if (OEILS) return OEILS; const P = [], C = [], c = new T.Color(), ombre = new T.Color('#120c0c'), blanc = new T.Color('#77736b'), trouble = new T.Color('#a3a29a');
  for (const x of [-.062, .062]) { const g = new T.SphereGeometry(.027, 24, 18).toNonIndexed().scale(1, .56, .55), Q = g.attributes.position; for (let i = 0; i < Q.count; i++) { const u = Q.getX(i) / .027, v = Q.getY(i) / .0151, r = Math.hypot(u, v);
      /* globe voilé : iris pâle au milieu, bord et dessous de paupière noyés dans l'ombre de l'orbite */
      c.copy(blanc).lerp(trouble, 1 - T.MathUtils.smoothstep(r, .28, .46)).lerp(ombre, Math.max(T.MathUtils.smoothstep(r, .45, .92), T.MathUtils.smoothstep(v, -.05, .6))); P.push(Q.getX(i) + x, Q.getY(i) + 1.416, Q.getZ(i) - .666); C.push(c.r, c.g, c.b); } }
  OEILS = new T.BufferGeometry(); OEILS.setAttribute('position', new T.Float32BufferAttribute(P, 3)); OEILS.setAttribute('color', new T.Float32BufferAttribute(C, 3)); return OEILS;
}
/** s : le singe (ses matrices monde) ; k : quel monstre ; zone, dt : pour la lumière ; sec : lumière hors du jeu */
export function poserTete(scene, s, k, t, zone, dt, sec) {
  const D = donnees(k); if (!D?.g) return; let q = PRIS.get(s); if (q && q.k !== k) { q.g.cacher(); q.g.retirer?.(); q.c?.removeFromParent(); q.y?.removeFromParent(); PRIS.delete(s); q = null; }
  if (!q) { const g = k === 'gorille' ? new Gorille(scene, 1) : new Bete(scene, k); g.m.geometry = geometrie(k); PRIS.set(s, q = { g, k, ph: (s.id || 0) * 1.7 }); if (k === 'gorille') { q.y = new T.Mesh(yeux(), new T.MeshBasicMaterial({ vertexColors: true })); q.y.matrixAutoUpdate = false; q.y.frustumCulled = false; scene.add(q.y); } if (COU[k]) { q.c = new T.Mesh(cou(k), new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })); q.c.matrixAutoUpdate = false; q.c.frustumCulled = false; scene.add(q.c); } }
  q.t = image; const g = q.g, K = VARIANTES[5], A = pose(k), Tt = m1.multiplyMatrices(s.M[2], K.inv[2]).multiply(A).clone(), Tb = m1.multiplyMatrices(s.M[1], K.inv[1]).multiply(A).clone(), P = POSE[k], ouvre = P.j + P.o * Math.max(s.gueule || 0, .10 + .10 * Math.sin(t * 1.9 + q.ph) + .16 * Math.max(0, Math.sin(t * .63 + q.ph * 2)) ** 3);
  /* le gorille porte sa tête devant lui : sur le singe, sa nuque se plie pour descendre dans les épaules */ let Tc = Tb; if (P.plie) { const pli = (c, a) => M().makeTranslation(c.x, c.y, c.z).multiply(M().makeRotationX(a)).multiply(M().makeScale(P.r || 1, P.r || 1, P.r || 1)).multiply(M().makeTranslation(-c.x, -c.y, -c.z)); Tc = Tt.clone().multiply(pli(D.J[D.NO.tete], P.plie[0])); Tb.copy(Tc).multiply(pli(P.c ? V(...P.c) : D.J[D.NO.cou], P.plie[1])); } else Tc = Tt;
  for (let i = 0; i < D.os.length; i++) { const n = D.os[i], b = g.os[i].matrixWorld, j = D.J[i]; b.copy(n === 'cou' ? Tc : DE_TETE.test(n) ? Tt : Tb).multiply(m2.makeTranslation(j.x, j.y, j.z)); if (n === 'machoire') b.multiply(m2.makeRotationX(-ouvre)); }
  /* les cheveux pendent toujours vers le bas */ if (k === 'traqueuse') for (let i = 0; i < D.os.length; i++) { const n = D.os[i]; if (!/^h\d/.test(n)) continue; const pa = D.par[i], b = g.os[i].matrixWorld; if (/^h\d0$/.test(n)) continue; const c = g.os[pa].matrixWorld; b.copy(c).multiply(m2.makeTranslation(D.J[i].x - D.J[pa].x, D.J[i].y - D.J[pa].y, D.J[i].z - D.J[pa].z)).multiply(m2.makeRotationX(.035 * Math.sin(t * 2.1 + i))); }
  g.m.visible = true; g.om.visible = false; p0.setFromMatrixPosition(s.M[2]); if (q.y) { q.y.visible = true; q.y.matrix.copy(Tt); q.y.matrixWorldNeedsUpdate = true; const n = NIVEAUX[zone]; if (n) q.y.material.color.copy(n.lumiere(p0.x, p0.z)).multiplyScalar(.6).addScalar(.12); else q.y.material.color.setScalar(sec ? .75 : .45); } if (q.c) { q.c.visible = true; q.c.matrix.multiplyMatrices(s.M[1], K.inv[1]); q.c.matrixWorldNeedsUpdate = true; const n = NIVEAUX[zone]; if (n) q.c.material.color.copy(n.lumiere(p0.x, p0.z)).multiplyScalar(.62).addScalar(.02); else q.c.material.color.setScalar(sec ? .55 : .3); } if (g.ecl) { g.U.uYe.value = 1; g.lum.value = 1; g.eclairer(p0, zone, dt, sec); } else { const n = NIVEAUX[zone]; g.eclairer(n ? cl.copy(n.lumiere(p0.x, p0.z)).multiplyScalar(.5).addScalar(.02) : cl.setScalar(.05)); }
}
export const debutTetes = () => { image++; };
export function finTetes() { for (const [s, q] of PRIS) if (q.t !== image) { q.g.m.visible = false; if (q.c) q.c.visible = false; if (q.y) q.y.visible = false; if (image - q.t > 900) { q.g.cacher(); q.g.retirer?.(); q.c?.removeFromParent(); q.y?.removeFromParent(); PRIS.delete(s); } } }
/** pour les essais : les vraies têtes dessinées à cette image */
export const tetesVues = () => [...PRIS.values()].filter(q => q.g.m.visible).map(q => q.k);

/** la vraie tête du monstre, figée à cet instant, dans le repère du monde ; null si elle n'est pas dessinée */
export function figerTete(s) {
  const q = PRIS.get(s); if (!q) return null; const D = donnees(q.k), g = geometrie(q.k), P = g.attributes.position, J = g.attributes.skinIndex, W = g.attributes.skinWeight, n = P.count, O = new Float32Array(n * 3), a = V(), b = V(), os = D.J.map((j, i) => q.g.os[i].matrixWorld.clone().multiply(M().makeTranslation(-j.x, -j.y, -j.z)));
  for (const i of new Set(g.index.array)) { a.fromBufferAttribute(P, i); let x = 0, y = 0, z = 0; for (let k = 0; k < 4; k++) { const w = W.getComponent(i, k); if (!w) continue; b.copy(a).applyMatrix4(os[J.getComponent(i, k)]); x += b.x * w; y += b.y * w; z += b.z * w; } O[i * 3] = x; O[i * 3 + 1] = y; O[i * 3 + 2] = z; }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(O, 3)); G.setIndex(g.index); return G;
}
