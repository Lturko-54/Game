/* la boutique de fin de chapitre, le DÉPÔT : douze cases, une fiche à droite, armes au prix de leur force et sérums, payés avec les points gagnés sur les zombies */
import * as T from './lib/three.module.js';
import * as Son from './son.js';
import { ARMES } from './persos.js';

/* prix selon la puissance : dégâts, portée, nombre de cibles. Un chapitre rapporte environ 600 à 2500 points */
export const PRIX = { batte: 400, pied: 600, grenade: 900, hache: 1200, pompe: 1600, katana: 1800, masse: 2200, carabine: 3000 };
const FORCE = { batte: 'Assomme', pied: 'Solide', grenade: '4 à lancer', hache: 'Tranche fort', pompe: 'De près, fauche', katana: 'Coupe net', masse: 'Écrase', carabine: 'Traverse 3 ennemis' };
/* sens de l'arme sur le panneau : [retournée de gauche à droite, retournée de haut en bas, inclinaison] */
const POSE = { batte: [0, 0, -.35], pied: [0, 0, .6], grenade: [0, 0, .9], hache: [0, 0, .6], pompe: [0, 0, -.4], katana: [0, 0, .5], masse: [0, 0, .6], carabine: [0, 0, -.4] };
/* le panneau : 1672 × 941 points, un millième d'unité chacun */
const L = 1672, H = 941, COL = [[84, 242], [340, 239], [592, 235], [841, 239]], LIG = [[162, 184], [359, 178], [550, 198]], FICHE = [1096, 156, 505, 611], ACH = [1127, 653, 445, 87], CONT = [503, 802, 664, 89];
const ux = v => (v - L / 2) / 1000, uy = v => (H / 2 - v) / 1000;
let B = null;
export const boutiqueOuverte = () => !!B;
export function fermerBoutique() { if (!B) return; B.S.remove(B.g); B.jeter(); B = null; }

function flacon(couleur, h) {
  const m = new T.Group(), k = h / .16, mat = (c, o) => new T.MeshBasicMaterial({ color: c, fog: false, toneMapped: false, ...o });
  const cyl = (r, R, l, mt, y, o = 0) => { const q = new T.Mesh(new T.CylinderGeometry(r * k, R * k, l * k, 18), mt); q.position.y = y * k; q.renderOrder = 41 + o; m.add(q); };
  cyl(.027, .027, .066, mat(couleur), -.042); cyl(.031, .031, .092, mat('#dff4f4', { transparent: true, opacity: .2, depthWrite: false }), -.034, 1); cyl(.026, .026, .016, mat('#1b2022'), .014);
  cyl(.03, .032, .02, mat('#8d949a'), .03); cyl(.012, .02, .012, mat('#a9b0b5'), .046); cyl(.005, .009, .03, mat('#c3cacf'), .066); return m;
}
/** l'arme, son grand axe couché en travers du panneau, son plat vers le joueur, éclairée par elle-même : on la voit même dans le noir */
function presenter(k, large, haut) {
  const a = ARMES[k].m.clone(); a.visible = true; a.position.set(0, 0, 0); a.quaternion.identity();
  a.traverse(q => { if (!q.isMesh) return; const lum = mm => { const n = mm.clone(); if (n.emissive) { n.emissiveMap = n.map; n.emissive.set(n.map ? '#8a8a8a' : '#2c2c2c'); } return n; }; q.material = Array.isArray(q.material) ? q.material.map(lum) : lum(q.material); });
  a.updateMatrixWorld(true); const pt = []; a.traverse(q => { const p = q.isMesh && q.visible && q.geometry.attributes.position; if (p) for (let i = 0, n = Math.max(1, Math.floor(p.count / 700)); i < p.count; i += n) pt.push(new T.Vector3().fromBufferAttribute(p, i).applyMatrix4(q.matrixWorld)); });
  /* les modèles sont rangés de biais : on cherche leur grand axe, puis leur largeur, dans le nuage de points */
  const mo = pt.reduce((t, p) => t.add(p), new T.Vector3()).divideScalar(pt.length), P = POSE[k], v = [new T.Vector3(.3, .9, .4), new T.Vector3(.8, .1, .5), new T.Vector3()], q = new T.Vector3();
  for (let n = 0; n < 2; n++) for (let t = 0; t < 24; t++) { const w = new T.Vector3(); for (const p of pt) w.addScaledVector(q.subVectors(p, mo), q.dot(v[n])); if (n) w.addScaledVector(v[0], -w.dot(v[0])); v[n].copy(w.normalize()); }
  if (P[0]) v[0].negate(); if (P[1]) v[1].negate(); v[2].crossVectors(v[0], v[1]);
  const mm = v.map(u => { let i = 1e9, x = -1e9; for (const p of pt) { const e = p.dot(u); i = Math.min(i, e); x = Math.max(x, e); } return [i, x]; }), ce = new T.Vector3(); v.forEach((u, i) => ce.addScaledVector(u, (mm[i][0] + mm[i][1]) / 2));
  const c = Math.abs(Math.cos(P[2])), s = Math.abs(Math.sin(P[2])), w = mm[0][1] - mm[0][0], h = mm[1][1] - mm[1][0], e = Math.min(large / (w * c + h * s), haut / (w * s + h * c));
  a.position.copy(ce).negate(); const t = new T.Group(); t.add(a); t.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(...v).transpose()); t.scale.setScalar(e);
  const r = new T.Group(); r.rotation.z = P[2]; r.add(t); const g = new T.Group(); g.add(r); return g;
}

