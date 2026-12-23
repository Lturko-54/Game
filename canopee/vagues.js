// Hard Monkey — Survie : les vagues spéciales (nuit, brume, horde, ruée, grimpeurs, or) et le Colosse toutes les cinq vagues
const VAG = {
  horde: { n: 'LA HORDE', t: 'Ils sont fragiles, mais très nombreux', nb: 1.6, type: () => Math.random() < .85 ? 'marcheur' : 'coureur', pv: .5 },
  ruee: { n: 'LA RUÉE', t: 'Tous des coureurs', nb: .8, type: () => 'coureur' },
  grimpe: { n: 'ILS GRIMPENT', t: 'Même en haut, tu n\'es pas à l\'abri', nb: .8, type: () => Math.random() < .8 ? 'grimpeur' : 'marcheur' },
  nuit: { n: 'NUIT NOIRE', t: 'Reste près du feu', nb: .85 },
  brume: { n: 'LA BRUME', t: 'Tu les entends avant de les voir', nb: .9 },
  or: { n: 'VAGUE D\'OR', t: 'Tous les points comptent double', nb: 1.15 },
  colosse: { n: 'LE COLOSSE', t: 'Vise la tête, et ne le laisse pas approcher', nb: .7 }
};
export const vague = k => VAG[k] || null;
/** la vague v sera-t-elle spéciale ? der : la dernière tirée */
export function tirerVague(v, der) { if (v % 5 === 0) return 'colosse'; if (v < 3 || v !== 3 && Math.random() > .62) return ''; const l = Object.keys(VAG).filter(k => k !== 'colosse' && k !== der); return l[Math.random() * l.length | 0]; }
export const estColosse = z => !!z && z.type === 'blinde' && z.s > 1.25;
/** un blindé géant : très lent à tomber, un peu plus rapide que les autres blindés */
export function grandir(z, n, dur, taille = 1.72) { const k = 2.4 + .55 * n; z.s = taille; z.pv = z.pv.map(a => a * k); z.hp *= k; z.casque *= 2.2; z.vit = 1.25 * dur; return z; }
import { Color } from './lib/three.module.js';
const NOIR_ = new Color('#010304'); let ciel = [0, 0], pose = 0;
/** la lumière du ciel suit la vague en cours. L : lumières et brume de la jungle ; rend vrai si quelque chose a changé */
export function majCiel(dt, mod, L) {
  const n = mod === 'nuit' ? 1 : 0, b = mod === 'brume' ? 1 : 0; if (!n && !b && ciel[0] < .004 && ciel[1] < .004) { if (pose) { pose = 0; ciel = [0, 0]; L.hemi.intensity = 1.9; L.lune.intensity = 3; L.fog.density = .016; L.env(.22); L.pan(.62); L.expo(1.15); } return; }
  pose = 1; const k = 1 - Math.exp(-dt * .9); ciel[0] += (n - ciel[0]) * k; ciel[1] += (b - ciel[1]) * k; const [N, B] = ciel; L.hemi.intensity = 1.9 * (1 - .5 * N); L.lune.intensity = 3 * (1 - .8 * N) * (1 - .45 * B); L.fog.density = .016 * (1 + 4.2 * B + 2.6 * N); L.fog.color.lerp(NOIR_, N * .92); L.env(.22 * (1 - .5 * N)); L.pan(.62 * (1 - .4 * N)); L.expo(1.15 * (1 - .56 * N));
}
export function oublierCiel(L) { if (pose) { ciel = [0, 0]; pose = 0; L.fog.density = .016; } }
const cleR = l => l === 'jungle' ? 'canopeeVague' : 'hm-vague-' + l;
/** meilleure vague par lieu ; record rend l'ancien meilleur s'il vient d'être battu */
export const meilleur = l => { try { return +localStorage.getItem(cleR(l)) || 0; } catch (e) { return 0; } };
export function record(v, l = 'jungle') { const r = meilleur(l); if (v > r) try { localStorage.setItem(cleR(l), v); } catch (e) { } return v > r && r > 0 ? r : 0; }
