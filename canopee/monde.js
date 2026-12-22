// La Canopée — décor, collisions et lumière précalculée
import * as T from './lib/three.module.js';
import { mergeGeometries } from './lib/BufferGeometryUtils.js';

let graine = 11;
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
  const e = Math.hypot(x - ETANG.x, z - ETANG.z); h = T.MathUtils.lerp(h, -1.5, 1 - liss(e, 4.5, 9));
  if (r > 46) h += Math.min(17, Math.pow(r - 46, 1.45) * 1.15) * (.75 + .5 * bruit(x * .16, z * .16));
  return h;
}

/* ---------- collisions : formes simples rangées dans une grille ---------- */
const C = 4, cases = new Map(), prims = [];
function ranger(p, x, z, r) {
  prims.push(p);
  for (let i = Math.floor((x - r) / C); i <= Math.floor((x + r) / C); i++) for (let j = Math.floor((z - r) / C); j <= Math.floor((z + r) / C); j++) {
    const k = i * 1000 + j; (cases.get(k) || cases.set(k, []).get(k)).push(p);
  }
}
const cyl = (x, z, r, y0, y1, o = {}) => ranger({ t: 0, x, z, r, y0, y1, ...o }, x, z, r + 1.2);
const boite = (x, y, z, hx, hy, hz, a = 0, o = {}) => ranger({ t: 1, x, y, z, hx, hy, hz, c: Math.cos(a), s: Math.sin(a), ...o }, x, z, Math.hypot(hx, hz) + 1.2);
const ombre = (x, y, z, r) => ranger({ t: 2, x, y, z, r }, x, z, r);
function dist(p, x, y, z) {
  if (p.t === 0) {
    const a = Math.hypot(x - p.x, z - p.z) - p.r, b = Math.abs(y - (p.y0 + p.y1) / 2) - (p.y1 - p.y0) / 2;
    return Math.min(Math.max(a, b), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0));
  }
  const dx = x - p.x, dz = z - p.z, u = dx * p.c - dz * p.s, w = dx * p.s + dz * p.c;
  const a = Math.abs(u) - p.hx, b = Math.abs(y - p.y) - p.hy, c = Math.abs(w) - p.hz;
  return Math.min(Math.max(a, b, c), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(c, 0));
}
export const salon = { actif: true, murs: false, hx: 3.4, hz: 3 };
/** distance au solide le plus proche ; genre 'prise' inclut lianes et échelles */
export function distance(x, y, z, prise = false) {
  if (salon.actif) {
    let d = y; if (salon.murs) d = Math.min(d, salon.hx - Math.abs(x), salon.hz - Math.abs(z)); return d;
  }
  let d = (y - sol(x, z)) * .85; if (prise) d = 9;
  const l = cases.get(Math.floor(x / C) * 1000 + Math.floor(z / C));
  if (l) for (const p of l) if (p.t < 2 && (prise || !p.liane)) d = Math.min(d, dist(p, x, y, z));
  return d;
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
export function rayon(o, d, max) { let t = .05; for (let i = 0; i < 70 && t < max; i++) { const q = distance(o.x + d.x * t, o.y + d.y * t, o.z + d.z * t); if (q < .02) return t; t += Math.max(.03, q * .9); } return max; }
/** hauteur de marche sous un point (plateformes comprises) */
export function appui(x, y, z) { let t = 0; for (let i = 0; i < 40 && t < 20; i++) { const d = distance(x, y - t, z); if (d < .03) break; t += Math.max(.04, d * .95); } return y - t; }

/* ---------- textures dessinées ---------- */
function toile(n, f) {
  const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); f(x, n);
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
const grain = (f) => toile(256, (x, n) => { const d = x.createImageData(n, n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const v = clamp(f(i / n, j / n), 0, 1) * 255, k = (j * n + i) * 4; d.data[k] = d.data[k + 1] = d.data[k + 2] = v; d.data[k + 3] = 255; } x.putImageData(d, 0, 0); });
const fbm = (u, v, a, b) => { let s = 0, k = .5; for (let i = 0; i < 4; i++) { const w = (x) => bruit(x * a, v * b) ; const m = u; s += k * (w(u) * (1 - m) + w(u - 1) * m); a *= 2; b *= 2; k *= .5; } return s; };
export function textures() {
  return {
    ecorce: grain((u, v) => { const r = Math.abs(Math.sin((u * 9 + fbm(u, v, 5, 3) * 1.6) * Math.PI)); return .45 + .5 * Math.pow(r, .5) - .28 * fbm(u, v, 30, 9); }),
    pierre: grain((u, v) => .5 + .5 * fbm(u, v, 9, 9) - .2 * Math.pow(1 - Math.abs(fbm(u, v, 5, 5) - .47) * 2, 24)),
    bois: grain((u, v) => { const p = (v * 4) % 1; return (p < .05 ? .25 : .72 + .12 * hh(Math.floor(v * 4), 3)) - .25 * fbm(u, v, 4, 60); }),
    chaume: grain((u, v) => .35 + .65 * fbm(u, v, 60, 5) * (1 - .4 * ((v * 5) % 1))),
    terre: grain((u, v) => .55 + .55 * fbm(u, v, 14, 14) - .12 * hh(Math.floor(u * 128), Math.floor(v * 128))),
    feuilles: toile(256, (x, n) => { x.clearRect(0, 0, n, n); for (let i = 0; i < 74; i++) { const a = i * 2.4, r = Math.sqrt(i / 74) * n * .4, k = 150 + 100 * hh(i, 2) | 0; x.save(); x.translate(n / 2 + Math.cos(a) * r, n / 2 + Math.sin(a) * r); x.rotate(a + hh(i, 5) * 1.5); x.fillStyle = `rgb(${k},${k},${k})`; x.beginPath(); x.moveTo(-19, 0); x.quadraticCurveTo(0, -12, 23, 0); x.quadraticCurveTo(0, 12, -19, 0); x.fill(); x.strokeStyle = 'rgba(40,40,40,.35)'; x.beginPath(); x.moveTo(-17, 0); x.lineTo(19, 0); x.stroke(); x.restore(); } }),
    fougere: toile(256, (x, n) => { x.clearRect(0, 0, n, n); for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * .33, L = n * (.92 - .07 * Math.abs(k - 3)); for (let i = 3; i < 24; i++) { const t = i / 24, px = n / 2 + Math.cos(a) * L * t, py = n + Math.sin(a) * L * t + t * t * 30 * Math.abs(k - 3) / 3, w = 26 * Math.sin(Math.PI * Math.min(1, t * .9 + .12)); const c = 120 + 110 * t | 0; x.strokeStyle = `rgb(${c},${c},${c})`; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(px + Math.cos(a + 1.1) * w, py + Math.sin(a + 1.1) * w); x.lineTo(px, py); x.lineTo(px + Math.cos(a - 1.1) * w, py + Math.sin(a - 1.1) * w); x.stroke(); } } }),
    halo: toile(64, (x) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }),
  };
}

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
export const LUNE = V(.42, .72, .38).normalize();