/** o : { S, tete, sons, points(), a(cle), acheter(article), serums: [[cle, nom, effet, prix, couleur]] } */
export function ouvrirBoutique(o) {
  fermerBoutique();
  const g = new T.Group(), f = new T.Vector3(0, 0, -1).applyQuaternion(o.tete.q); f.y = 0; f.normalize();
  g.position.copy(o.tete.p).addScaledVector(f, .74); g.position.y = o.tete.p.y - .16; g.rotation.y = Math.atan2(-f.x, -f.z); g.scale.setScalar(.6); o.S.add(g); if (o.ancre) { g.scale.setScalar(.3); g.rotation.y = o.ancre(g.position); }
  const c = document.createElement('canvas'); c.width = L; c.height = H; const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4;
  const fond = new T.Mesh(new T.PlaneGeometry(L / 1000, H / 1000), new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, fog: false, toneMapped: false })); fond.renderOrder = 40; g.add(fond);
  const art = [];
  const ranger = (q, i) => { const [x, w] = COL[i % 4], [y, h] = LIG[Math.floor(i / 4)]; q.c = [x, y, w, h]; q.x = ux(x + w / 2); q.y = uy(y + h / 2); q.m.position.set(q.x, uy(y + (h - 44) / 2 + 4), .045); q.ph = i * 1.7; g.add(q.m); art.push(q); };
  o.serums.forEach(([k, nom, effet, prix, couleur], i) => ranger({ k, nom, effet, prix, couleur, serum: 1, m: flacon(couleur, .115), grand: () => flacon(couleur, .24) }, i));
  Object.keys(PRIX).forEach((k, i) => ranger({ k, nom: ARMES[k].nom, effet: FORCE[k], prix: PRIX[k], m: presenter(k, .188, .118), grand: () => presenter(k, .44, .24) }, i + 4));
  art.push({ k: 'acheter', x: ux(ACH[0] + ACH[2] / 2), y: uy(ACH[1] + ACH[3] / 2) }, { k: 'continuer', x: ux(CONT[0] + CONT[2] / 2), y: uy(CONT[1] + CONT[3] / 2) });
  let choisi = null, t0 = 0;
  const x = c.getContext('2d'), POL = 'system-ui,Roboto,sans-serif';
  const rond = (b, r) => { x.beginPath(); x.roundRect(b[0], b[1], b[2], b[3], r); };
  const biseau = (b, k) => { const [X, Y, W, h] = b; x.beginPath(); x.moveTo(X + k, Y); x.lineTo(X + W - k, Y); x.lineTo(X + W, Y + k); x.lineTo(X + W, Y + h - k); x.lineTo(X + W - k, Y + h); x.lineTo(X + k, Y + h); x.lineTo(X, Y + h - k); x.lineTo(X, Y + k); x.closePath(); };
  const degrade = (y0, y1, ...l) => { const d = x.createLinearGradient(0, y0, 0, y1); l.forEach((v, i) => d.addColorStop(i / (l.length - 1), v)); return d; };
  const lueur = (coul, r, trait) => { x.save(); x.shadowColor = coul; x.shadowBlur = r; trait(); x.restore(); };
  const mot = (t, X, Y, taille, coul, max, gras = 900) => { x.font = `${gras} ${taille}px ${POL}`; x.save(); x.shadowColor = 'rgba(0,0,0,.8)'; x.shadowBlur = 6; x.shadowOffsetY = 3; x.fillStyle = coul; x.fillText(t, X, Y, max); x.restore(); };
  const plaque = () => {
    x.clearRect(0, 0, L, H); x.fillStyle = degrade(20, 915, '#5d6265', '#2b2f31', '#4a4f52'); rond([46, 22, 1580, 894], 26); x.fill(); x.fillStyle = '#0a0e0f'; rond([57, 32, 1558, 874], 18); x.fill();
    /* métal brossé : fines rayures, toujours les mêmes */
    x.save(); rond([57, 32, 1558, 874], 18); x.clip(); x.lineWidth = 1; for (let i = 0; i < 220; i++) { const n = q => { const v = Math.sin(i * 91.7 + q * 47.3) * 43758.5; return v - Math.floor(v); }, X = 57 + n(1) * 1558, Y = 32 + n(2) * 874, l = 14 + n(3) * 70; x.strokeStyle = `rgba(190,215,215,${.02 + n(4) * .05})`; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + l, Y - l * .7 * n(5)); x.stroke(); }
    x.fillStyle = '#f2b90d'; for (let i = 0; i < 27; i++) { const X = 108 + i * 56; if (X > 1540) break; x.beginPath(); x.moveTo(X, 35); x.lineTo(X + 28, 35); x.lineTo(X + 42, 50); x.lineTo(X + 14, 50); x.fill(); } x.restore();
    for (const [X, Y, a, b] of [[57, 32, 1, 1], [1615, 32, -1, 1], [57, 906, 1, -1], [1615, 906, -1, -1]]) { x.fillStyle = '#363b3d'; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + 46 * a, Y); x.lineTo(X, Y + 46 * b); x.fill(); const cx = X + 14 * a, cy = Y + 14 * b; x.fillStyle = '#8b9194'; x.beginPath(); x.arc(cx, cy, 9, 0, 7); x.fill(); x.strokeStyle = '#1a1d1e'; x.lineWidth = 3; x.beginPath(); x.moveTo(cx - 5, cy - 5); x.lineTo(cx + 5, cy + 5); x.moveTo(cx + 5, cy - 5); x.lineTo(cx - 5, cy + 5); x.stroke(); }
    x.fillStyle = '#3d4446'; x.fillRect(60, 139, 1552, 2); x.fillRect(60, 781, 1552, 2);
  };
  const dessine = () => {
    plaque(); x.textBaseline = 'middle'; x.textAlign = 'left'; mot('DÉPÔT', 129, 98, 66, '#ffffff', 420); x.textAlign = 'right'; mot(`${o.points()} POINTS`, 1561, 96, 54, '#7dffcf', 620); x.textAlign = 'center';
    for (const q of art) {
      if (!q.c) continue; const [X, Y, W, h] = q.c, sel = q === choisi, pris = o.a(q);
      x.fillStyle = sel ? degrade(Y, Y + h, '#07211f', '#0b3f38') : degrade(Y, Y + h, '#0c1011', '#12181a'); rond(q.c, 14); x.fill(); x.lineWidth = sel ? 5 : 2; x.strokeStyle = sel ? '#1fe6df' : '#454c4f'; sel ? lueur('#1fe6df', 18, () => x.stroke()) : x.stroke();
      mot(q.nom.toUpperCase(), X + W / 2, Y + h - 32, 29, '#ffffff', W - 24, 800);
      if (pris) { x.fillStyle = '#7dffb8'; rond([X + W - 74, Y + 8, 66, 27], 8); x.fill(); x.fillStyle = '#06281b'; x.font = `900 20px ${POL}`; x.fillText('PRIS', X + W - 41, Y + 23); }
    }
    const [X, Y, W, h] = FICHE, m = X + W / 2, q = choisi, pris = o.a(q), manque = q.prix - o.points();
    x.fillStyle = degrade(Y, Y + h, '#0a2422', '#071413', '#081b19'); rond(FICHE, 14); x.fill(); x.lineWidth = 3; x.strokeStyle = '#2fd6c4'; lueur('#2fd6c4', 14, () => x.stroke());
    const hl = x.createRadialGradient(m, 385, 10, m, 385, 230); hl.addColorStop(0, 'rgba(40,190,165,.26)'); hl.addColorStop(1, 'rgba(40,190,165,0)'); x.fillStyle = hl; x.fillRect(X + 4, 245, W - 8, 260);
    x.fillStyle = degrade(Y, 244, '#0b2b28', '#125048'); x.beginPath(); x.moveTo(X + 3, Y + 14); x.lineTo(X + W - 3, Y + 14); x.lineTo(X + W - 3, 231); x.lineTo(X + W - 70, 231); x.lineTo(X + W - 82, 243); x.lineTo(X + 82, 243); x.lineTo(X + 70, 231); x.lineTo(X + 3, 231); x.fill();
    mot(q.nom.toUpperCase(), m, 201, 56, '#ffffff', W - 50); mot(q.effet[0].toUpperCase() + q.effet.slice(1), m, 518, 34, '#ffffff', W - 60, 700);
    x.lineWidth = 3; x.strokeStyle = '#2fd6c4'; biseau([1167, 558, 365, 68], 10); x.stroke(); mot(`${q.prix} PTS`, m, 594, 48, '#ffdf1c', 340);
    const oui = !pris && manque <= 0; x.fillStyle = oui ? degrade(ACH[1], ACH[1] + ACH[3], '#ffdc2e', '#f0b400') : pris ? '#1c5a45' : '#3a3f40'; biseau(ACH, 12); x.fill(); x.lineWidth = 3; x.strokeStyle = oui ? '#fff0a0' : pris ? '#7dffb8' : '#6b7274'; x.stroke();
    if (oui) { x.fillStyle = '#0b0b0b'; x.font = `900 54px ${POL}`; x.fillText('ACHETER', m, ACH[1] + 46, ACH[2] - 40); } else mot(pris ? 'DÉJÀ À TOI' : `IL MANQUE ${manque} PTS`, m, ACH[1] + 46, 38, pris ? '#c9ffe4' : '#ff9d8a', ACH[2] - 40);
    x.fillStyle = degrade(CONT[1], CONT[1] + CONT[3], '#0a6b34', '#0f8f48', '#0a6b34'); biseau(CONT, 14); lueur('#1fd873', 16, () => x.fill()); x.lineWidth = 3; x.strokeStyle = '#2fe884'; x.stroke(); mot('CONTINUER', CONT[0] + CONT[2] / 2, CONT[1] + 47, 58, '#ffffff', 600);
    tx.needsUpdate = true;
  };
  const jeterM = m => m?.traverse(q => { if (q.isMesh) [].concat(q.material).forEach(n => n.dispose()); });
  const choisir = q => { choisi = q; if (B?.grand) { g.remove(B.grand); jeterM(B.grand); } const m = q.grand(); m.position.set(ux(FICHE[0] + FICHE[2] / 2), uy(372), .07); g.add(m); if (B) B.grand = m; dessine(); };
  const agir = q => {
    if (q.k === 'continuer') { Son.jouer('metal', g.position, .4); return fermerBoutique(); }
    if (q.k !== 'acheter') { if (q !== choisi) { Son.jouer('metal', g.position, .2); choisir(q); } return; }
    if (performance.now() - t0 < 500) return; t0 = performance.now(); /* une main qui tremble n'achète pas deux fois */
    if (o.a(choisi) || o.points() < choisi.prix) { Son.jouer('vide', g.position); return; }
    o.acheter(choisi); Son.jouer('gagne'); dessine();
  };
  B = { S: o.S, g, ancre: o.ancre, art, agir, dessine, grand: null, pts: o.points(), jeter() { for (const q of art) jeterM(q.m); jeterM(B.grand); tx.dispose(); fond.material.dispose(); } };
  /* la fiche s'ouvre sur le plus fort des articles à sa portée */
  const l = art.filter(q => q.c && !o.a(q)); choisir(l.filter(q => q.prix <= o.points()).sort((a, b) => b.prix - a.prix)[0] || l[0] || art[0]);
}
export const interBoutique = () => !B ? [] : B.art.map(q => ({ p: B.g.localToWorld(new T.Vector3(q.x, q.y, .05)), r: (q.k === 'continuer' ? .1 : q.k === 'acheter' ? .08 : .06) * B.g.scale.x / .6, mot: q.k === 'continuer' ? 'continuer' : q.k === 'acheter' ? 'acheter' : 'choisir', agir: () => B?.agir(q) }));
export function majBoutique(t, points, tete) { if (!B) return; if (B.ancre) B.g.rotation.y = B.ancre(B.g.position); B.g.updateMatrixWorld(); if (points !== B.pts) { B.pts = points; B.dessine(); } for (const q of B.art) if (q.m) q.m.rotation.y = Math.sin(t * .9 + q.ph) * .22; if (B.grand) B.grand.rotation.y = Math.sin(t * .8) * .5; if (Math.hypot(tete.x - B.g.position.x, tete.z - B.g.position.z) > 4) fermerBoutique(); }
