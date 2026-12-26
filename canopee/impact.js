// Hard Monkey — le bruit et les éclats d'un choc selon ce qu'on touche : métal, bois, béton, terre, verre, tissu
import * as T from './lib/three.module.js';
import * as Son from './son.js';
import { NIVEAUX } from './niveau.js';
import { lieuDe } from './monde.js';
import { P, eclabousse, fumee, temps } from './jeu.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), va = V(), vb = V(), vc = V(), vn = V(), tri = new T.Triangle();
const M_ = 'metal', B_ = 'bois', C_ = 'beton', T_ = 'terre', G_ = 'verre', D_ = 'mou';
/** les surfaces des cartes : ce qui n'est pas nommé ici est du béton */
const SURF = { ...Object.fromEntries('acier larmee bardage casier rouille tole raye inox conduite grille rampeb rampe tige diago perche echelle'.split(' ').map(k => [k, M_])), ...Object.fromEntries('bois parquet planche tablebois ecorce estrade ardoise peint'.split(' ').map(k => [k, B_])), ...Object.fromEntries('terre mousse herbe'.split(' ').map(k => [k, T_])), ...Object.fromEntries('vitre neon carrelage faience clinique bassin'.split(' ').map(k => [k, G_])), ...Object.fromEntries('moquette tissu rideau fete papier'.split(' ').map(k => [k, D_])) };
const OBJETS = { ...Object.fromEntries('baril bidon casiers casiersO pupitre pupitreb pistolet carabine katana machette hache masse grenade chariot conduite radiateur poubelle etagere echellea potence tuyaux ventilo serveur generateur groupe tableop inox bacdechets munitions boombox radio console lit lampeu tubel robinet cage armoire caisson garde chaine socle suspension reglette rampe scialytique'.split(' ').map(k => [k, M_])), ...Object.fromEntries('caisse cagette banc bureau chaise biblio table tablebasse batte pied tablebois porte espalier escabeau tabouret tableau panneau livres'.split(' ').map(k => [k, B_])), ...Object.fromEntries('tele ecranm ecrano flacon0 flacon1 flacon2 flacon3 flacon4 flacon5 hublot aquarium vitrine'.split(' ').map(k => [k, G_])), ...Object.fromEntries('canape fauteuil matelas pneu carton tapis pouf ballon pwc chimie soins'.split(' ').map(k => [k, D_])) };
/** la nature de ce qui se trouve à cet endroit du décor */
export function nature(p) {
  const z = P.zone; if (z === 'jungle' || z === 'arene' || z === 'epave') return p.y > .6 ? B_ : T_; if (z === 'labo') return M_;
  let b = C_, m = .09; for (const k in NIVEAUX) { if (!NIVEAUX[k].groupe.visible || lieuDe(k) !== lieuDe(z)) continue; const N = NIVEAUX[k], g = N.coque.geometry, Q = g.attributes.position.array, I = g.index.array;
    /* les objets posés : la boule qui les contient d'abord, leur milieu ensuite */
    for (const o of N.groupe.children) { const s = o.geometry?.attributes?.iP; if (!o.nom || !s || !OBJETS[o.nom] && !SURF[o.nom]) continue; const r = o.rayon ??= (() => { const a = o.geometry.attributes.position, u = o.material.uniforms.uC?.value || va.set(0, 0, 0); let e = 0; for (let i = 0; i < a.count; i++) e = Math.max(e, Math.hypot(a.getX(i) - u.x, a.getY(i) - u.y, a.getZ(i) - u.z)); return e; })(); for (let i = 0; i < s.count; i++) { const e = r * s.getW(i) * .8; if (Math.abs(s.getX(i) - p.x) < e && Math.abs(s.getZ(i) - p.z) < e && p.y > s.getY(i) - .02 && p.y < s.getY(i) + r * s.getW(i) && r < 1.4) return OBJETS[o.nom] || SURF[o.nom]; } }
    for (const [mt, d, n] of N.meta.lots) { if (mt === 'decal' || mt === 'neon') continue; for (let t = d; t < d + n; t += 3) { const a = I[t] * 3, e = I[t + 1] * 3, f = I[t + 2] * 3; if (Math.min(Q[a], Q[e], Q[f]) - m > p.x || Math.max(Q[a], Q[e], Q[f]) + m < p.x || Math.min(Q[a + 2], Q[e + 2], Q[f + 2]) - m > p.z || Math.max(Q[a + 2], Q[e + 2], Q[f + 2]) + m < p.z || Math.min(Q[a + 1], Q[e + 1], Q[f + 1]) - m > p.y || Math.max(Q[a + 1], Q[e + 1], Q[f + 1]) + m < p.y) continue; tri.set(va.fromArray(Q, a), vb.fromArray(Q, e), vc.fromArray(Q, f)); const l = tri.closestPointToPoint(p, vn).distanceTo(p); if (l < m) { m = l; b = SURF[mt] || C_; } } }
  } return b;
}
const ECLAT = { metal: ['#ffd98a', 6, 4.2], bois: ['#a9793f', 6, 2.4], beton: ['#a49c8e', 5, 2.], terre: ['#5d4a30', 6, 2.], verre: ['#dff3f6', 6, 2.8], mou: ['#b8b0a4', 2, 1.2] };
let der = -9;
/** v : force de 0 à 1 ; balle : un trou de balle fait plus d'éclats et de poussière */
export function impact(p, v = 1, balle = 0) {
  if (temps - der < .03) { if (balle) eclabousse(p, 2, '#9a8d74', 1.6); return; } der = temps; const n = nature(p), [c, k, f] = ECLAT[n]; Son.jouer('i_' + n, p, v, balle); if (balle || v > .4) eclabousse(p, Math.round(k * (balle ? 1.2 : v)), c, f); if (balle && (n === 'beton' || n === 'terre' || n === 'bois')) fumee(p, 1, n === 'beton' ? '#b0a99c' : c, .05, .34, .6, .35, .35); return n;
}
