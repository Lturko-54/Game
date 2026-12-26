// Hard Monkey — Survie sur toutes les cartes : les morts entrent par les portes, les cuves ou le sol, et la horde trouve son chemin
import * as T from './lib/three.module.js';
import * as Son from './son.js';
import { N } from './reseau.js';
import { aller, lieu, rayon, normale, distance, PORTE } from './monde.js';
import { chargerZom, carteZ, caseZ, Champ, droitZ } from './nav.js';
import { NIVEAUX, chargerNiveau, panne, lampePoche } from './niveau.js';
import { ARENE } from './arene.js';
import { objet, monter } from './charge.js';
import { creerZ, rampant, crier } from './zombis.js';
import { briserCuve, remettreCuves } from './cuves.js';
import { P, G, S, autres, ZJ, temps, joueurs, emettre, fumee, message, memeLieu } from './jeu.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), clamp = T.MathUtils.clamp, al = (a, b) => a + (b - a) * Math.random(), rd = x => Math.round(x * 100) / 100, pif = l => l[Math.random() * l.length | 0];
/** table : la table des sérums et des munitions [x, y, z, angle] ; coffres : une caisse près du départ, les autres loin */
export const LIEUX = {
  bac: { nom: 'Sandbox', cache: 1 }, maison: { nom: 'Chez toi', cache: 1 },
  jungle: { nom: 'La jungle' },
  arene: { nom: 'La canopée', table: [4.4, 0, 3.6, .9], coffres: [[-3.6, 0, 4.2, -.7], [13, .4, -2, -1.4], [-13, .1, 7, 2.1], [1, -.7, -18, 0]] },
  couloirs: { nom: 'Backroom', sombre: 1, table: [.75, 0, 24.51, 0], coffres: [[5.75, 0, 24.53, 0], [12.51, 0, -20.25, 1.571], [-25.75, 0, -7.49, 0], [21.75, 0, 12.51, 0]] },
  ecole: { nom: 'Le collège', sombre: 1, table: [11.25, 0, 19.57, 3.142], coffres: [[5.62, 0, 14.25, 1.571], [-20.62, 0, -.25, 4.712], [-9.46, 0, -13.25, 1.571], [14.75, 0, -8.62, 3.142]] },
  complexe: { nom: 'Le laboratoire', sombre: 1, table: [-10.48, 0, 16.45, 1.571], coffres: [[-4.05, 0, 21.58, 3.142], [-18.43, 0, -2.55, 1.571], [18.95, 0, -12.52, 3.142], [17.95, 0, 12.52, 0]] }
};
/** où se passe la survie en cours */
const enCarte = () => G.ph === 'survie' || G.ph === 'c11' && G.lieu === 'maison' || G.ph === 'planque' && G.ch?.jeu === 'bac'; export const lieuS = () => enCarte() && LIEUX[G.lieu] ? G.lieu : 'jungle';
export const surCarte = z => enCarte() && z === G.lieu && z !== 'jungle' && !!CM;
export const lieuSombre = () => !!LIEUX[lieuS()].sombre;
export const coffresSurvie = () => LIEUX[lieuS()].coffres?.map(q => [G.lieu, ...q]);
/* ================= chargement ================= */
let CM = null, A1 = null, A2 = null, tC = 0; const SOLJ = {};
export async function chargerLieu(z) { if (z !== 'arene') await chargerNiveau(z, S); await chargerZom(z); await batirTable(); }
/** prépare la carte pour une partie neuve */
export function ouvrirLieuS(z) { CM = z === 'jungle' ? null : carteZ(z); A1 = CM && new Champ(CM, 0); A2 = CM && new Champ(CM, 1); tC = 0; for (const k in SOLJ) delete SOLJ[k]; remettreCuves(); const L = LIEUX[z]; if (TAB) TAB.visible = !!L.table; if (L.table) poserTable(L.table, z); P.lampe = L.sombre ? 1 : 0; BR = { nuit: 0, brume: 0 }; }
/** points de départ et de retour : [x, y, z] */
const departs = z => z === 'arene' ? ARENE.departs.map(q => [q.x, q.y, q.z]) : NIVEAUX[z]?.pts.departs || [[0, 0, 0]];
export const depart = () => departs(G.lieu)[N.moi % 4] || departs(G.lieu)[0];
/** après une mort : la place libre la plus loin des zombies */
export function retour() { const l = [...departs(G.lieu), ...(NIVEAUX[G.lieu]?.pts.monstre || [])]; let b = l[0], m = -1; for (const q of l) { let d = 25; for (const z of ZJ.values()) if (z.et !== 'x') d = Math.min(d, Math.hypot(z.x - q[0], z.z - q[2])); if (d > m + .5) { m = d; b = q; } } return b; }
/* ================= la horde ================= */
const n_ = V(), d_ = V(), o_ = V();
/** les champs partent des joueurs ; celui qui saute garde un instant son dernier sol */
export function majChamps(dt) {
  if (!CM || (tC -= dt) > 0) return; tC = .34; const J = joueurs(G.lieu), a = [], b = [];
  for (const j of J) { const i = caseZ(CM, j.p.x, j.pieds + .75, j.p.z, 2, 1), ok = i >= 0 && Math.abs(CM.P[i * 3 + 1] - j.pieds) < 1.05 && Math.hypot(CM.P[i * 3] - j.p.x, CM.P[i * 3 + 2] - j.p.z) < 1.2; if (ok) SOLJ[j.id] = { i, t: temps }; const s = SOLJ[j.id]; if (s && temps - s.t < 2.2) a.push([s.i, j.id]); const k = caseZ(CM, j.p.x, j.p.y - .3, j.p.z, 3); if (k >= 0) b.push([k, j.id]); }
  A1.viser(a); A2.viser(b);
}
/** ce point se voit-il depuis la tête d'un joueur ? */
function vu(J, x, y, z) { for (const j of J) { d_.set(x - j.p.x, y - j.p.y, z - j.p.z); const L = d_.length(); if (L < 6) return true; if (L < 34 && rayon(o_.copy(j.p), d_.divideScalar(L), L) > L - .5) return true; } return false; }
const GD = { fait: 0, w: null, c: null }, fouine = z => z.type === 'grimpeur' && z.id % 2 === 0;
/** décide pour un zombie : fait = 1 s'il a été déplacé ici ; w : prochain point ; c : joueur visé */
export function guider(z, c, cib, dt, F) {
  GD.fait = 0; GD.w = null; GD.c = null; const M = CM, X = M.P, rp = rampant(z), qui = id => cib.find(q => q.id === id);
  if (!z.gm) {
    if ((z.ndT = (z.ndT ?? 0) - dt) < 0 || z.nd === undefined) { z.ndT = .15 + Math.random() * .1; z.nd = caseZ(M, z.x, z.y + .75, z.z, 2, 1); } const i = z.nd, d = i >= 0 ? A1.d[i] : 65535;
    /* un grimpeur sur deux va chercher celui qui se cache en hauteur, même si un autre joueur est à sa portée */
    if (d < 65535 && fouine(z) && A2.d[i] < d && A2.q[i] !== A1.q[i]) { z.gm = 1; z.gn = -1; }
    else if (d < 65535) { /* on marche jusqu'à lui */
      z.pat = 0; c = qui(A1.q[i]) || c; GD.c = c; const h = Math.hypot(c.p.x - z.x, c.p.z - z.z); if (h < 1.2 || h < 9 && droitZ(M, z.x, z.y + .75, z.z, c.p.x, c.pieds + .75, c.p.z)) { z.w = null; return GD; }
      if ((z.wT = (z.wT || 0) - dt) < 0 || !z.w) { z.wT = .2 + Math.random() * .1; let a = i, b = A1.suivant(i); for (let e = 0; e < 14; e++) { const v = A1.suivant(a); if (v < 0) break; a = v; if (!droitZ(M, X[i * 3], X[i * 3 + 1] + .75, X[i * 3 + 2], X[a * 3], X[a * 3 + 1] + .75, X[a * 3 + 2])) break; b = a; } if (b < 0) b = i; z.w = [X[b * 3], X[b * 3 + 2]]; }
      GD.w = z.w; coince(z, dt); return GD;
    }
    /* perché ou dans un conduit : il s'approche, s'énerve, puis grimpe */
    if (!z.gm) { z.pat = (z.pat || 0) + dt; const k = caseZ(M, z.x, z.y + .75, z.z, 2); if (k < 0 || A2.d[k] === 65535) return GD; GD.c = c = qui(A2.q[k]) || c; const seuil = z.type === 'grimpeur' ? .3 : z.type === 'coureur' ? 2.5 : 5.5; if (z.pat > seuil && !rp) { z.gm = 1; z.nd = k; z.gn = -1; }
    else { let a = k, b = k; for (let e = 0; e < 10; e++) { const v = A2.suivant(a); if (v < 0 || M.ty(v) !== 1) break; a = v; if (!droitZ(M, X[k * 3], X[k * 3 + 1] + .75, X[k * 3 + 2], X[a * 3], X[a * 3 + 1] + .75, X[a * 3 + 2])) break; b = a; } GD.w = [X[b * 3], X[b * 3 + 2]]; return GD; } }
  }
  /* il grimpe : de case en case, sur les murs et dans les conduits */
  const i = z.nd, ty = M.ty(i); c = qui(A2.q[i]) || c; GD.c = c; if (rp) { z.gm = 0; z.bas = 0; return GD; } if (z.et === 'a') return GD;
  if (ty === 1 && M.grand(i) && A1.d[i] < 65535 && !(fouine(z) && A2.d[i] < A1.d[i] && A2.q[i] !== A1.q[i])) { z.gm = z.bas = 0; z.et = 'm'; z.pat = 0; z.nd = undefined; return GD; }
  const h = Math.hypot(c.p.x - z.x, c.p.z - z.z), dy = c.p.y - z.y - (z.bas ? .3 : 1.2); if (h < .95 && Math.abs(dy) < 1.1 && z.cad < 0 && z.choc <= 0) { z.et = 'a'; z.t = 0; z.frappe = 0; z.bond = 0; crier(z, 'attaque'); return GD; }
  GD.fait = 1; if (z.et === 'g' || z.et === 'm') { } else return GD; if (z.choc > 0) return GD;
  if (!(z.gn >= 0)) { z.gn = A2.suivant(i); if (z.gn < 0) { z.et = ty > 2 ? 'g' : 'm'; z.gT = (z.gT || 0) + dt; if (z.gT > 4 && h > 1.4) { z.gT = 0; z.gm = z.bas = 0; z.et = 'm'; z.nd = undefined; } return GD; } z.gT = 0; const q = z.gn, g = z.gp ||= V(); g.set(X[q * 3], X[q * 3 + 1], X[q * 3 + 2]); if (M.ty(q) > 2) { normale(g.x, g.y + .75, g.z, n_); if (Math.abs(n_.y) < .7) g.addScaledVector(n_, .38 - Math.min(1, distance(g.x, g.y + .75, g.z))); } }
  const tq = M.ty(z.gn), mur = tq > 2 || ty > 2, g = z.gp, ex = g.x - z.x, ey = g.y - z.y, ez = g.z - z.z, L = Math.hypot(ex, ey, ez), v = (mur ? 1.35 : tq === 2 ? 1.05 : Math.min(2, z.vit)) * (z.all || 1) * F.vit * dt, k = L > 1e-4 ? Math.min(1, v / L) : 1; z.x += ex * k; z.y += ey * k; z.z += ez * k; z.vy = 0; z.ph += v * 4.4 / z.s; if (L < v + .03) { z.nd = z.gn; z.gn = -1; }
  z.bas = tq === 2 || ty === 2 ? 1 : 0; z.et = mur && !z.bas ? 'g' : 'm'; let but = Math.atan2(ex, ez); if (mur) { normale(z.x, z.y + .75, z.z, n_); if (Math.hypot(n_.x, n_.z) > .3) but = Math.atan2(-n_.x, -n_.z); else if (Math.hypot(ex, ez) < .05) but = z.yaw; } const e = Math.atan2(Math.sin(but - z.yaw), Math.cos(but - z.yaw)); z.yaw += clamp(e, -6 * dt, 6 * dt); if (Math.random() < dt * .3) crier(z, 'rale'); return GD;
}
/** un zombie qui ne bouge plus repart d'ailleurs, sans que personne ne le voie */
function coince(z, dt) { z.blT = (z.blT || 0) + dt; if (z.blT < 2.4) return; z.blT = 0; const m = Math.hypot(z.x - (z.blx ?? 1e9), z.z - (z.blz ?? 1e9)); z.blx = z.x; z.blz = z.z; if (m > .5) { z.bl = 0; return; } if (++z.bl < 3) return; z.bl = 0; const J = joueurs(G.lieu); if (vu(J, z.x, z.y + 1.2, z.z)) return; const i = place(J); if (i >= 0) { z.x = CM.P[i * 3]; z.y = CM.P[i * 3 + 1]; z.z = CM.P[i * 3 + 2]; z.nd = undefined; z.w = null; } }
/** une case où l'on tient debout, à bonne distance de marche, cachée si possible */
function place(J) { let b = -1, s0 = -1e9; for (let e = 0; e < 26; e++) { const i = pif(CM.sols), d = A1.d[i] / 20; if (d > 3000 ? e < 18 : d < 9 || d > 36) continue; const x = CM.P[i * 3], y = CM.P[i * 3 + 1], z = CM.P[i * 3 + 2]; let p = 99; for (const j of J) p = Math.min(p, Math.hypot(j.p.x - x, j.p.z - z)); if (p < 7) continue; const s = (vu(J, x, y + 1.2, z) ? -14 : 0) - Math.abs((d > 3000 ? p : d) - 15) + Math.random() * 5; if (s > s0) { s0 = s; b = i; } } return b; }
/** l'hôte fait entrer un mort ; rend null si personne n'est encore là */
export function entrer(type) {
  const J = joueurs(G.lieu); if (!J.length || !CM) return null; if (!type && Math.random() < .2) { const q = eclore(); if (q) return q; } const av = lieu.v; aller(G.lieu); P.zoneH = G.lieu; const M = CM; let i = -1, o = { et: 'l', leve: Math.random() < .5 ? 'levV' : 'levD', lt: 2.6 }, y = '';
  if (G.lieu === 'couloirs' && Math.random() < .45) { const l = (NIVEAUX.couloirs.pts.portes || []).filter(q => J.some(j => Math.hypot(q[0] - j.p.x, q[2] - j.p.z) < 24) && !J.some(j => Math.hypot(q[0] - j.p.x, q[2] - j.p.z) < 7) && !vu(J, q[0], 1.2, q[2])), q = l.length && pif(l); if (q) { i = caseZ(M, q[0], .75, q[2], 3, 1); if (i >= 0) { y = 'porte'; o = { et: 'm' }; } } }
  if (i < 0) { i = place(J); if (i < 0) i = pif(M.sols); if (G.lieu === 'arene') { o = { et: 's' }; } } aller(av);
  const x = M.P[i * 3], h = M.P[i * 3 + 1], z = M.P[i * 3 + 2]; if (y) emettre({ k: 'entree', y, p: [rd(x), rd(h), rd(z)] }); const zn = creerZ(type || hasardType(), x, h, z, al(0, 6), ZJ, o); if (o.et === 'l') zn.cad = 1; return zn;
}
const hasardType = () => { const r = Math.random(); return r < .46 ? 'marcheur' : r < .74 ? 'coureur' : r < .88 ? 'grimpeur' : 'blinde'; };
/** une cuve du laboratoire éclate : le cobaye en sort. Rend le zombie, ou null s'il n'y a plus de cuve pleine près d'ici */
export function eclore() { if (G.lieu !== 'complexe' || !CM) return null; const J = joueurs('complexe'), C = NIVEAUX.complexe.pts.cuves, l = C.map((c, i) => i).filter(i => C[i][3] && !(G.cuv ||= {})[i] && J.some(j => { const d = Math.hypot(C[i][0] - j.p.x, C[i][1] - j.p.z); return d > 3 && d < 22; })); if (!l.length) return null; const i = pif(l), [x, z] = C[i]; G.cuv[i] = 1; const j = J.reduce((a, b) => Math.hypot(b.p.x - x, b.p.z - z) < Math.hypot(a.p.x - x, a.p.z - z) ? b : a), a = Math.atan2(j.p.x - x, j.p.z - z), k = caseZ(CM, x + Math.sin(a) * 1.1, .75, z + Math.cos(a) * 1.1, 3, 1); if (k < 0) return null; P.zoneH = 'complexe'; emettre({ k: 'entree', y: 'cuve', i, p: [rd(x), 1.2, rd(z)] }); return creerZ('cobaye', CM.P[k * 3], CM.P[k * 3 + 1], CM.P[k * 3 + 2], a, ZJ, { et: 'l', leve: 'levV', lt: 2.2 }); }
/** chez tout le monde : ce qu'on voit et ce qu'on entend */
export function msgSurvie(m) { if (m.k !== 'entree') return false; const p = V(...m.p); if (P.zone !== G.lieu) return true; if (m.y === 'porte') { Son.jouer('porte', p); } else if (m.y === 'cuve') { briserCuve(m.i); Son.jouer('verre', p); Son.jouer('coupure', p); fumee(p, 9, '#4dff9a', .25, 1.1, 1.3, .6, .5); if (p.distanceTo(P.tete.p) < 14) message('Une cuve vient d\'éclater !', 2.5); } return true; }
/* ================= la table des sérums et des munitions ================= */
let TAB = null, tabP = null; export const FT = []; /* fioles : [groupe, décalage de côté, vers l'avant] */
async function batirTable() { if (tabP) return tabP; return tabP = (async () => { const [t, l, m] = await Promise.all([objet('tablebois'), objet('lanterne'), objet('munitions')]); TAB = new T.Group(); for (const x of [-.58, .58]) { const g = monter(t); g.position.x = x; TAB.add(g); } const f = monter(l); f.position.set(-1.02, .8, -.12); TAB.add(f); const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,214,140,.9)'); g.addColorStop(.35, 'rgba(255,170,70,.28)'); g.addColorStop(1, 'rgba(255,150,50,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); s.position.set(-1.02, 1.05, -.1); s.scale.setScalar(1.5); TAB.add(s); [[0, 0, 0, .2], [.13, 0, .1, 1.4], [.02, .18, .03, .7]].forEach(([a, b, d, r]) => { const q = monter(m); q.position.set(.98 + a, .8 + b, -.1 + d); q.rotation.y = r; q.scale.setScalar(1.25); TAB.add(q); }); TAB.visible = false; S.add(TAB); })(); }
const munP = V(); export const munitions = () => munP, poserMunitions = (x, y, z) => munP.set(x, y, z);
function poserTable([x, y, z, a], zo) { const av = lieu.v; aller(zo); if (zo === 'arene') { let t = 0; for (let i = 0; i < 30; i++) { const d = distance(x, y + 1 - t, z); if (d < .03) break; t += Math.max(.03, d * .9); } y = y + 1 - t; } aller(av); TAB.position.set(x, y, z); TAB.rotation.y = a; const c = Math.cos(a), s = Math.sin(a), pose = (g, u, v, h) => { g.position.set(x + u * c + v * s, y + h, z - u * s + v * c); g.rotation.y = a; }; for (const [g, u, v] of FT) pose(g, u, v, .8); munP.set(x + 1.05 * c, y + .9, z - 1.05 * s); }
/* ================= chaque image ================= */
let BR = { nuit: 0, brume: 0 }, actif = 0;
export function majSurvie(dt) {
  const ici = enCarte() && P.zone === G.lieu && G.lieu !== 'jungle', tb = ici && !!LIEUX[G.lieu].table; if (TAB) TAB.visible = tb; for (const f of FT) f[0].visible = tb;
  if (!ici) { if (actif) { actif = P.lampe = 0; lampePoche(0, V(), V(), 0); lampePoche(1, V(), V(), 0); panne(0, 0, 0, 0); const q = NIVEAUX[G.lieu]; if (q?.fog && G.lieu !== 'bac') q.fog.density = q.meta.brume[1]; } return; } actif = 1; const q = NIVEAUX[P.zone]; if (!q) return;
  /* lampes de poche : la mienne et celle de l'ami le plus proche */
  d_.set(0, -.06, -1).applyQuaternion(P.tete.q); lampePoche(0, P.tete.p, d_, P.lampe && !P.vue ? 3.1 : 0); let b = null, m = 1e9; for (const a of autres.values()) if (a.lampe && memeLieu(a.zone) && !a.absent) { const e = a.tete.p.distanceTo(P.tete.p); if (e < m) { m = e; b = a; } } if (b) lampePoche(1, b.tete.p, d_.set(0, -.06, -1).applyQuaternion(b.tete.q), 3.1); else lampePoche(1, P.tete.p, d_, 0);
  /* vagues spéciales : plus de courant, ou une brume épaisse */
  const k = 1 - Math.exp(-dt * 1.6); BR.nuit += ((G.mod === 'nuit' ? 1 : 0) - BR.nuit) * k; BR.brume += ((G.mod === 'brume' ? 1 : 0) - BR.brume) * k; const n = BR.nuit > .02 ? BR.nuit < .9 && G.mod === 'nuit' && Math.random() < .3 ? .2 : BR.nuit : 0; if (G.ph !== 'c11') panne(P.tete.p.x, P.tete.p.z, 400, n * .96); /* le chapitre 11 règle lui-même la lumière */ if (q.fog && G.lieu !== 'bac') q.fog.density = q.meta.brume[1] * (1 + 2.4 * BR.brume) + .05 * BR.brume;
}
/** lumière du lieu à l'endroit d'un corps, par rapport à celle où se tient le joueur */
const lz = [1, 1, 1, 0]; export function lumiereZ(x, z) { const q = NIVEAUX[P.zone]; if (!q || P.zone === 'planque' && x > PORTE.x) { lz[0] = lz[1] = lz[2] = 1; lz[3] = 0; return lz; } const f = c => { const m = Math.max(c.r, c.g, c.b, .02), k = (2.9 * m + .12) / m; return [c.r * k, c.g * k, c.b * k]; }, a = f(q.lumiere(P.tete.p.x, P.tete.p.z)), b = f(q.lumiere(x, z)); for (let i = 0; i < 3; i++) lz[i] = clamp((b[i] + .02) / (a[i] + .02), .05, 9); lz[3] = 1; return lz; }
