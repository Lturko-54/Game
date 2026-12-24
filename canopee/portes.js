// Hard Monkey — les portes battantes : deux battants qui s'ouvrent par le milieu. Ce qui les touche les pousse, un ressort les ramène, elles balancent
import * as T from './lib/three.module.js';
import { mergeGeometries } from './lib/BufferGeometryUtils.js';
import * as Son from './son.js';
import { tex } from './charge.js';
import { NIVEAUX } from './niveau.js';
import { FER } from './poigne.js';
import { P, G, H, OBJ, temps, autres, nb, vibrer, listeArmes, dessin } from './jeu.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), clamp = T.MathUtils.clamp, m0 = new T.Matrix4(), q0 = new T.Quaternion(), Y = V(0, 1, 0), U1 = V(1, 1, 1);
/** un battant : x, z le gond ; s de quel côté (-1, 1) ; w, h ses dimensions ; t son angle, positif vers la grande salle ; o sa vitesse ; cote : de quel côté se trouve chaque corps qui le touche */
const L = [], CORPS_ = new Map(), GP = new T.Group(); let lots = [], fond = null, sas = null, dedans = 0, entrer = null;
/* le ressort ramène, le frottement calme ; angles limites côté couloir et côté salle ; pas de calcul */
const K = 15, C = 1.25, TMIN = -1.5, TMAX = 1.72, PAS = 1 / 120, EP = .021;
/* ================= la forme ================= */
/** contour allongé : le hublot */
const ovale = (S, x, y0, y1, r) => { S.moveTo(x - r, y0); S.lineTo(x - r, y1); S.absarc(x, y1, r, Math.PI, 0, true); S.lineTo(x + r, y0); S.absarc(x, y0, r, 0, -Math.PI, true); return S; };
function formes(w, h) {
  const nu = g => { g = g.index ? g.toNonIndexed() : g; for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(a)) g.deleteAttribute(a); return g; }, B = (a, b, c, x, y, z = 0) => nu(new T.BoxGeometry(a, b, c).translate(x, y, z)), plan = (g, k) => { const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < p.count; i++) Math.abs(n.getZ(i)) > .5 ? u.setXY(i, p.getX(i) * k, p.getY(i) * k) : u.setXY(i, p.getZ(i) * k + p.getX(i) * k, p.getY(i) * k); return g; };
  const hx = w * .6, y0 = .74, y1 = 1.36, r = .115, e = new T.Shape(); e.moveTo(.012, .02); e.lineTo(w - .012, .02); e.lineTo(w - .012, h - .012); e.lineTo(.012, h - .012); e.lineTo(.012, .02); e.holes.push(ovale(new T.Path(), hx, y0, y1, r));
  const peint = plan(nu(new T.ExtrudeGeometry(e, { depth: .034, bevelEnabled: true, bevelSize: .004, bevelThickness: .004, bevelSegments: 1, curveSegments: 10 }).translate(0, 0, -.017)), .7), an = ovale(new T.Shape(), hx, y0, y1, r + .026); an.holes.push(ovale(new T.Path(), hx, y0, y1, r - .006));
  const cadre = nu(new T.ExtrudeGeometry(an, { depth: .056, bevelEnabled: true, bevelSize: .004, bevelThickness: .003, bevelSegments: 1, curveSegments: 10 }).translate(0, 0, -.028)), vis = []; for (let i = 0; i < 6; i++) vis.push(nu(new T.CylinderGeometry(.006, .006, .066, 6).rotateX(Math.PI / 2).translate(hx + (i % 2 ? 1 : -1) * (r + .011), y0 + (y1 - y0) * (i >> 1) / 2, 0)));
  const acier = plan(mergeGeometries([cadre, ...vis, B(.12, .34, .05, w - .1, 1.05), B(.03, h - .05, .046, .028, h / 2), ...[.32, 1.2, 2.1].map(y => nu(new T.CylinderGeometry(.021, .021, .15, 12).translate(0, y, 0)))]), 1.3), noir = B(.016, h - .05, .05, w - .004, h / 2), bas = plan(B(w - .1, .4, .046, w / 2, .235), 1.6), verre = nu(new T.ShapeGeometry(ovale(new T.Shape(), hx, y0, y1, r), 10)); { const p = verre.attributes.position, u = verre.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) * 6, p.getY(i) * 6); }
  const lettres = nu(new T.PlaneGeometry(w * .86, w * .43).translate(w * .5, 1.86, .0235)); return { peint, acier, noir, bas, verre, lettres };
}
const placer = l => m0.compose(l.p, q0.setFromAxisAngle(Y, Math.atan2(l.s * Math.cos(l.t), -Math.sin(l.t))), U1);
export async function batirPortes(gr_, o) {
  const pts = NIVEAUX.planque.pts, gr = GP; if (!pts.portes) return; gr_.add(GP); entrer = o.entrer; sas = pts.sas; const [ac, acn, ray, vue] = await Promise.all([tex('t_acier_d.webp', true, true), tex('t_acier_n.webp', false, true), tex('t_raye_d.webp', true, true), tex('sasvue.webp', true).catch(() => null)]);
  for (const [x, z, w, h, g] of pts.portes) for (const s of [-1, 1]) L.push({ x, z: z + s * (w + .006), s, w, h, g, t: 0, o: 0, p: V(x, 0, z + s * (w + .006)), cote: new Map(), st: 0, dort: 0 });
  const F = formes(L[0].w, L[0].h), M = (o_) => new T.MeshStandardMaterial(o_), peint = M({ map: ac, normalMap: acn, normalScale: new T.Vector2(.5, .5), roughness: .5, metalness: .08, color: '#ffffff' }), acier = M({ map: ac, normalMap: acn, roughness: .34, metalness: .55, color: new T.Color('#c4cad0').multiplyScalar(2) }), noir = M({ color: '#141414', roughness: .8 });
  const maille = dessin(64, x => { x.clearRect(0, 0, 64, 64); x.fillStyle = 'rgba(190,214,208,.16)'; x.fillRect(0, 0, 64, 64); x.strokeStyle = 'rgba(20,24,26,.75)'; x.lineWidth = 2.5; for (let i = 0; i <= 64; i += 16) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 64); x.moveTo(0, i); x.lineTo(64, i); x.stroke(); } }); maille.wrapS = maille.wrapT = T.RepeatWrapping;
  /* les quatre battants tiennent dans cette boule : quand on leur tourne le dos, rien n'est dessiné */ const boule = new T.Sphere(V(L.reduce((s, l) => s + l.x, 0) / L.length, 1.1, L.reduce((s, l) => s + l.z, 0) / L.length), Math.max(...L.map(l => Math.abs(l.z - L.reduce((s, q) => s + q.z, 0) / L.length))) + 1.9);
  const inst = (g, m, l) => { const q = new T.InstancedMesh(g, m, l.length); q.boundingSphere = boule.clone(); gr.add(q); lots.push({ q, l }); l.forEach((b, i) => q.setMatrixAt(i, placer(b))); return q; };
  { const q = inst(F.peint, peint, L), c = new T.Color(); L.forEach((l, i) => q.setColorAt(i, c.set(l.g ? '#5a626a' : '#5f9c86').multiplyScalar(2.6))); } inst(F.acier, acier, L); inst(F.noir, noir, L); inst(F.bas, acier, L.filter(l => !l.g)); inst(F.bas, M({ map: ray, roughness: .6, metalness: .15 }), L.filter(l => l.g)); { const q = inst(F.verre, new T.MeshBasicMaterial({ map: maille, transparent: true, depthWrite: false, side: T.DoubleSide }), L); q.renderOrder = 2; }
  /* SAND | BOX, au pochoir, coupé en deux par l'ouverture ; lisible des deux côtés */
  { const t = dessin(1024, x => { x.clearRect(0, 0, 1024, 1024); x.fillStyle = '#ffb52a'; x.font = '700 250px Oswald,system-ui,sans-serif'; x.textBaseline = 'middle'; x.save(); x.scale(1, 2); x.textAlign = 'right'; x.fillText('SAND', 508, 132, 500); x.textAlign = 'left'; x.fillText('BOX', 516, 132, 500); x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 180; i++) { x.globalAlpha = .25 + .5 * Math.random(); x.beginPath(); x.arc(Math.random() * 1024, Math.random() * 256, 1 + Math.random() * 4, 0, 7); x.fill(); } x.restore(); }), m = new T.MeshStandardMaterial({ map: t, transparent: true, roughness: .7, polygonOffset: true, polygonOffsetFactor: -2 });
    /* un seul dessin pour les deux mots, un seul objet par battant ; f : 0 la face vers la salle, 1 vers le sas */
    for (const l of L.filter(l => l.g)) inst(mergeGeometries([0, 1].map(f => { const g = F.lettres.clone(), u = g.attributes.uv, k = l.s < 0 === !f ? 0 : .5; for (let i = 0; i < u.count; i++) u.setXY(i, k + u.getX(i) * .5, .5 + u.getY(i) * .5); if (l.s > 0 !== !!f) { g.rotateY(Math.PI); g.translate(l.w, 0, 0); } return g; })), m, [l]); }
  /* au fond du sas : la sandbox, vue par une grande baie */
  { const [, z0, x1, z1] = sas, t = document.createElement('canvas'); t.width = 768; t.height = 192; const c = new T.CanvasTexture(t); c.colorSpace = T.SRGBColorSpace; const q = new T.Mesh(new T.PlaneGeometry(z1 - z0 - .02, 2.53), new T.ShaderMaterial({ fog: false, uniforms: { v: { value: vue }, t: { value: c }, o: { value: V() }, k: { value: 0 }, a: { value: vue ? 1 : 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 u;uniform sampler2D v,t;uniform vec3 o;uniform float k,a;void main(){vec2 p=(u-.5)/(1.18+.10*o.z)+.5+vec2(o.x,o.y)*.055;p.y=1.-p.y;vec3 c=mix(vec3(.05,.03,.01),texture2D(v,p).rgb,a);c*=.95+.05*sin(k*1.7);vec2 e=min(u,1.-u)*vec2(2.28,2.53);float b=min(e.x,e.y);c=mix(vec3(1.,.55,.10)*1.5,c,smoothstep(.02,.035,b));c+=vec3(1.,.5,.08)*.28*exp(-b*9.);vec2 w=vec2((u.x-.5)*1.12+.5,(u.y-.43)*4.98);if(w.y>0.&&w.y<1.&&w.x>0.&&w.x<1.){vec4 x=texture2D(t,w);c=mix(c,x.rgb,x.a);}gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}` })); q.position.set(x1 - .012, 1.275, (z0 + z1) / 2); q.rotation.y = -Math.PI / 2; gr.add(q); fond = { q, x: t.getContext('2d'), c, cle: '' }; }
}
/** ce qu'on lit sur la baie : qui veut venir, et le départ */
function ecrire() { const b = G.depart > 0 ? `Départ dans ${Math.ceil(G.depart)}…` : nb() > 1 ? `${Object.values(G.vo || {}).filter(v => v.jeu === 'bac').length} sur ${nb()} veulent y aller` : 'Avance pour entrer', cle = b; if (cle === fond.cle) return; fond.cle = cle; const x = fond.x; x.clearRect(0, 0, 768, 192); x.fillStyle = 'rgba(8,9,10,.72)'; x.beginPath(); x.roundRect(4, 4, 760, 184, 26); x.fill(); x.textAlign = 'center'; x.fillStyle = '#ffb52a'; x.font = '700 104px Oswald,system-ui,sans-serif'; x.fillText('SANDBOX', 384, 104); x.fillStyle = '#f4e6c8'; x.font = '600 46px system-ui,sans-serif'; x.fillText(b, 384, 164, 720); fond.c.needsUpdate = true; }
/* ================= ce qui pousse ================= */
let tour = 0; const vus = [];
/** un corps rond à cet endroit ; h : la main qui sentira la porte */
function corps(cle, p, r, h) { let b = CORPS_.get(cle); if (!b) CORPS_.set(cle, b = { k: cle, p: V(), q: p.clone(), n: tour }); if (b.n < tour - 1 || b.p.distanceTo(p) > 1.4) { b.p.copy(p); for (const l of L) l.cote.delete(cle); } b.q.copy(b.p); b.p.copy(p); b.r = r; b.h = h || null; b.n = tour; vus.push(b); }
const w0 = V();
function recenser() {
  tour++; vus.length = 0; const pres = p => L.some(l => Math.abs(p.x - l.x) < 2 && Math.abs(p.z - l.z) < 3.2), tete = (k, t) => { corps(k + 't', t, .15); corps(k + 'c', w0.copy(t).add(V(0, -.3, 0)), .2); };
  if (pres(P.tete.p) && !P.vue) { tete('m', P.tete.p); for (const h of H) { if (P.perdu & 1 << h.i) continue; corps('m' + h.i, h.ext, .08, h); const o = h.objet?.k === 'arme' ? h.objet : null, f = o?.et === 'main' && o.x && FER[o.a]; if (f) for (const [i, a] of [f.fa || f.a1, f.a1].entries()) corps('a' + h.i + i, w0.copy(a).applyQuaternion(o.q).add(o.p), .025, h); } }
  for (const a of autres.values()) if (a.zone === 'planque' && !a.absent && pres(a.tete.p)) { tete('j' + a.id, a.tete.p); a.mains.forEach((m, i) => a.perdu & 1 << i || corps('j' + a.id + i, m.p, .08)); }
  for (const o of listeArmes()) if (o.et === 'libre' && !o.repos && pres(o.p)) corps('l' + o.i, w0.copy(FER[o.a].C).applyQuaternion(o.q).add(o.p), .07); OBJ.forEach((o, i) => { if (o.p && o.zone === 'planque' && !o.repos && !o.pris && pres(o.p)) corps('o' + (o.n || i), o.p, .1); }); if (CORPS_.size > 80) for (const [k, b] of CORPS_) if (b.n < tour - 200) CORPS_.delete(k);
}
/** ce corps, en (x, z), contre ce battant */
function pousser(l, b, x, y, z, h) {
  if (y > l.h + b.r) return; const c = Math.cos(l.t), s = Math.sin(l.t), rx = x - l.x, rz = z - l.z, a = -rx * s - rz * l.s * c, e = -rx * c + rz * l.s * s; if (a < .07 || a > l.w + b.r) { l.cote.delete(b.k); return; }
  const cote = Math.sign(e) || 1, av = l.cote.get(b.k), R = (a > l.w ? Math.sqrt(Math.max(0, b.r * b.r - (a - l.w) ** 2)) : b.r) + EP; if (av === undefined || av === cote && Math.abs(e) >= R) { l.cote.set(b.k, cote); if (Math.abs(e) >= R) return; } const g = l.cote.get(b.k); if (g * e >= R) return;
  const t0 = l.t, d = clamp((e - g * R) / Math.max(a, .2), -.4, .4); l.t = clamp(t0 + d, TMIN, TMAX); const v = (l.t - t0) / h; if (Math.abs(v) > .02 && (v * l.o <= 0 || Math.abs(v) > Math.abs(l.o))) l.o = clamp(v * .92, -9, 9); l.appui = Math.max(l.appui || 0, Math.abs(v) * a); if (b.h && Math.abs(v) > .4 && temps - (b.h.vPo || 0) > .06) { b.h.vPo = temps; vibrer(b.h, clamp(.1 + Math.abs(v) * .12, 0, .7), 26); }
}
function son(l, t0, dt) {
  const p = V(l.x, 1.1, l.z), loin = p.distanceTo(P.tete.p); if (loin > 16) { l.appui = 0; return; } const v = Math.abs(l.o); if ((l.appui || 0) > .5 && temps > l.st) { l.st = temps + .55; Son.jouer('battant', p, clamp(.25 + v * .14, .2, 1)); } l.appui = 0; if (t0 * l.t < 0 && v > 1.1 && temps > (l.sf || 0)) { l.sf = temps + .22; Son.jouer('volet', p, clamp(v * .16, .1, .9)); } void dt;
}
/** chaque joueur calcule les battants à partir des mêmes mains et des mêmes têtes : rien à envoyer */
export function majPortes(dt) {
  if (!L.length || P.zone !== 'planque' || dt <= 0) return; /* de la salle de vote on ne les voit pas : rien à dessiner */ GP.visible = P.tete.p.x < -2 || P.tete.p.z > 10.6; recenser(); const n = clamp(Math.ceil(dt / PAS), 1, 8), h = Math.min(dt, .066) / n; let bouge = 0;
  for (const l of L) { const pres = vus.filter(b => Math.abs(b.p.x - l.x) < 1.7 && Math.abs(b.p.z - l.z) < 1.9); if (!pres.length && !l.o && !l.t) continue; const t0 = l.t; for (let i = 1; i <= n; i++) { l.o += (-K * l.t - C * l.o) * h; l.t += l.o * h; if (l.t < TMIN || l.t > TMAX) { l.t = clamp(l.t, TMIN, TMAX); l.o *= -.25; } const k = i / n; for (const b of pres) pousser(l, b, b.q.x + (b.p.x - b.q.x) * k, b.p.y, b.q.z + (b.p.z - b.q.z) * k, h); } if (!pres.length && Math.abs(l.t) < .006 && Math.abs(l.o) < .03) l.t = l.o = 0; son(l, t0, dt); if (l.t !== l.vu) { l.vu = l.t; bouge = 1; } }
  if (bouge) for (const { q, l } of lots) { l.forEach((b, i) => q.setMatrixAt(i, placer(b))); q.instanceMatrix.needsUpdate = true; }
  /* passer la porte de la sandbox, c'est vouloir y aller : une fois par passage */
  if (fond) { const t = P.tete.p, [x0, z0, x1, z1] = sas, cz = (z0 + z1) / 2, d = Math.hypot(t.x - x1, t.z - cz); if (d < 12) { const u = fond.q.material.uniforms; u.k.value = temps; u.o.value.set(clamp((t.z - cz) / 2.4, -1, 1), clamp((t.y - 1.2) / 1.4, -1, 1), clamp((x1 - t.x) / 5, 0, 1)); ecrire(); } const ici = t.x > x0 && t.x < x1 + .3 && t.z > z0 && t.z < z1; if (ici && !dedans && G.ph === 'planque') { dedans = 1; entrer?.(); } else if (dedans && t.x < x0 - .75) dedans = 0; }
}
/** pour les essais */
export const essaiPortes = { L, etat: () => L.map(l => Math.round(l.t * 1000) / 1000) };
