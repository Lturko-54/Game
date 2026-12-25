// Hard Monkey — par où passe le monstre : sols, murs, plafonds et conduits, en cases d'un demi-mètre
import * as T from './lib/three.module.js';
import { aller, lieu, distance, normale, rayon, RIV } from './monde.js';
import { h as emp } from './empreintes.js';
const C = .5, NAV = {}, B = new URL('mod/', import.meta.url).href;
/** limites de chaque lieu : x0, y0, z0, x1, y1, z1 */
export const BORNES = { couloirs: [-32, -1, -32, 32, 6.5, 32], complexe: [-24.3, -.5, -22.3, 24.3, 6.6, 22.3], ecole: [-38, 0, -17, 20, 7, 20], arene: [-26, -2, -26, 26, 15, 26], labo: [-20, 0, -38, 20, 3.5, 6], epave: [-33, -2, -26, 33, 15, 26], bac: [-74.5, -.5, -21.5, -12.5, 12, 21.5] };
/** il ne marche pas sous l'eau */
const noye = (z, x, y, w) => z === 'epave' && y < RIV.y + .3 && Math.abs(x - RIV.x(w)) < RIV.l(w) + 1.6;
/** calcule la carte d'un lieu (fait une fois, hors du jeu ; secours si le fichier manque) */
export function batirNav(z, b = BORNES[z]) { const av = lieu.v, n = [0, 1, 2].map(i => Math.ceil((b[i + 3] - b[i]) / C)), t = new Uint8Array(n[0] * n[1] * n[2]), o = new T.Vector3(); aller(z); let k = 0; for (let j = 0; j < n[1]; j++) for (let l = 0; l < n[2]; l++) for (let i = 0; i < n[0]; i++, k++) { const x = b[0] + (i + .5) * C, y = b[1] + (j + .5) * C, w = b[2] + (l + .5) * C, d = distance(x, y, w); if (d < .26 || d > .98 || noye(z, x, y, w)) continue; normale(x, y, w, o); t[k] = o.y > .6 ? 1 : o.y < -.6 ? 3 : 2; } aller(av); return NAV[z] = garder(z, t, n, b); }
/* on ne garde que le plus grand ensemble relié : jamais de monstre coincé dans un recoin */
function garder(z, t, n, b) { const N = t.length, id = new Int32Array(N), q = new Int32Array(N), dx = [1, -1, n[0], -n[0], n[0] * n[2], -n[0] * n[2]]; let c = 0, best = 0, bn = 0; for (let s = 0; s < N; s++) if (t[s] && !id[s]) { c++; let a = 0, e = 0; q[e++] = s; id[s] = c; while (a < e) { const u = q[a++], i = u % n[0], l = (u / n[0] | 0) % n[2]; for (let d = 0; d < 6; d++) { if (d === 0 && i === n[0] - 1 || d === 1 && !i || d === 2 && l === n[2] - 1 || d === 3 && !l) continue; const v = u + dx[d]; if (v >= 0 && v < N && t[v] && !id[v]) { id[v] = c; q[e++] = v; } } } if (e > bn) { bn = e; best = c; } } for (let s = 0; s < N; s++) if (id[s] !== best) t[s] = 0; return { t, n, b, nb: bn, g: new Float32Array(N), p: new Int32Array(N), v: new Uint32Array(N), f: new Uint32Array(N), s: 0 }; }
/** la carte de ceux qui marchent : les cases à hauteur de bassin au-dessus d'un sol, reliées entre elles */
export function batirSol(z) { const N = NAV[z], av = lieu.v, t = new Uint8Array(N.t.length), p = new T.Vector3(), bas = new T.Vector3(0, -1, 0), haut = new T.Vector3(0, 1, 0); aller(z); for (let k = 0; k < t.length; k++) if (N.t[k]) { centre(N, k, p); if (rayon(p, bas, 1.2) < 1.02 && rayon(p, haut, 1.1) > .95) t[k] = 1; } aller(av); return NAV[z + '_s'] = garder(z, t, N.n, N.b); }
/** la carte de celle qui rampe partout : sols, murs et plafonds où un corps accroupi a la place de passer */
export function batirParois(z) { const N = NAV[z], av = lieu.v, t = new Uint8Array(N.t.length), p = new T.Vector3(), n = new T.Vector3(); aller(z); for (let k = 0; k < t.length; k++) { const y = N.t[k]; if (!y) continue; centre(N, k, p); if (y === 2) { normale(p.x, p.y, p.z, n); n.y = 0; if (n.lengthSq() < .1) continue; n.normalize(); } else n.set(0, y === 1 ? 1 : -1, 0); if (rayon(p, n, 1) > .8) t[k] = y; } aller(av); return NAV[z + '_p'] = garder(z, t, N.n, N.b); }
export async function chargerParois(z) { if (NAV[z + '_p']) return; const N = await chargerNav(z); try { const r = await fetch(B + 'par_' + z + '.bin' + emp('mod/par_' + z + '.bin')); if (!r.ok) throw 0; const a = new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()); if (a.length !== N.t.length) throw 0; NAV[z + '_p'] = { t: a, n: N.n, b: N.b, nb: 0, g: new Float32Array(a.length), p: new Int32Array(a.length), v: new Uint32Array(a.length), f: new Uint32Array(a.length), s: 0 }; } catch (e) { batirParois(z); } }
export async function chargerSol(z) { if (NAV[z + '_s']) return; const N = await chargerNav(z); try { const r = await fetch(B + 'sol_' + z + '.bin' + emp('mod/sol_' + z + '.bin')); if (!r.ok) throw 0; const a = new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()); if (a.length !== N.t.length) throw 0; NAV[z + '_s'] = { t: a, n: N.n, b: N.b, nb: 0, g: new Float32Array(a.length), p: new Int32Array(a.length), v: new Uint32Array(a.length), f: new Uint32Array(a.length), s: 0 }; } catch (e) { batirSol(z); } }
export async function chargerNav(z) { if (NAV[z]) return NAV[z]; try { const r = await fetch(B + 'nav_' + z + '.bin' + emp('mod/nav_' + z + '.bin')); if (!r.ok) throw 0; const a = new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()), b = BORNES[z], n = [0, 1, 2].map(i => Math.ceil((b[i + 3] - b[i]) / C)); if (a.length !== n[0] * n[1] * n[2]) throw 0; let nb = 0; for (const x of a) if (x) nb++; return NAV[z] = { t: a, n, b, nb, g: new Float32Array(a.length), p: new Int32Array(a.length), v: new Uint32Array(a.length), f: new Uint32Array(a.length), s: 0 }; } catch (e) { return batirNav(z); } }
export const nav = z => NAV[z];
export const centre = (N, k, o = new T.Vector3()) => { const i = k % N.n[0], l = (k / N.n[0] | 0) % N.n[2], j = k / (N.n[0] * N.n[2]) | 0; return o.set(N.b[0] + (i + .5) * C, N.b[1] + (j + .5) * C, N.b[2] + (l + .5) * C); };
/** case praticable la plus proche d'un point */
export function caseDe(N, p, R = 6) { const i0 = Math.floor((p.x - N.b[0]) / C), j0 = Math.floor((p.y - N.b[1]) / C), l0 = Math.floor((p.z - N.b[2]) / C); let m = -1, d0 = 1e9; for (let r = 0; r <= R; r++) { for (let j = j0 - r; j <= j0 + r; j++) for (let l = l0 - r; l <= l0 + r; l++) for (let i = i0 - r; i <= i0 + r; i++) { if (Math.max(Math.abs(i - i0), Math.abs(j - j0), Math.abs(l - l0)) !== r || i < 0 || j < 0 || l < 0 || i >= N.n[0] || j >= N.n[1] || l >= N.n[2]) continue; const k = (j * N.n[2] + l) * N.n[0] + i; if (!N.t[k]) continue; const d = (i - i0) ** 2 + (j - j0) ** 2 * 1.3 + (l - l0) ** 2; if (d < d0) { d0 = d; m = k; } } if (m >= 0 && r > 0) return m; if (m >= 0) return m; } return m; }
/** recherche de chemin étalée sur plusieurs images ; cout = [sol, mur, plafond] */
export class Route {
  constructor(N, a, b, cout = [1, 1.25, 1.2]) { this.N = N; this.a = a; this.b = b; this.c = [9, ...cout]; this.fini = a < 0 || b < 0 ? -1 : a === b ? 1 : 0; this.l = a === b && a >= 0 ? [a] : null; if (this.fini) return; this.s = ++N.s; this.h = [a]; this.k = [0]; N.g[a] = 0; N.p[a] = -1; N.v[a] = this.s; this.n = 0; }
  h_(k) { const n = this.N.n, b = this.b; return .92 * Math.hypot(k % n[0] - b % n[0], (k / n[0] | 0) % n[2] - (b / n[0] | 0) % n[2], (k / (n[0] * n[2]) | 0) - (b / (n[0] * n[2]) | 0)); }
  pousse(k, f) { const h = this.h, q = this.k; let i = h.length; h.push(k); q.push(f); while (i) { const p = i - 1 >> 1; if (q[p] <= f) break; h[i] = h[p]; q[i] = q[p]; i = p; } h[i] = k; q[i] = f; }
  tire() { const h = this.h, q = this.k, r = h[0], a = h.pop(), f = q.pop(), n = h.length; if (n) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && q[c + 1] < q[c]) c++; if (q[c] >= f) break; h[i] = h[c]; q[i] = q[c]; i = c; } h[i] = a; q[i] = f; } return r; }
  /** avance de m cases ; rend vrai quand c'est terminé */
  avance(m = 900) {
    if (this.fini) return true; const N = this.N, [nx, , nz] = N.n, L = nx * nz, t = N.t, s = this.s; if (N.s !== s) { this.fini = -1; return true; }
    while (m-- > 0) {
      if (!this.h.length || ++this.n > 90000) { this.fini = -1; return true; } const k = this.tire(); if (N.f[k] === s) continue; N.f[k] = s; if (k === this.b) { const l = []; for (let q = k; q >= 0; q = N.p[q]) l.push(q); this.l = l.reverse(); this.fini = 1; return true; }
      const i = k % nx, l = (k / nx | 0) % nz, j = k / L | 0, g0 = N.g[k], ouv = (a, b, c) => { const x = i + a, z = l + c, y = j + b; return x >= 0 && x < nx && z >= 0 && z < nz && y >= 0 && y < N.n[1] && t[(y * nz + z) * nx + x] > 0; };
      for (const [a, b, c, w] of VOI) { if (!ouv(a, b, c)) continue; if (w > 1 && !((a ? ouv(a, 0, 0) : 1) && (b ? ouv(0, b, 0) : 1) && (c ? ouv(0, 0, c) : 1))) continue; const v = k + a + c * nx + b * L, g = g0 + w * this.c[t[v]]; if (N.v[v] === s && N.g[v] <= g) continue; N.v[v] = s; N.g[v] = g; N.p[v] = k; this.pousse(v, g + this.h_(v)); }
    } return false;
  }
}
const VOI = []; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) { const n = Math.abs(a) + Math.abs(b) + Math.abs(c); if (n && n < 3) VOI.push([a, b, c, Math.sqrt(n)]); }
/** le segment entre deux points reste-t-il sur des cases praticables ? */
export function droit(N, a, b) { const d = a.distanceTo(b), m = Math.ceil(d / .22); for (let q = 1; q < m; q++) { const u = q / m, i = Math.floor((a.x + (b.x - a.x) * u - N.b[0]) / C), j = Math.floor((a.y + (b.y - a.y) * u - N.b[1]) / C), l = Math.floor((a.z + (b.z - a.z) * u - N.b[2]) / C); if (i < 0 || j < 0 || l < 0 || i >= N.n[0] || j >= N.n[1] || l >= N.n[2] || !N.t[(j * N.n[2] + l) * N.n[0] + i]) return false; } return true; }
/** une case au hasard entre rmin et rmax d'un point */
export function hasardPres(N, p, rmin, rmax, bas = .8) { const c = new T.Vector3(); let r = -1; for (let e = 0; e < 60; e++) { const a = Math.random() * 6.283, d = rmin + (rmax - rmin) * Math.random(); const k = caseDe(N, c.set(p.x + Math.cos(a) * d, Math.random() < bas ? p.y : p.y + (Math.random() - .3) * 5, p.z + Math.sin(a) * d), 2); if (k >= 0) { r = k; if (N.t[k] === 1 || Math.random() > bas) break; } } return r; }
/* ================= la horde : une carte faite pour des morts debout, et un champ qui montre le chemin à tous ================= */
const ZOM = {}; export const carteZ = z => ZOM[z];
/** t : 1 debout, 2 à plat ventre (conduits), 3 paroi où grimper, 4 bord d'une ouverture au plafond ; h : hauteur de la case au-dessus de son sol, en demi-centimètres */
export function batirZom(z) {
  const N = NAV[z], av = lieu.v, n = N.t.length, t = new Uint8Array(n), h = new Uint8Array(n), p = new T.Vector3(), bas = new T.Vector3(0, -1, 0), haut = new T.Vector3(0, 1, 0); aller(z);
  for (let k = 0; k < n; k++) if (N.t[k]) { centre(N, k, p); const b = rayon(p, bas, 1.3); if (b < 1.06) { const s = b + rayon(p, haut, 1.7); if (s > 1.72 && distance(p.x, p.y - b + 1.4, p.z) > .19) t[k] = 1; else if (s > .6) t[k] = 2; h[k] = Math.round(b * 200); } else t[k] = N.t[k] === 2 ? 3 : 4; } aller(av); return { t, h };
}
export async function chargerZom(z) { if (ZOM[z]) return ZOM[z]; const N = await chargerNav(z); let q; try { const r = await fetch(B + 'zom_' + z + '.bin' + emp('mod/zom_' + z + '.bin')); if (!r.ok) throw 0; const a = new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()), n = N.t.length; if (a.length !== 2 * n) throw 0; q = { t: a.subarray(0, n), h: a.subarray(n) }; } catch (e) { q = batirZom(z); } return ZOM[z] = relier(q, N.n, N.b); }
const PRIX = [0, 1, 1.6, 1.8, 3.4];
/** cases numérotées et voisines reliées : 1 pour ceux qui marchent, 2 pour ceux qui grimpent et rampent */
function relier({ t, h }, n, b) {
  const [nx, ny, nz] = n, L = nx * nz, id = new Int32Array(t.length).fill(-1), cel = []; for (let k = 0; k < t.length; k++) if (t[k]) { id[k] = cel.length; cel.push(k); } const m = cel.length, P = new Float32Array(m * 3), g = [0, 1].map(() => ({ d: new Int32Array(m + 1), v: [], c: [] })), sol = k => b[1] + ((k / L | 0) + .5) * C - h[k] / 200;
  for (let i = 0; i < m; i++) {
    const k = cel[i], x = k % nx, z = (k / nx | 0) % nz, y = k / L | 0, tk = t[k]; P[i * 3] = b[0] + (x + .5) * C; P[i * 3 + 1] = tk > 2 ? b[1] + (y + .5) * C - .75 : sol(k); P[i * 3 + 2] = b[2] + (z + .5) * C;
    const T_ = (a, e, c) => { const X = x + a, Z = z + c, Y = y + e; return X >= 0 && X < nx && Z >= 0 && Z < nz && Y >= 0 && Y < ny ? t[(Y * nz + Z) * nx + X] : 0; };
    for (const [a, e, c, w] of VOI) { const tv = T_(a, e, c); if (!tv) continue; const v = k + a + c * nx + e * L; let o = 1; if (w > 1) for (const q of [a && T_(a, 0, 0), e && T_(0, e, 0), c && T_(0, 0, c)]) if (q === 0 && !(e && tk < 3 && tv < 3)) o = 0; const dh = tk < 3 && tv < 3 ? Math.abs(sol(k) - sol(v)) : 0;
      if (tk === 1 && tv === 1 && dh <= .75 && o && (w === 1 || !(a && c) || T_(a, 0, 0) === 1 && T_(0, 0, c) === 1)) { g[0].v.push(id[v]); g[0].c.push(Math.round(w * 10)); } if (o && dh < 1.3) { g[1].v.push(id[v]); g[1].c.push(Math.round(w * 10 * PRIX[tv])); } }
    for (const q of g) q.d[i + 1] = q.v.length;
  }
  for (const q of g) { q.v = Int32Array.from(q.v); q.c = Uint8Array.from(q.c); }
  /* le plus grand ensemble où l'on marche : c'est là que la horde vit */
  const co = new Int32Array(m).fill(-1); let gros = -1, best = 0; for (let s = 0; s < m; s++) if (co[s] < 0 && t[cel[s]] === 1) { const l = [s]; co[s] = s; for (let a = 0; a < l.length; a++) for (let e = g[0].d[l[a]]; e < g[0].d[l[a] + 1]; e++) { const v = g[0].v[e]; if (co[v] < 0) { co[v] = s; l.push(v); } } if (l.length > best) { best = l.length; gros = s; } }
  const sols = []; for (let i = 0; i < m; i++) if (co[i] === gros) sols.push(i); return { t, n, b, id, cel, m, P, g, co, gros, sols, ty: i => t[cel[i]], grand: i => co[i] === gros };
}
/** numéro de la case la plus proche ; f : types voulus */
export function caseZ(M, x, y, z, R = 3, f = 0) { const n = M.n, b = M.b, i0 = Math.floor((x - b[0]) / C), j0 = Math.floor((y - b[1]) / C), l0 = Math.floor((z - b[2]) / C); let m = -1, d0 = 1e9; for (let r = 0; r <= R; r++) { for (let j = Math.max(0, j0 - r); j <= Math.min(n[1] - 1, j0 + r); j++) for (let l = Math.max(0, l0 - r); l <= Math.min(n[2] - 1, l0 + r); l++) for (let i = Math.max(0, i0 - r); i <= Math.min(n[0] - 1, i0 + r); i++) { if (Math.max(Math.abs(i - i0), Math.abs(j - j0), Math.abs(l - l0)) !== r) continue; const k = (j * n[2] + l) * n[0] + i, t = M.t[k]; if (!t || f && t !== f) continue; const d = (b[0] + (i + .5) * C - x) ** 2 + (b[1] + (j + .5) * C - y) ** 2 + (b[2] + (l + .5) * C - z) ** 2; if (d < d0) { d0 = d; m = M.id[k]; } } if (m >= 0) return m; } return m; }
/** champ de distances : chaque case sait à combien est le joueur le plus proche, et lequel */
export class Champ {
  constructor(M, g) { this.M = M; this.g = M.g[g]; this.d = new Uint16Array(M.m).fill(65535); this.q = new Uint8Array(M.m); this.B = Array.from({ length: 64 }, () => []); }
  viser(S) { const { d, q, B } = this, { d: D, v: W, c: K } = this.g; d.fill(65535); let r = 0; for (const [i, s] of S) if (i >= 0) { d[i] = 0; q[i] = s; B[0].push(i); r++; } for (let c = 0; r > 0; c++) { const l = B[c & 63]; for (let a = 0; a < l.length; a++) { const i = l[a]; r--; if (d[i] !== c) continue; for (let e = D[i]; e < D[i + 1]; e++) { const v = W[e], w = c + K[e]; if (w < d[v]) { d[v] = w; q[v] = q[i]; B[w & 63].push(v); r++; } } } l.length = 0; } }
  suivant(i) { const { d, g } = this; let b = -1, m = d[i]; for (let e = g.d[i]; e < g.d[i + 1]; e++) { const v = g.v[e], w = d[v]; if (w < m) { m = w; b = v; } } return b; }
}
/** peut-on marcher tout droit d'un point à l'autre ? */
export function droitZ(M, ax, ay, az, bx, by, bz) { const d = Math.hypot(bx - ax, by - ay, bz - az), m = Math.ceil(d / .2), n = M.n, b = M.b; for (let q = 1; q <= m; q++) { const u = q / m, i = Math.floor((ax + (bx - ax) * u - b[0]) / C), j = Math.floor((ay + (by - ay) * u - b[1]) / C), l = Math.floor((az + (bz - az) * u - b[2]) / C); if (i < 0 || j < 0 || l < 0 || i >= n[0] || j >= n[1] || l >= n[2] || M.t[(j * n[2] + l) * n[0] + i] !== 1) return false; } return true; }
