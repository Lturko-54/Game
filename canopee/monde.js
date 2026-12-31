// Hard Monkey — décor, collisions et lumière précalculée
import * as T from './lib/three.module.js';
import { mergeGeometries } from './lib/BufferGeometryUtils.js';
import { tex, objet } from './charge.js';
import { CREUX, SENS, PROFOND, creux, CREUSER } from './relief.js';
import { Singe, VARIANTES, tordre } from './persos.js';
import { lueurs, airForet, semence, sort } from './foret.js';
import { batirCamp } from './camp.js';
import { batirPorte } from './porte.js';

let graine = 11;
/** repart d'un hasard connu ; rend l'ancien : une carte construite plus tard est la même chez tout le monde */ export const graineA = n => { const a = graine; graine = n; return a; };
export const alea = () => (graine = (graine * 16807) % 2147483647) / 2147483647;
export const entre = (a, b) => a + (b - a) * alea();
const V = (x, y, z) => new T.Vector3(x, y, z);
const lin = h => new T.Color(h);
const clamp = T.MathUtils.clamp, liss = T.MathUtils.smoothstep;

/* ---------- bruit et relief ---------- */
const hh = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export function bruit(x, y) {
  const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  return (hh(i, j) * (1 - u) + hh(i + 1, j) * u) * (1 - v) + (hh(i, j + 1) * (1 - u) + hh(i + 1, j + 1) * u) * v;
}
export const ETANG = { x: 33, z: 3, r: 7, y: -.45 };
export function sol(x, z) {
  const r = Math.hypot(x, z);
  let h = (bruit(x * .09 + 5, z * .09) - .5) * 2.2 + (bruit(x * .35, z * .35) - .5) * .3;
  h *= liss(r, 5, 14) * (1 - .85 * liss(-z, 24, 30) * (1 - liss(Math.abs(x), 9, 13)));
  const e = Math.hypot(x - ETANG.x, z - ETANG.z); h = T.MathUtils.lerp(h, -4.4, 1 - liss(e, 2.2, 9));
  if (r > 46) h += Math.min(17, Math.pow(r - 46, 1.45) * 1.15) * (.75 + .5 * bruit(x * .16, z * .16));
  return h;
}

/** sol de l'arène : cuvette aux bords relevés */
export function solA(x, z) { const r = Math.hypot(x, z); let h = (bruit(x * .12 + 40, z * .12) - .5) * 1.4 + (bruit(x * .4, z * .4 + 9) - .5) * .25; h *= liss(r, 3, 9); if (r > 21) h += Math.min(16, Math.pow(r - 21, 1.5) * .9); return h; }

/** la forêt du crash (chapitre 7) : une rivière qui serpente du nord au sud, la tranchée creusée par l'hélico, des falaises autour */
export const RIV = { y: -.6, x: z => 7 + 4.2 * Math.sin(z * .11 + .6) + 1.2 * Math.sin(z * .27), l: z => 3.3 + .5 * Math.sin(z * .2 + 1) }, TRAN = { ax: -28, az: -16, bx: -12.2, bz: -1.4 };
export function solE(x, z) {
  let h = (bruit(x * .1 + 80, z * .1 + 13) - .5) * 1.7 + (bruit(x * .42 + 3, z * .42) - .5) * .26; h *= .3 + .7 * liss(Math.hypot(x + 11, z), 3.5, 11) * liss(Math.hypot(x - 20, z - .8), 2, 7);
  { const ux = TRAN.bx - TRAN.ax, uz = TRAN.bz - TRAN.az, t = clamp(((x - TRAN.ax) * ux + (z - TRAN.az) * uz) / (ux * ux + uz * uz), 0, 1), d = Math.hypot(x - TRAN.ax - ux * t, z - TRAN.az - uz * t), w = d + (bruit(x * .8, z * .8) - .5) * .7; const f = 1 - .85 * liss(t, .55, .84); h += (-.6 * (1 - liss(w, .5, 2.1)) + .38 * Math.exp(-((w - 2.6) ** 2) / .5)) * f; }
  { const d = Math.abs(x - RIV.x(z)), w = RIV.l(z); h = T.MathUtils.lerp(Math.max(h, -.22 + .1 * bruit(x * .7, z * .7)), h, liss(d, w + 2, w + 6)); h = T.MathUtils.lerp(h, -2.8 + .35 * bruit(x * .5, z * .5), 1 - liss(d, w * .5, w + 1.8)); }
  return h + falE(x, z);
}
/** hauteur des falaises qui ferment la forêt du crash ; loinE : de combien de mètres on est sorti */
export const falE = (x, z) => { const e = Math.hypot(x / 32, z / 25); return e > 1 ? Math.min(17, Math.pow((e - 1) * 27, 1.5) * .9) : 0; }, loinE = (x, z) => (Math.hypot(x / 32, z / 25) - 1.06) * 26;

/* ---------- collisions : formes simples rangées dans une grille ---------- */
/** la salle de vote et la sandbox sont le même endroit : on passe de l'une à l'autre à pied, par la porte battante. Les collisions sont communes ;
 *  le nom de la zone ('planque' ou 'bac') dit seulement quelles règles valent de ce côté de la porte */
