// Hard Monkey — la tête d'un monstre incarné : la vraie, celle du modèle d'origine, posée sur le cou du singe. Rien n'est redessiné ni déformé
import * as T from './lib/three.module.js';
import { chargerBete, donneesBete, Bete } from './monstres.js';
import { chargerGorille, donneesGorille, Gorille } from './gorille.js';
import { NIVEAUX } from './niveau.js';
import { VARIANTES } from './persos.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), M = () => new T.Matrix4(), m1 = M(), m2 = M(), p0 = V(), cl = new T.Color();
/** de : un point entre les yeux du modèle, à : le même sur le singe, e : taille, rx : inclinaison, j : mâchoire au repos, o : son ouverture */
const POSE = {
  ecorche: { de: [0, 1.854, .282], a: [0, 1.672, .114], e: 1.12, rx: .06, j: .05, o: .45, plie: [.35, .65], s: .3 },
  recousu: { de: [0, 1.890, .2275], a: [0, 1.672, .114], e: 1.08, rx: .03, j: -.26, o: .45, plie: [.35, .65], s: .3 },
  traqueuse: { de: [0, 1.163, .334], a: [0, 1.675, .110], e: 1.10, rx: 0, j: -.47, o: .85 },
  gorille: { de: [0, 1.40, .56], a: [0, 1.688, .074], e: .64, rx: .02, j: -.40, o: .78, plie: [0, 1.6], c: [0, 1.30, -.42], r: .80, s: .12 }
};
const DE_TETE = /^(cou|tete|machoire|h\d+)$/, GEO = {}, POSEE = {}; let image = 0; const PRIS = new Map();
const donnees = k => k === 'gorille' ? donneesGorille() : donneesBete(k);
let go = null; export const chargerTete = k => k === 'gorille' ? donneesGorille().g ? null : go ||= chargerGorille() : chargerBete(k);
/** la tête et le cou seulement */
function geometrie(k) {
  if (GEO[k]) return GEO[k]; const D = donnees(k), g = D.g, J = g.attributes.skinIndex, W = g.attributes.skinWeight, n = J.count, w = new Float32Array(n), est = D.os.map(q => DE_TETE.test(q)); for (let i = 0; i < n; i++) for (let q = 0; q < 4; q++) if (est[J.getComponent(i, q)]) w[i] += W.getComponent(i, q); if (k === 'gorille') { const X = g.attributes.position; for (let i = 0; i < n; i++) w[i] = w[i] > .5 || Math.abs(X.getX(i)) < .25 && X.getZ(i) < .06 && X.getY(i) > 1.02 ? 1 : 0; }
  const G = new g.constructor(), I = g.index.array, ix = [], bout = (a, b, m) => { const d = ix.length; for (let i = a; i < b; i += 3) if (w[I[i]] + w[I[i + 1]] + w[I[i + 2]] > (POSE[k].s ?? .12)) ix.push(I[i], I[i + 1], I[i + 2]); if (m >= 0) G.addGroup(d, ix.length - d, m); };
  for (const a in g.attributes) G.setAttribute(a, g.attributes[a]); if (g.groups.length) for (const q of g.groups) bout(q.start, q.start + q.count, q.materialIndex); else bout(0, I.length, -1); G.setIndex(new T.BufferAttribute(n < 65536 ? new Uint16Array(ix) : new Uint32Array(ix), 1)); if (g.isInstancedBufferGeometry) G.instanceCount = g.instanceCount; G.boundingSphere = new T.Sphere(V(), 60); return GEO[k] = G;
}
/** du modèle debout au singe debout : même endroit entre les yeux, demi-tour (l'un regarde vers -z, l'autre vers +z) */
function pose(k) { if (POSEE[k]) return POSEE[k]; const q = POSE[k]; return POSEE[k] = M().makeTranslation(...q.a).multiply(M().makeRotationX(q.rx)).multiply(M().makeScale(-q.e, q.e, -q.e)).multiply(M().makeTranslation(q.de[0], -q.de[1], q.de[2])); }
export const reglerTete = (k, o) => { Object.assign(POSE[k], o); delete POSEE[k]; };
/** s : le singe (ses matrices monde) ; k : quel monstre ; zone, dt : pour la lumière ; sec : lumière hors du jeu */
export function poserTete(scene, s, k, t, zone, dt, sec) {
  const D = donnees(k); if (!D?.g) return; let q = PRIS.get(s); if (q && q.k !== k) { q.g.cacher(); q.g.retirer?.(); PRIS.delete(s); q = null; }
  if (!q) { const g = k === 'gorille' ? new Gorille(scene, 1) : new Bete(scene, k); g.m.geometry = geometrie(k); PRIS.set(s, q = { g, k, ph: (s.id || 0) * 1.7 }); }
  q.t = image; const g = q.g, K = VARIANTES[5], A = pose(k), Tt = m1.multiplyMatrices(s.M[2], K.inv[2]).multiply(A).clone(), Tb = m1.multiplyMatrices(s.M[1], K.inv[1]).multiply(A).clone(), P = POSE[k], ouvre = P.j + P.o * Math.max(s.gueule || 0, .10 + .10 * Math.sin(t * 1.9 + q.ph) + .16 * Math.max(0, Math.sin(t * .63 + q.ph * 2)) ** 3);
  /* le gorille porte sa tête devant lui : sur le singe, sa nuque se plie pour descendre dans les épaules */ let Tc = Tb; if (P.plie) { const pli = (c, a) => M().makeTranslation(c.x, c.y, c.z).multiply(M().makeRotationX(a)).multiply(M().makeScale(P.r || 1, P.r || 1, P.r || 1)).multiply(M().makeTranslation(-c.x, -c.y, -c.z)); Tc = Tt.clone().multiply(pli(D.J[D.NO.tete], P.plie[0])); Tb.copy(Tc).multiply(pli(P.c ? V(...P.c) : D.J[D.NO.cou], P.plie[1])); } else Tc = Tt;
  for (let i = 0; i < D.os.length; i++) { const n = D.os[i], b = g.os[i].matrixWorld, j = D.J[i]; b.copy(n === 'cou' ? Tc : DE_TETE.test(n) ? Tt : Tb).multiply(m2.makeTranslation(j.x, j.y, j.z)); if (n === 'machoire') b.multiply(m2.makeRotationX(-ouvre)); }
  /* les cheveux pendent toujours vers le bas */ if (k === 'traqueuse') for (let i = 0; i < D.os.length; i++) { const n = D.os[i]; if (!/^h\d/.test(n)) continue; const pa = D.par[i], b = g.os[i].matrixWorld; if (/^h\d0$/.test(n)) continue; const c = g.os[pa].matrixWorld; b.copy(c).multiply(m2.makeTranslation(D.J[i].x - D.J[pa].x, D.J[i].y - D.J[pa].y, D.J[i].z - D.J[pa].z)).multiply(m2.makeRotationX(.035 * Math.sin(t * 2.1 + i))); }
  g.m.visible = true; g.om.visible = false; p0.setFromMatrixPosition(s.M[2]); if (g.ecl) { g.U.uYe.value = 1; g.lum.value = 1; g.eclairer(p0, zone, dt, sec); } else { const n = NIVEAUX[zone]; g.eclairer(n ? cl.copy(n.lumiere(p0.x, p0.z)).multiplyScalar(.5).addScalar(.02) : cl.setScalar(.05)); }
}
export const debutTetes = () => { image++; };
export function finTetes() { for (const [s, q] of PRIS) if (q.t !== image) { q.g.m.visible = false; if (image - q.t > 900) { q.g.cacher(); q.g.retirer?.(); PRIS.delete(s); } } }
/** pour les essais : les vraies têtes dessinées à cette image */
export const tetesVues = () => [...PRIS.values()].filter(q => q.g.m.visible).map(q => q.k);
