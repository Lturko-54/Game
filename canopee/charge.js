// Hard Monkey — chargement des modèles et textures (voir CREDITS.txt)
import * as T from './lib/three.module.js';
import { h } from './empreintes.js';
const MOD = new URL('mod/', import.meta.url).href;
const L = new T.TextureLoader(), J = {}; export const suivi = { fait: 0, total: 0, cb: null };
/** un fichier qui ne vient pas (réseau qui saute) est redemandé trois fois ; il y en a plus de quatre cents au départ, un seul raté ne doit pas bloquer le jeu */
const encore = async (f, nom) => { for (let i = 0; ; i++) try { return await f(); } catch (e) { if (i === 3) throw new Error(`le fichier ${nom} ne se charge pas. Vérifie ta connexion, puis recharge la page.`); await new Promise(r => setTimeout(r, 400 * 2 ** i)); } };
const pas = p => { suivi.total++; return p.then(r => { suivi.fait++; suivi.cb?.(suivi.fait / suivi.total); return r; }); };
export function tex(f, srgb = true, rep = false) { return pas(encore(() => L.loadAsync(MOD + f + h('mod/' + f)), f).then(t => { t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; t.flipY = false; return t; })); }
const bin = f => pas(encore(() => fetch(MOD + f + h('mod/' + f)).then(r => { if (!r.ok) throw new Error(f); return r.arrayBuffer(); }), f)), lire = f => J[f] ||= encore(() => fetch(MOD + f + h('mod/' + f)).then(r => r.json()), f).catch(e => { delete J[f]; throw e; });
const vue = (b, e, C) => new C(b, e[0], e[1]);
export async function objet(nom) {
  const m = (await lire('objets.json'))[nom]; return Promise.all(m.map(async g => { const [b, d, n, r] = await Promise.all([bin(g.f + '.bin'), tex(g.f + '_d.webp', true, true), g.c.includes('n') ? tex(g.f + '_n.webp', false, true) : null, g.c.includes('r') ? tex(g.f + '_r.webp', false, true) : null]); const geo = new T.BufferGeometry(), e = g.ent; geo.setAttribute('position', new T.BufferAttribute(vue(b, e.p, Float32Array), 3)); geo.setAttribute('normal', new T.BufferAttribute(vue(b, e.n, Int8Array), 3, true)); geo.setAttribute('uv', new T.BufferAttribute(vue(b, e.u, Float32Array), 2)); geo.setIndex(new T.BufferAttribute(vue(b, e.i, g.nv < 65536 ? Uint16Array : Uint32Array), 1)); return { geo, d, n, r, a: g.a, met: g.m }; }));
}
export function matiere(p, o = {}) { return new T.MeshStandardMaterial({ map: p.d, normalMap: p.n, roughnessMap: p.r, metalnessMap: p.met ? p.r : null, metalness: p.met ? 1 : 0, roughness: 1, alphaTest: p.a ? .5 : 0, ...o }); }
export function monter(parts, tr) { const g = new T.Group(); for (const p of parts) { const q = p.geo.clone(); if (tr) q.applyMatrix4(tr); const m = new T.Mesh(q, p.mat ||= matiere(p)); g.add(m); } return g; }
/** mêmes sommets, moins de triangles : l'ombre au sol, la peau et l'intérieur vus de loin (fait par outils/alleger.mjs) */
let leg = null; export const leger = () => leg ||= Promise.all([lire('leger.json'), bin('leger.bin')]).then(([m, b]) => k => m[k] ? new T.BufferAttribute(new Uint16Array(b, m[k][0], m[k][1]), 1) : null).catch(e => { console.warn('versions légères', e); return () => null; });
export async function peau(nom) {
  const m = (await lire('zombis.json'))[nom], [b, t, lg] = await Promise.all([bin(nom + '.bin'), tex(nom + '.webp'), leger()]), e = m.ent, g = new T.InstancedBufferGeometry(), A = (n, C, k, no) => g.setAttribute(n, new T.BufferAttribute(vue(b, e[n[0] === 'p' ? 'p' : n[1]], C), k, no));
  g.setAttribute('position', new T.BufferAttribute(vue(b, e.p, Float32Array), 3)); g.setAttribute('normal', new T.BufferAttribute(vue(b, e.n, Int8Array), 3, true)); g.setAttribute('uv', new T.BufferAttribute(vue(b, e.u, Uint16Array), 2, true)); g.setAttribute('aCol', new T.BufferAttribute(vue(b, e.c, Uint8Array), 3, true)); g.setAttribute('aOs', new T.BufferAttribute(vue(b, e.j, Uint8Array), 2)); g.setAttribute('aPo', new T.BufferAttribute(vue(b, e.w, Uint8Array), 1, true)); if (e.q) g.setAttribute('aPoing', new T.BufferAttribute(vue(b, e.q, Float32Array), 3)); if (e.r) { g.setAttribute('aMi', new T.BufferAttribute(vue(b, e.r, Float32Array), 3)); g.setAttribute('aNp', new T.BufferAttribute(vue(b, e.t, Int8Array), 3, true)); } g.setIndex(new T.BufferAttribute(vue(b, e.i, Uint16Array), 1));
  if (e.k && !m.fin) g.zone = vue(b, e.k, Uint8Array); /* corps soigné : relief et matière ont leurs propres images, chargées après coup ; aRes : ce qui respire */ let fin = null; if (m.fin) { g.setAttribute('aRes', new T.BufferAttribute(vue(b, e.k, Uint8Array), 1, true)); const un = (...c) => { const t = new T.DataTexture(Uint8Array.from([...c, 255]), 1, 1); t.needsUpdate = true; return t; }; fin = { n: un(128, 128, 255), o: un(130, 255, 0), charger: () => Promise.all([tex(nom + '_n.webp', false), tex(nom + '_o.webp', false)]) }; } const C = m.cadres.map(a => new T.Matrix4().fromArray(a)); return { g, t, fin, C, inv: C.map(c => c.clone().invert()), long: m.long, poignet: m.poignet, yeux: m.yeux, coupes: m.coupes, tri: e.i[1] / 3, loin: lg(nom + '_l'), ombre: lg(nom + '_o') };
}

/** données de l'intérieur du corps (anatomie BodyParts3D) */
export async function brut() { const m = await lire('interieur.json'), V = Object.keys(m.v), [b, ...l] = await Promise.all([bin('interieur.bin'), ...V.map(n => bin(n + '_i.bin'))]); return { m, b, v: Object.fromEntries(V.map((n, i) => [n, l[i]])) }; }
export const donnees = f => bin(f), desc = f => lire(f);
