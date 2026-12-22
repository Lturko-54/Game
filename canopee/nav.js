// Silverdread — par où passe le monstre : sols, murs, plafonds et conduits, en cases d'un demi-mètre
import * as T from './lib/three.module.js';
import { aller, lieu, distance, normale } from './monde.js';
const C = .5, NAV = {}, B = new URL('mod/', import.meta.url).href;
/** limites de chaque lieu : x0, y0, z0, x1, y1, z1 */
export const BORNES = { couloirs: [-24, -1, -24, 24, 4.5, 24], complexe: [-24.3, -.5, -22.3, 24.3, 6.6, 22.3], ecole: [-38, 0, -17, 20, 7, 20], arene: [-26, -2, -26, 26, 15, 26], labo: [-20, 0, -38, 20, 3.5, 6] };
/** calcule la carte d'un lieu (fait une fois, hors du jeu ; secours si le fichier manque) */
export function batirNav(z, b = BORNES[z]) { const av = lieu.v, n = [0, 1, 2].map(i => Math.ceil((b[i + 3] - b[i]) / C)), t = new Uint8Array(n[0] * n[1] * n[2]), o = new T.Vector3(); aller(z); let k = 0; for (let j = 0; j < n[1]; j++) for (let l = 0; l < n[2]; l++) for (let i = 0; i < n[0]; i++, k++) { const x = b[0] + (i + .5) * C, y = b[1] + (j + .5) * C, w = b[2] + (l + .5) * C, d = distance(x, y, w); if (d < .26 || d > .98) continue; normale(x, y, w, o); t[k] = o.y > .6 ? 1 : o.y < -.6 ? 3 : 2; } aller(av); return NAV[z] = garder(z, t, n, b); }
/* on ne garde que le plus grand ensemble relié : jamais de monstre coincé dans un recoin */
function garder(z, t, n, b) { const N = t.length, id = new Int32Array(N), q = new Int32Array(N), dx = [1, -1, n[0], -n[0], n[0] * n[2], -n[0] * n[2]]; let c = 0, best = 0, bn = 0; for (let s = 0; s < N; s++) if (t[s] && !id[s]) { c++; let a = 0, e = 0; q[e++] = s; id[s] = c; while (a < e) { const u = q[a++], i = u % n[0], l = (u / n[0] | 0) % n[2]; for (let d = 0; d < 6; d++) { if (d === 0 && i === n[0] - 1 || d === 1 && !i || d === 2 && l === n[2] - 1 || d === 3 && !l) continue; const v = u + dx[d]; if (v >= 0 && v < N && t[v] && !id[v]) { id[v] = c; q[e++] = v; } } } if (e > bn) { bn = e; best = c; } } for (let s = 0; s < N; s++) if (id[s] !== best) t[s] = 0; return { t, n, b, nb: bn, g: new Float32Array(N), p: new Int32Array(N), v: new Uint32Array(N), f: new Uint32Array(N), s: 0 }; }
export async function chargerNav(z) { if (NAV[z]) return NAV[z]; try { const r = await fetch(B + 'nav_' + z + '.bin'); if (!r.ok) throw 0; const a = new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()), b = BORNES[z], n = [0, 1, 2].map(i => Math.ceil((b[i + 3] - b[i]) / C)); if (a.length !== n[0] * n[1] * n[2]) throw 0; let nb = 0; for (const x of a) if (x) nb++; return NAV[z] = { t: a, n, b, nb, g: new Float32Array(a.length), p: new Int32Array(a.length), v: new Uint32Array(a.length), f: new Uint32Array(a.length), s: 0 }; } catch (e) { return batirNav(z); } }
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
