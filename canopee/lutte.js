/* se débattre au casque : avec les bras ; quand il n'en reste plus, avec les gâchettes. Jamais avec la tête : secouer un casque fait mal et donne la nausée */
const bras = (H, perdu) => H.filter(h => !(perdu & 1 << h.i));
/** serrées pendant cette image, gâchette ou poignée, d'une main ou de l'autre */
const serrees = H => H.reduce((n, h) => n + (h.tir && !h.tav || h.grip && !h.gav ? 1 : 0), 0);
/** effort des bras en m/s au-dessus du seuil, et coup de gâchette pour qui n'a plus de bras */
export function lutte(H, perdu, seuil, max) { const l = bras(H, perdu); return { bras: l.length, s: l.reduce((s, h) => s + Math.min(max, Math.max(0, (h.vl || 0) - seuil)), 0), coup: l.length ? 0 : Math.min(1, serrees(H)) }; }
export const motLutte = (H, perdu) => bras(H, perdu).length ? 'SECOUE LES BRAS' : 'SERRE LES GÂCHETTES, VITE';
