// Hard Monkey — la carte du terminal : vue de dessus du niveau, relevée sur ses vrais murs, le joueur toujours au milieu
import { distance, appui, lieu, lieuDe } from './monde.js';
/* une case fait 25 cm ; la feuille couvre 128 m autour de l'endroit où on l'ouvre. On part du joueur et on avance de proche en proche : une porte fermée se voit comme un mur */
const K = .25, N = 512, VIDE = 0, SOL = 1, MUR = 2, BORD = 3, VOIS = [1, -1, N, -N];
let F = null, cle = '';
const feuille = (x, z) => { const c = document.createElement('canvas'); c.width = c.height = N; const k = c.getContext('2d'); return { x0: Math.floor(x / K) - N / 2, z0: Math.floor(z / K) - N / 2, t: new Uint8Array(N * N), h: new Int16Array(N * N), q: [], a: 0, c, k, im: k.createImageData(N, N), sale: 1, r: [] }; };
const iDe = (f, x, z) => { const i = Math.floor(x / K) - f.x0, j = Math.floor(z / K) - f.z0; return i < 1 || j < 1 || i > N - 2 || j > N - 2 ? -1 : j * N + i; };
const X_ = (f, i) => (f.x0 + i % N + .5) * K, Z_ = (f, i) => (f.z0 + (i / N | 0) + .5) * K;
function peindre(f, i) { const d = f.im.data, o = i * 4, t = f.t[i]; let r = 0, g = 0, b = 0, a = 0; if (t === SOL) { const v = Math.max(-26, Math.min(30, (f.h[i] - f.y0) * .09)); r = 22 + v * .3; g = 74 + v; b = 68 + v * .9; a = 235; } else if (t === MUR) { r = 118; g = 255; b = 218; a = 255; } else if (t === BORD) { r = 40; g = 130; b = 116; a = 255; } d[o] = r; d[o + 1] = g; d[o + 2] = b; d[o + 3] = a; f.sale = 1; }
/** ce qu'il y a dans cette case, en venant d'un sol à la hauteur y (cm) */
let LIM = null;
function sonder(f, i, y) {
  const x = X_(f, i), z = Z_(f, i), y0 = y / 100; if (LIM && (x < LIM[0] || z < LIM[1] || x > LIM[2] || z > LIM[3])) { f.t[i] = BORD; return peindre(f, i); } if (distance(x, y0 + 1.05, z) < .13) { f.t[i] = MUR; return peindre(f, i); }
  const s = appui(x, y0 + 1.05, z); if (s < y0 - 1.6) { f.t[i] = BORD; f.h[i] = y; return peindre(f, i); } if (s > y0 + .75) { f.t[i] = MUR; return peindre(f, i); }
  f.t[i] = SOL; f.h[i] = Math.round(s * 100); f.q.push(i); peindre(f, i);
}
/** relève encore un peu de la carte, pendant ms millisecondes au plus ; p : la tête du joueur */
export function releverCarte(p, zone, etape, ms = 1.2, graines, bornes) {
  LIM = bornes || null;
  const c = lieuDe(zone) + '|' + etape; if (c !== cle) { cle = c; F = null; } const y = Math.round(appui(p.x, p.y - .1, p.z) * 100);
  if (!F) { F = { l: [feuille(p.x, p.z)], n: 0 }; F.l[0].y0 = y; }
  let f = F.l[F.n], i = iDe(f, p.x, p.z);
  if (i < 0) { F = { l: [feuille(p.x, p.z)], n: 0 }; f = F.l[0]; f.y0 = y; i = iDe(f, p.x, p.z); }
  /* un autre étage : une autre feuille */
  if (f.t[i] === SOL && Math.abs(f.h[i] - y) > 190) { let n = F.l.findIndex(g => { const e = iDe(g, p.x, p.z); return e >= 0 && g.t[e] === SOL && Math.abs(g.h[e] - y) <= 190; }); if (n < 0) { const g = feuille(p.x, p.z); g.y0 = y; F.l.push(g); if (F.l.length > 4) F.l.shift(); n = F.l.length - 1; } F.n = n; f = F.l[n]; i = iDe(f, p.x, p.z); }
  const fin = performance.now() + ms; if (f.t[i] !== SOL) { f.t[i] = SOL; f.h[i] = y; f.q.push(i); peindre(f, i); }
  /* autour du joueur on regarde de nouveau : une porte s'est ouverte, un mur est tombé */
  for (let n = 0; n < 14; n++) { const e = iDe(f, p.x + (Math.random() - .5) * 7, p.z + (Math.random() - .5) * 7); if (e < 0 || !f.t[e]) continue; const v = VOIS.map(d => e + d).find(v => f.t[v] === SOL); if (f.t[e] === MUR && v !== undefined) sonder(f, e, f.h[v]); else if (f.t[e] === SOL && distance(X_(f, e), f.h[e] / 100 + 1.05, Z_(f, e)) < .13) { f.t[e] = MUR; peindre(f, e); } }
  /* les autres pièces du même étage, même derrière une porte fermée */ if (!f.g) { f.g = 1; for (const [x, z] of graines?.() || []) { const e = iDe(f, x, z); if (e < 0 || f.t[e]) continue; const s = Math.round(appui(x, y / 100 + 1.05, z) * 100); if (Math.abs(s - y) < 110 && distance(x, s / 100 + 1.05, z) > .2) { f.t[e] = SOL; f.h[e] = s; f.q.push(e); peindre(f, e); } } }
  let n = 0; while (f.a < f.q.length) { const e = f.q[f.a++], x = e % N, z = e / N | 0; if (x > 1 && z > 1 && x < N - 2 && z < N - 2) for (const d of VOIS) if (f.t[e + d] === VIDE) sonder(f, e + d, f.h[e]); if (++n % 8 === 0 && performance.now() > fin) break; }
  if (f.a > 4000) { f.q.splice(0, f.a); f.a = 0; } return f;
}
export const oublierCarte = () => { F = null; cle = ''; };
export const carteRelevee = () => { const f = F?.l[F.n]; if (!f) return null; let sol = 0, mur = 0; for (const t of f.t) t === SOL ? sol++ : t === MUR && mur++; return { sol, mur, reste: f.q.length - f.a, etages: F.l.length }; };
const ECH = [9, 16, 30, 52]; export const NZ = ECH.length, portee = z => ECH[z];
/** où tombe un point du monde sur la carte : [x, y] en pixels, centre en 0,0 ; cap : angle du regard, 0 = nord en haut */
export const versCarte = (dx, dz, cap, e) => { const c = Math.cos(cap), s = Math.sin(cap); return [(dx * c - dz * s) * e, (dx * s + dz * c) * e]; };
/** l'inverse : un doigt sur la carte, un point du monde */
export const versMonde = (u, v, cap, e) => { const c = Math.cos(cap), s = Math.sin(cap); return [(u * c + v * s) / e, (-u * s + v * c) / e]; };
const COUL = { but: '#ffb347', ami: '#6fd0ff', aterre: '#ff5a4a', caisse: '#ffe27a', arme: '#d5e2dd', serum: '#ff8ad0', lieu: '#bff5e4', mien: '#ff7ae0', soin: '#8dff6a' };
function signe(x, t, r) { x.fillStyle = COUL[t] || '#fff'; x.strokeStyle = 'rgba(0,12,10,.9)'; x.lineWidth = r * .32; x.beginPath(); if (t === 'but') { x.moveTo(0, -r); x.lineTo(r * .8, 0); x.lineTo(0, r); x.lineTo(-r * .8, 0); } else if (t === 'caisse') x.roundRect(-r * .7, -r * .55, r * 1.4, r * 1.1, r * .2); else if (t === 'mien') { x.arc(0, -r * .5, r * .62, 2.6, 6.83); x.lineTo(0, r * .85); } else if (t === 'soin' || t === 'aterre') { const a = r * .3, b = r * .8; for (const [u, v] of [[-a, -b], [a, -b], [a, -a], [b, -a], [b, a], [a, a], [a, b], [-a, b], [-a, a], [-b, a], [-b, -a], [-a, -a]]) x.lineTo(u, v); } else x.arc(0, 0, r * (t === 'arme' ? .4 : .62), 0, 7); x.closePath(); x.stroke(); x.fill(); }
/** dessine la carte dans un carré de côté L ; o : { p, yaw, zoom, nord, points: [{p, t, n, a}], route: [Vector3] } */
export function dessinerCarte(x, L, o) {
  const f = F?.l[F.n], R = L / 2, e = R / ECH[o.zoom], cap = o.nord ? 0 : o.yaw, T_ = q => versCarte(q.x - o.p.x, q.z - o.p.z, cap, e); x.save(); x.clearRect(0, 0, L, L); x.beginPath(); x.roundRect(3, 3, L - 6, L - 6, 26); x.clip(); x.fillStyle = '#04110f'; x.fillRect(0, 0, L, L); x.translate(R, R);
  { /* quadrillage tous les cinq mètres */ x.save(); x.rotate(cap); x.strokeStyle = 'rgba(70,190,165,.13)'; x.lineWidth = 1.5; const g = (o.zoom > 2 ? 10 : 5) * e, m = R * 1.5, ox = -((o.p.x * e) % g), oz = -((o.p.z * e) % g); x.beginPath(); for (let k = -Math.ceil(m / g); k <= Math.ceil(m / g); k++) { x.moveTo(ox + k * g, -m); x.lineTo(ox + k * g, m); x.moveTo(-m, oz + k * g); x.lineTo(m, oz + k * g); } x.stroke(); x.restore(); }
  if (f) { if (f.sale) { f.k.putImageData(f.im, 0, 0); f.sale = 0; } x.save(); x.rotate(cap); x.scale(e, e); x.imageSmoothingEnabled = true; x.drawImage(f.c, f.x0 * K - o.p.x, f.z0 * K - o.p.z, N * K, N * K); x.restore(); }
  if (o.route?.length > 1) { x.strokeStyle = 'rgba(255,179,71,.85)'; x.lineWidth = 7; x.lineJoin = 'round'; x.setLineDash([16, 10]); x.beginPath(); for (const q of o.route) x.lineTo(...T_(q)); x.stroke(); x.setLineDash([]); }
  x.textAlign = 'center'; x.textBaseline = 'middle'; const b = R - 30;
  for (const q of o.points) {
    let [u, v] = T_(q.p); const m = Math.max(Math.abs(u), Math.abs(v)), loin = m > b; if (loin && !['but', 'ami', 'mien', 'aterre'].includes(q.t)) continue; if (loin) { u *= b / m; v *= b / m; }
    if (q.t === 'nom') { x.font = `800 ${Math.max(15, Math.min(24, 260 / ECH[o.zoom]))}px system-ui,Roboto,sans-serif`; x.lineWidth = 5; x.strokeStyle = 'rgba(0,14,12,.85)'; x.strokeText(q.n, u, v); x.fillStyle = COUL.lieu; x.fillText(q.n, u, v); continue; }
    x.save(); x.translate(u, v); if (q.t === 'but' && !loin) { x.strokeStyle = `rgba(255,179,71,${.9 - (o.t % 1.4) / 1.6})`; x.lineWidth = 3; x.beginPath(); x.arc(0, 0, 16 + (o.t % 1.4) * 22, 0, 7); x.stroke(); } signe(x, q.t, loin ? 13 : q.t === 'arme' ? 14 : 18);
    if (q.n && !loin && o.zoom < 3) { x.font = '700 19px system-ui,Roboto,sans-serif'; x.lineWidth = 5; x.strokeStyle = 'rgba(0,14,12,.9)'; x.strokeText(q.n, 0, 32); x.fillStyle = COUL[q.t] || '#fff'; x.fillText(q.n, 0, 32); } x.restore();
  }
  /* toi, au milieu, et ce que tu regardes */ x.save(); x.rotate(cap - o.yaw); const c = x.createRadialGradient(0, 0, 8, 0, 0, 120); c.addColorStop(0, 'rgba(190,255,235,.42)'); c.addColorStop(1, 'rgba(190,255,235,0)'); x.fillStyle = c; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 120, -Math.PI / 2 - .55, -Math.PI / 2 + .55); x.fill(); x.fillStyle = '#ffffff'; x.strokeStyle = '#03211b'; x.lineWidth = 4; x.beginPath(); x.moveTo(0, -20); x.lineTo(14, 15); x.lineTo(0, 7); x.lineTo(-14, 15); x.closePath(); x.stroke(); x.fill(); x.restore();
  /* la boussole, sur le bord */ for (const [t, a] of [['N', 0], ['E', Math.PI / 2], ['S', Math.PI], ['O', -Math.PI / 2]]) { const [u, v] = versCarte(Math.sin(a), -Math.cos(a), cap, 1), k = (R - 22) / Math.max(Math.abs(u), Math.abs(v)); x.beginPath(); x.arc(u * k, v * k, 17, 0, 7); x.fillStyle = t === 'N' ? '#ffb347' : 'rgba(4,26,22,.92)'; x.fill(); x.lineWidth = 2; x.strokeStyle = t === 'N' ? '#fff' : '#4fe0c0'; x.stroke(); x.fillStyle = t === 'N' ? '#1c1203' : '#bff5e4'; x.font = '900 21px system-ui,Roboto,sans-serif'; x.fillText(t, u * k, v * k + 1); }
  x.restore(); x.lineWidth = 4; x.strokeStyle = '#4fe0c0'; x.beginPath(); x.roundRect(3, 3, L - 6, L - 6, 26); x.stroke();
}
