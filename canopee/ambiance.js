// Hard Monkey — l'ambiance de l'histoire à l'intérieur : plus sombre, des néons qui faiblissent, des bruits isolés entre de longs silences
import * as T from './lib/three.module.js';
import * as Son from './son.js';
import { LUM, teinter } from './niveau.js';
import { G, P, S, OPT, Rendu as R } from './jeu.js';
const NORMAL = 1.15, SOMBRE = .92, BRUITS = ['chaine', 'tole', 'porte', 'gresil'];
let dedans = false, creux = 0, prochain = 7, bruit = 12, planche = null;
/** le chapitre 1 joué à la planque, et le laboratoire */
const histoire = () => (G.ph === 'salon1' || G.ph === 'portail1') && G.ens && P.zone === 'planque' || G.ph === 'labo' && P.zone === 'labo';
/** des planches clouées sur le panneau de la sandbox, au bout du couloir : pendant l'histoire, il n'y a pas de sandbox */
function clouer() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d');
  for (let i = 0; i < 3; i++) { x.fillStyle = ['#3d2a18', '#46301c', '#36240f'][i]; x.fillRect(0, i * 43, 512, 41); x.strokeStyle = 'rgba(15,9,4,.6)'; x.lineWidth = 2; for (let j = 0; j < 7; j++) { const y = i * 43 + 5 + j * 5; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(150, y + 4, 340, y - 4, 512, y + 1); x.stroke(); } x.fillStyle = '#15110d'; for (const n of [16, 496]) { x.beginPath(); x.arc(n, i * 43 + 20, 5, 0, 7); x.fill(); } }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const m = new T.Mesh(new T.PlaneGeometry(2.1, .56), new T.MeshBasicMaterial({ map: t, color: '#8a7a68' })); m.position.set(0, 2.32, 11.86); m.rotation.y = Math.PI; S.add(m); return m;
}
export function majAmbiance(dt) {
  const la = histoire(), calme = !!OPT.calme; if (calme) LUM.uFl.value = 1;
  const cache = (G.ph === 'salon1' || G.ph === 'portail1') && !!G.ens; if (cache && !planche) planche = clouer(); if (planche) planche.visible = cache && P.zone === 'planque';
  if (!la) { if (dedans) { dedans = false; teinter(); R.toneMappingExposure = NORMAL; } return; }
  if (!dedans) { dedans = true; prochain = 6; bruit = 14; }
  if ((prochain -= dt) < 0) { prochain = 6 + Math.random() * 9; creux = .14; }
  creux -= dt; const k = creux > 0 && !calme ? .45 : 1; teinter(.78 * k, .78 * k, .84 * k); R.toneMappingExposure = SOMBRE;
  if ((bruit -= dt) < 0) { bruit = 9 + Math.random() * 14; const a = Math.random() * 6.283, p = P.tete.p; Son.jouer(BRUITS[Math.random() * BRUITS.length | 0], new T.Vector3(p.x + Math.cos(a) * 7, 1.5, p.z + Math.sin(a) * 7)); }
}