export const PORTE = { x: -12.05, z: 12.85, l: 1.15, h: 2.45 }, lieuDe = z => z === 'bac' || z === 'bloc' ? 'planque' : z, PLA = new Map();
/** la salle d'opération, derrière le mur sud de la sandbox : sa porte (x, z, demi-largeur) et son emprise */
export const BLOC = { tx: -17.6, ty: .78, tz: 25.7, tl: .58, tp: 1.35, x: -13.85, z: 21.16, l: 1.0, x0: -20.9, x1: -12.45, z1: 29.6 }, dansBloc = (x, z) => z > BLOC.z && z < BLOC.z1 + .3 && x > BLOC.x0 - .3 && x < BLOC.x1 + .3;
const C = 4, LIEUX = { jungle: new Map(), labo: new Map(), arene: new Map(), epave: new Map(), planque: PLA, bac: PLA, bloc: PLA }, FOND = { jungle: 1, labo: 2, arene: 3, epave: 5 }, SOLS = { 1: sol, 3: solA, 5: solE }; let cases = LIEUX.jungle, fond = 0, gri = null; export const lieu = { v: 'salon' }; export const aller = v => { lieu.v = v; fond = v === 'salon' ? 0 : FOND[v] || 4; if (LIEUX[v]) cases = LIEUX[v]; gri = cases.gri || null; }, ouvrirLieu = v => LIEUX[v] ||= new Map();
function ranger(p, x, z, r) {
  for (let i = Math.floor((x - r) / C); i <= Math.floor((x + r) / C); i++) for (let j = Math.floor((z - r) / C); j <= Math.floor((z + r) / C); j++) {
    const k = i * 1000 + j; (cases.get(k) || cases.set(k, []).get(k)).push(p);
  } return p;
}
export const cyl = (x, z, r, y0, y1, o = {}) => ranger({ t: 0, x, z, r, y0, y1, ...o }, x, z, r + 1.2);
export const boite = (x, y, z, hx, hy, hz, a = 0, o = {}) => ranger({ t: 1, x, y, z, hx, hy, hz, c: Math.cos(a), s: Math.sin(a), ...o }, x, z, Math.hypot(hx, hz) + 1.2);
/** branche : capsule entre deux points */
export const capsule = (a, b, r, o = {}) => ranger({ t: 3, a, b, r, ...o }, (a.x + b.x) / 2, (a.z + b.z) / 2, Math.hypot(b.x - a.x, b.z - a.z) / 2 + r + 1.2);
export const formes = z => LIEUX[z];
/** grille de distances (rochers sculptés) : { d: Int8Array, n, o, h, q, H, env } ; env = 1 : la pesanteur est retournée, (x, y, z) se lit en (x, H - y, -z) */
function lireGrille(x, y, z) {
  const g = gri; if (g.env) { y = g.H - y; z = -z; } const [nx, ny, nz] = g.n; let u = (x - g.o[0]) / g.h, v = (y - g.o[1]) / g.h, w = (z - g.o[2]) / g.h; if (u < 0 || v < 0 || w < 0 || u >= nx - 1 || v >= ny - 1 || w >= nz - 1) return 2.5;
  const i = u | 0, j = v | 0, k = w | 0, d = g.d, B = ny * nz, a = i * B + j * nz + k; u -= i; v -= j; w -= k; const w1 = 1 - w, v1 = 1 - v;
  return (((d[a] * w1 + d[a + 1] * w) * v1 + (d[a + nz] * w1 + d[a + nz + 1] * w) * v) * (1 - u) + ((d[a + B] * w1 + d[a + B + 1] * w) * v1 + (d[a + B + nz] * w1 + d[a + B + nz + 1] * w) * v) * u) * g.q;
}
/** la pesanteur se retourne : toutes les formes du lieu changent de sens, d'un coup */
export function retourner(v, env) { const D = LIEUX[v], g = D.gri; if (!!g.env === !!env) return; const L = new Map(), av = lieu.v, vu = new Set(), H = g.H; if (D.autre) { LIEUX[v] = D.autre; } else { for (const l of D.values()) for (const p of l) vu.add(p); LIEUX[v] = L; L.gri = { ...g, env: env ? 1 : 0 }; L.autre = D; D.autre = L; aller(v); for (const p of vu) { const q = { ...p }; if (p.t === 0) Object.assign(q, { z: -p.z, y0: H - p.y1, y1: H - p.y0 }); else if (p.t === 1) Object.assign(q, { y: H - p.y, z: -p.z, s: -p.s }); else if (p.t === 3) Object.assign(q, { a: { x: p.a.x, y: H - p.a.y, z: -p.a.z }, b: { x: p.b.x, y: H - p.b.y, z: -p.b.z } }); else if (p.t === 4) Object.assign(q, { y: H - p.y, z: -p.z }); p.env = q; q.env = p; ranger(q, q.t === 3 ? (q.a.x + q.b.x) / 2 : q.x, q.t === 3 ? (q.a.z + q.b.z) / 2 : q.z, (q.t === 0 || q.t === 4 ? q.r : q.t === 1 ? Math.hypot(q.hx, q.hz) : Math.hypot(q.b.x - q.a.x, q.b.z - q.a.z) / 2 + q.r) + 1.2); } } aller(av); }
export const boule = (x, y, z, r, k = 1, o = {}) => ranger({ t: 4, x, y, z, r, k, ...o }, x, z, r + 1.2);
const ombre = (x, y, z, r) => ranger({ t: 2, x, y, z, r }, x, z, r);
function dist(p, x, y, z) {
  if (p.t === 0) {
    const a = Math.hypot(x - p.x, z - p.z) - p.r, b = Math.abs(y - (p.y0 + p.y1) / 2) - (p.y1 - p.y0) / 2;
    return Math.min(Math.max(a, b), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0));
  }
  if (p.t === 3) { const { a, b } = p, ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z, t = Math.max(0, Math.min(1, ((x - a.x) * ux + (y - a.y) * uy + (z - a.z) * uz) / (ux * ux + uy * uy + uz * uz))); return Math.hypot(x - a.x - ux * t, y - a.y - uy * t, z - a.z - uz * t) - p.r * (p.f ? 1 - p.f * t : 1); }
  if (p.t === 4) { const e = Math.hypot(x - p.x, (y - p.y) / p.k, z - p.z), n = Math.hypot(x - p.x, (y - p.y) / (p.k * p.k), z - p.z) || 1; return e * (e - p.r) / n; }
  const dx = x - p.x, dz = z - p.z, u = dx * p.c - dz * p.s, w = dx * p.s + dz * p.c;
  const a = Math.abs(u) - p.hx, b = Math.abs(y - p.y) - p.hy, c = Math.abs(w) - p.hz;
  return Math.min(Math.max(a, b, c), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(c, 0));
}
/** reel : les vrais murs { L, x, z, nx, nz } et meubles { inv, m, a, b } vus par le casque ; trous : là où un mur est percé */
/** plein : on mesure aussi les vrais murs et les vrais meubles (pour préparer la carte de marche et poser des choses) ; poses : ce que le jeu y a posé */
export const salon = { murs: false, hx: 3.4, hz: 3, reel: [], trous: null, plein: 0, poses: [] }, _l = new T.Vector3(), _pr = new T.Vector3();
function pieceReelle(x, y, z, r, d, o, dos = .35) {
  for (const q of salon.reel) {
    if (q.L) { const dx = x - q.x, dz = z - q.z, k = dx * q.nx + dz * q.nz; if (k < d && k > -dos && Math.abs(dx * q.nz - dz * q.nx) < q.L / 2 + .1 && !(y < 2.2 && salon.trous?.some(t => Math.hypot(t.x - x, t.z - z) < 1))) { d = Math.max(k, r - .06); o.set(q.nx, 0, q.nz); } continue; }
    _l.set(x, y, z).applyMatrix4(q.inv); const { a, b } = q, X = _l.x < (a.x + b.x) / 2 ? a.x - _l.x : _l.x - b.x, Y = _l.y < (a.y + b.y) / 2 ? a.y - _l.y : _l.y - b.y, Z = _l.z < (a.z + b.z) / 2 ? a.z - _l.z : _l.z - b.z, m = Math.max(X, Y, Z), k = m > 0 ? Math.hypot(Math.max(X, 0), Math.max(Y, 0), Math.max(Z, 0)) : Math.max(m, r - .04); /* dedans : on ressort doucement */ if (k >= d) continue; d = k;
    const sx = _l.x < (a.x + b.x) / 2 ? -1 : 1, sy = _l.y < (a.y + b.y) / 2 ? -1 : 1, sz = _l.z < (a.z + b.z) / 2 ? -1 : 1; if (m > 0) o.set(Math.max(X, 0) * sx, Math.max(Y, 0) * sy, Math.max(Z, 0) * sz); else o.set(X === m ? sx : 0, X !== m && Y === m ? sy : 0, X !== m && Y !== m ? sz : 0); o.transformDirection(q.m);
  } return d;
}
/** distance au solide le plus proche ; genre 'prise' inclut lianes et échelles */
export function distance(x, y, z, prise = false) {
  if (!fond) {
    let d = y; if (salon.murs) d = Math.min(d, salon.hx - Math.abs(x), salon.hz - Math.abs(z)); else if (salon.plein) { d = pieceReelle(x, y, z, .06, d, _pr, 1.5); for (const q of salon.poses) d = Math.min(d, Math.max(Math.hypot(x - q.x, z - q.z) - q.r, y - q.h)); } return d;
  }
  let d = gri ? lireGrille(x, y, z) : fond === 4 ? 9 : fond === 2 ? Math.min(y, 3.1 - y) : (y - SOLS[fond](x, z)) * .85; if (prise && !gri) d = 9;
  const l = cases.get(Math.floor(x / C) * 1000 + Math.floor(z / C));
  if (l) for (const p of l) if (p.t !== 2 && !p.off && (prise ? !p.sol && !p.gl : !p.liane)) d = Math.min(d, dist(p, x, y, z));
  return d;
}
/** ce qu'on touche là glisse-t-il ? (le mur d'escalade : on ne tient que sur ses prises, ou debout dessus) */
export function glissant(x, y, z) { let d = .16, m = null; const l = cases.get(Math.floor(x / C) * 1000 + Math.floor(z / C)); if (l) for (const p of l) if (p.t !== 2 && !p.off && !p.liane) { const q = dist(p, x, y, z) - (p.pr ? .05 : 0); if (q < d) { d = q; m = p; } } return !!m?.gl; }
/** la prise d'escalade la plus proche, en mètres */
export function presPrise(x, y, z) { let d = 9; const l = cases.get(Math.floor(x / C) * 1000 + Math.floor(z / C)); if (l) for (const p of l) if (p.pr) d = Math.min(d, dist(p, x, y, z)); return d; }
/** contact rapide pour les corps mous : distance et normale en un passage */
export const LEGER = /OculusBrowser|Quest/.test(navigator.userAgent); export function contact(x, y, z, r, o) {
  if (!fond) { let d = y; o.set(0, 1, 0); if (salon.murs) { const a = salon.hx - Math.abs(x), b = salon.hz - Math.abs(z); if (a < d) { d = a; o.set(-Math.sign(x), 0, 0); } if (b < d) { d = b; o.set(0, 0, -Math.sign(z)); } } else if (salon.reel.length) d = pieceReelle(x, y, z, r, d, o); return d; }
  let d, m = null; if (gri) { d = lireGrille(x, y, z); if (d < r) o.set(lireGrille(x + .06, y, z) - lireGrille(x - .06, y, z), lireGrille(x, y + .06, z) - lireGrille(x, y - .06, z), lireGrille(x, y, z + .06) - lireGrille(x, y, z - .06)).normalize(); else o.set(0, 1, 0); } else if (fond === 4) { d = 9; o.set(0, 1, 0); } else if (fond === 2) { d = y; o.set(0, 1, 0); if (3.1 - y < d) { d = 3.1 - y; o.set(0, -1, 0); } } else { d = (y - SOLS[fond](x, z)) * .9; o.set(0, 1, 0); }
  const l = cases.get(Math.floor(x / C) * 1000 + Math.floor(z / C)); if (l) for (const p of l) if (p.t !== 2 && !p.off && !p.liane) { const q = dist(p, x, y, z); if (q < d) { d = q; m = p; } }
  if (m && d < r) o.set(dist(m, x + e, y, z) - dist(m, x - e, y, z), dist(m, x, y + e, z) - dist(m, x, y - e, z), dist(m, x, y, z + e) - dist(m, x, y, z - e)).normalize(); return d;
}
const e = .02;
export function normale(x, y, z, o = V()) {
  return o.set(distance(x + e, y, z) - distance(x - e, y, z), distance(x, y + e, z) - distance(x, y - e, z), distance(x, y, z + e) - distance(x, y, z - e)).normalize();
}
const _n = V();
/** pousse une sphère hors du décor ; renvoie la normale la plus verticale touchée (0 si rien) */
export function pousser(p, r) {
  let haut = 0, touche = false;
  for (let i = 0; i < 3; i++) { const d = distance(p.x, p.y, p.z); if (d >= r) break; normale(p.x, p.y, p.z, _n); p.addScaledVector(_n, r - d); haut = Math.max(haut, _n.y); touche = true; }
  return touche ? Math.max(haut, .001) : 0;
}
export function rayon(o, d, max) { let t = .05; for (let i = 0; i < 90 && t < max; i++) { const x = o.x + d.x * t, z = o.z + d.z * t, q = distance(x, o.y + d.y * t, z); if (q < .02) return t; /* ce qui se trouve dans la case d'à côté n'est pas compté ici : on n'avance jamais plus loin */ let s = q; if (q > 1.2 && fond) { const u = x / C - Math.floor(x / C), w = z / C - Math.floor(z / C); s = Math.min(q, 1.2 + C * Math.min(u, 1 - u, w, 1 - w)); } t += Math.max(.03, s * .9); } return max; }
/** hauteur de marche sous un point (plateformes comprises) */
export function appui(x, y, z) { let t = 0; for (let i = 0; i < 40 && t < 20; i++) { const d = distance(x, y - t, z); if (d < .03) break; t += Math.max(.04, d * .95); } return y - t; }

/* ---------- textures dessinées ---------- */
function toile(n, f) {
  const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); f(x, n);
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
const halo = () => toile(64, (x) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });

