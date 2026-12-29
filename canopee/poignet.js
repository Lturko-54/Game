// Hard Monkey — l'écran au poignet gauche : un bouton l'allume ; MENU, et BOUTIQUE pendant les chapitres à pied. Au clavier : touche V.
import * as T from './lib/three.module.js';
import * as Son from './son.js';
let O = null, G_ = null, bt = null, ecran = null, cx = null, tx = null, ouvert = false, cle = '', verrou = 0;
const L = 512, H_ = 300, LARG = .2, HAUT = LARG * H_ / L, DOIGT = new T.Vector3(-.032, .045, -.096), a = new T.Vector3(), b = new T.Vector3(), BOUT = new T.Vector3(), CASES = { menu: [-.047, -.018], boutique: [.047, -.018] };
/** o : { S, H, P, menu(), boutique(), boutiqueOk(), boutiqueOuverte(), fermerBoutique(), actif() } */
export function batirPoignet(o) {
  O = o; G_ = new T.Group(); O.S.add(G_); const m = (c, x = {}) => new T.MeshBasicMaterial({ color: c, fog: false, toneMapped: false, ...x });
  bt = new T.Group(); const boitier = new T.Mesh(new T.CylinderGeometry(.031, .034, .014, 28), m('#1c2220')), lum = new T.Mesh(new T.CylinderGeometry(.019, .019, .006, 28), m('#38e6a0')), tour = new T.Mesh(new T.TorusGeometry(.0265, .0035, 8, 32).rotateX(Math.PI / 2), m('#c98a2a')); lum.position.y = .009; tour.position.y = .008; bt.add(boitier, lum, tour); bt.userData.lum = lum; O.S.add(bt);
  const c = document.createElement('canvas'); c.width = L; c.height = H_; cx = c.getContext('2d'); tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; ecran = new T.Mesh(new T.PlaneGeometry(LARG, HAUT), m('#ffffff', { map: tx, transparent: true, depthWrite: false, side: 2 })); ecran.renderOrder = 45; G_.add(ecran); G_.visible = false;
}
function dessiner(vie, pts, boutique) {
  const x = cx; x.clearRect(0, 0, L, H_); x.fillStyle = 'rgba(6,18,15,.95)'; x.beginPath(); x.roundRect(4, 4, L - 8, H_ - 8, 34); x.fill(); x.lineWidth = 7; x.strokeStyle = '#c98a2a'; x.stroke(); x.lineWidth = 2; x.strokeStyle = '#38e6a0'; x.beginPath(); x.roundRect(18, 18, L - 36, H_ - 36, 24); x.stroke();
  x.textBaseline = 'middle'; x.font = '700 40px system-ui,sans-serif'; x.textAlign = 'left'; x.fillStyle = '#ff8a6a'; x.fillText('VIE ' + vie, 40, 66); x.textAlign = 'right'; x.fillStyle = '#7dffcf'; x.fillText(pts + ' PTS', L - 40, 66);
  for (const [k, X, t, c, ok] of [['menu', 34, 'MENU', '#2c6a55', 1], ['boutique', 268, 'BOUTIQUE', '#c9641e', boutique]]) { x.fillStyle = ok ? c : '#2b302f'; x.beginPath(); x.roundRect(X, 116, 210, 150, 22); x.fill(); x.lineWidth = 3; x.strokeStyle = 'rgba(255,255,255,.4)'; x.stroke(); x.textAlign = 'center'; x.fillStyle = ok ? '#fff' : '#7b8582'; x.font = `800 ${k === 'menu' ? 50 : 38}px system-ui,sans-serif`; x.fillText(t, X + 105, 192, 196); }
  tx.needsUpdate = true;
}
/** où est le poignet (au casque : la main gauche ; au clavier : en bas à gauche de la vue) */
function poignet(xr, p, q) {
  if (xr) { const h = O.H[0]; p.copy(a.set(0, .045, .07).applyQuaternion(h.q)).add(h.ext); } else { const t = O.P.tete; p.copy(a.set(-.2, -.13, -.42).applyQuaternion(t.q)).add(t.p); }
}
export const poignetOuvert = () => ouvert;
export function basculerPoignet(v = !ouvert) { if (!O || !O.actif()) v = false; if (v === ouvert) return; ouvert = v; cle = ''; if (!v) O.fermerBoutique(); Son.jouer(v ? 'metal' : 'prise', bt.position, .25); }
function choisir(k) {
  if (performance.now() < verrou) return; verrou = performance.now() + 450;
  if (k === 'menu') { O.fermerBoutique(); basculerPoignet(false); O.menu(); }
  else if (O.boutiqueOuverte()) O.fermerBoutique(); else if (O.boutiqueOk()) { Son.jouer('prise'); O.boutique(); } else Son.jouer('vide', bt.position);
}
/** la place de la boutique ouverte : au-dessus du poignet, tournée vers les yeux */
export function ancrePoignet(xr, pos) { poignet(xr, pos); const t = O.P.tete.p; if (xr) pos.y += .27; else { pos.copy(b.set(0, -.05, -.62).applyQuaternion(O.P.tete.q)).add(t); } return Math.atan2(t.x - pos.x, t.z - pos.z); }
export function majPoignet(xr) {
  if (!O) return; const la = O.actif(); bt.visible = la; if (!la) { if (ouvert) O.fermerBoutique(); ouvert = false; G_.visible = false; return; }
  const h = O.H[0]; poignet(xr, bt.position); if (xr) bt.quaternion.copy(h.q); else bt.quaternion.copy(O.P.tete.q).multiply(q_.setFromAxisAngle(X_, Math.PI / 2)); bt.userData.lum.material.color.set(ouvert ? '#ffb347' : '#38e6a0');
  G_.visible = ouvert && !O.boutiqueOuverte();
  if (G_.visible) { const t = O.P.tete.p; G_.position.copy(bt.position); G_.position.y += xr ? .11 : .09; G_.lookAt(t); const c = [Math.ceil(O.P.hp), O.P.pts | 0, O.boutiqueOk()].join(); if (c !== cle) { cle = c; dessiner(Math.ceil(O.P.hp), O.P.pts | 0, O.boutiqueOk()); } }
  /* au casque : le bout de l'index droit enfonce le bouton et les touches */
  if (xr) { const d = O.H[1], f = a.copy(DOIGT).applyQuaternion(d.q).add(d.ext); let k = f.distanceTo(bt.position) < .04 ? 'bouton' : ''; if (!k && G_.visible) { const l = G_.worldToLocal(b.copy(f)); if (Math.abs(l.z) < .025) for (const n in CASES) { const [x, y] = CASES[n]; if (Math.abs(l.x - x) < .045 && Math.abs(l.y - y) < .032) k = n; } } if (k && d.tEcran !== k) { k === 'bouton' ? basculerPoignet() : choisir(k); d.vib?.(); } d.tEcran = k; }
}
const q_ = new T.Quaternion(), X_ = new T.Vector3(1, 0, 0);
/** pour saisir de la main ou viser au clavier */
export function interPoignet() {
  if (!O || !O.actif()) return []; const l = [{ p: bt.position.clone(), r: .06, mot: ouvert ? 'éteindre l\'écran' : 'allumer l\'écran', agir: () => basculerPoignet(), plein: 1 }];
  if (G_.visible) { G_.updateMatrixWorld(); for (const n in CASES) l.push({ p: G_.localToWorld(new T.Vector3(...CASES[n], 0)), r: .045, mot: n === 'menu' ? 'menu' : 'boutique', agir: () => choisir(n), plein: 1 }); }
  return l;
}
