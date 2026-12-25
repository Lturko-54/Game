// Hard Monkey — LES FIGÉS : les mannequins d'anatomie du collège. Ils n'avancent que quand personne ne les regarde
// L'hôte les fait marcher ; chacun fige à l'écran ceux qu'il a sous les yeux, même si le réseau traîne.
import * as T from './lib/three.module.js';
import * as Son from './son.js';
import { donnees, desc, tex } from './charge.js';
import { NIVEAUX, eteint } from './niveau.js';
import { matDecor } from './decor.js';
import { ZV } from './chair.js';
import { preparerZ, animer } from './mouv.js';
import { nav, Route, caseDe, centre, droit } from './nav.js';
import { rayon, appui, distance, LEGER } from './monde.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), clamp = T.MathUtils.clamp, rd = x => Math.round(x * 100) / 100, NB = 12, LARG = 56, a0 = V(), b0 = V(), c0 = V(), W = new T.Matrix4(), B = new T.Matrix4(), Q = new T.Quaternion(), ET = ['dort', 'm', 'tient', 'tombe'], VIT = [1.7, 2.25, 2.9], LOIN = LEGER ? 5 : 8;
const ecart = a => Math.atan2(Math.sin(a), Math.cos(a));
let com = null; /** modèle, images et programme : chargés une fois, au premier chapitre qui s'en sert */
async function modele(S) {
  if (com) return com; const [m, b, map, nor, orm] = await Promise.all([desc('fige.json'), donnees('fige.bin'), tex('fige_d.webp'), tex('fige_n.webp', false), tex('fige_o.webp', false)]), e = m.ent, d = new Float32Array(LARG * NB * 4), os = new T.DataTexture(d, LARG, NB, T.RGBAFormat, T.FloatType);
  const ib = new T.InterleavedBuffer(new Int16Array(b, e.p[0], e.p[1]), 4), n = new T.BufferAttribute(new Int8Array(b, e.n[0], e.n[1]), 4, true), u = new T.BufferAttribute(new Uint16Array(b, e.u[0], e.u[1]), 2, true), mat = matDecor({ map, nor, orm, os, ech: m.ech, f: 1.1, rug: .4 });
  const faire = k => { const g = new T.InstancedBufferGeometry(), id = new T.InstancedBufferAttribute(new Float32Array(NB), 1); g.setAttribute('position', new T.InterleavedBufferAttribute(ib, 3, 0, true)); g.setAttribute('osv', new T.InterleavedBufferAttribute(ib, 1, 3, true)); g.setAttribute('normal', n); g.setAttribute('uv', u); g.setAttribute('aId', id); g.setIndex(new T.BufferAttribute(new Uint16Array(b, e[k][0], e[k][1]), 1)); g.instanceCount = 0; const o = new T.Mesh(g, mat); o.frustumCulled = false; o.visible = false; S.add(o); return { g, id, o, n: 0 }; };
  /* une ombre douce sous les pieds */ const om = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, map: (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), q = x.createRadialGradient(32, 32, 2, 32, 32, 31); q.addColorStop(0, 'rgba(0,0,0,.72)'); q.addColorStop(.45, 'rgba(0,0,0,.42)'); q.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = q; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })() }), NB); om.frustumCulled = false; om.visible = false; om.renderOrder = 2; S.add(om);
  return com = { d, os, mat, pres: faire('i'), loin: faire('l'), om, textures: [map, nor, orm] };
}
export class Figes {
  constructor(niv) { this.niv = niv; this.l = []; this.env = 0; }
  async charger(S) { this.c = await modele(S); this.c.mat.uniforms.uK = (this.lieu || NIVEAUX[this.niv]).k; return this.c.textures; }
  /** P0 : [{ x, z, yaw, zone: [x0, z0, x1, z1], y, sol }] ; ils dorment jusqu'à reveiller() */
  poser(P0) { this.l = P0.slice(0, NB).map((q, i) => { const y = q.y ?? appui(q.x, 1, q.z), f = { i, h: { ...q, y }, p: V(q.x, y, q.z), yaw: q.yaw, et: 'dort', t: 0, id: -1, at: 0, vu: 0, l: [], k: 0, reT: 0, vp: V(q.x, y, q.z), vy: q.yaw, ch: 0, d: 0, prot: {} }; const z = f.z = { id: i * 5 + 2, va: 0, type: 'marcheur', s: 1.02 + .02 * (i % 3), x: q.x, y, z: q.z, yaw: q.yaw, et: 'e', t: 0, vr: 0, vit: 0, cou: 0, tir: [], pl: [] }; f.la = [q.x, y, q.z, q.yaw]; preparerZ(z); z.tA = 1.7 * i + .4; for (let k = 0; k < 24; k++) animer(z, .05, k * .05 + i, null); return f; }); }
  raz() { for (const f of this.l) { f.et = 'dort'; f.p.set(f.h.x, f.h.y, f.h.z); f.yaw = f.h.yaw; f.t = f.ch = 0; f.id = -1; f.l = []; f.prot = {}; f.vp.copy(f.p); f.vy = f.yaw; } }
  /** quel : filtre sur l'indice */
  reveiller(quel) { for (const f of this.l) if (f.et === 'dort' && (!quel || quel(f.i))) { f.et = 'm'; f.t = 0; f.at = .4; } }
  dormir(quel) { for (const f of this.l) if (f.et !== 'dort' && (!quel || quel(f.i))) { f.et = 'dort'; f.id = -1; } }
  /** j : { p, dir, lampe } voit-il ce mannequin ? noir : la pièce est-elle éteinte ; J : une lampe d'ami l'éclaire aussi */
  voit(j, p, J) {
    a0.set(p.x, p.y + 1.25, p.z).sub(j.p); const d = a0.length(); if (d > 24) return false; a0.divideScalar(d); const c = a0.dot(j.dir); if (c < (d < 1.3 ? .30 : .57)) return false; if (rayon(j.p, a0, d) < d - .42) { a0.set(p.x, p.y + 1.62, p.z).sub(j.p); const e = a0.length(); if (rayon(j.p, a0.divideScalar(e), e) < e - .42) return false; }
    if (this.noir ? !this.noir(p.x, p.z) : eteint(p.x, p.z) < .6) return true; return J.some(o => { if (!o.lampe) return false; b0.set(p.x, p.y + 1.2, p.z).sub(o.p); const e = b0.length(); return e < 12 && b0.divideScalar(e).dot(o.dir) > .84 && rayon(o.p, b0, e) > e - .5; });
  }
  /** l'hôte ; J : [{ id, p (tête), dir, lampe, lib }] ; LEU : objets lancés ; ev(e, f, id) : ce qu'il faut annoncer */
  hote(dt, J, diff, ev, envoyer, LEU) {
    const N = nav(this.niv + '_s') || nav(this.niv), viv = J.filter(j => j.lib); for (const f of this.l) {
      if (f.et === 'dort') continue; f.t += dt; for (const k in f.prot) if ((f.prot[k] -= dt) < 0) delete f.prot[k];
      if (LEU && f.et !== 'tombe') for (const o of LEU) if (o.et === 'vol' && o.v.length() > 2.2 && Math.hypot(o.p.x - f.p.x, o.p.z - f.p.z) < .46 && o.p.y > f.p.y && o.p.y < f.p.y + 1.85) { this.tomber(f, Math.atan2(o.v.x, o.v.z), ev); break; }
      if (f.et === 'tombe') { if (f.t > 7 && !J.some(j => this.voit(j, f.p, J))) { f.et = 'm'; f.t = 0; f.at = .5; } continue; }
      if (f.et === 'tient') { const j = J.find(j => j.id === f.id); if (!j || !j.lib && f.t > 1 || f.t > 12) { f.et = 'm'; f.id = -1; f.t = 0; f.at = 1.5; } continue; }
      f.vu = J.some(j => this.voit(j, f.p, J)); if (f.vu) { f.at = .13; f.v = 0; continue; } if ((f.at -= dt) > 0) continue;
      const z = f.h.zone, dans = j => j.p.x > z[0] && j.p.x < z[2] && j.p.z > z[1] && j.p.z < z[3] && Math.abs(j.p.y - f.p.y - .8) < 1.7; let c = null, m = 1e9; for (const j of viv) if (dans(j) && !f.prot[j.id]) { const d = Math.hypot(j.p.x - f.p.x, j.p.z - f.p.z); if (d < m) { m = d; c = j; } }
      if (!c) { f.v = 0; continue; } f.id = c.id;
      if (m < .70 && f.t > .3) { if (this.l.some(o => o.et === 'tient' && o.id === c.id)) { f.v = 0; continue; } f.et = 'tient'; f.t = 0; f.yaw = Math.atan2(c.p.x - f.p.x, c.p.z - f.p.z); ev('tient', f, c.id); continue; }
      /* son chemin : tout droit si c'est libre, sinon par la grille du sol */ if ((f.reT -= dt) < 0) { f.reT = .45; const a = caseDe(N, c0.set(f.p.x, f.p.y + .3, f.p.z), 4), b = caseDe(N, c0.set(c.p.x, f.p.y + .3, c.p.z), 6); if (a >= 0 && b >= 0) { const r = new Route(N, a, b, [1, 1, 1]); r.avance(9000); if (r.fini > 0) { f.l = r.l; f.k = 0; } } }
      c0.set(f.p.x, f.p.y + .4, f.p.z); let ci = b0.set(c.p.x, f.p.y, c.p.z); if (f.l.length && !droit(N, c0, a0.set(c.p.x, f.p.y + .4, c.p.z))) { while (f.k + 1 < f.l.length && (droit(N, c0, centre(N, f.l[f.k + 1], a0)) || Math.hypot(centre(N, f.l[f.k], a0).x - c0.x, a0.z - c0.z) < .3)) f.k++; if (f.k < f.l.length) centre(N, f.l[f.k], ci); /* le bout du chemin : le dernier mètre se fait droit sur la personne, entre les meubles */ if (f.k >= f.l.length - 1 && m < 2.4 && Math.hypot(ci.x - f.p.x, ci.z - f.p.z) < .3) { ci.set(c.p.x, f.p.y, c.p.z); f.bout = .5; } else if ((f.bout = (f.bout || 0) - dt) > 0 && m < 2.4) ci.set(c.p.x, f.p.y, c.p.z); }
      const dx = ci.x - f.p.x, dz = ci.z - f.p.z, L = Math.hypot(dx, dz) || 1, v = VIT[diff] * (m < 2 ? .8 : 1), pas = Math.min(v * dt, L); f.v = v; let x = f.p.x + dx / L * pas, y = f.p.z + dz / L * pas; for (const o of this.l) if (o !== f && o.et !== 'tombe') { const ex = x - o.p.x, ez = y - o.p.z, e = Math.hypot(ex, ez); if (e < .62 && e > .01) { x += ex / e * (.62 - e) * .5; y += ez / e * (.62 - e) * .5; } } x = clamp(x, z[0], z[2]); y = clamp(y, z[1], z[3]); if (f.bout > 0 && distance(x, f.p.y + 1.05, y) < .16) { x = f.p.x; y = f.p.z; } f.p.set(x, appui(x, f.p.y + .5, y), y); f.yaw += clamp(ecart(Math.atan2(dx, dz) - f.yaw), -6 * dt, 6 * dt);
    }
    if ((this.env -= dt) < 0) { this.env = .11; const l = this.l.filter(f => f.et !== 'dort' || f.ann); if (l.length) { envoyer(l.map(f => [f.i, rd(f.p.x), rd(f.p.z), rd(f.yaw), ET.indexOf(f.et), f.id])); for (const f of l) f.ann = f.et !== 'dort'; } }
  }
  tomber(f, a, ev) { f.et = 'tombe'; f.t = 0; f.id = -1; f.yaw = f.yaw + clamp(ecart(a + Math.PI - f.yaw), -.5, .5); ev('tombe', f, -1); }
  /** quelqu'un s'est dégagé : le mannequin bascule en arrière */
  libere(id, ev) { for (const f of this.l) if (f.et === 'tient' && f.id === id) { this.tomber(f, f.yaw + Math.PI, ev); f.prot[id] = 5; } }
  recevoir(l) { for (const [i, x, z, y, e, id] of l) { const f = this.l[i]; if (!f) continue; f.p.set(x, appui(x, f.p.y + .5, z), z); f.yaw = y; f.id = id; if (f.et !== ET[e]) { f.et = ET[e]; f.t = 0; } } }
  /** chez chacun ; moi : { p, dir, lampe }, J : tout le monde, ou(id) : la tête d'un joueur */
  dessiner(dt, t, moi, J, ou, ici) {
    const c = this.c; if (!c) return; let np = 0, nl = 0, no = 0; const L = (this.lieu || NIVEAUX[this.niv]); if (ici) for (const f of this.l) {
      const z = f.z, d = f.vp.distanceTo(moi.p); f.d = d; f.ch += clamp((f.et === 'tombe' ? 1 : 0) - f.ch, -dt * 9, dt * (f.et === 'tombe' ? 2.4 * (.25 + f.ch * 2) : 1)); const vois = f.et !== 'tient' && f.et !== 'tombe' && this.voit(moi, f.vp, J);
      /* sous mes yeux, rien ne bouge : il rattrape sa vraie place dès que je regarde ailleurs */ const e = Math.hypot(f.p.x - f.vp.x, f.p.z - f.vp.z); if (!vois) {
        const k = Math.min(1, dt * 12); f.vp.lerp(f.p, k); f.vy += ecart(f.yaw - f.vy) * k; const v = e * k / Math.max(dt, .004), ma = f.et === 'm' && v > .25, ti = f.et === 'tient', q = f.id >= 0 && f.et !== 'dort' ? ou(f.id) : null; z.x = f.vp.x; z.y = f.vp.y; z.z = f.vp.z; z.yaw = f.vy; z.et = ti ? 'a' : ma ? 'm' : 'e'; z.t = ti ? .42 : 0; z.ta = 1; z.vr = z.vit = ma ? v : 0; z.crie = ti ? .5 : 0; if (ma || ti || f.et === 'm' && Math.random() < dt * 2) { animer(z, dt, t, q ? { cible: q } : null); f.la = [z.x, z.y, z.z, z.yaw]; }
        if (ma) { f.so = (f.so || 0) + v * dt; if (f.so > .62) { f.so = 0; if (d < 13) Son.jouer('pasf', f.vp, clamp(1.1 - d * .05, .35, 1)); } }
      }
      const y = f.i * LARG * 4, D = c.d, M = z.M, inv = ZV[0].inv; /* renversé, il bascule d'un bloc autour de ses talons */ if (f.ch > .002) { const a = f.ch * 1.56, h = Math.sin(f.ch * Math.PI) * .02; B.makeTranslation(z.x, z.y, z.z).multiply(W.makeRotationY(z.yaw)).multiply(W.makeTranslation(0, .02 * f.ch + h, -.15)).multiply(W.makeRotationX(-a)).multiply(W.makeTranslation(0, 0, .15)); /* ses os ont été posés là où il était au dernier mouvement */ const [ax, ay, az, aw] = f.la || [z.x, z.y, z.z, z.yaw]; B.multiply(W.makeRotationY(-aw)).multiply(W.makeTranslation(-ax, -ay, -az)); }
      for (let i = 0; i < 18; i++) { W.multiplyMatrices(M[i], inv[i]); if (f.ch > .002) W.premultiply(B); const m = W.elements, k = y + i * 12; D[k] = m[0]; D[k + 1] = m[4]; D[k + 2] = m[8]; D[k + 3] = m[12]; D[k + 4] = m[1]; D[k + 5] = m[5]; D[k + 6] = m[9]; D[k + 7] = m[13]; D[k + 8] = m[2]; D[k + 9] = m[6]; D[k + 10] = m[10]; D[k + 11] = m[14]; }
      const l = L.lumiere(f.vp.x, f.vp.z), k = y + 216; D[k] = l.r; D[k + 1] = l.g; D[k + 2] = l.b; if (d < LOIN) c.pres.id.array[np++] = f.i; else c.loin.id.array[nl++] = f.i; if (d < 14) { Q.setFromAxisAngle(c0.set(0, 1, 0), f.vy); c.om.setMatrixAt(no++, W.compose(a0.set(f.vp.x - Math.sin(f.vy) * .62 * f.ch, f.vp.y + .012, f.vp.z - Math.cos(f.vy) * .62 * f.ch), Q, b0.set(.78, 1, .62 + 1.3 * f.ch))); }
    }
    c.os.needsUpdate = np + nl > 0; for (const [o, n] of [[c.pres, np], [c.loin, nl]]) { o.g.instanceCount = n; o.o.visible = n > 0; if (n) o.id.needsUpdate = true; } c.om.count = no; c.om.visible = no > 0; if (no) c.om.instanceMatrix.needsUpdate = true;
  }
  cacher() { const c = this.c; if (c) c.pres.o.visible = c.loin.o.visible = c.om.visible = false; }
}
