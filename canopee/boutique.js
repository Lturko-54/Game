/* la boutique de fin de chapitre : armes au prix de leur force et sérums, payés avec les points gagnés sur les zombies */
import * as T from './lib/three.module.js';
import * as Son from './son.js';
import { ARMES } from './persos.js';

/* prix selon la puissance : dégâts, portée, nombre de cibles. Un chapitre rapporte environ 600 à 2500 points */
export const PRIX = { batte: 400, pied: 600, grenade: 900, hache: 1200, pompe: 1600, katana: 1800, masse: 2200, carabine: 3000 };
const FORCE = { batte: 'assomme', pied: 'solide', grenade: '4 à lancer', hache: 'tranche fort', pompe: 'de près, fauche', katana: 'coupe net', masse: 'écrase', carabine: 'traverse 3 ennemis' };
let B = null;
export const boutiqueOuverte = () => !!B;
export function fermerBoutique() { if (!B) return; B.S.remove(B.g); B = null; }
/** o : { S, tete, sons, points(), a(cle), acheter(article), serums: [[cle, nom, effet, prix, couleur]] } */
export function ouvrirBoutique(o) {
  fermerBoutique();
  const g = new T.Group(), f = new T.Vector3(0, 0, -1).applyQuaternion(o.tete.q); f.y = 0; f.normalize();
  g.position.copy(o.tete.p).addScaledVector(f, .72); g.position.y = o.tete.p.y - .2; g.rotation.y = Math.atan2(-f.x, -f.z); g.scale.setScalar(.6); o.S.add(g);
  const c = document.createElement('canvas'); c.width = 1300; c.height = 1040; const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace;
  const fond = new T.Mesh(new T.PlaneGeometry(1.3, 1.04), new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, fog: false, toneMapped: false })); fond.renderOrder = 40; g.add(fond);
  const art = [], X = i => -.45 + i * .3;
  o.serums.forEach(([k, nom, effet, prix, couleur], i) => {
    const m = new T.Group(), liq = new T.MeshBasicMaterial({ color: couleur }), ver = new T.MeshBasicMaterial({ color: '#dff', transparent: true, opacity: .28, depthWrite: false }), met = new T.MeshBasicMaterial({ color: '#8d949a' });
    const cyl = (r, h, mat, y) => { const q = new T.Mesh(new T.CylinderGeometry(r, r, h, 14), mat); q.position.y = y; m.add(q); };
    cyl(.024, .065, liq, -.008); cyl(.029, .1, ver, .005); cyl(.02, .02, met, .065); cyl(.006, .03, met, .09);
    art.push({ k, nom, effet, prix, couleur, serum: 1, x: X(i), y: .24, m });
  });
  Object.keys(PRIX).forEach((k, i) => {
    const m = new T.Group(), a = ARMES[k].m.clone(); a.visible = true; a.position.set(0, 0, 0); a.quaternion.identity(); /* éclairées par elles-mêmes : on les voit même dans le noir */ a.traverse(q => { if (!q.isMesh) return; const lum = mm => { const n = mm.clone(); if (n.emissive) { n.emissiveMap = n.map; n.emissive.set(n.map ? '#8a8a8a' : '#2c2c2c'); } return n; }; q.material = Array.isArray(q.material) ? q.material.map(lum) : lum(q.material); }); m.add(a); m.updateMatrixWorld(true);
    const bb = new T.Box3().setFromObject(a), d = bb.getSize(new T.Vector3()), s = .24 / Math.max(d.x, d.y, d.z, .01), ce = bb.getCenter(new T.Vector3()); a.scale.multiplyScalar(s); a.position.addScaledVector(ce, -s);
    const axe = new T.Group(); axe.add(m); m.rotation.z = d.y >= d.x && d.y >= d.z ? -1.1 : 0;
    art.push({ k, nom: ARMES[k].nom, effet: FORCE[k], prix: PRIX[k], couleur: '#d9b36a', x: X(i % 4), y: -.02 - Math.floor(i / 4) * .25, m: axe });
  });
  art.push({ k: 'continuer', x: 0, y: -.45 });
  for (const q of art) if (q.m) { q.m.position.set(q.x, q.y + .025, .07); g.add(q.m); }
  let choisi = null, t0 = 0, note = '';
  const dessine = () => {
    const x = c.getContext('2d'), px = v => 650 + v * 1000, py = v => 520 - v * 1000;
    x.clearRect(0, 0, 1300, 1040); x.fillStyle = 'rgba(12,15,14,.93)'; x.beginPath(); x.roundRect(4, 4, 1292, 1032, 36); x.fill(); x.lineWidth = 8; x.strokeStyle = '#5b6560'; x.stroke();
    x.fillStyle = '#c99a16'; for (let i = 0; i < 1260; i += 60) { x.beginPath(); x.moveTo(20 + i, 40); x.lineTo(46 + i, 40); x.lineTo(30 + i, 22); x.lineTo(20 + i, 22); x.fill(); }
    x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillStyle = '#e6ede8'; x.font = '800 50px system-ui,sans-serif'; x.fillText('DÉPÔT', 50, 100); x.textAlign = 'right'; x.fillStyle = '#7dffb8'; x.fillText(`${o.points()} points`, 1250, 100);
    x.textAlign = 'center';
    for (const q of art) {
      if (q.k === 'continuer') { x.fillStyle = '#1f6b47'; x.beginPath(); x.roundRect(px(q.x) - 190, py(q.y) - 34, 380, 68, 18); x.fill(); x.fillStyle = '#eafff4'; x.font = '800 40px system-ui,sans-serif'; x.fillText('CONTINUER', px(q.x), py(q.y)); continue; }
      const pris = o.a(q), cher = o.points() < q.prix, sel = choisi === q;
      x.fillStyle = sel ? 'rgba(201,154,22,.28)' : 'rgba(255,255,255,.05)'; x.beginPath(); x.roundRect(px(q.x) - 142, py(q.y) - 108, 284, q.serum ? 228 : 236, 16); x.fill(); if (sel) { x.lineWidth = 5; x.strokeStyle = '#ffd23a'; x.stroke(); }
      x.fillStyle = '#e6ede8'; x.font = '700 29px system-ui,sans-serif'; x.fillText(q.nom, px(q.x), py(q.y) + 58, 270);
      x.fillStyle = '#9fb0a8'; x.font = '24px system-ui,sans-serif'; x.fillText(q.effet, px(q.x), py(q.y) + 88, 270);
      x.fillStyle = pris ? '#7dffb8' : cher ? '#c0685c' : '#ffd23a'; x.font = '800 28px system-ui,sans-serif'; x.fillText(pris ? 'PRIS' : `${q.prix} pts`, px(q.x), py(q.y) + 116);
    }
    x.fillStyle = '#c9d4ce'; x.font = '28px system-ui,sans-serif'; x.fillText(note || 'Touche un article deux fois pour l\'acheter', 650, 1015, 1200);
    tx.needsUpdate = true;
  };
  const agir = q => {
    if (q.k === 'continuer') { Son.jouer('metal', g.position, .4); return fermerBoutique(); }
    if (o.a(q)) { note = `${q.nom} : déjà à toi`; return dessine(); }
    if (o.points() < q.prix) { note = `${q.nom} : il te manque ${q.prix - o.points()} points`; Son.jouer('vide', g.position); return dessine(); }
    if (choisi !== q || performance.now() - t0 < 350) { if (choisi !== q) { choisi = q; t0 = performance.now(); note = `Acheter ${q.nom} pour ${q.prix} points ? Touche encore`; dessine(); } return; }
    o.acheter(q); choisi = null; note = `${q.nom} : acheté`; Son.jouer('gagne'); dessine();
  };
  B = { S: o.S, g, art, agir, dessine, pts: -1 };
}
export const interBoutique = () => !B ? [] : B.art.map(q => ({ p: B.g.localToWorld(new T.Vector3(q.x, q.y, .08)), r: q.k === 'continuer' ? .09 : .07, mot: q.k === 'continuer' ? 'continuer' : 'acheter', agir: () => B?.agir(q) }));
export function majBoutique(t, points, tete) { if (!B) return; B.g.updateMatrixWorld(); if (points !== B.pts) { B.pts = points; B.dessine(); } for (const q of B.art) if (q.m) q.m.rotation.y = t * .9; if (Math.hypot(tete.x - B.g.position.x, tete.z - B.g.position.z) > 4) fermerBoutique(); }
