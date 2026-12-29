// Hard Monkey — la fin du chapitre 1 : Morvan nous gaze. Le gaz passe sous le rideau du fond, tout devient noir, on se réveille en cage au laboratoire.
import * as T from './lib/three.module.js';
import * as Son from './son.js';
import { NIVEAUX } from './niveau.js';
const N_ = 46, NOIR_A = 7, FIN = 11.5;
export const DUREE_CAPTURE = 12.5;
let grp = null, voile = null, t = 0, reveil = 0, hiss = 0, avant = '', chute = 0, cri = false;
/** au clavier, la vue bascule avec le corps (au casque on ne bouge pas la tête du joueur : mal au cœur assuré) */
export const chuteCapture = () => chute;
function batir(S) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), d = x.createRadialGradient(32, 32, 2, 32, 32, 32); d.addColorStop(0, 'rgba(206,232,190,.85)'); d.addColorStop(.6, 'rgba(160,196,150,.35)'); d.addColorStop(1, 'rgba(160,196,150,0)'); x.fillStyle = d; x.fillRect(0, 0, 64, 64); const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace;
  grp = new T.Group(); S.add(grp); for (let i = 0; i < N_; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: tx, transparent: true, depthWrite: false, opacity: 0 })); s.userData = { p: i / N_, v: .07 + Math.random() * .08, a: Math.random() * 2 - 1, b: Math.random(), l: .9 + Math.random() }; grp.add(s); }
  voile = new T.Mesh(new T.SphereGeometry(.25, 24, 16), new T.MeshBasicMaterial({ color: 0, side: T.BackSide, transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false })); voile.renderOrder = 999; voile.frustumCulled = false; S.add(voile);
}
/** ph : la phase ; ici : on est dans la planque de l'histoire ; tete : où sont les yeux */
export function majCapture(S, dt, ph, ici, tete) {
  const gaz = ph === 'portail1' && ici; if (ph !== avant) { if (ph === 'labo' && avant === 'portail1' && t > NOIR_A) reveil = 4.5; if (ph === 'portail1') { t = 0; cri = false; } avant = ph; }
  if (!gaz) chute = Math.max(0, reveil - 3) / 1.5;
  if (!gaz && reveil <= 0) { if (grp) { grp.visible = false; voile.visible = false; } return; }
  if (!grp) batir(S);
  let k;
  if (gaz) {
    t += dt; const r = NIVEAUX.planque.pts.rideau, k0 = Math.min(1, t / 4); grp.visible = true;
    for (const s of grp.children) { const u = s.userData; u.p = (u.p + u.v * dt) % 1; const e = u.p * Math.min(1, t / 6); s.position.set(r[0] + (tete.x - r[0]) * e + u.a * 1.6 * e, .15 + u.b * u.p * 1.8, r[2] + (tete.z - r[2]) * e + u.a * (r[3] || 1) * (1 - e)); s.scale.setScalar(u.l * (.6 + u.p * 1.4)); s.material.opacity = k0 * .42 * Math.sin(Math.PI * u.p); }
    if ((hiss -= dt) < 0 && t < NOIR_A) { hiss = .9; Son.jouer('jet', grp.children[0].position); }
    k = Math.max(0, Math.min(1, (t - NOIR_A) / (FIN - NOIR_A)));
    if (!cri && t > 5) { cri = true; Son.jouer('evanoui'); }
    /* les paupières tombent deux fois, puis le singe s'écroule */ for (const b of [5.4, 6.7]) k = Math.max(k, .92 * Math.max(0, 1 - Math.abs(t - b) / .45));
    const c = Math.max(0, Math.min(1, (t - 6.8) / 3.6)); chute = c * c * (3 - 2 * c) + (t > 4 ? Math.sin(t * 2.1) * .05 * Math.min(1, t - 4) * (1 - c) : 0);
  } else { reveil -= dt; grp.visible = false; k = Math.max(0, Math.min(1, reveil / 3.5)); }
  voile.visible = k > .001; voile.material.opacity = k; voile.position.copy(tete);
}
