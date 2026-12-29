// Hard Monkey — les objets importants de l'histoire : en attente, ils flottent, tournent doucement et se signalent d'un halo discret
import * as T from './lib/three.module.js';
let lueur = null;
function halo() {
  if (!lueur) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.8)'); g.addColorStop(.45, 'rgba(255,255,255,.25)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); lueur = new T.CanvasTexture(c); }
  return new T.SpriteMaterial({ map: lueur, color: '#9fe8ff', transparent: true, opacity: .3, depthWrite: false, blending: T.AdditiveBlending, fog: false });
}
/** o : le groupe de l'objet, posé là où le jeu le veut ; actif : il attend qu'on le prenne. Seul son contenu bouge : la position et la prise ne changent pas.
 *  haut : de combien il se soulève ; taille : diamètre du halo */
export function flotter(o, actif, t, haut = .12, taille = .6) {
  let f = o.userData.flot;
  if (!f) { if (!actif) return; const pivot = new T.Group(); for (const q of [...o.children]) pivot.add(q); const h = new T.Sprite(halo()); h.scale.setScalar(taille); o.add(pivot, h); f = o.userData.flot = { pivot, h }; }
  f.h.visible = actif;
  if (!actif) { f.pivot.position.y = 0; f.pivot.rotation.y = 0; return; }
  f.pivot.rotation.y = t * 1.1; f.pivot.position.y = f.h.position.y = haut + .035 * Math.sin(t * 1.8); f.h.material.opacity = .26 + .06 * Math.sin(t * 1.8);
}