/* ---------- construction ---------- */
/** tube organique : anneaux [x,y,z,rx,rz], couleur par sommet via f(i,k) */
export function tube(an, seg, coul, { bosse = 0, bouts = true, uv = 1, coulBout } = {}) {
  const p = [], c = [], t = [], ix = [], q = V(), col = new T.Color();
  an.forEach((a, i) => { for (let k = 0; k <= seg; k++) { const w = k / seg * Math.PI * 2, b = 1 + bosse * (bruit(k % seg * 1.7 + a[0], a[1] * 5 + i * .7) - .5); p.push(a[0] + Math.cos(w) * a[3] * b, a[1], a[2] + Math.sin(w) * a[4] * b); col.copy(typeof coul === 'function' ? coul(i, k / seg, a) : coul); c.push(col.r, col.g, col.b); t.push(k / seg * uv * 2, a[1] * uv * .5); } });
  const m = seg + 1; for (let i = 0; i < an.length - 1; i++) for (let k = 0; k < seg; k++) { const a = i * m + k, b = a + m; ix.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new T.BufferGeometry(), S = () => { g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(t, 2)); g.setIndex(ix); };
  if (bouts) [0, an.length - 1].forEach((i, s) => { const a = an[i], o = p.length / 3; col.copy(coulBout || (typeof coul === 'function' ? coul(i, 0, a) : coul)); for (let k = 0; k <= seg; k++) { const w = k / seg * Math.PI * 2; p.push(a[0] + Math.cos(w) * a[3], a[1], a[2] + Math.sin(w) * a[4]); c.push(col.r, col.g, col.b); t.push(0, 0); } p.push(a[0], a[1], a[2]); c.push(col.r, col.g, col.b); t.push(0, 0); for (let k = 0; k < seg; k++) s ? ix.push(o + k, o + seg + 1, o + k + 1) : ix.push(o + k, o + k + 1, o + seg + 1); });
  S(); g.computeVertexNormals();
  const n = g.attributes.normal; for (let i = 0; i < an.length; i++) { const a = i * m, b = a + seg; q.set(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, q.x, q.y, q.z); n.setXYZ(b, q.x, q.y, q.z); }
  return g;
}
export const AUBE = { value: 0 };
export const LUNE = V(.42, .72, .38).normalize();
const uL = { value: LUNE }; let FEUX = null; /** lumières qui changent : [x, y, z, portée] et couleur, ajoutées à la lumière précalculée */ export const feux = n => ({ p: { value: Array.from({ length: n }, () => new T.Vector4(0, -99, 0, .01)) }, c: { value: Array.from({ length: n }, () => new T.Color(0)) }, n }); let CLIP = null; export const clips = () => ({ on: { value: 0 }, m: { value: Array.from({ length: 5 }, () => new T.Vector4(0, 0, 0, 9)) }, k: { value: 1 } });
/** lumière précalculée par sommet + relief et reflets d'une photo */
function matDecor(map, nor, o = {}) {
  const m = new T.MeshBasicMaterial({ map, vertexColors: true, alphaTest: o.alpha || 0, side: o.side || T.FrontSide }); const cl = CLIP, fx = FEUX; m.onBeforeCompile = s => { if (fx) { s.uniforms.uFp = fx.p; s.uniforms.uFc = fx.c; } s.uniforms.uMo = cl.on; s.uniforms.uMu = cl.m; s.uniforms.uK = cl.k; s.uniforms.uN = { value: nor }; s.uniforms.uL = uL; if (o.creux) { s.uniforms.hau = { value: TEX[o.creux + '_h'] }; s.uniforms.uRe = PROFOND; } if (o.temps) s.uniforms.uT = o.temps; if (o.map2) { s.uniforms.uM2 = { value: o.map2 }; s.uniforms.uN2 = { value: o.nor2 }; s.uniforms.uM3 = { value: o.map3 }; s.uniforms.uN3 = { value: o.nor3 }; }
    s.vertexShader = `varying vec3 vP,vNo;${o.map2 ? 'attribute vec2 mel;varying vec2 vM;' : ''}${o.temps ? 'uniform float uT;' : ''}\n` + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
${o.map2 ? 'vM=mel;' : ''}mat4 mI=mat4(1.);\n#ifdef USE_INSTANCING\nmI=instanceMatrix;\n#endif\n${o.temps ? 'vec3 ip=mI[3].xyz;float vv=sin(uT*1.3+ip.x*.6+position.x)+.6*sin(uT*2.7+ip.z+position.y*2.);transformed.xz+=vv*' + o.amp + '*max(0.,position.y+' + (o.base || '0.') + ');' : ''}vec4 wp=modelMatrix*mI*vec4(transformed,1.);vP=wp.xyz;vNo=mat3(modelMatrix)*mat3(mI)*normal;`);
    s.fragmentShader = `${o.creux ? `#define CREUX ${CREUX[o.creux].toFixed(4)}\n#define PAS 6\n${CREUSER}\n` : ''}varying vec3 vP,vNo;uniform float uMo,uK;uniform vec4 uMu[5];uniform sampler2D uN;uniform vec3 uL;${fx ? `uniform vec4 uFp[${fx.n}];uniform vec3 uFc[${fx.n}];` : ''}${o.map2 ? 'uniform sampler2D uM2,uN2,uM3,uN3;varying vec2 vM;' : ''}\n` + s.fragmentShader.replace('#include <map_fragment>', `if(uMo>.5){bool ok=false;for(int i=0;i<5;i++)ok=ok||dot(vP.xz,uMu[i].xz)+uMu[i].w<0.;if(!ok)discard;}vec2 uq=vMapUv,t1=dFdx(vMapUv),t2=dFdy(vMapUv);float cav=1.;vec3 N0=normalize(vNo);${o.side ? 'if(!gl_FrontFacing)N0=-N0;' : ''}${o.creux ? `fouiller(vP,N0,normalize(cameraPosition-vP),vMapUv,t1,t2,${o.map2 ? '(1.-vM.x)*(1.-vM.y)' : '1.'},uq,cav);` : ''}vec4 te=textureGrad(map,uq,t1,t2);te.rgb*=cav;vec3 nt=textureGrad(uN,uq,t1,t2).xyz;${o.creux && SENS[o.creux] ? `nt.xy=(nt.xy-.5)*${SENS[o.creux]}+.5;` : ''}
${o.fin ? `{float lo=distance(cameraPosition,vP);if(lo<9.){vec2 px=vec2(1.6)/vec2(textureSize(uN,0));float cu=textureGrad(uN,uq+vec2(px.x,0.),t1,t2).x-textureGrad(uN,uq-vec2(px.x,0.),t1,t2).x+(textureGrad(uN,uq+vec2(0.,px.y),t1,t2).y-textureGrad(uN,uq-vec2(0.,px.y),t1,t2).y)*${o.fin};te.rgb*=mix(1.,clamp(1.+cu*1.5,.35,1.5),smoothstep(9.,5.,lo));}}` : ''}${o.map2 ? `float gr=te.g;te.rgb*=.55+1.5*texture2D(map,vMapUv*.13).g;vec3 b=textureGrad(uM2,uq*1.1,t1*1.1,t2*1.1).rgb;float k=smoothstep(.35,.65,vM.x+(b.g-gr)*.8);te.rgb=mix(te.rgb,b,k);nt=mix(nt,textureGrad(uN2,uq*1.1,t1*1.1,t2*1.1).xyz,k);if(vM.y>.01){vec2 q=abs(vNo.x)>abs(vNo.z)?vP.zy:vP.xy;vec3 c=texture2D(uM3,q*.16).rgb*vec3(.42,.47,.36);te.rgb=mix(te.rgb,c,smoothstep(.2,.7,vM.y));nt=mix(nt,texture2D(uN3,q*.16).xyz,smoothstep(.2,.7,vM.y));}` : ''}
diffuseColor*=te;nt=nt*2.-1.;vec3 p1=dFdx(vP),p2=dFdy(vP);vec3 q1=cross(p2,N0),q2=cross(N0,p1);vec3 Tg=q1*t1.x+q2*t2.x,Bg=q1*t1.y+q2*t2.y;float iv=inversesqrt(max(max(dot(Tg,Tg),dot(Bg,Bg)),1e-12));vec3 N1=normalize(Tg*iv*nt.x*${o.f || '1.4'}+Bg*iv*nt.y*${o.f || '1.4'}+N0*max(nt.z,.3));
vec3 Ve=normalize(cameraPosition-vP);float a0=max(0.,dot(N0,uL))*.7+.3+.2*N0.y,a1=max(0.,dot(N1,uL))*.7+.3+.2*N1.y;float rel=clamp((a1+.12)/(a0+.12),.25,2.4)*(.62+.38*max(0.,dot(N1,Ve))/max(.25,dot(N0,Ve)));`).replace('#include <color_fragment>', `${fx ? `vec3 dy=vec3(0.);for(int i=0;i<${fx.n};i++){vec3 q=uFp[i].xyz-vP;float d2=dot(q,q),R=uFp[i].w;if(d2<R*R){float d=sqrt(d2)+.01,k=1.-d/R;dy+=uFc[i]*k*k*max(.14,dot(N1,q/d)*.85+.15)*3./(1.+d2*.12);}}dy*=diffuseColor.rgb*1.7;` : ''}vec3 lum=vColor.rgb;diffuseColor.rgb*=vColor.rgb;diffuseColor.rgb*=rel;float sp=pow(max(0.,dot(N1,normalize(uL+Ve))),36.);diffuseColor.rgb+=lum*sp*${o.brille || '.22'};${fx ? 'diffuseColor.rgb+=dy;' : ''}${o.jour ? '/* la lune à travers les feuilles */float cj=max(0.,dot(-Ve,uL));diffuseColor.rgb+=te.rgb*lum*vec3(.75,1.,.45)*(.24+1.1*cj*cj*cj)*' + o.jour + ';' : ''}diffuseColor.rgb*=uK;`); }; m.customProgramCacheKey = () => 'decor' + JSON.stringify([o.f, o.brille, !!o.map2, o.amp, o.base, !!o.side, fx?.n, o.jour, o.creux, o.fin]); return m;
}
const TEINTE = { ecorce: [.25, 2.1], corde: [.35, 1.9], bois: [.22, 1.7], pierre: [.2, 1.9], chaume: [.2, 1.5], beton: [.25, 1.25], falaise: [.15, 1.15], rouille: [.3, .7], sang: [1, 1], betonsol: [.2, 1.2] };

export const OBJETS = {}, TEX = {};
export async function preparer() {
  const n = ['terre', 'chemin', 'ecorce', 'falaise', 'pierre', 'bois', 'chaume', 'beton', 'betonsol', 'rouille'], o = ['fougere', 'calathea', 'anthurium', 'arbuste', 'pachira', 'roc1', 'roc2', 'roc3', 'roc4', 'souche', 'tronc', 'racines', 'caisse', 'cagette', 'lanterne', 'chimie', 'microscope', 'lampe', 'fauteuil', 'soins', 'baril', 'tablebois', 'banc'];
  await Promise.all([...n.map(async k => { [TEX[k], TEX[k + '_n']] = await Promise.all([tex(`t_${k}_d.webp`, true, true), tex(`t_${k}_n.webp`, false, true)]); if (CREUX[k]) TEX[k + '_h'] = await creux(k); }), ...o.map(async k => { OBJETS[k] = await objet(k); }), tex('feuilles.webp').then(t => TEX.feuilles = t), tex('ciel.webp').then(t => { t.wrapS = T.RepeatWrapping; TEX.ciel = t; })]); TEX.feuilles_n = await tex('feuilles_n.webp', false); TEX.corde = TEX.chaume; TEX.corde_n = TEX.chaume_n; TEX.sang = TEX.betonsol; TEX.sang_n = TEX.betonsol_n; TEX.halo = halo();
}
export function atelier(scene, nuit, fx = null) { FEUX = fx;
  const lots = {}, lampes = [], flammes = [], poses = {}, G = new T.Group(), clip = CLIP = clips(); scene.add(G); G.clip = clip;
  const M4 = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), U = V(1, 1, 1);
  function mettre(lot, g, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s = 1) { M4.compose(V(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), typeof s === 'number' ? V(s, s, s) : s); g.applyMatrix4(M4); if (g.index) g = g.toNonIndexed(); (lots[lot] ||= []).push(g); return g; }
  function peindre(g, coul, var_ = .12, ech = 1) { const n = g.attributes.position.count, a = new Float32Array(n * 3), c = lin(coul), p = g.attributes.position; for (let i = 0; i < n; i++) { const k = 1 - var_ + 2 * var_ * bruit(p.getX(i) * 3 * ech + 9, p.getY(i) * 3 * ech + p.getZ(i) * 2 * ech); a[i * 3] = c.r * k; a[i * 3 + 1] = c.g * k; a[i * 3 + 2] = c.b * k; } g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; }
  /** pavé taillé irrégulier, uv à l'échelle du monde */
  function bloc(lot, w, h, d, coul, x, y, z, ry = 0, rx = 0, rz = 0, usure = .05) {
    const g = new T.BoxGeometry(w, h, d, 2, 2, 2).toNonIndexed(), p = g.attributes.position, u = g.attributes.uv, n = g.attributes.normal;
    for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i); u.setXY(i, (Math.abs(n.getX(i)) > .5 ? c : a) * .5 + x, (Math.abs(n.getY(i)) > .5 ? c : b) * .5 + z); const k = usure * (hh(a * 7 + x, b * 5 + c * 3 + z) - .5) * 2, bord = (Math.abs(a) > w * .4) + (Math.abs(b) > h * .4) + (Math.abs(c) > d * .4) > 1 ? 1 - usure * 1.2 : 1; p.setXYZ(i, a * bord + k * .5, b * (bord > .99 ? 1 : 1 - usure * .4), c * bord + k * .5); }
    g.computeVertexNormals(); return mettre(lot, peindre(g, coul, .2), x, y, z, ry, rx, rz);
  }
  const corde = (a, b, r, coul, fl = 0, n = 10, lot = r > .055 ? 'ecorce' : 'corde') => { const pts = []; for (let i = 0; i <= n; i++) { const t = i / n; pts.push(V().lerpVectors(a, b, t).add(V(0, -fl * 4 * t * (1 - t), 0))); } const g = new T.TubeGeometry(new T.CatmullRomCurve3(pts), n * 2, r, r > .055 ? 8 : 5), uu = g.attributes.uv, lo = a.distanceTo(b); for (let i = 0; i < uu.count; i++) uu.setXY(i, uu.getY(i) * Math.max(.12, r * 5), uu.getX(i) * lo * .9); mettre(lot, peindre(g, coul)); };
  const lampe = (x, y, z, c = '#ff9a3c', k = 1.6, r = 9, fl = true) => { const o = { x, y, z, c: lin(c).lerp(lin('#ffd9b0'), .22).multiplyScalar(k), r }; lampes.push(o); if (fl) flammes.push(o); };
  /** pose un objet scanné, éclairé avec le décor */
  function placer(nom, x, y, z, ry = 0, s = 1, rx = 0, rz = 0, dx) { OBJETS[nom].forEach((q, i) => { const k = 'o:' + nom + i; poses[k] ||= q; const g = q.geo.clone(); if (!q.c0) { q.geo.computeBoundingBox(); q.c0 = q.geo.boundingBox.getCenter(V()); } const b = OBJETS[nom][0]; if (dx !== 0) { b.geo.boundingBox || b.geo.computeBoundingBox(); const c = b.geo.boundingBox.getCenter(V()); g.translate(-c.x, 0, -c.z); } const n = g.attributes.position.count; g.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 3).fill(1), 3)); const no = g.attributes.normal, f = new Float32Array(n * 3); for (let j = 0; j < n; j++) { f[j * 3] = no.getX(j); f[j * 3 + 1] = no.getY(j); f[j * 3 + 2] = no.getZ(j); } g.setAttribute('normal', new T.BufferAttribute(f, 3)); mettre(k, g, x, y, z, ry, rx, rz, s); }); }
  function mur(lot, w, h, d, x, y, z, col = '#fff') { const g = new T.BoxGeometry(w, h, d, Math.max(1, Math.round(w / .5)), Math.max(1, Math.round(h / .5)), Math.max(1, Math.round(d / .5))).toNonIndexed(), q = g.attributes.position, u = g.attributes.uv, n = g.attributes.normal; for (let i = 0; i < q.count; i++) u.setXY(i, ((Math.abs(n.getX(i)) > .5 ? q.getZ(i) + z : q.getX(i) + x)) * .4, ((Math.abs(n.getY(i)) > .5 ? q.getZ(i) + z : q.getY(i) + y)) * .4); return mettre(lot, peindre(g, col, .08), x, y, z); }
  const feuillage = [];
  const touffe = (x, y, z, r, c, e = .8, rx = 0, rz = 0, q) => { feuillage.push({ x, y, z, r, c, e, rx, rz, q }); ombre(x, y, z, r * .75); };

  /* ---- lumière précalculée ---- */
  const dansOmbre = (x, y, z) => { if (!nuit) return 1; for (let t = .35; t < 16; t += .62) { const a = x + LUNE.x * t, b = y + LUNE.y * t, c = z + LUNE.z * t, l = cases.get(Math.floor(a / C) * 1000 + Math.floor(c / C)); if (l) for (const p of l) if (p.t === 2 ? (a - p.x) ** 2 + (b - p.y) ** 2 + (c - p.z) ** 2 < p.r * p.r : !p.liane && dist(p, a, b, c) < 0) return p.t === 2 ? .3 : .08; } return 1; };
  const LUM = new T.Color('#a9cdf5').multiplyScalar(nuit ? 1.7 * nuit : 0), CIEL = new T.Color(nuit ? '#46708c' : '#39443f').multiplyScalar(nuit ? .62 * nuit : .5), BAS = new T.Color(nuit ? '#24352c' : '#20261f').multiplyScalar(.6), nn = V();
  function eclairer(g, memo = new Map()) {
    const p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color, s = c.array;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i); nn.set(n.getX(i), n.getY(i), n.getZ(i)); const cle = (x * 3 | 0) + ',' + (y * 3 | 0) + ',' + (z * 3 | 0) + (nn.dot(LUNE) > 0 ? 'a' : 'b'); let o = memo.get(cle); if (o === undefined) memo.set(cle, o = nn.dot(LUNE) > 0 ? dansOmbre(x + nn.x * .1, y + nn.y * .1, z + nn.z * .1) : 0);
      const L = Math.max(0, nn.dot(LUNE)) * o, h = nn.y * .5 + .5; let r = LUM.r * L + CIEL.r * h + BAS.r * (1 - h), v = LUM.g * L + CIEL.g * h + BAS.g * (1 - h), b = LUM.b * L + CIEL.b * h + BAS.b * (1 - h);
      for (const l of lampes) { const dx = l.x - x, dy = l.y - y, dz = l.z - z, d2 = dx * dx + dy * dy + dz * dz; if (d2 > l.r * l.r) continue; const d = Math.sqrt(d2) + .01, k = Math.max(.12, (dx * nn.x + dy * nn.y + dz * nn.z) / d * .85 + .15) * (1 - d / l.r) ** 2 * 3 / (1 + d2 * .12); r += l.c.r * k; v += l.c.g * k; b += l.c.b * k; }
      s[i * 3] *= r; s[i * 3 + 1] *= v; s[i * 3 + 2] *= b;
    } c.needsUpdate = true;
  }
  function finir() {
    for (const k in lots) {
      const l = lots[k].map(g => { for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color', ...(k === 'terre' ? ['mel'] : [])].includes(a)) g.deleteAttribute(a); return g; }), g = mergeGeometries(l), o = poses[k], te = TEINTE[k], c = g.attributes.color.array;
      if (te) for (let i = 0; i < c.length; i += 3) { const L = Math.max(.012, c[i] * .3 + c[i + 1] * .59 + c[i + 2] * .11), v = k === 'sang' ? 1 : te[1] * clamp(Math.pow(L / .14, .45), .45, 1.5); for (let j = 0; j < 3; j++) c[i + j] = (k === 'sang' ? c[i + j] : (1 + (c[i + j] / L - 1) * te[0])) * v; }
      eclairer(g); const m = new T.Mesh(g, o ? matDecor(o.d, o.n, { brille: '.3', f: '2.', fin: '1.' }) : k === 'terre' ? matDecor(TEX.terre, TEX.terre_n, { creux: 'terre', map2: TEX.chemin, nor2: TEX.chemin_n, map3: TEX.falaise, nor3: TEX.falaise_n, f: '1.7', brille: '.08' }) : matDecor(TEX[k], TEX[k + '_n'], { ...(TEX[k + '_h'] ? { creux: k } : {}), brille: k === 'sang' ? '3.' : k === 'falaise' ? '.06' : k === 'betonsol' ? '.8' : '.25' })); m.matrixAutoUpdate = false; G.add(m);
    }
  }
  /** pièce qui bougera : géométries autour de l'origine, éclairées comme si elles étaient en p ; rend un maillage à part */
  function piece(lot, l, p) { const g = mergeGeometries(l.map(q => { q = q.index ? q.toNonIndexed() : q; for (const a of Object.keys(q.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(a)) q.deleteAttribute(a); return q; })), te = TEINTE[lot], c = g.attributes.color.array; if (te) for (let i = 0; i < c.length; i += 3) { const L = Math.max(.012, c[i] * .3 + c[i + 1] * .59 + c[i + 2] * .11), v = te[1] * clamp(Math.pow(L / .14, .45), .45, 1.5); for (let j = 0; j < 3; j++) c[i + j] = (1 + (c[i + j] / L - 1) * te[0]) * v; } g.translate(p.x, p.y, p.z); eclairer(g); g.translate(-p.x, -p.y, -p.z); const m = new T.Mesh(g, matDecor(TEX[lot], TEX[lot + '_n'], { ...(TEX[lot + '_h'] ? { creux: lot } : {}), brille: '.25' })); m.position.copy(p); G.add(m); return m; }
  return { fx, piece, G, lots, lampes, flammes, mettre, peindre, bloc, corde, lampe, feuillage, touffe, placer, mur, finir, dansOmbre, eclairer, V, M4, Q, E, U };
}

/** découpe un gros maillage en carreaux de c mètres : ceux qu'on ne regarde pas ne sont pas dessinés */
export function tuiles(m, c = 16, min = 3000) {
  let g = m.geometry; if (g.index) g = g.toNonIndexed(); const p = g.attributes.position.array, n = p.length / 9; if (n < min) return [m];
  const cle = new Map(), id = new Uint16Array(n), nb = []; for (let i = 0, k = 0; i < n; i++, k += 9) { const q = Math.floor((p[k] + p[k + 3] + p[k + 6]) / 3 / c) * 1000 + Math.floor((p[k + 2] + p[k + 5] + p[k + 8]) / 3 / c); let e = cle.get(q); if (e === undefined) { cle.set(q, e = nb.length); nb.push(0); } id[i] = e; nb[e]++; }
  const o = nb.map(v => { const h = new T.BufferGeometry(); for (const a in g.attributes) { const s = g.attributes[a]; h.setAttribute(a, new T.BufferAttribute(new s.array.constructor(v * 3 * s.itemSize), s.itemSize, s.normalized)); } return h; });
  for (const a in g.attributes) { const s = g.attributes[a], b = s.itemSize * 3, A = s.array, w = nb.map(() => 0), D = o.map(h => h.attributes[a].array); for (let i = 0, k = 0; i < n; i++) { const e = id[i], d = D[e]; let j = w[e]; const f = k + b; while (k < f) d[j++] = A[k++]; w[e] = j; } }
  const P = m.parent, l = o.map(h => { const q = new T.Mesh(h, m.material); q.matrixAutoUpdate = m.matrixAutoUpdate; q.renderOrder = m.renderOrder; h.computeBoundingSphere(); P?.add(q); return q; }); m.removeFromParent(); m.geometry.dispose(); return l;
}

/** panneau tourné vers l'œil, et la matière des flammes */
export const pan = (coul, sub) => `mat4 m=instanceMatrix;vec3 c=(modelMatrix*vec4(m[3].xyz,1.)).xyz;vec3 f=cameraPosition-c;f.y=0.;f=normalize(f+1e-4);vec3 r=vec3(f.z,0.,-f.x);float s=length(m[1].xyz);vec3 w=c+r*position.x*s+vec3(0.,1.,0.)*position.y*s*${sub};`;
export const matFlamme = temps => new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uT: temps }, vertexShader: `varying vec2 u;varying float g;void main(){${pan('', '1.5')}u=uv;g=c.x*3.+c.z;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`, fragmentShader: `varying vec2 u;varying float g;uniform float uT;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){vec2 p=u*2.-1.;float b=n(vec2(p.x*2.5+g,p.y*2.-uT*3.2))*.65+n(vec2(p.x*6.,p.y*4.-uT*5.+g))*.35;p.x+=(b-.5)*.7*u.y;float r=length(vec2(p.x*(1.2+u.y*1.6),p.y*.85+.25));float a=smoothstep(.85,.1,r+b*.45*u.y);vec3 c=mix(vec3(1.,.22,.02),vec3(1.,.85,.35),smoothstep(.25,.95,a));gl_FragColor=vec4(c*a*1.6,a);}` });
export function construire(scene) {
  aller('jungle'); const at = atelier(scene, true), { G, lots, lampes, flammes, mettre, peindre, bloc, corde, lampe, feuillage, touffe, placer, mur, finir, dansOmbre, M4, Q, E, U } = at, tx = TEX;
  /* arbres */
  const MOUSSE = lin('#5f7a34'), ECORCE = lin('#7a6250');
  /* feuillage en nappes inclinées plutôt qu'en boules ; hasard à part : rien d'autre ne bouge */
  semence(99); const pli = k => (sort() - .5) * k, nappe = (x, y, z, R, c) => { touffe(x, y, z, R * .92, c, .46 + .18 * sort(), pli(.5), pli(.5)); if (sort() < .62) { const a = sort() * 6.283; touffe(x + Math.cos(a) * R * .72, y + R * (.15 + .3 * sort()), z + Math.sin(a) * R * .72, R * (.5 + .2 * sort()), sort(), .5, pli(.6), pli(.6)); } };
  function arbre(x, z, r, h, geant) {
    const y = sol(x, z), an = [], pen = entre(-.03, .03), pn = entre(-.03, .03), N = geant ? 16 : 9;
    for (let i = 0; i <= N; i++) { const t = i / N, ev = 1 + 1.3 * Math.pow(1 - t, 9) - .35 * t; an.push([pen * h * t * t, h * t, pn * h * t * t, r * ev, r * ev]); }
    const g = tube(an, geant ? 20 : 10, (i, k, a) => ECORCE.clone().lerp(MOUSSE, clamp(1.1 - a[1] / (h * .4) + .5 * Math.sin(k * 6.3), 0, .85)), { bosse: .3, bouts: false, uv: geant ? 2 : 1 });
    mettre('ecorce', g, x, y - .3, z);
    cyl(x, z, r * .97, y - 2, y + h * .9, { arbre: 1 });
    const nr = geant ? 9 : 5; for (let i = 0; i < nr; i++) { const a = i / nr * 6.283 + entre(-.2, .2), L = r * entre(1.7, 2.9), pts = []; for (let j = 0; j <= 6; j++) { const t = j / 6, d = r * .75 + L * t, w = a + .35 * Math.sin(t * 3 + i), px = Math.cos(w) * d, pz = Math.sin(w) * d; pts.push(V(x + px, Math.max(sol(x + px, z + pz) + r * .16 * (1 - t) - .05, y + r * 1.1 * Math.pow(1 - t, 3.2)), z + pz)); } const c = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 12, r * .2, 6), p = c.attributes.position; for (let k = 0; k < p.count; k++) { const t = Math.floor(k / 7) / 12, m = pts[Math.min(6, Math.round(t * 6))]; p.setXYZ(k, m.x + (p.getX(k) - m.x) * (1 - .55 * t), m.y + (p.getY(k) - m.y) * (1 - .55 * t), m.z + (p.getZ(k) - m.z) * (1 - .55 * t)); } mettre('ecorce', peindre(c, '#5d5a35', .3)); }
    const nb = geant ? 7 : 4; for (let i = 0; i < nb; i++) { const a = i * 2.4 + entre(0, 1), y0 = y + h * entre(.66, .92), L = (geant ? 5.5 : 2.4) * entre(.7, 1.15), b = V(x + Math.cos(a) * L, y0 + L * .42, z + Math.sin(a) * L), g2 = new T.TubeGeometry(new T.CatmullRomCurve3([V(x, y0 - .5, z), V(x + Math.cos(a) * L * .45, y0 + L * .1, z + Math.sin(a) * L * .45), b]), 7, r * (geant ? .2 : .24), 6); mettre('ecorce', peindre(g2, '#5a4030')); for (let k = 0; k < (geant ? 4 : 2); k++) nappe(b.x + entre(-1, 1) * r * 1.6, b.y + entre(-.2, 1.1) * r, b.z + entre(-1, 1) * r * 1.6, (geant ? 2.5 : 1.7) * entre(.8, 1.2), alea()); if (geant && i % 2) liane(b.x * .8 + x * .2, b.z * .8 + z * .2, y0 + L * .2); }
    { const c = alea(), R = geant ? 3.1 : 1.9; for (let i = 0; i < 3; i++) nappe(x + pli(R * 1.1), y + h * (.98 + .05 * i), z + pli(R * 1.1), R * (1 - .16 * i), i ? sort() : c); }
  }
  function liane(x, z, y1) { const y0 = sol(x, z) + .7; if (y1 - y0 < 2) return; const pts = []; for (let i = 0; i <= 8; i++) pts.push(V(x + Math.sin(i * 1.3) * .07, y0 + (y1 - y0) * i / 8, z + Math.cos(i * 1.7) * .07)); mettre('ecorce', peindre(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 18, .045, 5), '#6d8a35')); cyl(x, z, .1, y0, y1, { liane: 1 }); }

  /* village dans les arbres */
  const A = [[-12, -7, 4.6], [6, -14, 5.6], [17, 3, 5], [-3, 14, 4.2], [-20, 9, 6.2]], RP = 3.5, plates = [];
  A.forEach(([x, z, hp], i) => {
    const y = sol(x, z) + hp; arbre(x, z, 1.05, hp + 9, true); plates.push({ x, y, z });
    cyl(x, z, RP, y - .22, y, { plate: 1 });
    for (let k = 0; k < 22; k++) { const u = (k - 10.5) / 11 * RP, L = Math.sqrt(Math.max(.2, RP * RP - u * u)) * 2 + entre(-.15, .15); bloc('bois', L, .12, .29, k % 3 ? '#8a6240' : '#775134', x, y - .06, z + u, 0, 0, entre(-.01, .01), .02); }
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; corde(V(x + Math.cos(a) * .9, y - 2, z + Math.sin(a) * .9), V(x + Math.cos(a) * (RP - .5), y - .15, z + Math.sin(a) * (RP - .5)), .1, '#5a3f2b', 0, 2); }
    // échelle vers le centre du village
    const ae = Math.atan2(-z, -x) + (i === 1 ? .5 : 0), ex = x + Math.cos(ae) * (RP + .2), ez = z + Math.sin(ae) * (RP + .2), y0 = sol(ex, ez), tx_ = -Math.sin(ae) * .28, tz_ = Math.cos(ae) * .28;
    [-1, 1].forEach(s => corde(V(ex + s * tx_, y0, ez + s * tz_), V(ex + s * tx_, y + .9, ez + s * tz_), .045, '#7a5a3a', 0, 2)); for (let q = y0 + .3; q < y + .1; q += .32) corde(V(ex - tx_, q, ez - tz_), V(ex + tx_, q, ez + tz_), .032, '#93704a', 0, 2);
    boite(ex, (y0 + y + .8) / 2, ez, .1, (y + .8 - y0) / 2, .32, -ae, { liane: 1, echelle: 1 }); plates[i].ex = ex + Math.cos(ae) * .45; plates[i].ez = ez + Math.sin(ae) * .45; plates[i].ae = ae;
    // rambarde
    for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283, b = (k + 1) / 14 * 6.283, P = w => V(x + Math.cos(w) * (RP - .1), y + .85, z + Math.sin(w) * (RP - .1)); corde(P(a).setY(y), P(a), .045, '#6b4b31', 0, 2); const libre = Math.abs(Math.atan2(Math.sin(a + .22 - ae), Math.cos(a + .22 - ae))) > .35 && !A.some((o, j) => j !== i && (Math.abs(j - i) === 1 || Math.abs(j - i) === 4) && Math.abs(Math.atan2(Math.sin(a + .22 - Math.atan2(o[1] - z, o[0] - x)), Math.cos(a + .22 - Math.atan2(o[1] - z, o[0] - x)))) < .4); if (libre) corde(P(a), P(b), .03, '#b08a55', .08, 4); }
    // cabane
    if (i !== 2) { const a = ae + Math.PI, cx = x + Math.cos(a) * 1.9, cz = z + Math.sin(a) * 1.9; /* abri ouvert : une cloison de rondins fins au fond, deux poteaux devant */ for (let k = 0; k < 21; k++) { const w = a + (k - 10) / 20 * 2.9; const px = cx + Math.cos(w) * 1.15, pz = cz + Math.sin(w) * 1.15; corde(V(px, y, pz), V(px, y + 1.75 - .06 * (k % 3), pz), .085, k % 2 ? '#9a7448' : '#86623c', 0, 2); } for (const d of [-2.1, 2.1]) { const px = cx + Math.cos(a + d) * 1.15, pz = cz + Math.sin(a + d) * 1.15; corde(V(px, y, pz), V(px, y + 1.75, pz), .09, '#7a5a3a', 0, 2); }
      const co = new T.ConeGeometry(1.95, 1.5, 18, 6, true); const p = co.attributes.position; for (let k = 0; k < p.count; k++) { const b = 1 + .12 * (hh(k % 19, 4) - .5) * (p.getY(k) < 0 ? 2 : .6); p.setX(k, p.getX(k) * b); p.setZ(k, p.getZ(k) * b); p.setY(k, p.getY(k) - .1 * hh(k, 8)); } co.computeVertexNormals(); mettre('chaume', peindre(co, '#b3904f', .25), cx, y + 2.35, cz); const c2 = new T.ConeGeometry(1.9, 1.4, 18, 1, true); c2.scale(1, 1, -1); mettre('chaume', peindre(c2, '#57401f'), cx, y + 2.3, cz); }
    [1.1, -1.3].forEach(d => { const a = ae + d; lampe(x + Math.cos(a) * (RP - .15), y + 1.5, z + Math.sin(a) * (RP - .15), '#ffb04a', 1.5, 7); corde(V(x + Math.cos(a) * (RP - .15), y, z + Math.sin(a) * (RP - .15)), V(x + Math.cos(a) * (RP - .15), y + 1.3, z + Math.sin(a) * (RP - .15)), .05, '#4d3524', 0, 2); });
  });
  // ponts de corde
  for (let i = 0; i < 5; i++) {
    const a = plates[i], b = plates[(i + 1) % 5], d = Math.hypot(b.x - a.x, b.z - a.z), ux = (b.x - a.x) / d, uz = (b.z - a.z) / d, y0 = a.y, y1 = b.y, L = d - 2 * RP + .3, n = Math.ceil(L / .42), ang = Math.atan2(-uz, ux), P = t => V(a.x + ux * (RP - .15 + L * t), y0 + (y1 - y0) * t - .12 - .55 * 4 * t * (1 - t), a.z + uz * (RP - .15 + L * t));
    for (let k = 0; k < n; k++) { const p = P((k + .5) / n); bloc('bois', .34, .07, 1.25, k % 4 ? '#8d6643' : '#6d4c31', p.x, p.y, p.z, ang + entre(-.03, .03), 0, 0, .02); boite(p.x, p.y - .1, p.z, .27, .13, .62, ang, { plate: 1 }); }
    [-1, 1].forEach(s => { const o = V(-uz * .64 * s, .9, ux * .64 * s); let q = null; for (let k = 0; k <= 12; k++) { const p = P(k / 12).add(o); if (q) corde(q, p, .03, '#b08a55', 0, 1); corde(p, P(k / 12).add(V(-uz * .6 * s, 0, ux * .6 * s)), .018, '#9a7a4c', 0, 1); q = p; } });
  }
  // autres arbres
  for (let i = 0, t = 0; i < 46 && t < 600; t++) { const a = entre(0, 6.283), d = i < 20 ? entre(20, 44) : entre(44, 58), x = Math.cos(a) * d, z = Math.sin(a) * d; if (Math.hypot(x - ETANG.x, z - ETANG.z) < 9.5 || (Math.abs(x) < 11 && z < -20 && z > -50) || (x < -38 && Math.abs(z) < 6) || A.some(o => Math.hypot(x - o[0], z - o[1]) < 6.5)) continue; arbre(x, z, entre(.32, .6), entre(8, 13), false); i++; }

  /* temple */
  const TZ = -37, PI = ['#8d8a78', '#7f8070', '#9a9580']; let yt = sol(0, TZ) - .2;
  [[8, 1.6], [5.9, 1.6], [3.9, 1.6]].forEach(([w, h], n) => {
    boite(0, yt + h / 2, TZ, w, h / 2, w); const q = 8 - n * 2; for (let s = 0; s < 4; s++) for (let r = 0; r < 2; r++) for (let k = 0; k < q; k++) { const u = (k + .5) / q * 2 - 1, a = s * Math.PI / 2; const L = 2 * w / q; const px = u * w, pz = w - .4; bloc('pierre', L * .985, h / 2 * .97, .85, hh(k + r * 3, s + n) > .72 ? '#66774a' : PI[(k + r + s) % 3], px * Math.cos(a) + pz * Math.sin(a), yt + h / 4 + r * h / 2, TZ - px * Math.sin(a) + pz * Math.cos(a), a, 0, 0, .06); }
    for (let i = 0; i < q; i++) for (let j = 0; j < q; j++) { const L = 2 * w / q; bloc('pierre', L * .98, .14, L * .98, hh(i, j + n) > .6 ? '#5f7343' : PI[(i + j) % 3], (i + .5) * L - w, yt + h - .05, TZ + (j + .5) * L - w, 0, 0, 0, .03); } yt += h;
  });
  for (let k = -3; k < 16; k++) { const y = sol(0, -28) + .3 * k - .05, z = TZ + 11.7 - k * .5; bloc('pierre', 3.2, .32, .56, k % 3 ? '#a09a84' : '#7a855c', 0, y, z, 0, 0, 0, .03); boite(0, y - .3, z, 1.6, .46, .28); }
  const sommet = yt; [[-3, -3], [3, -3], [-3, 3], [3, 3]].forEach(([a, b], i) => { const h = i === 2 ? 1.5 : 3.1, an = []; for (let k = 0; k <= 8; k++) an.push([0, h * k / 8, 0, .36 * (k === 0 || k === 8 ? 1.3 : 1 - .015 * k), .36 * (k === 0 || k === 8 ? 1.3 : 1 - .015 * k)]); mettre('pierre', tube(an, 12, lin('#958f7a'), { bosse: .15, uv: 1 }), a, sommet, TZ + b); cyl(a, TZ + b, .38, sommet, sommet + h); if (h > 2) lampe(a * .82, sommet + 1.9, TZ + b * .82, '#ff8a30', 1.7, 8); });
  bloc('pierre', 7.4, .5, 1, '#8a866f', 0, sommet + 3.35, TZ - 3); bloc('pierre', 1, .5, 6.6, '#7d8560', 3, sommet + 3.35, TZ);
  bloc('pierre', 1.7, .95, 1, '#77745f', 0, sommet + .47, TZ - .6); boite(0, sommet + .47, TZ - .6, .85, .47, .5);
  // gardiens du temple : singes de pierre assis, les mains à plat sur le socle
  { const st = VARIANTES[5], q = new Singe(0), qi = (a, b, c) => new T.Quaternion().setFromEuler(new T.Euler(a, b, c)); q.cy = 0; q.solY = 0; for (let i = 0; i < 30; i++) q.maj({ p: V(0, .79, 0), q: qi(-.12, 0, 0) }, [{ p: V(-.27, .05, -.24), q: qi(0, .25, -1.35) }, { p: V(.27, .05, -.24), q: qi(0, -.25, 1.35) }], 0, .1, 0, [0, 0]); const s = st.g.attributes, n = s.position.count, P = new Float32Array(n * 3), No = new Float32Array(n * 3), Uv = new Float32Array(n * 2), S = q.M.map((m, i) => m.clone().multiply(st.inv[i])), a = V(), b = V(), c = V(), d = V(); for (let i = 0; i < n; i++) { const A1 = S[s.aOs.getX(i)], B1 = S[s.aOs.getY(i)], w = s.aPo.getX(i); a.fromBufferAttribute(s.position, i); c.fromBufferAttribute(s.normal, i); b.copy(a); tordre(b, s.aOs.getX(i), q.M.tw); tordre(a, s.aOs.getY(i), q.M.tw); b.applyMatrix4(A1).multiplyScalar(w).add(a.applyMatrix4(B1).multiplyScalar(1 - w)); d.copy(c).transformDirection(A1); P.set([b.x, b.y, b.z], i * 3); No.set([d.x, d.y, d.z], i * 3); Uv.set([(b.x + b.z) * .55, b.y * .55], i * 2); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(No, 3)); g.setAttribute('uv', new T.BufferAttribute(Uv, 2)); g.setIndex(st.g.index.clone());
    [-1, 1].forEach(s => { const x = s * 3.3, z = TZ + 10, y = sol(x, z); bloc('pierre', 2.3, 1, 2.3, '#8f8c78', x, y + .35, z); bloc('pierre', 2.6, .22, 2.6, '#7d8463', x, y + .9, z, 0, 0, 0, .03); mettre('falaise', peindre(g.clone(), '#8f957c', .2), x, y + .98, z, Math.PI, 0, 0, 2.1); boite(x, y + 1.3, z, 1.1, 1.8, 1.1); [-.052, .052].forEach(q => lampe(x + q * 2.1, y + 2.66, z + .36, '#5dffb0', .35, 2, false)); lampe(x + s * 1.9, y + 1.7, z + .4, '#ff8a30', 1.6, 9); corde(V(x + s * 1.9, y, z + .4), V(x + s * 1.9, y + 1.5, z + .4), .07, '#4a3323', 0, 2); }); }
  // rochers scannés, souches, racines, troncs couchés
  const libre = (x, z, m = 2.8) => Math.hypot(x - ETANG.x, z - ETANG.z) > 7.5 && Math.hypot(x, z) > 5.5 && !A.some(o => Math.hypot(x - o[0], z - o[1]) < m) && !(Math.abs(x) < 9.5 && z < -24 && z > -48) && !(Math.abs(x) < 2.2 && z < 0) && !(x < 0 && Math.abs(z) < 2.4);
  for (let i = 0, t = 0; i < 24 && t < 300; t++) { const a = entre(0, 6.28), d = entre(8, 45), x = Math.cos(a) * d, z = Math.sin(a) * d; if (!libre(x, z)) continue; const s = entre(.35, 1.05); placer('roc' + (1 + i % 4), x, sol(x, z) + .22 * s, z, entre(0, 6), s); cyl(x, z, s * .85, -3, sol(x, z) + s * .62); i++; }
  for (let i = 0, t = 0; i < 9 && t < 200; t++) { const a = entre(0, 6.28), d = entre(9, 40), x = Math.cos(a) * d, z = Math.sin(a) * d; if (!libre(x, z)) continue; if (i < 4) { placer('souche', x, sol(x, z) + .1, z, a * 7, 1.25); cyl(x, z, .62, -3, sol(x, z) + .5); } else if (i < 7) { placer('tronc', x, sol(x, z) + .06, z, a * 5, 1.5); } else { /* la plaque de racines scannée laissait des éclats en l'air : une souche à sa place */ placer('souche', x, sol(x, z) + .1, z, a * 3, 1.35); cyl(x, z, .66, -3, sol(x, z) + .5); } i++; }
  /* entrée du laboratoire */
  { const x = -45, y = sol(-43, 0); batirPorte({ mettre, peindre, lampe }, x, y); boite(x, y + 2, 0, 1.4, 3, 3.1); }

  /* feu de camp et tables */
  for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283; placer('roc' + (1 + i % 4), Math.cos(a) * .78, sol(0, 0) + .05, Math.sin(a) * .78, i * 2, .17); } for (let i = 0; i < 5; i++) { const a = i * 1.26; corde(V(Math.cos(a) * .55, .05, Math.sin(a) * .55), V(-Math.cos(a) * .06, .5, -Math.sin(a) * .06), .07, '#2e2018', 0, 2); }
  lampe(0, .65, 0, '#ff8226', 3, 15); [[3, 1.6, .4], [-2.6, 2.5, -.7], [-1.2, -3.1, .3]].forEach(([x, z, a]) => { const y = sol(x, z); placer('tronc', x, y + .05, z, a, .95); placer('tronc', x, y + .22, z, a + .12, .8); boite(x, y + .2, z, 1, .26, .26, a); });
  const RAT = { x: 4.2, z: -2.4, y: sol(4.2, -2.4) + .95 }; bloc('bois', 2.6, .09, .8, '#8a6442', RAT.x, RAT.y - .05, RAT.z, -.5); boite(RAT.x, RAT.y - .06, RAT.z, 1.3, .06, .4, -.5); [[-1.1, -.3], [1.1, -.3], [-1.1, .3], [1.1, .3]].forEach(([a, b]) => { const c = Math.cos(-.5), s = Math.sin(-.5), x = RAT.x + a * c + b * s, z = RAT.z - a * s + b * c; corde(V(x, sol(x, z), z), V(x, RAT.y - .08, z), .05, '#5b402a', 0, 2); }); lampe(RAT.x + 1.6, RAT.y + .8, RAT.z - .5, '#ffa040', 1.4, 7); corde(V(RAT.x + 1.6, RAT.y - 1, RAT.z - .5), V(RAT.x + 1.6, RAT.y + .6, RAT.z - .5), .05, '#4d3524', 0, 2);
  A.forEach(([x, z, hp], i) => { const q = plates[i], a = q.ae + 2.6; placer(i % 2 ? 'cagette' : 'caisse', q.x + Math.cos(a) * 2.7, q.y, q.z + Math.sin(a) * 2.7, a, 1); if (i % 2) placer('cagette', q.x + Math.cos(a + .1) * 2.65, q.y + .33, q.z + Math.sin(a + .1) * 2.65, a + .5, .9); }); placer('caisse', 5.6, sol(5.6, -3.9), -3.9, -.5, 1.1); placer('caisse', 5.7, sol(5.6, -3.9) + .33, -3.9, -.3, 1); placer('lanterne', RAT.x - 1.1, RAT.y, RAT.z - .55, .4, 1); boite(5.6, sol(5.6, -3.9) + .3, -3.9, .5, .35, .3, -.5);
  // montants du piège à rondins
  [-4.6, 4.6].forEach(x => { const z = -21, y = sol(x, z); corde(V(x, y - .3, z), V(x * .96, y + 5.4, z), .2, '#5f452f', 0, 3); cyl(x, z, .22, y - 1, y + 5.3); }); corde(V(-4.6, sol(-4.6, -21) + 5.3, -21), V(4.6, sol(4.6, -21) + 5.3, -21), .15, '#6b4c33', 0, 3);

  for (const [x, z] of [[-1.6, -26.6], [1.6, -15.4]]) cyl(x, z, .13, sol(x, z) - 1, sol(-4.6, -21) + 4.1); cyl(-4.58, -20.45, .2, sol(-4.6, -21) - 1, sol(-4.6, -21) + 1.3);

  /* falaise de la cascade */
  for (let i = 0; i < 18; i++) { const y = -1.2 + (i % 6) * 2.1, z = 3 + (Math.floor(i / 6) - 1) * 3.4; placer('roc' + (1 + i % 4), 42.6 + (i % 6) * .5 + (Math.floor(i / 6) === 1 ? .7 : 0), y, z + entre(-.4, .4), i * 1.9, 2.3 + entre(0, .5), entre(-.4, .4), entre(-.4, .4)); } boite(42.5, 5, 3, 1.6, 7, 4.8);

  /* sol */
  { const n = 170, mel = [], g = new T.PlaneGeometry(136, 136, n, n).rotateX(-Math.PI / 2), p = g.attributes.position, u = g.attributes.uv, c = new Float32Array(p.count * 3), a = lin('#6b5236'), b = lin('#4f7a2e'), m = lin('#7a7462'), k = new T.Color(); for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = sol(x, z), r = Math.hypot(x, z); p.setY(i, y); u.setXY(i, x * .27, z * .27); const chemin = Math.max(1 - liss(r, 2.5, 6), (1 - liss(Math.abs(x + Math.sin(z * .4) * .8), .8, 2)) * liss(-z, -1, 3) * (1 - liss(-z, 27, 31)), (1 - liss(Math.abs(z + Math.sin(x * .3)), .8, 2.1)) * liss(-x, 0, 4)); mel.push(clamp(chemin * .95, 0, 1), liss(r, 46.5, 50)); const v = 1.5 + .5 * bruit(x * .3, z * .3); k.setRGB(v, v, v * .96); c.set([k.r, k.g, k.b], i * 3); } g.computeVertexNormals(); g.setAttribute('color', new T.BufferAttribute(c, 3)); g.setAttribute('mel', new T.Float32BufferAttribute(mel, 2)); (lots.terre = []).push(g.toNonIndexed()); }

  /* champignons qui luisent : au pied des géants, le long du chemin du temple et au bord de l'eau */
  const LU = []; A.forEach(([x, z], i) => [0, 1].forEach(k => { const a = plates[i].ae + 1.9 + k * 2.3; LU.push([x + Math.cos(a) * 2.1, z + Math.sin(a) * 2.1, (i + k) % 3 === 2 ? '#7a8cff' : '#35ffc4']); })); for (let i = 0; i < 5; i++) LU.push([(i % 2 ? 1 : -1) * (2.7 + .8 * sort()), -8 - i * 3.4, i % 3 === 1 ? '#7a8cff' : '#35ffc4']); LU.push([ETANG.x - 7.9, ETANG.z + 1.5, '#7a8cff'], [ETANG.x - 6.6, ETANG.z - 5.2, '#35ffc4']); const caps = lueurs(at, sol, LU);
  /* le camp des gardes, à la sortie du laboratoire : c'est là qu'on arrive */ batirCamp(at, { sol, boite, cyl, arbres: A.map(q => [q[0], q[1]]), arbre: A[4] });
  finir();
  const temps = { value: 0 }, semer = vegetal(at, temps, { sol, libre: (x, z) => !(Math.hypot(x - ETANG.x, z - ETANG.z) < 6.9 || (Math.abs(x) < 9 && z < -26.5 && z > -46.5) || (Math.abs(x + Math.sin(z * .4) * .8) < 1.5 && z < 0) || (Math.abs(z + Math.sin(x * .3)) < 1.5 && x < 0) || A.some(o => Math.hypot(x - o[0], z - o[1]) < 1.5)) });
  semer.herbe(LEGER ? 520 : 1000, 3.5, 40); semer('fougere', 330 * dens, 5, 46 * (.6 + .4 * dens), .8, 1.7); semer('calathea', 80 * dens, 5, 40, 1, 2.1, .03); semer('anthurium', 55 * dens, 6, 44, 1.1, 2.2, .04); semer('arbuste', 24, 10, 46, .8, 1.3, .03); semer('pachira', 16, 9, 45, 1.3, 2.3, .02);

  G.add(faireCiel()); airForet(at, temps, { sol, R: 34, rais: 13, feuilles: 60, caps, libre: (x, z) => Math.hypot(x, z) > 5 && Math.hypot(x - ETANG.x, z - ETANG.z) > 7 && !(Math.abs(x) < 10 && z < -26) });

  /* flammes, halos, lucioles, eau */
  const quad = new T.PlaneGeometry(1, 1);
  const matF = matFlamme(temps);
  const mf = new T.InstancedMesh(quad, matF, flammes.length); flammes.forEach((f, i) => { const s = i === flammes.findIndex(o => o.x === 0 && o.z === 0) ? 1.35 : .5; mf.setMatrixAt(i, M4.makeScale(s, s, s).setPosition(f.x, f.y + s * .25, f.z)); }); mf.frustumCulled = false; mf.renderOrder = 5; G.add(mf);
  const matH = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: { value: tx.halo }, uT: temps }, vertexShader: `varying vec2 u;varying vec3 k;uniform float uT;void main(){${pan('', '1.')}u=uv;k=instanceColor*(.85+.15*sin(uT*9.+c.x*5.)*sin(uT*6.3+c.z));gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`, fragmentShader: 'varying vec2 u;varying vec3 k;uniform sampler2D t;void main(){gl_FragColor=vec4(k*texture2D(t,u).a*.3,1.);}' });
  const mh = new T.InstancedMesh(quad, matH, lampes.length); lampes.forEach((f, i) => { const s = f.r * .38; mh.setMatrixAt(i, M4.makeScale(s, s, s).setPosition(f.x, f.y, f.z)); mh.setColorAt(i, f.c); }); mh.frustumCulled = false; mh.renderOrder = 6; G.add(mh);
  { const n = 170, p = [], g = new T.BufferGeometry(); for (let i = 0; i < n; i++) { const x = entre(-38, 38), z = entre(-38, 38); p.push(x, sol(x, z) + entre(.5, 4), z); } g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); const m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uT: temps }, vertexShader: 'uniform float uT;varying float a;void main(){vec3 p=position;float k=p.x*7.+p.z*3.;p+=vec3(sin(uT*.5+k),sin(uT*.8+k*2.)*.4,cos(uT*.4+k));a=pow(max(0.,sin(uT*1.5+k*5.)),3.);vec4 v=modelViewMatrix*vec4(p,1.);gl_PointSize=min(26.,70./-v.z);gl_Position=projectionMatrix*v;}', fragmentShader: 'varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.75,1.,.35)*a*smoothstep(.5,0.,r)*1.4,1.);}' })); m.frustumCulled = false; G.add(m); }
  const eau = (glsl) => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uT: temps, l: { value: LUNE } }, vertexShader: 'varying vec2 u;varying vec3 w;void main(){u=uv;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', fragmentShader: `varying vec2 u;varying vec3 w;uniform float uT;uniform vec3 l;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){${glsl}\n#include <colorspace_fragment>\n}` });
  const et = new T.Mesh(new T.CircleGeometry(ETANG.r + 1.2, 40).rotateX(-Math.PI / 2), eau('float a=n(w.xz*1.6+uT*.5),b=n(w.xz*1.9-uT*.4+7.);vec3 N=normalize(vec3((a-.5)*.7,1.,(b-.5)*.7)),V=normalize(cameraPosition-w);float f=pow(1.-max(dot(N,V),0.),3.);float s=pow(max(dot(reflect(-l,N),V),0.),70.);float e=smoothstep(3.5,0.,distance(w.xz,vec2(40.,3.)));gl_FragColor=vec4(mix(vec3(.004,.02,.02),vec3(.05,.12,.15),f)+s*vec3(.8,.9,1.)+e*smoothstep(.45,.75,n(w.xz*5.-uT*2.))*.5,.86);if(!gl_FrontFacing){/* vue de dessous : un rond de nuit claire au-dessus de la tête, le noir du fond tout autour */float k=smoothstep(.60,.72,abs(V.y)+(a-.5)*.16),r=smoothstep(.50,.62,a*.5+b*.5);gl_FragColor=vec4(mix(vec3(.003,.018,.020),vec3(.055,.125,.135)+vec3(.10,.16,.17)*r+pow(max(dot(normalize(-V+vec3((a-.5)*.5,0.,(b-.5)*.5)),l),0.),30.)*vec3(.6,.7,.75),k)+e*.04,mix(.95,.55,k));}')); et.position.set(ETANG.x, ETANG.y, ETANG.z); G.add(et);
  const ch = new T.Mesh(new T.PlaneGeometry(4.6, 11.5, 1, 1), eau('float a=n(vec2(u.x*22.,u.y*5.+uT*3.4))*.6+n(vec2(u.x*50.,u.y*11.+uT*6.))*.4;float b=smoothstep(0.,.16,u.x)*smoothstep(1.,.84,u.x);gl_FragColor=vec4(mix(vec3(.08,.14,.17),vec3(.62,.75,.82),smoothstep(.4,.8,a))*.7,b*(.45+.5*a));')); ch.position.set(39.9, 5.1, 3); ch.rotation.y = -Math.PI / 2; G.add(ch);
  /* nappes de brume */
  { const n = 26, m = new T.InstancedMesh(quad, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: tx.halo }, uT: temps }, vertexShader: `varying vec2 u;varying float q;uniform float uT;void main(){${pan('', '.3')}w.x+=sin(uT*.1+c.z)*2.;u=uv;q=smoothstep(2.,9.,distance(cameraPosition,c));gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`, fragmentShader: 'varying vec2 u;varying float q;uniform sampler2D t;void main(){gl_FragColor=vec4(.10,.19,.21,texture2D(t,u).a*.2*q);}' }), n); for (let i = 0; i < n; i++) { const a = entre(0, 6.28), d = entre(14, 44), x = Math.cos(a) * d, z = Math.sin(a) * d, s = entre(9, 17); m.setMatrixAt(i, M4.makeScale(s, s, s).setPosition(x, sol(x, z) + 1, z)); } m.frustumCulled = false; m.renderOrder = 4; G.add(m); }
  return { groupe: G, clip: G.clip, temps, tx, plates, lampes, ratelier: RAT, sommet, TZ };
}