export function construire(scene) {
  const tx = textures(), lots = {}, lampes = [], flammes = [], G = new T.Group(); scene.add(G);
  const M4 = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), U = V(1, 1, 1);
  function mettre(lot, g, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s = 1) { M4.compose(V(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), typeof s === 'number' ? V(s, s, s) : s); g.applyMatrix4(M4); if (g.index) g = g.toNonIndexed(); (lots[lot] ||= []).push(g); return g; }
  function peindre(g, coul, var_ = .12, ech = 1) { const n = g.attributes.position.count, a = new Float32Array(n * 3), c = lin(coul), p = g.attributes.position; for (let i = 0; i < n; i++) { const k = 1 - var_ + 2 * var_ * bruit(p.getX(i) * 3 * ech + 9, p.getY(i) * 3 * ech + p.getZ(i) * 2 * ech); a[i * 3] = c.r * k; a[i * 3 + 1] = c.g * k; a[i * 3 + 2] = c.b * k; } g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; }
  /** pavé taillé irrégulier, uv à l'échelle du monde */
  function bloc(lot, w, h, d, coul, x, y, z, ry = 0, rx = 0, rz = 0, usure = .05) {
    const g = new T.BoxGeometry(w, h, d, 2, 2, 2).toNonIndexed(), p = g.attributes.position, u = g.attributes.uv, n = g.attributes.normal;
    for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i); u.setXY(i, (Math.abs(n.getX(i)) > .5 ? c : a) * .5 + x, (Math.abs(n.getY(i)) > .5 ? c : b) * .5 + z); const k = usure * (hh(a * 7 + x, b * 5 + c * 3 + z) - .5) * 2, bord = (Math.abs(a) > w * .4) + (Math.abs(b) > h * .4) + (Math.abs(c) > d * .4) > 1 ? 1 - usure * 1.2 : 1; p.setXYZ(i, a * bord + k * .5, b * (bord > .99 ? 1 : 1 - usure * .4), c * bord + k * .5); }
    g.computeVertexNormals(); return mettre(lot, peindre(g, coul, .2), x, y, z, ry, rx, rz);
  }
  const corde = (a, b, r, coul, fl = 0, n = 10) => { const pts = []; for (let i = 0; i <= n; i++) { const t = i / n; pts.push(V().lerpVectors(a, b, t).add(V(0, -fl * 4 * t * (1 - t), 0))); } const g = new T.TubeGeometry(new T.CatmullRomCurve3(pts), n * 2, r, 5); mettre('ecorce', peindre(g, coul)); };
  const lampe = (x, y, z, c = '#ff9a3c', k = 1.6, r = 9, fl = true) => { const o = { x, y, z, c: lin(c).lerp(lin('#ffd9b0'), .22).multiplyScalar(k), r }; lampes.push(o); if (fl) flammes.push(o); };
  const feuillage = [];
  const touffe = (x, y, z, r, c) => { feuillage.push({ x, y, z, r, c }); ombre(x, y, z, r * .75); };

  /* arbres */
  const MOUSSE = lin('#4d6b2c'), ECORCE = lin('#6b4a33');
  function arbre(x, z, r, h, geant) {
    const y = sol(x, z), an = [], pen = entre(-.03, .03), pn = entre(-.03, .03), N = geant ? 16 : 9;
    for (let i = 0; i <= N; i++) { const t = i / N, ev = 1 + 1.3 * Math.pow(1 - t, 9) - .35 * t; an.push([pen * h * t * t, h * t, pn * h * t * t, r * ev, r * ev]); }
    const g = tube(an, geant ? 20 : 10, (i, k, a) => ECORCE.clone().lerp(MOUSSE, clamp(1.1 - a[1] / (h * .4) + .5 * Math.sin(k * 6.3), 0, .85)), { bosse: .3, bouts: false, uv: geant ? 2 : 1 });
    mettre('ecorce', g, x, y - .3, z);
    cyl(x, z, r * .97, y - 2, y + h * .9, { arbre: 1 });
    const nr = geant ? 9 : 5; for (let i = 0; i < nr; i++) { const a = i / nr * 6.283 + entre(-.2, .2), L = r * entre(1.7, 2.9), pts = []; for (let j = 0; j <= 6; j++) { const t = j / 6, d = r * .75 + L * t, w = a + .35 * Math.sin(t * 3 + i), px = Math.cos(w) * d, pz = Math.sin(w) * d; pts.push(V(x + px, Math.max(sol(x + px, z + pz) + r * .16 * (1 - t) - .05, y + r * 1.1 * Math.pow(1 - t, 3.2)), z + pz)); } const c = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 12, r * .2, 6), p = c.attributes.position; for (let k = 0; k < p.count; k++) { const t = Math.floor(k / 7) / 12, m = pts[Math.min(6, Math.round(t * 6))]; p.setXYZ(k, m.x + (p.getX(k) - m.x) * (1 - .55 * t), m.y + (p.getY(k) - m.y) * (1 - .55 * t), m.z + (p.getZ(k) - m.z) * (1 - .55 * t)); } mettre('ecorce', peindre(c, '#5d5a35', .3)); }
    const nb = geant ? 7 : 4; for (let i = 0; i < nb; i++) { const a = i * 2.4 + entre(0, 1), y0 = y + h * entre(.66, .92), L = (geant ? 5.5 : 2.4) * entre(.7, 1.15), b = V(x + Math.cos(a) * L, y0 + L * .42, z + Math.sin(a) * L), g2 = new T.TubeGeometry(new T.CatmullRomCurve3([V(x, y0 - .5, z), V(x + Math.cos(a) * L * .45, y0 + L * .1, z + Math.sin(a) * L * .45), b]), 7, r * (geant ? .2 : .24), 6); mettre('ecorce', peindre(g2, '#5a4030')); for (let k = 0; k < (geant ? 4 : 2); k++) touffe(b.x + entre(-1, 1) * r * 1.6, b.y + entre(-.2, 1.1) * r, b.z + entre(-1, 1) * r * 1.6, (geant ? 2.5 : 1.7) * entre(.8, 1.2), alea()); if (geant && i % 2) liane(b.x * .8 + x * .2, b.z * .8 + z * .2, y0 + L * .2); }
    touffe(x, y + h * 1.02, z, geant ? 3.4 : 2, alea());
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
    if (i !== 2) { const a = ae + Math.PI, cx = x + Math.cos(a) * 1.9, cz = z + Math.sin(a) * 1.9; for (let k = 0; k < 12; k++) { const w = a + Math.PI + (k + 1.6) / 14.2 * 6.283; const px = cx + Math.cos(w) * 1.15, pz = cz + Math.sin(w) * 1.15; corde(V(px, y, pz), V(px, y + 1.75, pz), .13, k % 2 ? '#9a7448' : '#86623c', 0, 2); }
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
  // têtes sculptées de singes de part et d'autre de l'escalier
  [-1, 1].forEach(s => { const x = s * 3.1, z = TZ + 10, y = sol(x, z); const c = '#8b8872'; bloc('pierre', 1.7, .8, 1.7, '#75745f', x, y + .35, z); mettre('pierre', peindre(new T.SphereGeometry(.85, 18, 14), c, .25), x, y + 1.5, z, 0, 0, 0, V(1, 1.05, .9)); mettre('pierre', peindre(new T.SphereGeometry(.45, 14, 10), '#a19c84', .2), x, y + 1.2, z + .66, 0, 0, 0, V(1.15, .75, .8)); mettre('pierre', peindre(new T.SphereGeometry(.3, 10, 8), c, .2), x - .85, y + 1.6, z, 0, 0, 0, V(.45, 1, 1)); mettre('pierre', peindre(new T.SphereGeometry(.3, 10, 8), c, .2), x + .85, y + 1.6, z, 0, 0, 0, V(.45, 1, 1)); [-.3, .3].forEach(q => { mettre('pierre', peindre(new T.SphereGeometry(.17, 10, 8), '#23261c'), x + q, y + 1.68, z + .68); lampe(x + q, y + 1.68, z + .86, '#5dffb0', .5, 2.5, false); }); boite(x, y + 1, z, .85, 1.3, .85); lampe(x + s * 1.7, y + 1.7, z + .4, '#ff8a30', 1.6, 9); corde(V(x + s * 1.7, y, z + .4), V(x + s * 1.7, y + 1.5, z + .4), .07, '#4a3323', 0, 2); });
  // ruines éparses
  for (let i = 0; i < 26; i++) { const a = entre(0, 6.28), d = entre(12, 40), x = Math.cos(a) * d, z = Math.sin(a) * d; if (Math.hypot(x - ETANG.x, z - ETANG.z) < 8 || A.some(o => Math.hypot(x - o[0], z - o[1]) < 2.8) || (Math.abs(x) < 9.5 && z < -24)) continue; const g = new T.IcosahedronGeometry(1, 3), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const b = .75 + .5 * bruit(p.getX(k) * 1.4 + i * 7, p.getY(k) * 1.4 + p.getZ(k)); p.setXYZ(k, p.getX(k) * b, p.getY(k) * b * .8, p.getZ(k) * b); } g.computeVertexNormals(); const r = entre(.35, 1.1); mettre('pierre', peindre(g, i % 2 ? '#7d7b6b' : '#6b7750', .3), x, sol(x, z) + r * .15, z, entre(0, 6), 0, 0, r); cyl(x, z, r * .85, -3, sol(x, z) + r * .7); }

  /* entrée du laboratoire */
  { const x = -45, y = sol(-43, 0); [-2.4, 2.4].forEach(z => bloc('pierre', 3, 4.4, 1.3, '#8d938f', x, y + 2, z, 0, 0, 0, .02)); bloc('pierre', 3.2, 1.1, 6.2, '#7e8582', x, y + 4.4, 0, 0, 0, 0, .02); bloc('pierre', .3, 4, 3.6, '#0b0f0d', x - .8, y + 2, 0); boite(x, y + 2, 0, 1.4, 3, 3.1); lampe(x + 1.8, y + 4, 0, '#ff2a1c', 1.7, 11, false); lampe(x + 1.6, y + 1, 0, '#46ff9a', .7, 7, false); for (let k = 0; k < 9; k++) bloc('bois', .05, .5, .32, k % 2 ? '#e0b62c' : '#1c1c18', x + 1.63, y + 4.4, (k - 4) * .65, 0, .5, 0, 0); }

  /* feu de camp et tables */
  for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283; mettre('pierre', peindre(new T.IcosahedronGeometry(.2, 1), '#77736a', .3), Math.cos(a) * .75, sol(0, 0) + .06, Math.sin(a) * .75, i); } for (let i = 0; i < 5; i++) { const a = i * 1.26; corde(V(Math.cos(a) * .55, .05, Math.sin(a) * .55), V(-Math.cos(a) * .06, .5, -Math.sin(a) * .06), .07, '#2e2018', 0, 2); }
  lampe(0, .65, 0, '#ff8226', 3, 15); [[3, 1.6, .4], [-2.6, 2.5, -.7], [-1.2, -3.1, .3]].forEach(([x, z, a]) => { const y = sol(x, z); mettre('ecorce', peindre(new T.CylinderGeometry(.26, .29, 2, 12, 3).rotateZ(Math.PI / 2), '#6f4d33', .3), x, y + .22, z, a); boite(x, y + .2, z, 1, .26, .26, a); });
  const RAT = { x: 4.2, z: -2.4, y: sol(4.2, -2.4) + .95 }; bloc('bois', 2.6, .09, .8, '#8a6442', RAT.x, RAT.y - .05, RAT.z, -.5); boite(RAT.x, RAT.y - .06, RAT.z, 1.3, .06, .4, -.5); [[-1.1, -.3], [1.1, -.3], [-1.1, .3], [1.1, .3]].forEach(([a, b]) => { const c = Math.cos(-.5), s = Math.sin(-.5), x = RAT.x + a * c + b * s, z = RAT.z - a * s + b * c; corde(V(x, sol(x, z), z), V(x, RAT.y - .08, z), .05, '#5b402a', 0, 2); }); lampe(RAT.x + 1.6, RAT.y + .8, RAT.z - .5, '#ffa040', 1.4, 7); corde(V(RAT.x + 1.6, RAT.y - 1, RAT.z - .5), V(RAT.x + 1.6, RAT.y + .6, RAT.z - .5), .05, '#4d3524', 0, 2);
  // montants du piège à rondins
  [-4.6, 4.6].forEach(x => { const z = -21, y = sol(x, z); corde(V(x, y - .3, z), V(x * .96, y + 5.4, z), .2, '#5f452f', 0, 3); cyl(x, z, .22, y - 1, y + 5.3); }); corde(V(-4.6, sol(-4.6, -21) + 5.3, -21), V(4.6, sol(4.6, -21) + 5.3, -21), .15, '#6b4c33', 0, 3);

  /* falaise de la cascade */
  for (let i = 0; i < 15; i++) { const y = -1 + (i % 5) * 2.4, z = 3 + (Math.floor(i / 5) - 1) * 3.3; const g = new T.IcosahedronGeometry(1, 3), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const b = .8 + .45 * bruit(p.getX(k) * 1.6 + i * 3, p.getY(k) * 1.6 + p.getZ(k)); p.setXYZ(k, p.getX(k) * b, p.getY(k) * b, p.getZ(k) * b); } g.computeVertexNormals(); mettre('pierre', peindre(g, i % 3 ? '#6f7364' : '#58693f', .3), 41.8 + (i % 5) * .55, y, z, i, 0, 0, 2.3); } boite(42.5, 5, 3, 1.6, 7, 4.8);

  /* sol */
  { const n = 150, g = new T.PlaneGeometry(136, 136, n, n).rotateX(-Math.PI / 2), p = g.attributes.position, u = g.attributes.uv, c = new Float32Array(p.count * 3), a = lin('#6b5236'), b = lin('#4f7a2e'), m = lin('#7a7462'), k = new T.Color(); for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = sol(x, z), r = Math.hypot(x, z); p.setY(i, y); u.setXY(i, x * .22, z * .22); const chemin = Math.max(1 - liss(r, 2.5, 6), (1 - liss(Math.abs(x + Math.sin(z * .4) * .8), .8, 2)) * liss(-z, -1, 3) * (1 - liss(-z, 27, 31)), (1 - liss(Math.abs(z + Math.sin(x * .3)), .8, 2.1)) * liss(-x, 0, 4)); k.copy(b).multiplyScalar(.65 + .7 * bruit(x * .5, z * .5)).lerp(a, clamp(chemin * .9 + .35 * bruit(x * .2, z * .2 + 40) - .1, 0, 1)).lerp(m, liss(r, 47, 52) * .8); c.set([k.r, k.g, k.b], i * 3); } g.computeVertexNormals(); g.setAttribute('color', new T.BufferAttribute(c, 3)); (lots.terre = []).push(g.toNonIndexed()); }

  /* ---- lumière précalculée ---- */
  const dansOmbre = (x, y, z) => { for (let t = .35; t < 16; t += .62) { const a = x + LUNE.x * t, b = y + LUNE.y * t, c = z + LUNE.z * t, l = cases.get(Math.floor(a / C) * 1000 + Math.floor(c / C)); if (l) for (const p of l) if (p.t === 2 ? (a - p.x) ** 2 + (b - p.y) ** 2 + (c - p.z) ** 2 < p.r * p.r : !p.liane && dist(p, a, b, c) < 0) return p.t === 2 ? .3 : .08; } return 1; };
  const LUM = new T.Color('#9fd0ff').multiplyScalar(1.55), CIEL = new T.Color('#3f6f8a').multiplyScalar(.75), BAS = new T.Color('#27402c').multiplyScalar(.6), nn = V();
  function eclairer(g, memo = new Map()) {
    const p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color, s = c.array;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i); nn.set(n.getX(i), n.getY(i), n.getZ(i)); const cle = (x * 3 | 0) + ',' + (y * 3 | 0) + ',' + (z * 3 | 0) + (nn.dot(LUNE) > 0 ? 'a' : 'b'); let o = memo.get(cle); if (o === undefined) memo.set(cle, o = nn.dot(LUNE) > 0 ? dansOmbre(x + nn.x * .1, y + nn.y * .1, z + nn.z * .1) : 0);
      const L = Math.max(0, nn.dot(LUNE)) * o, h = nn.y * .5 + .5; let r = LUM.r * L + CIEL.r * h + BAS.r * (1 - h), v = LUM.g * L + CIEL.g * h + BAS.g * (1 - h), b = LUM.b * L + CIEL.b * h + BAS.b * (1 - h);
      for (const l of lampes) { const dx = l.x - x, dy = l.y - y, dz = l.z - z, d2 = dx * dx + dy * dy + dz * dz; if (d2 > l.r * l.r) continue; const d = Math.sqrt(d2) + .01, k = Math.max(.12, (dx * nn.x + dy * nn.y + dz * nn.z) / d * .85 + .15) * (1 - d / l.r) ** 2 * 3 / (1 + d2 * .12); r += l.c.r * k; v += l.c.g * k; b += l.c.b * k; }
      s[i * 3] *= r; s[i * 3 + 1] *= v; s[i * 3 + 2] *= b;
    } c.needsUpdate = true;
  }
  for (const k in lots) { const l = lots[k].map(g => { for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(a)) g.deleteAttribute(a); return g; }); const g = mergeGeometries(l); eclairer(g); const m = new T.Mesh(g, new T.MeshBasicMaterial({ map: tx[k], vertexColors: true })); m.matrixAutoUpdate = false; G.add(m); }

  /* feuillage : touffes de cartes découpées */
  const temps = { value: 0 };
  const vent = (m, amp) => { m.onBeforeCompile = s => { s.uniforms.uT = temps; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n vec3 ip=instanceMatrix[3].xyz; float vv=sin(uT*1.3+ip.x*.6+position.x)+.6*sin(uT*2.7+ip.z+position.y*2.); transformed.xz+=vv*${amp}*max(0.,position.y+.3);`); }; return m; };
  { const L = [], q = 13; for (let i = 0; i < q; i++) { const y = 1 - 2 * (i + .5) / q, r = Math.sqrt(1 - y * y), a = i * 2.4, d = V(Math.cos(a) * r, y, Math.sin(a) * r), g = new T.PlaneGeometry(1.35, 1.35); g.lookAt(d.clone().add(V(entre(-.4, .4), entre(-.2, .5), entre(-.4, .4)))); g.translate(d.x * .55, d.y * .45, d.z * .55); const c = [], p = g.attributes.position; for (let k = 0; k < 4; k++) { const f = .45 + .55 * clamp(p.getY(k) * .6 + .5, 0, 1); c.push(f, f, f); } g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); L.push(g); }
    const m = new T.InstancedMesh(mergeGeometries(L), vent(new T.MeshBasicMaterial({ map: tx.feuilles, alphaTest: .45, side: T.DoubleSide, vertexColors: true }), .03), feuillage.length), c = new T.Color(); feuillage.forEach((f, i) => { m.setMatrixAt(i, M4.compose(V(f.x, f.y, f.z), Q.setFromEuler(E.set(0, i * 1.7, 0)), V(f.r, f.r * .75, f.r))); let l = f.y > 8 ? .95 : .6; c.set(['#4f8f4a', '#5f9a3c', '#3c7f58', '#7a9a3a'][Math.floor(f.c * 4)]).multiplyScalar(l); lampes.forEach(o => { const d = Math.hypot(o.x - f.x, o.y - f.y, o.z - f.z); if (d < o.r) { const k = (1 - d / o.r) * .28; c.r += o.c.r * k; c.g += o.c.g * k * .8; c.b += o.c.b * k * .4; } }); m.setColorAt(i, c); }); m.frustumCulled = false; G.add(m); }
  /* fougères et herbes */
  function semis(tex, n, w, h, amp, coul, dmin, cartes) { const L = []; for (let i = 0; i < cartes; i++) { const g = new T.PlaneGeometry(w, h).translate(0, h / 2, 0); g.rotateX(-.25); g.rotateY(i / cartes * Math.PI * (cartes > 2 ? 2 : 1)); g.setAttribute('color', new T.Float32BufferAttribute([1.2, 1.2, 1.2, 1.2, 1.2, 1.2, .3, .3, .3, .3, .3, .3], 3)); L.push(g); } const m = new T.InstancedMesh(mergeGeometries(L), vent(new T.MeshBasicMaterial({ map: tex, alphaTest: .4, side: T.DoubleSide, vertexColors: true }), amp), n), c = new T.Color(); let i = 0; for (let t = 0; i < n && t < n * 6; t++) { const a = entre(0, 6.283), d = dmin + Math.sqrt(alea()) * (48 - dmin), x = Math.cos(a) * d, z = Math.sin(a) * d; if (Math.hypot(x - ETANG.x, z - ETANG.z) < 7 || (Math.abs(x) < 9 && z < -27 && z > -46) || (Math.abs(x) < 1.6 && z < 0) || (Math.abs(z) < 1.4 && x < 0) || A.some(o => Math.hypot(x - o[0], z - o[1]) < 1.3)) continue; m.setMatrixAt(i, M4.compose(V(x, sol(x, z) - .03, z), Q.setFromEuler(E.set(0, a * 9, 0)), U.clone().multiplyScalar(entre(.6, 1.4)))); c.set(coul[i % coul.length]).multiplyScalar(.35 + .75 * dansOmbre(x, sol(x, z) + .3, z)); lampes.forEach(o => { const q = Math.hypot(o.x - x, o.y - sol(x, z), o.z - z); if (q < o.r) { const k = (1 - q / o.r) ** 2 * .5; c.r += o.c.r * k; c.g += o.c.g * k; c.b += o.c.b * k * .5; } }); m.setColorAt(i++, c); } m.count = i; m.frustumCulled = false; G.add(m); }
  semis(tx.fougere, 620, 1.5, .95, .05, ['#5fa045', '#4b8f58', '#7fa83c'], 7, 3); semis(tx.fougere, 1500, .7, .38, .06, ['#6da548', '#88a94a'], 3.5, 2);

  /* ciel */
  const ciel = new T.Mesh(new T.SphereGeometry(180, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { l: { value: LUNE } }, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 d;uniform vec3 l;float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec3 c=mix(vec3(.05,.17,.2),vec3(.006,.018,.06),pow(y,.45));float m=dot(n,l);c+=vec3(.3,.5,.6)*pow(max(m,0.),24.)*.35+vec3(.5,.7,.8)*pow(max(m,0.),300.)*.5;float t=smoothstep(.9982,.9985,m);vec3 q=floor(n*14.);c=mix(c,vec3(1.,.97,.86)*(.82+.18*h(floor(n*260.))*step(.5,h(floor(n*60.)))),t);vec3 g=floor(n*150.);float s=step(.9972,h(g));c+=s*(1.-t)*vec3(.7,.8,1.)*h(g+1.)*smoothstep(.05,.4,y);gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` })); ciel.renderOrder = -10; G.add(ciel);

  /* flammes, halos, lucioles, eau */
  const quad = new T.PlaneGeometry(1, 1), pan = (coul, sub) => `mat4 m=instanceMatrix;vec3 c=(modelMatrix*vec4(m[3].xyz,1.)).xyz;vec3 f=cameraPosition-c;f.y=0.;f=normalize(f+1e-4);vec3 r=vec3(f.z,0.,-f.x);float s=length(m[1].xyz);vec3 w=c+r*position.x*s+vec3(0.,1.,0.)*position.y*s*${sub};`;
  const matF = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uT: temps }, vertexShader: `varying vec2 u;varying float g;void main(){${pan('', '1.5')}u=uv;g=c.x*3.+c.z;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`, fragmentShader: `varying vec2 u;varying float g;uniform float uT;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){vec2 p=u*2.-1.;float b=n(vec2(p.x*2.5+g,p.y*2.-uT*3.2))*.65+n(vec2(p.x*6.,p.y*4.-uT*5.+g))*.35;p.x+=(b-.5)*.7*u.y;float r=length(vec2(p.x*(1.2+u.y*1.6),p.y*.85+.25));float a=smoothstep(.85,.1,r+b*.45*u.y);vec3 c=mix(vec3(1.,.22,.02),vec3(1.,.85,.35),smoothstep(.25,.95,a));gl_FragColor=vec4(c*a*1.6,a);}` });
  const mf = new T.InstancedMesh(quad, matF, flammes.length); flammes.forEach((f, i) => { const s = i === flammes.findIndex(o => o.x === 0 && o.z === 0) ? 1.35 : .5; mf.setMatrixAt(i, M4.makeScale(s, s, s).setPosition(f.x, f.y + s * .25, f.z)); }); mf.frustumCulled = false; mf.renderOrder = 5; G.add(mf);
  const matH = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: { value: tx.halo }, uT: temps }, vertexShader: `varying vec2 u;varying vec3 k;uniform float uT;void main(){${pan('', '1.')}u=uv;k=instanceColor*(.85+.15*sin(uT*9.+c.x*5.)*sin(uT*6.3+c.z));gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`, fragmentShader: 'varying vec2 u;varying vec3 k;uniform sampler2D t;void main(){gl_FragColor=vec4(k*texture2D(t,u).a*.3,1.);}' });
  const mh = new T.InstancedMesh(quad, matH, lampes.length); lampes.forEach((f, i) => { const s = f.r * .38; mh.setMatrixAt(i, M4.makeScale(s, s, s).setPosition(f.x, f.y, f.z)); mh.setColorAt(i, f.c); }); mh.frustumCulled = false; mh.renderOrder = 6; G.add(mh);
  { const n = 170, p = [], g = new T.BufferGeometry(); for (let i = 0; i < n; i++) { const x = entre(-38, 38), z = entre(-38, 38); p.push(x, sol(x, z) + entre(.5, 4), z); } g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); const m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uT: temps }, vertexShader: 'uniform float uT;varying float a;void main(){vec3 p=position;float k=p.x*7.+p.z*3.;p+=vec3(sin(uT*.5+k),sin(uT*.8+k*2.)*.4,cos(uT*.4+k));a=pow(max(0.,sin(uT*1.5+k*5.)),3.);vec4 v=modelViewMatrix*vec4(p,1.);gl_PointSize=min(26.,70./-v.z);gl_Position=projectionMatrix*v;}', fragmentShader: 'varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.75,1.,.35)*a*smoothstep(.5,0.,r)*1.4,1.);}' })); m.frustumCulled = false; G.add(m); }
  const eau = (glsl) => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uT: temps, l: { value: LUNE } }, vertexShader: 'varying vec2 u;varying vec3 w;void main(){u=uv;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', fragmentShader: `varying vec2 u;varying vec3 w;uniform float uT;uniform vec3 l;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){${glsl}\n#include <colorspace_fragment>\n}` });
  const et = new T.Mesh(new T.CircleGeometry(ETANG.r + 1.2, 40).rotateX(-Math.PI / 2), eau('float a=n(w.xz*1.6+uT*.5),b=n(w.xz*1.9-uT*.4+7.);vec3 N=normalize(vec3((a-.5)*.7,1.,(b-.5)*.7)),V=normalize(cameraPosition-w);float f=pow(1.-max(dot(N,V),0.),3.);float s=pow(max(dot(reflect(-l,N),V),0.),70.);float e=smoothstep(3.5,0.,distance(w.xz,vec2(40.,3.)));gl_FragColor=vec4(mix(vec3(.01,.09,.09),vec3(.12,.36,.42),f)+s*vec3(.8,.9,1.)+e*smoothstep(.45,.75,n(w.xz*5.-uT*2.))*.5,.86);')); et.position.set(ETANG.x, ETANG.y, ETANG.z); G.add(et);
  const ch = new T.Mesh(new T.PlaneGeometry(4.6, 11.5, 1, 1), eau('float a=n(vec2(u.x*22.,u.y*5.+uT*3.4))*.6+n(vec2(u.x*50.,u.y*11.+uT*6.))*.4;float b=smoothstep(0.,.16,u.x)*smoothstep(1.,.84,u.x);gl_FragColor=vec4(mix(vec3(.1,.32,.4),vec3(.75,.93,1.),smoothstep(.35,.75,a))*.75,b*(.45+.5*a));')); ch.position.set(39.9, 5.1, 3); ch.rotation.y = -Math.PI / 2; G.add(ch);
  /* nappes de brume */
  { const n = 26, m = new T.InstancedMesh(quad, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: tx.halo }, uT: temps }, vertexShader: `varying vec2 u;varying float q;uniform float uT;void main(){${pan('', '.3')}w.x+=sin(uT*.1+c.z)*2.;u=uv;q=smoothstep(2.,9.,distance(cameraPosition,c));gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`, fragmentShader: 'varying vec2 u;varying float q;uniform sampler2D t;void main(){gl_FragColor=vec4(.2,.42,.45,texture2D(t,u).a*.15*q);}' }), n); for (let i = 0; i < n; i++) { const a = entre(0, 6.28), d = entre(14, 44), x = Math.cos(a) * d, z = Math.sin(a) * d, s = entre(9, 17); m.setMatrixAt(i, M4.makeScale(s, s, s).setPosition(x, sol(x, z) + 1, z)); } m.frustumCulled = false; m.renderOrder = 4; G.add(m); }
  return { groupe: G, temps, tx, plates, lampes, ratelier: RAT, sommet, TZ, collisions: prims.length };
}
