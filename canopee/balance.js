// Hard Monkey — ce qui se balance au plafond : anneaux, trapèzes, cordes et pneus. La main se ferme dessus, le corps devient un pendule ; on lâche, et l'élan reste
import * as T from './lib/three.module.js';
import { mergeGeometries } from './lib/BufferGeometryUtils.js';
import * as Son from './son.js';
import { tex } from './charge.js';
import { NIVEAUX } from './niveau.js';
import { voitBac } from './passage.js';
import { P, H, S, temps, autres, vibrer, Rendu, message } from './jeu.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), clamp = T.MathUtils.clamp, a0 = V(), b0 = V(), c0 = V(), d0 = V(), m0 = new T.Matrix4(), q0 = new T.Quaternion(), q1 = new T.Quaternion(), Y = V(0, 1, 0), xr = () => Rendu.xr.isPresenting;
/** une prise qui pend : o le point d'attache, L la longueur, ax l'axe d'une barre, w sa demi-largeur ; p où elle est, v sa vitesse ; pr qui la tient */
const L_ = []; let maille = null;
/** à quelle distance du bois ou du caoutchouc la main accroche encore */
const BRAS = .46; /* sans casque : de la main à la tête, bras tendu */
const PORTEE = { anneau: .3, barre: .17, corde: .17, pneu: .5 };
/* ================= la forme ================= */
const teinter = (g, f) => { const p = g.attributes.position, n = g.attributes.normal, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const k = f(n.getX(i), n.getY(i), n.getZ(i), p.getX(i), p.getY(i), p.getZ(i)); c[i * 3] = k[0]; c[i * 3 + 1] = k[1]; c[i * 3 + 2] = k[2]; } g.setAttribute('color', new T.BufferAttribute(c, 3)); return g; };
const ombrer = (r, g, b, k = .5) => (nx, ny) => { const s = 1 - k + k * (.5 + .5 * ny) * 1.6; return [r * s, g * s, b * s]; };
export async function batirBalance(l, G_) {
  if (L_.length) return; const lum = NIVEAUX.bac.lumiere; for (const [k, x, y, z, L, a, w] of l) { const o = V(x, y, z); L_.push({ k, o, L, ax: V(Math.cos(a), 0, -Math.sin(a)), a, w, p: V(x, y - L, z), v: V(), pr: null, loin: null, dort: 1, lu: lum(x, z).clone().multiplyScalar(.85).addScalar(.05) }); }
  const [cd] = await Promise.all([tex('t_corde_d.webp', true, true)]), M = o => new T.MeshBasicMaterial({ vertexColors: true, ...o });
  const de = k => L_.filter(b => b.k === k), inst = (g, m, n) => { const q = new T.InstancedMesh(g, m, n); q.frustumCulled = false; G_.add(q); return q; };
  /* les cordages : un cylindre d'un mètre, étiré entre deux points */ const cy = (r, n) => { const g = new T.CylinderGeometry(r, r, 1, n, 1, true).translate(0, -.5, 0), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * 2); return teinter(g, ombrer(.95, .86, .70, .35)); };
  const nf = de('anneau').length + de('barre').length * 2 + de('pneu').length, nc = de('corde').length * 2; cd.repeat.set(1, 1);
  maille = { fil: inst(cy(.013, 6), M({ map: cd }), nf), corde: inst(cy(.027, 8), M({ map: cd }), nc) };
  /* l'anneau : bois verni, repris d'un tour de cuir en haut */ const an = new T.TorusGeometry(.17, .021, 10, 30).translate(0, -.17, 0), at = new T.TorusGeometry(.17, .0245, 8, 8, .5).rotateZ(Math.PI / 2 - .25).translate(0, -.17, 0);
  maille.anneau = inst(mergeGeometries([teinter(an, ombrer(1.0, .62, .10)), teinter(at, ombrer(.14, .10, .08))]), M({}), de('anneau').length);
  /* la barre : acier, deux embouts rouges, du ruban au milieu */ { const w = .52, ba = new T.CylinderGeometry(.0195, .0195, w * 2, 12).rotateZ(Math.PI / 2), l = [teinter(ba, ombrer(.72, .76, .80))]; for (const s of [-1, 1]) { l.push(teinter(new T.CylinderGeometry(.027, .027, .07, 12).rotateZ(Math.PI / 2).translate(s * w, 0, 0), ombrer(.95, .12, .06)), teinter(new T.CylinderGeometry(.0225, .0225, .13, 12).rotateZ(Math.PI / 2).translate(s * .17, 0, 0), ombrer(.12, .12, .13))); } maille.barre = inst(mergeGeometries(l), M({}), de('barre').length); }
  /* le pneu, pendu debout */ { const g = new T.TorusGeometry(.27, .115, 14, 30).scale(1, 1, 1.15).translate(0, -.375, 0), n = g.attributes.normal; maille.pneu = inst(mergeGeometries([teinter(g, (nx, ny, nz, x, y) => { const r = Math.hypot(x, y + .375), s = (.55 + .45 * ny) * (Math.abs(nz) > .82 && r > .25 && r < .32 ? 1.9 : 1) * (r > .355 && Math.sin(Math.atan2(y + .375, x) * 26) > 0 ? .55 : 1); return [.105 * s, .105 * s, .112 * s]; }), teinter(new T.TorusGeometry(.12, .016, 6, 14).rotateY(Math.PI / 2).scale(1, .8, 1).translate(0, -.045, 0), ombrer(.9, .8, .62))]), M({}), de('pneu').length); void n; }
  /* le gros nœud au bout des cordes */ maille.noeud = inst(teinter(new T.IcosahedronGeometry(.062, 1).scale(1, 1.35, 1), ombrer(.95, .84, .66, .5)), M({ map: cd }), de('corde').length);
  const c = new T.Color(); let f = 0, r = 0; const nb = {}; for (const b of L_) { b.i = nb[b.k] = (nb[b.k] ?? -1) + 1; if (b.k === 'corde') { b.f = r; r += 2; } else { b.f = f; f += b.k === 'barre' ? 2 : 1; } for (const m of b.k === 'corde' ? [[maille.corde, b.f], [maille.corde, b.f + 1], [maille.noeud, b.i]] : [[maille.fil, b.f], ...(b.k === 'barre' ? [[maille.fil, b.f + 1]] : []), [maille[b.k], b.i]]) m[0].setColorAt(m[1], c.copy(b.lu).multiplyScalar(1.25)); poser(b); }
}
/* ================= dessiner ================= */
const segment = (m, i, a, b) => { d0.subVectors(b, a); const l = d0.length() || 1e-4; q0.setFromUnitVectors(c0.set(0, -1, 0), d0.divideScalar(l)); m.setMatrixAt(i, m0.compose(a, q0, c0.set(1, l, 1))); m.instanceMatrix.needsUpdate = true; };
function poser(b) {
  const M = maille; if (!M) return; if (b.k === 'corde') { /* au-dessus de la main elle est tendue, en dessous elle pend */ const h = b.pr?.s ?? b.loin?.s, k = h ? Math.min(h, b.L) : b.L; a0.subVectors(b.p, b.o); const l = a0.length(); a0.multiplyScalar(k / l).add(b.o); segment(M.corde, b.f, b.o, a0); const q = b0.copy(a0); if (h) q.y -= b.L - k; else q.copy(b.p); segment(M.corde, b.f + 1, a0.clone(), h ? q : a0.clone().add(c0.set(0, -.001, 0))); m0.makeTranslation(q.x, q.y, q.z); M.noeud.setMatrixAt(b.i, m0); M.noeud.instanceMatrix.needsUpdate = true; return; }
  q1.setFromAxisAngle(Y, b.a); if (b.k === 'barre') { for (const s of [-1, 1]) segment(M.fil, b.f + (s > 0), a0.copy(b.o).addScaledVector(b.ax, s * b.w).clone(), b0.copy(b.p).addScaledVector(b.ax, s * b.w).clone()); m0.compose(b.p, q1, c0.set(1, 1, 1)); M.barre.setMatrixAt(b.i, m0); M.barre.instanceMatrix.needsUpdate = true; return; }
  /* l'anneau et le pneu s'inclinent avec leur corde */ const r = b.k === 'anneau' ? .34 : .75; d0.subVectors(b.o, b.p).normalize(); const h = a0.copy(b.p).addScaledVector(d0, r / 2).clone(); segment(M.fil, b.f, b.o, h); q0.setFromUnitVectors(Y, d0).multiply(q1); m0.compose(h, q0, c0.set(1, 1, 1)); M[b.k].setMatrixAt(b.i, m0); M[b.k].instanceMatrix.needsUpdate = true;
}
/* ================= attraper, lâcher ================= */
/** le point d'attache pour une main posée à u mètres du milieu d'une barre */
const attache = (b, u, o = V()) => o.copy(b.o).addScaledVector(b.ax, u);
/** distance d'un point à ce qu'on peut serrer ; o.u : place sur la barre ; o.s : hauteur sur la corde */
function mesurer(b, p, o) {
  if (b.k === 'corde') { a0.subVectors(b.p, b.o); const l = a0.length(), k = clamp(b0.subVectors(p, b.o).dot(a0) / (l * l), .06, 1); o.u = 0; o.s = k * b.L; return a0.multiplyScalar(k).add(b.o).distanceTo(p); }
  if (b.k === 'barre') { const u = clamp(a0.subVectors(p, b.p).dot(b.ax), -b.w, b.w); o.u = u; o.s = b.L; return a0.copy(b.p).addScaledVector(b.ax, u).distanceTo(p); } o.u = 0; o.s = b.L; return Math.max(0, b.p.distanceTo(p) - (b.k === 'pneu' ? .1 : .04));
}
/** la prise à portée de ce point, ou rien ; marge : la main de l'ordinateur va plus loin */
export function balancePres(p, marge = 0, sauf = null, fixe = 0) { if (P.zone !== 'bac' || !L_.length) return null; let r = null, m = 1e9; const o = {}; for (const b of L_) { if (b === sauf || b.o.x - p.x > b.L + 2 || p.x - b.o.x > b.L + 2 || Math.abs(b.o.z - p.z) > b.L + 2) continue; const d = mesurer(b, p, o) - (fixe || PORTEE[b.k]) - marge; if (d < 0 && d < m) { m = d; r = { b, u: o.u, s: o.s, d }; } } return r; }
export function accrocher(h, g) {
  const { b, u } = g, o = attache(b, u), s = clamp(h.p.distanceTo(o), .3, g.s + (b.k === 'corde' ? .03 : .2)); h.bal = { b, u, s, t: temps, vt: V(), pt: V() }; h.prise = h.bal.pt.copy(h.p); if (!b.pr) { /* la prise reprend une part de l'élan qu'elle avait, le corps la charge d'un coup */ b.v.lerp(P.vel, .8); P.vel.addScaledVector(b.v, .04); } b.pr = h.bal; b.dort = 0; b.loin = null; h.touche = false;
  Son.jouer('prise', h.p); Son.jouer('corde', b.o, .5); vibrer(h, .5, 45); P.accroche = 0; if (!P.ditBal) { P.ditBal = 1; message(xr() ? 'Serré ! Tire avec les bras dans le sens du balancement, puis ouvre la main pour voler.' : 'Accroché ! Avance pour te balancer, relâche Espace pour voler.', 5); }
}
export function decrocher(h) { const l = h.bal; if (!l) return; h.bal = null; if (h.prise === l.pt) h.prise = null; const b = l.b, q = H.find(k => k !== h && k.bal?.b === b); b.pr = q ? q.bal : null; if (!q) b.v.copy(P.vel).multiplyScalar(.75); if (!H.some(k => k.bal)) { P.elanT = temps + 1.4; P.sol = false; } h.glisse = temps + .1; Son.jouer('corde', b.o, .35); }
/* ================= le pendule ================= */
/** appelé pendant le déplacement, après la pesanteur : le corps pend au bout de ses mains */
export function suspendre(dt, sx, sy, monte) {
  const l = H.filter(h => h.bal); if (!l.length) return 0; dt = Math.max(dt, .004); const X = xr(), va = P.vel.length();
  if (!X) { const w0 = P.vel.length(); /* sans casque : le corps lui-même est au bout d'une tige, de la longueur qu'il avait en attrapant à celle du bras tendu */
    const h = l[0], q = h.bal, o = attache(q.b, q.u, a0), n = b0.copy(P.tete.p).sub(o), D = n.length() || .01; n.divideScalar(D); if (q.R === undefined) { q.R = D; q.el = va; }
    const f = c0.set(0, 0, -1).applyQuaternion(P.tete.q).setY(0).normalize(), d = d0.set(-f.z, 0, f.x).multiplyScalar(sx).addScaledVector(f, -sy); if (d.lengthSq() > .02 && !(monte && q.b.k === 'corde')) { d.normalize(); d.addScaledVector(n, -d.dot(n)); /* pousser dans le sens du mouvement donne tout l'élan, à contretemps presque rien */ P.vel.addScaledVector(d, (P.vel.dot(d) > -.4 ? 5.6 : 1.6) * clamp(1.6 - w0 / 6, 0, 1) * dt); }
    if (q.b.k === 'corde' && monte) { q.s = clamp(q.s - monte * dt, .5, q.b.L); P.vel.multiplyScalar(Math.exp(-dt * 3.2)); } const c = P.balC ||= V(); c.set(0, 0, 0); q.R += clamp(q.s + BRAS - q.R, -3.4 * dt, 3.4 * dt); P.vel.addScaledVector(n, clamp((q.R - D) / dt, -4, 4) - P.vel.dot(n)); const w = P.vel.length(); if (temps - q.t < .3 && w > .4 && w < q.el * .94) P.vel.multiplyScalar(Math.min(q.el * .94 / w, 1 + 9 * dt)); P.vel.multiplyScalar(Math.exp(-dt * .16)); if (w > 9) P.vel.multiplyScalar(9 / w); P.sol = false; return 1;
  }
  for (const h of l) { const q = h.bal, o = attache(q.b, q.u, a0), n = b0.copy(h.p).sub(o), L = n.length() || .01; n.divideScalar(L);
    /* la prise est légère : bouger la main déplace un peu le corps, tirer dans le sens du balancement l'accélère */ const t = c0.copy(h.vt || q.vt.set(0, 0, 0)); if (t.length() > 4) t.setLength(4); t.addScaledVector(n, -t.dot(n)); d0.subVectors(t, q.vt); q.vt.copy(t); P.vel.addScaledVector(d0, .5 / l.length); const v = P.vel.length(), k = t.dot(P.vel); if (k > 0 || v < .8) P.vel.addScaledVector(t, 3.4 * dt / l.length);
  }
  /* la longueur tient bon : ce qui tire vers l'extérieur est repris par la corde, le reste tourne autour du point d'attache. Tirer sur les bras hisse le corps ; l'écart restant se rattrape en douceur, sans donner d'élan */
  const c = P.balC ||= V(); c.set(0, 0, 0); for (let e = 0; e < 2; e++) for (const h of l) { const q = h.bal, o = attache(q.b, q.u, a0), n = b0.copy(h.p).sub(o), L = n.length() || .01; n.divideScalar(L); if (L < q.s - .004) continue; const vr = P.vel.dot(n), m = h.vt ? clamp(h.vt.dot(n), -5, 5) : 0; if (vr > m) P.vel.addScaledVector(n, m - vr); if (!e && L > q.s) c.addScaledVector(n, -Math.min((L - q.s) * Math.min(1, dt * 16), 3.2 * dt) / l.length); }
  /* au moment où la main se ferme, l'élan qui tirait sur la corde repart dans le balancement au lieu de se perdre */ for (const h of l) { const q = h.bal; if (q.el === undefined) q.el = temps - q.t < .05 ? va : 0; if (temps - q.t < .3 && q.el) { const w = P.vel.length(); if (w > .4 && w < q.el * .92) P.vel.multiplyScalar(Math.min(q.el * .92 / w, 1 + 7 * dt)); } }
  P.vel.multiplyScalar(Math.exp(-dt * .16)); const v = P.vel.length(); if (v > 11) P.vel.multiplyScalar(11 / v); P.sol = false; return l.length;
}
/** sans casque : où va la main quand le corps pend */
export function mainPendue(h) { const q = h.bal; if (!q) return 0; const o = attache(q.b, q.u, a0), n = b0.copy(P.tete.p).sub(o), D = n.length() || .01, k = clamp((temps - q.t) / .18, 0, 1), f = c0.set(0, 0, -1).applyQuaternion(P.tete.q); n.multiplyScalar(Math.min(q.s, D - .3) / D); const l = Math.hypot(f.x, f.z) || 1; h.p.lerpVectors(h.p, n.add(o).add(d0.set(-f.z / l, 0, f.x / l).multiplyScalar(h.i ? .035 : -.035)), k * k * (3 - 2 * k)); return 1; }
/** sans casque : Espace maintenu attrape ce qui passe à portée ; relâché, on lâche et on part */
export function balanceClavier(tient) {
  const h = P.perdu & 2 ? H[0] : H[1]; if (h.bal) { P.balQ = h.bal.b; if (!tient) { const f = P.vel.length(); decrocher(h); decrocher(H[1 - h.i]); if (f > 7) P.vel.multiplyScalar(7 / f); P.vel.y += 1.1 + Math.min(1, f * .14); P.balT = temps + .45; P.balB = P.balQ; } return 1; }
  if (!tient || P.sol || P.perdu & 1 << h.i || P.terre || P.tenu) return 0; const f = c0.set(0, 0, -1).applyQuaternion(P.tete.q).setY(0).normalize(), g = balancePres(P.tete.p.clone().addScaledVector(f, .22).add(b0.set(0, .12, 0)), 0, temps < (P.balT || 0) ? P.balB : null, 1.12); if (!g) return 0; const c = g.b.k === 'corde' ? attache(g.b, 0).lerp(g.b.p, g.s / g.b.L) : V().copy(g.b.p).addScaledVector(g.b.ax, g.u); h.p.copy(c); accrocher(h, g); h.bal.s = Math.min(h.bal.s, g.s); return 1;
}
/* ================= à chaque image ================= */
export function majBalance(dt) {
  if (!L_.length || !maille) return; for (const h of H) if (h.bal && h.prise !== h.bal.pt) { const b = h.bal.b; h.bal = null; b.pr = H.find(k => k.bal?.b === b)?.bal || null; }
  const vu = voitBac(); for (const b of L_) { b.loinP = b.loin; b.loin = null; }
  /* un ami qui s'y tient : sa main guide la prise, sans message */
  for (const a of autres.values()) { if (a.zone !== 'bac' || a.absent) continue; for (let i = 0; i < 2; i++) { if (a.tient?.[i] !== 1 || a.arm?.[i]) continue; const p = a.mains[i].p, o = {}; let r = null, u = 0;
      for (const b of L_) { if (b.pr || b.loin || Math.abs(b.o.x - p.x) > b.L + 1 || Math.abs(b.o.z - p.z) > b.L + 1 || p.y > b.o.y) continue; if (mesurer(b, p, o) < PORTEE[b.k] + .12 || b.loinP?.a === a.id && p.distanceTo(b.o) < b.L + .9) { r = b; u = o.u; break; } }
      /* il l'a prise en plein vol : sa main est déjà loin de la prise au repos, mais au bout de la même corde */ if (!r) { let m = 9; for (const b of L_) { if (b.pr || b.loin || p.y > b.o.y - .1) continue; const w = b.k === 'barre' ? clamp(a0.subVectors(p, b.o).dot(b.ax), -b.w, b.w) : 0, h = attache(b, w, b0), d = Math.hypot(p.x - h.x, p.z - h.z), e = b.k === 'corde' ? (p.distanceTo(h) < b.L + .1 ? 0 : 9) : Math.abs(p.distanceTo(h) - b.L); if (e < .14 && d < (b.k === 'corde' ? 1.4 : 1.9) && d < m) { m = d; r = b; u = w; } } }
      if (r) { mesurer(r, p, o); r.loin = { a: a.id, s: r.k === 'corde' ? Math.min(r.L, p.distanceTo(r.o)) : r.L, u, p }; } } }
  for (const b of L_) {
    const q = b.pr, h = q && H.find(k => k.bal === q); if (h || b.loin) { const p = h ? h.p : b.loin.p, u = h ? q.u : b.loin.u, av = c0.copy(b.p); d0.subVectors(p, attache(b, u, a0)); const l = d0.length() || .01; b.p.copy(b.o).addScaledVector(d0, b.L / l); b.v.subVectors(b.p, av).divideScalar(Math.max(dt, .004)).clampLength(0, 9); b.dort = 0; if (h) { q.pt.copy(b.k === 'corde' || b.k === 'anneau' || b.k === 'pneu' ? b0.copy(b.o).addScaledVector(d0, Math.min(l, q.s) / l) : b0.copy(b.p).addScaledVector(b.ax, u)); const vt = P.vel.length(); if (vt > 3 && Math.random() < dt * .7) Son.jouer('corde', b.o, .22); } if (vu) poser(b); continue; }
    if (b.dort) { if (b.loinP && vu) poser(b); continue; } if (dt > 0) { const n = Math.max(1, Math.ceil(dt * 120)), e = dt / n; for (let i = 0; i < n; i++) { b.v.y -= 9.8 * e; b.v.multiplyScalar(Math.exp(-e * .45)); b.p.addScaledVector(b.v, e); d0.subVectors(b.p, b.o); const l = d0.length() || .01; d0.divideScalar(l); b.p.copy(b.o).addScaledVector(d0, b.L); b.v.addScaledVector(d0, -b.v.dot(d0)); } if (b.v.lengthSq() < .0009 && Math.hypot(b.p.x - b.o.x, b.p.z - b.o.z) < .02) { b.dort = 1; b.v.set(0, 0, 0); b.p.copy(b.o); b.p.y -= b.L; } } if (vu) poser(b);
  }
}
/** pour les essais */
export const essaiBalance = { L: L_, mesurer };
