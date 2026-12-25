// versions légères des corps : ombres, peau de loin, intérieur de loin. Seulement des listes de triangles : les sommets restent ceux du jeu
import fs from 'fs'; import { MeshoptSimplifier as M } from 'meshoptimizer';
const D = new URL('../canopee/mod/', import.meta.url).pathname; await M.ready; const Z = JSON.parse(fs.readFileSync(D + 'zombis.json')), out = {}, L = []; let n = 0;
const vue = (b, e, C) => new C(b.buffer.slice(b.byteOffset + e[0], b.byteOffset + e[0] + e[1] * C.BYTES_PER_ELEMENT));
const garder = (k, ix) => { out[k] = [n, ix.length]; const a = Uint16Array.from(ix); L.push(Buffer.from(a.buffer)); n += a.byteLength; };
for (const nom of ['labo', 'village', 'femme', 'garde', 'morvan', 'singe']) {
  const b = fs.readFileSync(D + nom + '.bin'), e = Z[nom].ent, p = vue(b, e.p, Float32Array), no = vue(b, e.n, Int8Array), u = vue(b, e.u, Uint16Array), c = vue(b, e.c, Uint8Array), j = vue(b, e.j, Uint8Array), w = vue(b, e.w, Uint8Array), i = Uint32Array.from(vue(b, e.i, Uint16Array)), nv = p.length / 3;
  /* de loin : la texture et les couleurs comptent, l'os aussi (les jointures doivent plier au même endroit) */
  const at = new Float32Array(nv * 8); for (let k = 0; k < nv; k++) { at[k * 8] = no[k * 3] / 127; at[k * 8 + 1] = no[k * 3 + 1] / 127; at[k * 8 + 2] = no[k * 3 + 2] / 127; at[k * 8 + 3] = u[k * 2] / 65535; at[k * 8 + 4] = u[k * 2 + 1] / 65535; for (let q = 0; q < 3; q++) at[k * 8 + 5 + q] = c[k * 3 + q] / 255; }
  const [l, el] = M.simplifyWithAttributes(i, p, 3, at, 8, [.25, .25, .25, .6, .6, .15, .15, .15], null, Math.round(i.length * .34 / 3) * 3, .02, []);
  const [o, eo] = M.simplifySloppy(i, p, 3, null, 1000 * 3, .06);
  console.log(nom, 'triangles', i.length / 3, 'loin', l.length / 3, el.toFixed(4), 'ombre', o.length / 3, eo.toFixed(4)); garder(nom + '_l', l); garder(nom + '_o', o);
}
{ const m = JSON.parse(fs.readFileSync(D + 'interieur.json')), b = fs.readFileSync(D + 'interieur.bin'), bi = fs.readFileSync(D + 'labo_i.bin'), I = vue(b, m.ent.i, Uint16Array), pi = vue(bi, m.v.labo.p, Int16Array), nv = pi.length / 4, p = new Float32Array(nv * 3); for (let k = 0; k < nv; k++) for (let q = 0; q < 3; q++) p[k * 3 + q] = pi[k * 4 + q] / 32767 * 1.2;
  const r = []; let a0 = 0; for (const k in m.rg) { if (k === 'sections') continue; const [s, l] = m.rg[k], ix = Uint32Array.from(I.subarray(s, s + l)), cible = Math.max(90, Math.round(l * (k === 'souspeau' || k === 'muscle' ? .34 : .28) / 3) * 3), [q, e] = M.simplify(ix, p, 3, cible, .05, []); r.push(...q); a0 += l; } garder('dedans', r); console.log('intérieur', a0 / 3, '->', r.length / 3); }
fs.writeFileSync(D + 'leger.bin', Buffer.concat(L)); fs.writeFileSync(D + 'leger.json', JSON.stringify(out)); console.log('octets', n);
