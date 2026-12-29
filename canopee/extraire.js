// Hard Monkey — chapitre 2, la morgue : le fusible avalé. Des coups ouvrent le ventre, on en voit le bout, et il s'arrache à la main : la peau se tend, les fibres s'étirent puis claquent
import * as T from './lib/three.module.js';
import * as Son from './son.js';
import { N, hote, diffuser } from './reseau.js';
import { versMondeZ } from './mouv.js';
import { gicler, jet } from './sang.js';
import { P, G, H, ZJ, temps, Rendu, enMain, vibrer, choc, message } from './jeu.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), clamp = T.MathUtils.clamp, rd = x => Math.round(x * 1000) / 1000, xr = () => Rendu.xr.isPresenting;
/** course avant que tout lâche, en mètres ; fibres ; peau : tours, anneaux */
const COURSE = .44, NF = 9, LF = 11, NR = 6, PU = 22, PV = 9, REPOS = V(0, .015, 0);
let E = null;
/** le milieu de la plaie d'un corps couché sur sa table */
export function plaieDe(i, x, z) { for (const q of ZJ.values()) if (q.decor && q.ti === i && q.M) return versMondeZ(q, 1, V(.01, 1.05, .13), V()); return V(x, 1.17, z); }
const rouge = (c, r) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: 0, side: T.DoubleSide, emissive: c, emissiveIntensity: .10 });
export function creer(g) {
  const gr = new T.Group(); gr.visible = false; g.add(gr); const maille = (n, m, mat) => { const b = new T.BufferGeometry(), id = []; for (let i = 0; i < n - 1; i++) for (let j = 0; j < m; j++) { const a = i * m + j, c = i * m + (j + 1) % m; id.push(a, c, a + m, c, c + m, a + m); } b.setAttribute('position', new T.BufferAttribute(new Float32Array(n * m * 3), 3)); b.setIndex(id); const o = new T.Mesh(b, mat); o.frustumCulled = false; gr.add(o); return o; };
  const fib = [rouge('#8c1414', .22), rouge('#b04a3c', .3), rouge('#5e0a10', .2)], l = []; for (let i = 0; i < NF; i++) { const a = i / NF * 6.283 + (i * 7 % 5) * .13; l.push({ a, r: .0065 + .006 * (i * 5 % 7) / 6, m: maille(LF, NR, fib[i % 3]), casse: .40 + .55 * ((i * 4) % NF) / NF, n: 0, b: V(), e: V(), v: V() }); }
  E = { gr, l, peau: maille(PV, PU, rouge('#5a1a16', .3)), A: V(), p: V(), v: V(), s: 0, s0: 0, tend: 0, h: null, o: V(), t: 0, de: -1, vu: 0, fin: 0, env: 0, dech: 0, ax: V(0, 1, 0) };
}
export function raz() { if (!E) return; if (E.h) { E.h.objet = null; E.h.neuf = 1; } E.h = null; E.fin = E.s = E.dech = 0; E.de = -1; E.gr.visible = false; E.pose = 0; }
/** le bout apparaît dans la plaie */
export function montrer(p) { if (!E) return; E.A.set(...p); E.p.copy(E.A).add(REPOS); E.v.set(0, 0, 0); E.s = E.fin = E.dech = 0; E.pose = 1; for (const f of E.l) f.n = 0; }
/** le fusible penche du côté où on le tire */
export const incliner = q => q.setFromUnitVectors(HAUT, E.ax);
export const position = () => E.p, essai = () => E;
/** je le saisis */
export function saisir(h) { if (E.h || G.lab.fus[2] !== 'coince') return; enMain(h, null); E.h = h; E.t = 0; E.o.subVectors(E.p, h.ext); h.objet = { k: 'extrait', lacher: () => { if (E.h === h) { E.h = null; if (E.s < 1) message('Il est retourné dedans. Tire plus fort !', 2.5); } } }; h.neuf = 1; Son.jouer('tripes', E.p); vibrer(h, .6, 90); message(xr() ? 'Tire fort vers toi !' : 'Tu tires…', 2); }
export function recevoir(m, de) { if (!E || de === N.moi) return; E.de = de; E.vu = temps; (E.r ||= V()).set(...m.p); }
const HAUT = V(0, 1, 0), a0 = V(), b0 = V(), c0 = V(), d0 = V(), X = V(), Y = V(), qq = new T.Quaternion();
export function maj(dt, ici) {
  if (!E) return; const e = G.lab.fus[2]; if (e === 'coince' && !E.pose) montrer(G.lab.pos[2]); if (e === 'corps') { if (E.pose) raz(); return; } if (!E.pose) return;
  E.gr.visible = ici; const base = b0.copy(E.A).add(REPOS); let tenu = 0;
  if (e === 'coince') {
    if (E.h) { const h = E.h; E.t += dt; if (h.objet?.k !== 'extrait' || P.terre || P.perdu & 1 << h.i || P.tete.p.distanceTo(E.A) > 2.6) { if (h.objet?.k === 'extrait') { h.objet = null; h.neuf = 1; } E.h = null; } else { tenu = 1; if (xr()) a0.copy(h.ext).add(E.o).sub(base); else { /* sans casque, la main tire par à-coups vers soi */ const k = clamp(E.t / 1.7, 0, 1), s = k + .045 * Math.sin(E.t * 17) * (1 - k); a0.subVectors(P.tete.p, base).normalize().add(c0.set(0, 1.5, 0)).normalize().multiplyScalar(COURSE * 1.42 * s); }
      /* ça résiste : le fusible sort moins vite que la main, et jamais à travers le ventre */ const L = a0.length(); if (L > 1e-4) a0.multiplyScalar(Math.min(L * .72, COURSE * 1.05) / L); a0.y = Math.max(a0.y, -.01); E.p.lerp(c0.copy(base).add(a0), Math.min(1, dt * 18)); E.v.set(0, 0, 0); if (Math.random() < dt * 14) vibrer(h, .25 + .7 * E.s, 40); if ((E.env -= dt) < 0) { E.env = .08; diffuser({ k: 'ltire', p: E.p.toArray().map(rd) }); } } }
    else if (temps - E.vu < .35 && E.r) { tenu = 1; E.p.lerp(E.r, Math.min(1, dt * 14)); }
    if (!tenu) { /* la chair le ramène */ E.v.addScaledVector(c0.subVectors(base, E.p), 150 * dt).multiplyScalar(Math.exp(-dt * 7)); E.p.addScaledVector(E.v, Math.min(dt, .03)); if (E.p.y < E.A.y - .02) E.p.y = E.A.y - .02; }
    E.s = clamp(E.p.distanceTo(base) / COURSE, 0, 1); if (tenu) for (const f of E.l) if (!f.n && E.s > f.casse) { f.n = temps; f.v.subVectors(f.b, f.e).multiplyScalar(5); if (ici) { gicler(f.e.clone(), 7, V(0, .5, 0), 1.6); Son.jouer('coupe', f.e.clone()); } if (E.h) vibrer(E.h, 1, 60); }
    if (E.h && E.s >= .985) { const h = E.h; E.h = null; h.objet = null; h.neuf = 1; E.fin ||= temps; hote({ k: 'lfus', i: 2, m: h.i }); }
  } else if (!E.lache) { /* il est sorti : la peau claque en arrière */ E.lache = 1; E.fin = temps; for (const f of E.l) if (!f.n) { f.n = temps; f.v.subVectors(f.b, f.e).multiplyScalar(4); } if (ici) { gicler(E.p.clone(), 40, V(0, .8, 0), 2.6); jet(() => ({ p: E.A.clone(), d: V(0, .7, .25) }), 2.2, 1, .7); Son.jouer('tripes', E.p.clone()); choc(.15); } }
  if (e === 'coince') E.lache = 0; if (ici) dessiner(dt, e === 'coince');
}
function dessiner(dt, dedans) {
  if (dedans) E.ax.lerp(a0.subVectors(E.p, E.A).add(c0.set(.02, .10, .03)).normalize(), Math.min(1, dt * 14)).normalize();
  /* la peau : une tente de la plaie jusqu'au fusible, qui se déchire vers la fin */ const dech = !dedans || E.s > .74; E.dech += ((dech ? 1 : 0) - E.dech) * Math.min(1, dt * 16); const haut = (1 - .86 * E.dech), at = E.peau.geometry.attributes.position, T_ = d0.subVectors(E.p, E.A).multiplyScalar(dedans ? haut : .05); if (!dedans) T_.set(0, .012, 0);
  for (let i = 0; i < PV; i++) { const u = i / (PV - 1), c = Math.pow(u, 1.7), r0 = .125, r1 = .05 + .04 * E.dech, r = r0 + (r1 - r0) * Math.pow(u, .42 + .2 * E.s); for (let j = 0; j < PU; j++) { const a = j / PU * 6.283, w = 1 + .13 * Math.sin(a * 5 + 1.3) + .07 * Math.sin(a * 11), fr = E.dech * (i === PV - 1 ? .035 * Math.sin(a * 7 + 2) : 0); at.setXYZ(i * PU + j, E.A.x + T_.x * c + Math.cos(a) * r * w * 1.05, E.A.y - .028 + T_.y * c + .03 * Math.sin(u * 3.14) * (1 - E.s) + fr, E.A.z + T_.z * c + Math.sin(a) * r * w * .85); } }
  at.needsUpdate = true; E.peau.geometry.computeVertexNormals();
  /* les fibres : accrochées au fond, collées au fusible ; elles s'affinent, puis retombent */
  for (const f of E.l) { f.b.set(E.A.x + Math.cos(f.a) * .065, E.A.y - .02, E.A.z + Math.sin(f.a) * .055); if (!f.n) f.e.set(Math.cos(f.a) * .046, -.05 + .055 * Math.sin(f.a * 3), Math.sin(f.a) * .046).applyQuaternion(incliner(qq)).add(E.p); else { f.v.y -= 6 * dt; f.v.multiplyScalar(Math.exp(-dt * 3)); f.e.addScaledVector(f.v, dt); c0.subVectors(f.e, f.b); const L = c0.length(), m = .10 + .05 * Math.sin(f.a * 9); if (L > m) f.e.copy(f.b).addScaledVector(c0, (m + (L - m) * Math.exp(-dt * 12)) / L); f.e.y = Math.max(f.e.y, E.A.y + .008); }
    a0.subVectors(f.e, f.b); const L = Math.max(.001, a0.length()), pend = f.n ? .02 : .035 * (1 - E.s), at = f.m.geometry.attributes.position; a0.divideScalar(L); X.set(-a0.z, .01, a0.x).normalize(); Y.crossVectors(a0, X); const fin = 1 / (1 + L * 3.2); for (let i = 0; i < LF; i++) { const u = i / (LF - 1), milieu = Math.sin(u * 3.14), r = f.r * (1.9 - 1.3 * milieu * Math.min(1, L * 3)) * fin * (f.n && i === LF - 1 ? .2 : 1), o = .008 * Math.sin(u * 9 + f.a * 3 + temps * (dedans && E.s > .1 ? 21 : 0) * .4) * milieu; for (let j = 0; j < NR; j++) { const a = j / NR * 6.283, x = Math.cos(a) * r + o, y = Math.sin(a) * r; at.setXYZ(i * NR + j, f.b.x + a0.x * L * u + X.x * x + Y.x * y, f.b.y + a0.y * L * u + X.y * x + Y.y * y - pend * milieu, f.b.z + a0.z * L * u + X.z * x + Y.z * y); } } at.needsUpdate = true; f.m.geometry.computeVertexNormals(); }
}