export function faireCiel() { const ciel = new T.Mesh(new T.SphereGeometry(180, 40, 24), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { l: { value: LUNE }, m: { value: TEX.ciel }, a: AUBE }, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 d;uniform vec3 l;uniform sampler2D m;uniform float a;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){vec3 n=normalize(d);float el=asin(clamp(n.y,-1.,1.))/1.5708;vec2 u=vec2(atan(n.z,n.x)/6.28318+.12,1.-max(el,0.));vec3 c=textureGrad(m,u,vec2(.0007,0.),vec2(0.,.0007)).rgb;c=c*c*1.5*vec3(.8,.95,1.25)+c*.22*vec3(.6,.85,1.);float b=smoothstep(.42,.0,el);c=mix(c,vec3(.018,.042,.05),b*b);float k=dot(n,l);vec3 X=normalize(cross(l,vec3(0.,1.,0.))),Y=cross(X,l);vec2 q=vec2(dot(n,X),dot(n,Y))/.052;float r=length(q);if(r<1.&&k>0.){float cr=n2(q*2.2+3.)*.55+n2(q*5.+9.)*.3+n2(q*13.)*.15;c=vec3(1.,.96,.88)*(.62+.5*smoothstep(.3,.7,cr))*(.75+.25*sqrt(1.-r*r))*1.5;}c+=vec3(.28,.4,.5)*pow(max(k,0.),40.)*.32+vec3(.7,.8,.9)*pow(max(k,0.),500.)*.35*step(1.,r);if(a>0.){float s=max(0.,dot(n,normalize(vec3(-.3,.06,1.))));vec3 j=mix(vec3(1.1,.42,.16),vec3(.16,.26,.5),smoothstep(-.05,.6,el))+vec3(1.6,.8,.3)*pow(s,14.)+vec3(3.)*smoothstep(.9985,.9992,s);c=mix(c,j,a);}gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` })); ciel.renderOrder = -10; return ciel; }

/** feuillage en cartes puis plantes scannées ; o : { sol, libre(x, z), sauf } */
export function vegetal(at, temps, o) { const { G, lampes, feuillage, dansOmbre, M4, Q, E } = at, sol = o.sol;
  /* feuillage : touffes de cartes découpées */
  const lueur = (c, x, y, z, f) => { for (const o of lampes) { const d = Math.hypot(o.x - x, o.y - y, o.z - z); if (d < o.r) { const k = (1 - d / o.r) ** 2 * f; c.r += o.c.r * k; c.g += o.c.g * k; c.b += o.c.b * k; } } return c; };
  { const L = [], q = 15; for (let i = 0; i < q; i++) { const y = 1 - 2 * (i + .5) / q, r = Math.sqrt(1 - y * y), a = i * 2.4, d = V(Math.cos(a) * r, y, Math.sin(a) * r), g = new T.PlaneGeometry(1.75, 1.75); g.rotateZ(i * 1.3); g.lookAt(d.clone().add(V(entre(-.5, .5), entre(-.2, .6), entre(-.5, .5)))); g.translate(d.x * .5, d.y * .42, d.z * .5); const c = [], p = g.attributes.position, n = g.attributes.normal; for (let k = 0; k < 4; k++) { const f = .5 + .8 * clamp(p.getY(k) * .55 + .5, 0, 1); c.push(f, f, f); n.setXYZ(k, p.getX(k), p.getY(k) + .4, p.getZ(k)); } g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); L.push(g); }
    const g = mergeGeometries(L), blanc = new T.DataTexture(new Uint8Array([128, 128, 255, 255]), 1, 1); blanc.needsUpdate = true; const QY = new T.Quaternion(), mat = matDecor(TEX.feuilles, TEX.feuilles_n, { alpha: .42, side: T.DoubleSide, temps, amp: .03, base: '.4', brille: '.02', jour: '.8' }), c = new T.Color();
    for (let s = 0; s < 6; s++) { const l = feuillage.filter(f => Math.floor((Math.atan2(f.z, f.x) + Math.PI) / 6.2832 * 5.999) === s), m = new T.InstancedMesh(g, mat, l.length); l.forEach((f, i) => { m.setMatrixAt(i, M4.compose(V(f.x, f.y, f.z), f.q ? Q.copy(f.q).multiply(QY.setFromAxisAngle(V(0, 1, 0), i * 1.7)) : Q.setFromEuler(E.set(f.rx, i * 1.7, f.rz)), V(f.r, f.r * f.e, f.r))); c.setRGB(.95, 1.12, 1.1).lerp(new T.Color(1.15, 1.1, .8), f.c * .6).multiplyScalar((f.y > 8 ? 1.25 : .85) * (.75 + .5 * f.c) * (f.q ? .16 + .84 * dansOmbre(f.x, f.y + .3, f.z) : 1)); m.setColorAt(i, lueur(c, f.x, f.y, f.z, .5)); }); m.computeBoundingSphere(); G.add(m); } }
  /* plantes scannées */
  function semer(nom, n, dmin, dmax, s0, s1, amp = .05) { const q = OBJETS[nom], g0 = q[0].geo; g0.computeBoundingBox(); const ce = g0.boundingBox.getCenter(V()), S = Array.from({ length: 6 }, () => []); for (let i = 0, t = 0; i < n && t < n * 9; t++) { const a = entre(0, 6.283), d = dmin + Math.sqrt(alea()) * (dmax - dmin), x = Math.cos(a) * d, z = Math.sin(a) * d; if (!o.libre(x, z)) continue; S[Math.min(5, Math.floor((Math.atan2(z, x) + Math.PI) / 6.2832 * 6))].push([x, z, a * 9, entre(s0, s1)]); i++; }
    for (const p_ of q) { const g = p_.geo.clone().translate(-ce.x, 0, -ce.z), k = g.attributes.position.count, c = new Float32Array(k * 3), h = g0.boundingBox.max.y; for (let i = 0; i < k; i++) c.fill(.5 + .75 * clamp(g.attributes.position.getY(i) / h, 0, 1), i * 3, i * 3 + 3); g.setAttribute('color', new T.BufferAttribute(c, 3)); const no = g.attributes.normal, f = new Float32Array(k * 3); for (let i = 0; i < k * 3; i++) f[i] = no.array[i] / 127; g.setAttribute('normal', new T.BufferAttribute(f, 3)); const mat = matDecor(p_.d, p_.n, { side: T.DoubleSide, temps, amp, brille: '.35', f: '1.', jour: '.45' }), cc = new T.Color(); for (const l of S) if (l.length) { const m = new T.InstancedMesh(g, mat, l.length); l.forEach(([x, z, r, s], i) => { const y = sol(x, z); m.setMatrixAt(i, M4.compose(V(x, y - .03, z), Q.setFromEuler(E.set(0, r, 0)), V(s, s, s))); cc.setRGB(.8, .95, 1).multiplyScalar(.55 + 1.15 * dansOmbre(x, y + .4, z)); m.setColorAt(i, lueur(cc, x, y + .3, z, 1.1)); }); m.computeBoundingSphere(); G.add(m); } } }
  /* l'herbe : de vraies tiges courbées, en touffes, plus claires au bout */
  semer.herbe = (n, d0, d1) => { const B = [], r = (g => () => (g = (g * 16807) % 2147483647) / 2147483647)(4411); for (let i = 0; i < 11; i++) { const a = i * 2.4 + r(), d = .02 + .10 * Math.sqrt(r()), h = .10 + .15 * r(), pl = .05 + .15 * r(), w = .006 + .005 * r(), cx = Math.cos(a), cz = Math.sin(a), p = [], u = [], c = [], no = [], pt = (t, s) => { const o = d + pl * t * t, l = w * (1 - t * .75) * s; p.push(cx * o - cz * l, h * t * (1 - .18 * t * pl * 6), cz * o + cx * l); u.push(.5, .5); const k = .25 + 1.05 * t; c.push(k * .25, k * (.36 + .04 * t), k * .12); no.push(-cx * .5 + -cz * s * .3, .8, -cz * .5 + cx * s * .3); }; for (const [x, y] of [[0, .5], [.5, 1]]) { if (y < 1) { pt(x, -1); pt(x, 1); pt(y, 1); pt(x, -1); pt(y, 1); pt(y, -1); } else { pt(x, -1); pt(x, 1); pt(1, 0); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(no, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); B.push(g); }
    const g = mergeGeometries(B), un = v => { const t = new T.DataTexture(new Uint8Array(v), 1, 1); t.needsUpdate = true; return t; }, mat = matDecor(un([190, 200, 150, 255]), un([128, 128, 255, 255]), { side: T.DoubleSide, temps, amp: .10, brille: '.10', f: '1.', jour: '.5' }), S = Array.from({ length: 8 }, () => []), cc = new T.Color(); for (let i = 0, t = 0; i < n && t < n * 6; t++) { const a = r() * 6.2832, d = d0 + Math.sqrt(r()) * (d1 - d0), x0 = Math.cos(a) * d, z0 = Math.sin(a) * d; for (let k = 0; k < 7 && i < n; k++) { const x = x0 + (r() - .5) * 1.5, z = z0 + (r() - .5) * 1.5; if (!o.libre(x, z)) continue; S[Math.min(7, Math.floor((Math.atan2(z, x) + Math.PI) / 6.2832 * 8))].push([x, z, r() * 6.28, .7 + .9 * r()]); i++; } }
    for (const l of S) if (l.length) { const m = new T.InstancedMesh(g, mat, l.length); l.forEach(([x, z, a, s], i) => { const y = sol(x, z); m.setMatrixAt(i, M4.compose(V(x, y - .015, z), Q.setFromEuler(E.set(0, a, 0)), V(s, s * (.8 + .4 * r()), s))); cc.setRGB(.85, .95, .9).multiplyScalar(.45 + .95 * dansOmbre(x, y + .3, z)); m.setColorAt(i, lueur(cc, x, y + .2, z, .9)); }); m.computeBoundingSphere(); G.add(m); } };
  CLIP = G.clip; FEUX = at.fx; return semer;
}
export const dens = LEGER ? .5 : 1;
