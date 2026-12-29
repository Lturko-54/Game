// Hard Monkey — les fusibles du laboratoire : cartouches de porcelaine, embouts sertis, marquage usé ; et le porte-fusible où ils se logent
import * as T from './lib/three.module.js';
/** demi-longueur et rayon de l'embout ; les teintes, sourdes, d'une encre et d'un émail */
export const DEMI = .152, RAYON = .053;
export const TEINTE = ['#96392f', '#b08a3a', '#3a6688'];
const CALIBRE = ['gG 32A', 'aM 25A', 'gG 40A'];
const toile = (w, h, f, c = 1) => { const q = document.createElement('canvas'); q.width = w; q.height = h; f(q.getContext('2d'), w, h); const t = new T.CanvasTexture(q); if (c) t.colorSpace = T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; t.anisotropy = 8; return t; };
/** hasard qui redonne toujours la même usure */
const des = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
function rayures(x, w, h, r, n, c, l = 26) { x.lineCap = 'round'; for (let i = 0; i < n; i++) { const X = r() * w, Y = r() * h, a = r() * 6.283, d = 4 + r() * l; x.strokeStyle = c; x.globalAlpha = .12 + .4 * r(); x.lineWidth = .5 + r() * 1.3; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(a) * d, Y + Math.sin(a) * d); x.stroke(); } x.globalAlpha = 1; }
function marquage(i) {
  return toile(1024, 512, (x, w, h) => { const r = des(77 + i * 131);
    x.fillStyle = '#d3cdbd'; x.fillRect(0, 0, w, h); for (let k = 0; k < 900; k++) { x.globalAlpha = .05 + .08 * r(); x.fillStyle = r() < .5 ? '#fff8e6' : '#8d8571'; x.beginPath(); x.arc(r() * w, r() * h, 2 + r() * 16, 0, 7); x.fill(); } x.globalAlpha = 1;
    /* deux filets d'émail à chaque bout : la couleur se lit même quand un seul bout dépasse */ x.fillStyle = TEINTE[i]; for (const Y of [34, h - 98]) x.fillRect(0, Y, w, 64); x.fillRect(0, 112, w, 7); x.fillRect(0, h - 119, w, 7);
    /* l'encre, sur deux faces, dans le sens de la cartouche */ for (const X of [w * .25, w * .75]) { x.save(); x.translate(X, h / 2); x.rotate(-Math.PI / 2); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#23211d'; x.font = '800 58px system-ui,sans-serif'; x.fillText(CALIBRE[i], 0, -84); x.font = '700 40px system-ui,sans-serif'; x.fillText('500 V ~', 0, -30); x.fillText('120 kA', 0, 16); x.strokeStyle = TEINTE[i]; x.lineWidth = 9; x.strokeRect(-92, 50, 184, 62); x.fillStyle = '#23211d'; x.font = '700 32px system-ui,sans-serif'; x.fillText('KELLER', 0, 83); x.restore(); }
    /* usure : encre mangée, crasse contre les embouts, coulures */ rayures(x, w, h, r, 260, '#ded8c8', 20); rayures(x, w, h, r, 120, '#4c4334', 30); for (const [a, b] of [[0, 60], [h, h - 60]]) { const g = x.createLinearGradient(0, a, 0, b); g.addColorStop(0, 'rgba(38,28,18,.85)'); g.addColorStop(1, 'rgba(38,28,18,0)'); x.fillStyle = g; x.fillRect(0, Math.min(a, b), w, 60); }
    for (let k = 0; k < 14; k++) { const X = r() * w, Y = r() * h, R = 20 + r() * 60, g = x.createRadialGradient(X, Y, 0, X, Y, R); g.addColorStop(0, 'rgba(70,48,26,.34)'); g.addColorStop(1, 'rgba(70,48,26,0)'); x.fillStyle = g; x.fillRect(X - R, Y - R, 2 * R, 2 * R); } });
}
let etain = null, tube = null, bouts = null;
function preparer() {
  if (etain) return; const f = (base, clair, sombre) => (x, w, h) => { const r = des(991); x.fillStyle = base; x.fillRect(0, 0, w, h); for (let k = 0; k < 260; k++) { x.globalAlpha = .1; x.fillStyle = r() < .5 ? clair : sombre; x.fillRect(0, r() * h, w, 1 + r() * 2); } x.globalAlpha = 1; for (let k = 0; k < 40; k++) { x.globalAlpha = .16; x.fillStyle = sombre; x.beginPath(); x.ellipse(r() * w, r() * h, 4 + r() * 22, 3 + r() * 9, r() * 3, 0, 7); x.fill(); } x.globalAlpha = 1; rayures(x, w, h, r, 130, clair, 22); rayures(x, w, h, r, 80, sombre, 22); };
  etain = new T.MeshStandardMaterial({ color: '#ffffff', map: toile(512, 256, f('#a9aaa6', '#d9d9d2', '#5d564a')), roughnessMap: toile(512, 256, f('#7a7a7a', '#4a4a4a', '#c8c8c8'), 0), roughness: 1, metalness: .82 });
  const R = RAYON, L = DEMI, P = (x, y) => new T.Vector2(x, y); tube = new T.CylinderGeometry(R - .0045, R - .0045, .206, 32, 1, true);
  /* l'embout : fond bombé, arête roulée, gorge de sertissage, lèvre */ const prof = [[0, L - .0015], [R * .6, L - .001], [R * .66, L], [R * .86, L], [R * .95, L - .002], [R, L - .007], [R, L - .034], [R - .0028, L - .037], [R - .0028, L - .041], [R, L - .044], [R + .0006, L - .053], [R - .001, L - .0555], [R - .005, L - .056]];
  const l = [1, -1].map(s => { const p = prof.map(([x, y]) => P(x, y * s)); if (s > 0) p.reverse(); return new T.LatheGeometry(p, 32); }), g = new T.BufferGeometry(), id = [], n0 = l[0].attributes.position.count; for (const k of ['position', 'normal', 'uv']) { const a = l[0].attributes[k], b = l[1].attributes[k], v = new Float32Array(a.array.length + b.array.length); v.set(a.array); v.set(b.array, a.array.length); g.setAttribute(k, new T.BufferAttribute(v, a.itemSize)); }
  id.push(...l[0].index.array, ...[...l[1].index.array].map(q => q + n0)); g.setIndex(id); bouts = g;
}
/** la cartouche i (0 rouge, 1 jaune, 2 bleue), debout, centrée */
export function cartouche(i) { preparer(); const q = new T.Group(), t = marquage(i); q.add(new T.Mesh(tube, new T.MeshStandardMaterial({ map: t, roughness: .36, metalness: 0, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .05 })), new T.Mesh(bouts, etain)); return q; }
/** le porte-fusible, contre le mur est, ouvert vers la salle ; rend son voyant */
export function support(i, g, x, y, z) {
  preparer(); const q = new T.Group(); q.position.set(x, y, z); g.add(q); const baq = new T.MeshStandardMaterial({ color: '#2a211b', roughness: .42, metalness: 0 }), a = (geo, m, X, Y, Z) => { const o = new T.Mesh(geo, m); o.position.set(X, Y, Z); q.add(o); return o; };
  a(new T.BoxGeometry(.035, .44, .17), baq, 0, 0, 0); for (const s of [-1, 1]) { a(new T.BoxGeometry(.05, .05, .13), baq, -.03, s * .185, 0); /* pinces en U qui serrent l'embout */ a(new T.CylinderGeometry(RAYON + .006, RAYON + .006, .034, 20, 1, true, Math.PI / 2 - 2.15, 4.3), etain, -.08, s * .125, 0).material.side = T.DoubleSide; a(new T.CylinderGeometry(.011, .011, .012, 6).rotateZ(Math.PI / 2), etain, -.058, s * .185, .035); }
  return a(new T.SphereGeometry(.013, 12, 8), new T.MeshStandardMaterial({ color: TEINTE[i], emissive: TEINTE[i], emissiveIntensity: .3, roughness: .3 }), -.058, .185, -.03);
}
