/* le gaz argenté de la décontamination du laboratoire : il tombe du plafond du sas et s'étale */
import * as T from './lib/three.module.js';
let grp = null, age = 0;
function nuage() { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), d = x.createRadialGradient(32, 32, 2, 32, 32, 32); d.addColorStop(0, 'rgba(226,234,240,.85)'); d.addColorStop(.6, 'rgba(196,208,218,.35)'); d.addColorStop(1, 'rgba(196,208,218,0)'); x.fillStyle = d; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); }
export function creerGaz(g) {
  const t = nuage(); grp = new T.Group(); grp.visible = false; g.add(grp);
  for (let i = 0; i < 34; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false, opacity: 0 })); s.userData = { x: (Math.random() - .5) * 4.6, z: -20.5 - Math.random() * 14.5, p: Math.random(), v: .1 + Math.random() * .1, l: 1 + Math.random() * .9 }; grp.add(s); }
}
export function majGaz(dt, actif) {
  if (!grp) return; age = Math.max(0, Math.min(1, age + dt * (actif ? .5 : -.25))); grp.visible = age > 0; if (!grp.visible) return;
  for (const s of grp.children) { const u = s.userData; u.p = (u.p + u.v * dt) % 1; s.position.set(u.x + Math.sin(u.p * 6 + u.z) * .25, 2.55 - u.p * 2.3, u.z); s.scale.setScalar(u.l * (.5 + u.p)); s.material.opacity = age * .3 * Math.sin(Math.PI * u.p); }
}
