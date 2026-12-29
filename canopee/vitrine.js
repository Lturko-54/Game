// Hard Monkey — hors de l'histoire, un Raté dort dans chaque cuve du complexe
import { Rates } from './rates.js';
import { etatCuves } from './cuves.js';

let V_ = null, pret = false;

/** à appeler à chaque image */
export function majVitrine(dt, t, S, niveau, moi) {
  const c = etatCuves(), ici = !!(c && niveau?.meta.pts?.cuves && niveau.groupe.visible);
  if (ici && !V_) {
    V_ = new Rates(niveau.nom); V_.cle = 'vitrine'; V_.portee = 40; V_.lieu = niveau;
    V_.poser(c.l.map(([x, z, , vive], i) => vive ? { x, y: 1.06, z, yaw: Math.atan2(-x, z ? -z : .01), g: 0, c: i } : null).filter(Boolean));
    V_.charger(S).then(() => { pret = true; }).catch(e => console.warn('vitrine', e));
  }
  if (!pret) return;
  if (!ici || !c.vu) { V_.cacher(); return; }
  /* cuve cassée : son Raté s'en va */ for (const f of V_.l) f.p.y = f.vp.y = c.casse.has(f.h.c) ? -99 : f.h.y;
  V_.dessiner(dt, t, moi, () => null, true);
}
