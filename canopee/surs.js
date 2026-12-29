// Hard Monkey — réapparaître près de là où on est tombé : les endroits sûrs déjà traversés, du plus récent au plus ancien
import { G, P, ZJ, pieds, teleporter, temps } from './jeu.js';
const L = [], LIBRE = 5; let ph = '', t = 0;
/** les chapitres à pied où l'on revient au dernier endroit sûr */
export const aPied = () => (G.ph === 'salon1' && G.ens) || G.ph === 'portail1' && G.ens || ['labo', 'j1', 'j2'].includes(G.ph);
const degage = (x, y, z) => { for (const q of ZJ.values()) if (q.et !== 'x' && Math.hypot(q.x - x, q.z - z) < LIBRE && Math.abs(q.y - y) < 3) return false; return true; };
/** une fois par image : on retient où l'on passe, debout, au sol, sans mort à côté */
export function noterSur(dt) {
  if (ph !== G.ph + P.zone) { ph = G.ph + P.zone; L.length = 0; t = 0; }
  if (!aPied() || (t -= dt) > 0 || P.terre || !P.sol || temps < P.protege) return; t = 2;
  const x = P.tete.p.x, y = pieds(), z = P.tete.p.z, d = L[L.length - 1]; if ((d && Math.hypot(d[0] - x, d[2] - z) < 2.5) || !degage(x, y, z)) return; L.push([x, y, z]); if (L.length > 40) L.shift();
}
/** vrai si l'on a été replacé au dernier endroit sûr */
export function revenirSur() {
  if (!aPied()) return false; for (let i = L.length - 1; i >= 0; i--) { const [x, y, z] = L[i]; if (degage(x, y, z)) { L.length = i + 1; teleporter(x, z, undefined, y); return true; } } return false;
}
