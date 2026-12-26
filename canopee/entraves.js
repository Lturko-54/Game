// Hard Monkey — LES ENTRAVÉS : ils sont pris dans le papier peint de la Backroom. Leurs bras sortent des murs et retiennent ceux qui les longent
// L'hôte décide qui est attrapé ; chacun dessine les bras chez lui, vers la vraie place des joueurs.
import * as T from './lib/three.module.js';
import * as Son from './son.js';
import { donnees, desc, tex } from './charge.js';
import { NIVEAUX } from './niveau.js';
import { matDecor } from './decor.js';
import { rayon } from './monde.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), clamp = T.MathUtils.clamp, lis = x => x * x * (3 - 2 * x), NB = 8, LARG = 56, VUE = 17, PORTEE = [1.12, 1.27, 1.42], DELAI = [.70, .52, .36], LONGS = 1.95;
const W = new T.Matrix4(), B = new T.Matrix4(), a0 = V(), b0 = V(), c0 = V(), X_ = V(), Y_ = V(), Z_ = V(), S0 = V(), E0 = V(), P0 = V(), K0 = V(), C0 = V(), H0 = V(), O0 = V();
let com = null; async function modele(S) {
  if (com) return com; const [m, b, map, nor, orm] = await Promise.all([desc('entrave.json'), donnees('entrave.bin'), tex('entrave_d.webp'), tex('entrave_n.webp', false), tex('entrave_o.webp', false)]), e = m.ent, d = new Float32Array(LARG * NB * 4), os = new T.DataTexture(d, LARG, NB, T.RGBAFormat, T.FloatType);
  const ib = new T.InterleavedBuffer(new Int16Array(b, e.p[0], e.p[1]), 4), nb = new T.InterleavedBuffer(new Int8Array(b, e.n[0], e.n[1]), 4), u = new T.BufferAttribute(new Uint16Array(b, e.u[0], e.u[1]), 2, true), al = new T.BufferAttribute(new Uint8Array(b, e.a[0], e.a[1]), 1, true), op = { map, nor, orm, os, ech: m.ech, f: 1.15, rug: .6, souple: 1, double: 1 }, mat = matDecor({ ...op, mur: .12 }), matR = matDecor({ ...op, devant: 1, bord: 1, mur: .92, f: 1.5 });
  const faire = (k, mat) => { const g = new T.InstancedBufferGeometry(), id = new T.InstancedBufferAttribute(new Float32Array(NB), 1); g.setAttribute('position', new T.InterleavedBufferAttribute(ib, 3, 0, true)); g.setAttribute('osv', new T.InterleavedBufferAttribute(ib, 1, 3, true)); g.setAttribute('normal', new T.InterleavedBufferAttribute(nb, 3, 0, true)); g.setAttribute('aW', new T.InterleavedBufferAttribute(nb, 1, 3, true)); g.setAttribute('aA', al); g.setAttribute('uv', u); g.setAttribute('aId', id); g.setIndex(new T.BufferAttribute(new Uint16Array(b, e[k][0], e[k][1]), 1)); g.instanceCount = 0; const o = new T.Mesh(g, mat); o.frustumCulled = false; o.visible = false; S.add(o); return { g, id, o }; };
  return com = { d, os, mats: [mat, matR], Z: m.z, T: m.trous, nez: m.nez, pres: [faire('i', mat), faire('r', matR)], loin: [faire('l', mat), faire('s', matR)], textures: [map, nor, orm] };
}
/** écrit une matrice d'os : axes x, y, z et origine ; r : où était l'articulation au repos, le long du bras */
function os(D, k, x, y, z, o, r) { const t = c => o[c] - z[c] * r; D[k] = x.x; D[k + 1] = y.x; D[k + 2] = z.x; D[k + 3] = t('x'); D[k + 4] = x.y; D[k + 5] = y.y; D[k + 6] = z.y; D[k + 7] = t('y'); D[k + 8] = x.z; D[k + 9] = y.z; D[k + 10] = z.z; D[k + 11] = t('z'); }
const repere = (z, haut) => { Z_.copy(z).normalize(); X_.crossVectors(haut, Z_); if (X_.lengthSq() < 1e-5) X_.set(1, 0, 0); X_.normalize(); Y_.crossVectors(Z_, X_); };
export class Entraves {
  constructor(niv) { this.niv = niv; this.l = []; }
  async charger(S) { this.c = await modele(S); for (const m of this.c.mats) m.uniforms.uK = NIVEAUX[this.niv].k; return this.c.textures; }
  /** Q : [x, z, dx, dz] : d'un point du couloir vers un mur ; on cherche le mur, et on vérifie qu'il est plat et sans objet devant */
  poser(Q) {
    this.l = []; for (const [x, z, dx, dz] of Q) { const o = V(x, 1, z), d = V(dx, 0, dz), L = rayon(o, d, 4); if (L > 3.9) continue; const t = V(-dz, 0, dx); let plat = 1; for (const [e, y] of [[-.75, .4], [.75, .4], [-.75, 1.5], [.75, 1.5], [0, .35], [0, 1.7]]) if (Math.abs(rayon(a0.copy(o).addScaledVector(t, e).setY(y), d, 4.6) - L) > .05) plat = 0; if (!plat) continue; const n = d.clone().negate(), p = V(x + dx * L, 0, z + dz * L); /* le motif du papier se répète tous les vingt centimètres */ if (dx) p.z = Math.round(p.z / .2) * .2; else p.x = Math.round(p.x / .2) * .2;
      const i = this.l.length; this.l.push({ i, p, n, a: Math.atan2(n.x, n.z), t: V(n.z, 0, -n.x), et: 0, id: -1, tps: 0, dt: 0, ph: i * 2.7, k: [0, 0, 0, 0], al: [1, 1, 1, 1], g: [0, 0, 0, 0], c: [V(), V(), V(), V()], vu: 0, te: 0, prot: {} }); } return this.l;
  }
  raz() { for (const f of this.l) { f.et = 0; f.id = -1; f.tps = f.dt = 0; f.prot = {}; } }
  /** la place d'un joueur par rapport au mur : devant, de côté */
  devant(f, p) { a0.copy(p).sub(f.p); return [a0.dot(f.n), a0.dot(f.t)]; }
  /** l'hôte ; et : 0 calme, 1 ils cherchent, 2 ils tiennent, 3 ils se sont rétractés */
  hote(dt, J, diff, ev, envoyer) {
    for (const f of this.l) {
      f.tps += dt; for (const k in f.prot) if ((f.prot[k] -= dt) < 0) delete f.prot[k]; if (f.et === 3) { if (f.tps > 7) this.passe(f, 0, -1, envoyer); continue; } if (f.et === 2) { const j = J.find(j => j.id === f.id); if (!j || !j.lib && f.tps > 1.5 || f.tps > 14) this.passe(f, 3, -1, envoyer); continue; }
      let b = null, m = 9; for (const j of J) if (j.lib && !f.prot[j.id] && j.p.y < 2.1 && !this.l.some(o => o.et === 2 && o.id === j.id)) { const [d, l] = this.devant(f, j.p); if (d > 0 && d < 2.5 && Math.abs(l) < 1.7 && d < m) { m = d; b = j; b.lz = l; } }
      if (!b) { f.dt = 0; if (f.et && f.tps > 1.2) this.passe(f, 0, -1, envoyer); continue; } if (!f.et && m < 2.15) { this.passe(f, 1, b.id, envoyer); continue; } if (f.et === 1 && f.id !== b.id) this.passe(f, 1, b.id, envoyer);
      if (m < PORTEE[diff] && Math.abs(b.lz) < .82) { f.dt += dt; if (f.dt > DELAI[diff]) { f.dt = 0; this.passe(f, 2, b.id, envoyer); ev(f, b.id); } } else f.dt = Math.max(0, f.dt - dt * 2);
    }
  }
  passe(f, et, id, envoyer) { f.et = et; f.id = id; f.tps = 0; envoyer([f.i, et, id]); }
  /** dégagé : les bras rentrent, et laissent ce joueur tranquille un moment */
  libere(id, envoyer) { for (const f of this.l) if (f.et === 2 && f.id === id) { f.prot[id] = 6; this.passe(f, 3, -1, envoyer); } }
  recevoir([i, et, id]) { const f = this.l[i]; if (f) { f.et = et; f.id = id; f.tps = 0; } }
  /** moi : ma tête ; corps(id, k) : où la main k attrape ce joueur ; parler(f) : ils murmurent */
  dessiner(dt, t, moi, corps, ici, parler) {
    const c = this.c; if (!c) return; const D = c.d, L = NIVEAUX[this.niv]; let np = 0, nl = 0; if (ici) { for (const f of this.l) { f.d = Math.hypot(moi.x - f.p.x, moi.z - f.p.z); f.v = (moi.x - f.p.x) * f.n.x + (moi.z - f.p.z) * f.n.z > -.1 && f.d < VUE; }
      const l = this.l.filter(f => f.v || f.et === 2).sort((a, b) => a.d - b.d).slice(0, NB); l.forEach((f, q) => {
        const y = q * LARG * 4, s0 = Math.sin(f.a), co = Math.cos(f.a), monde = (v, o) => o.set(f.p.x + v.x * co + v.z * s0, v.y, f.p.z - v.x * s0 + v.z * co), tourne = (v, o) => o.set(v.x * co + v.z * s0, v.y, -v.x * s0 + v.z * co), loc = (v, o) => { a0.copy(v).sub(f.p); return o.set(a0.dot(f.t), v.y, a0.dot(f.n)); };
        const pr = clamp(1 - (f.d - 1.6) / 2.6, 0, 1), but = f.et === 2 ? 1 : f.et === 1 ? .92 : f.et === 3 ? 0 : .30 * lis(pr); if (f.et !== f.av) { if (f.et === 1 || f.et === 2) { if (f.d < 12) { Son.jouer('dechire', monde(c0.set(0, 1, .1), a0).clone()); parler?.(f); } } f.av = f.et; }
        /* l'os 0 : le papier, collé au mur */ D[y] = co; D[y + 1] = 0; D[y + 2] = s0; D[y + 3] = f.p.x; D[y + 4] = 0; D[y + 5] = 1; D[y + 6] = 0; D[y + 7] = 0; D[y + 8] = -s0; D[y + 9] = 0; D[y + 10] = co; D[y + 11] = f.p.z;
        /* le visage pousse, et nous suit un peu */ { f.te += ((f.et === 2 ? 1 : f.et === 1 ? .7 : .25 * pr) - f.te) * Math.min(1, dt * 3); loc(moi, c0); const h = f.te * (.030 + .010 * Math.sin(t * 7 + f.ph)) + .006 * Math.sin(t * 1.7 + f.ph), r = clamp(c0.x * .16, -.16, .16) * f.te, k = y + 17 * 12, n = c.nez, cr = Math.cos(r), sr = Math.sin(r); /* autour du cou : x, z */ const pz = n[2] - .10, m00 = co * cr - s0 * sr, m02 = co * sr + s0 * cr, m20 = -s0 * cr - co * sr, m22 = -s0 * sr + co * cr, ox = f.p.x + co * n[0] + s0 * (pz + h), oz = f.p.z - s0 * n[0] + co * (pz + h); D[k] = m00; D[k + 1] = 0; D[k + 2] = m02; D[k + 3] = ox - m00 * n[0] - m02 * pz; D[k + 4] = 0; D[k + 5] = 1; D[k + 6] = 0; D[k + 7] = .006 * Math.sin(t * 2.3 + f.ph) * f.te; D[k + 8] = m20; D[k + 9] = 0; D[k + 10] = m22; D[k + 11] = oz - m20 * n[0] - m22 * pz; }
        for (let b = 0; b < 4; b++) {
          const [hx, hy, s] = c.T[b], z1 = c.Z[0] * s, z2 = c.Z[1] * s, z3 = c.Z[2] * s, l3 = z3 - z2, sg = b % 2 ? 1 : -1, w = f.ph + b * 1.9; f.k[b] += clamp(but * (.86 + .14 * Math.sin(w)) - f.k[b], -dt * 2.6, dt * (f.et ? 3.4 + b * .5 : .7)); const e = lis(clamp(f.k[b], 0, 1));
          /* l'épaule, derrière le mur, avance avec l'envie */ S0.set(hx, hy, -.06 - (1 - e) * (z3 + .16 * s)); const vit = f.et ? 5.2 : 1.6; const ti = f.et === 2 && f.id >= 0 ? corps(f.id, b) : null; if (ti) loc(ti, P0); else { const j = f.id >= 0 ? corps(f.id, -1) : null; if (j) { loc(j, P0); P0.y = P0.y * .55 + hy * .45; P0.x = P0.x * .8 + hx * .3; P0.z = Math.max(.35, Math.min(P0.z, 1.42)); } else P0.set(hx * 1.15, hy - .1, z3 * .92); P0.x += .10 * Math.sin(t * vit * .8 + w); P0.y += .11 * Math.sin(t * vit + w * 1.7); P0.z += .07 * Math.sin(t * vit * .6 + w * .6); } f.c[b].lerp(P0, Math.min(1, dt * (ti ? 11 : 5))); H0.copy(f.c[b]); H0.z = Math.max(H0.z, S0.z + .2);
          /* la main arrive sur son but ; le poignet se tient en arrière */ a0.subVectors(H0, S0); const dl = a0.length(); a0.divideScalar(dl || 1); b0.set(0, ti ? -.25 : -.10, 0).add(a0).normalize(); C0.copy(H0).addScaledVector(b0, -(l3 + .05 * s)); a0.subVectors(C0, S0); let r = a0.length(); /* leurs bras s'allongent, bien plus que des bras */ const al = f.al[b] += (clamp(r / (z2 * .93), 1, LONGS) - f.al[b]) * Math.min(1, dt * 7), l1 = z1 * al, l2 = (z2 - z1) * al, rm = (l1 + l2) * .995; if (r > rm) { a0.multiplyScalar(rm / r); C0.copy(S0).add(a0); r = rm; } a0.divideScalar(r || 1);
          /* le coude : dehors et vers le haut */ const ca = clamp((l1 * l1 + r * r - l2 * l2) / (2 * l1 * r), -1, 1), sa = Math.sqrt(1 - ca * ca); O0.set(sg * .75, b < 2 ? .8 : .35, .1); O0.addScaledVector(a0, -O0.dot(a0)).normalize(); E0.copy(S0).addScaledVector(a0, l1 * ca).addScaledVector(O0, l1 * sa);
          const k = y + (1 + b * 4) * 12; const poser = (i, z, haut, o, repos, e = 1) => { repere(z, haut); tourne(X_, X_); tourne(Y_, Y_); tourne(Z_, Z_); Z_.multiplyScalar(e); monde(o, K0); os(D, k + i * 12, X_, Y_, Z_, K0, repos); };
          c0.subVectors(E0, S0); poser(0, c0, O0, S0, 0, al); c0.subVectors(C0, E0); poser(1, c0, O0, E0, z1, al); /* la paume vers celui qu'elle tient */ c0.subVectors(H0, C0).normalize(); if (c0.lengthSq() < .5) c0.copy(a0); if (ti) O0.set(sg * .5, .8, .25); else O0.set(sg * .25 * Math.sin(t + w), 1, 0); const hd = c0.clone(); poser(2, hd, O0, C0, z2);
          /* les doigts se referment */ f.g[b] += ((ti ? .95 : f.et === 1 ? .10 + .45 * (.5 + .5 * Math.sin(t * 6 + w)) : .35 + .22 * Math.sin(t * 2.1 + w)) - f.g[b]) * Math.min(1, dt * 9); const g = f.g[b] - .25; repere(hd, O0); K0.copy(C0).addScaledVector(Z_, l3); const zf = c0.copy(Z_).multiplyScalar(Math.cos(g)).addScaledVector(Y_, -Math.sin(g)), yf = b0.copy(Y_).multiplyScalar(Math.cos(g)).addScaledVector(Z_, Math.sin(g)); poser(3, zf.clone(), yf.clone(), P0.copy(K0), z3);
        }
        const u = L.lumiere(f.p.x + f.n.x * .8, f.p.z + f.n.z * .8), k = y + 216; D[k] = u.r; D[k + 1] = u.g; D[k + 2] = u.b; D[k + 4] = f.n.x; D[k + 5] = 0; D[k + 6] = f.n.z; D[k + 7] = f.n.x * f.p.x + f.n.z * f.p.z - .004; if (f.d < 7) { for (const o of c.pres) o.id.array[np] = q; np++; } else { for (const o of c.loin) o.id.array[nl] = q; nl++; }
      }); }
    c.os.needsUpdate = np + nl > 0; for (const [l, n] of [[c.pres, np], [c.loin, nl]]) for (const o of l) { o.g.instanceCount = n; o.o.visible = n > 0; if (n) o.id.needsUpdate = true; }
  }
  cacher() { const c = this.c; if (c) for (const o of [...c.pres, ...c.loin]) o.o.visible = false; }
}
