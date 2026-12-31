// Hard Monkey — le terminal du poignet gauche : un bracelet à quatre touches (SHOP, MENU, CARTE, SAC) et la fenêtre lumineuse qui en sort
import * as T from './lib/three.module.js';
import * as Son from './son.js';
import { mergeGeometries } from './lib/BufferGeometryUtils.js';
import { modele } from './boutique.js';
import { releverCarte, dessinerCarte, versMonde, portee, NZ } from './carte.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), POL = '"Roboto Condensed","Bahnschrift",system-ui,Roboto,sans-serif', AMBRE = '#ffb648', VERT = '#5ff0d0', DOIGT = V(-.032, .045, -.096);
/* page : '' fermé, 'depot', 'menu', 'carte', 'sac' ; bras : la fenêtre suit le poignet, sinon elle est devant les yeux */
const E = { page: '', bras: 0, ong: 0, fe: [0, 0, 0, 0], choix: null, sac: null, rayon: 0, zoom: 1, nord: 0, vise: 0, t: 0, tir: 0, cle: '', cb: '', k: 0, tc: 0, yaw: 0, glisse: null, arme: 0, armeB: 0, bloque: 0, eclat: 0 };
let O = null, B = null, F = null, C = null, Z = [], ZB = [];
const mb = (c, o = {}) => new T.MeshBasicMaterial({ color: c, fog: false, toneMapped: false, ...o });
const ecran = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = T.LinearFilter; return { c, x: c.getContext('2d'), t }; };

/* ================= le bracelet ================= */
/* axes : x vers la main, y hors du bras, z vers le bas de l'écran */
const BL = .152, BP = .088, EL = .092, EP = .064, BX = 512, BY = 356, RB = .036;
function bracelet() {
  const g = new T.Group(), l = [], coul = (q, c) => { q = q.index ? q.toNonIndexed() : q; const k = new T.Color(c), n = q.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3); q.setAttribute('color', new T.BufferAttribute(a, 3)); q.deleteAttribute('uv'); l.push(q); };
  const plaque = (w, h, r, e, b) => { const s = new T.Shape(), x = w / 2 - b, y = h / 2 - b; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return new T.ExtrudeGeometry(s, { depth: e, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 6 }).rotateX(-Math.PI / 2); };
  coul(plaque(BL, BP, .014, .014, .004), '#2b302f'); coul(plaque(EL + .018, EP + .016, .008, .004, .003).translate(.014, .018, 0), '#171b1b');
  /* sangles : deux anneaux aplatis autour du bras */ for (const x of [-.045, .045]) coul(new T.CylinderGeometry(RB + .006, RB + .006, .026, 30, 1, true).rotateZ(Math.PI / 2).translate(x, -RB + .004, 0), '#151716');
  /* le cadran, la molette, le bouton tournant, les ailettes, les vis */
  coul(new T.CylinderGeometry(.0125, .0135, .008, 26).translate(-.057, .024, -.027), '#7d6a45'); coul(new T.CylinderGeometry(.008, .0095, .011, 14).translate(-.057, .025, .026), '#101212'); coul(new T.CylinderGeometry(.0085, .0085, .007, 16).rotateX(Math.PI / 2).rotateY(Math.PI / 2).translate(-.0425, .021, 0), '#a06a28');
  for (let i = 0; i < 5; i++) coul(new T.CapsuleGeometry(.0013, .016, 3, 6).rotateZ(Math.PI / 2).translate(-.061, .0225, -.009 + i * .0045), '#0e1010');
  for (const [x, z] of [[.069, -.036], [.069, .036], [-.069, -.036], [-.069, .036], [-.035, -.036], [-.035, .036]]) coul(new T.CylinderGeometry(.0026, .003, .003, 10).translate(x, .0232, z), '#8d9494');
  const m = new T.Mesh(mergeGeometries(l), new T.MeshStandardMaterial({ vertexColors: true, metalness: .55, roughness: .48, emissive: '#0b1413' })); g.add(m);
  /* cadran et bandes de danger : un seul dessin */ { const { x, t } = ecran(256, 128); x.fillStyle = '#e9e0c4'; x.beginPath(); x.arc(64, 64, 60, 0, 7); x.fill(); x.strokeStyle = '#2a251a'; x.lineWidth = 5; for (let i = 0; i < 11; i++) { const a = 2.4 + i * .43; x.beginPath(); x.moveTo(64 + Math.cos(a) * 42, 64 + Math.sin(a) * 42); x.lineTo(64 + Math.cos(a) * 54, 64 + Math.sin(a) * 54); x.stroke(); } x.strokeStyle = '#b3261a'; x.lineWidth = 7; x.beginPath(); x.moveTo(52, 76); x.lineTo(98, 34); x.stroke(); x.fillStyle = '#1d1a14'; x.beginPath(); x.arc(64, 64, 9, 0, 7); x.fill(); x.fillStyle = '#15100a'; x.fillRect(132, 0, 124, 128); x.fillStyle = '#e88a1c'; for (let i = -1; i < 4; i++) { x.beginPath(); x.moveTo(140 + i * 40, 128); x.lineTo(160 + i * 40, 128); x.lineTo(200 + i * 40, 0); x.lineTo(180 + i * 40, 0); x.fill(); }
    const q = new T.CircleGeometry(.0112, 26).rotateX(-Math.PI / 2).translate(-.057, .0283, -.027), b = new T.PlaneGeometry(.026, .006).rotateX(-Math.PI / 2).translate(.052, .0186, .0405), u = q.attributes.uv, w = b.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * .5); for (let i = 0; i < w.count; i++) w.setXY(i, .53 + w.getX(i) * .46, w.getY(i)); g.add(new T.Mesh(mergeGeometries([q, b]), new T.MeshLambertMaterial({ map: t, emissive: '#fff', emissiveMap: t, emissiveIntensity: .22 }))); }
  const lum = new T.Mesh(mergeGeometries([-.012, 0, .012].map(x => new T.SphereGeometry(.0036, 12, 8).scale(1, .7, 1).translate(.014 + x, .0195, .0415))), mb('#ff9a2e')); g.add(lum);
  const e = ecran(BX, BY), v = new T.Mesh(new T.PlaneGeometry(EL, EP).rotateX(-Math.PI / 2), mb('#ffffff', { map: e.t })); v.position.set(.014, .0262, 0); g.add(v); g.visible = false; O.S.add(g);
  return { g, v, lum, ...e, m4: new T.Matrix4(), p: V() };
}
const TOUCHES = [['depot', 'SHOP', 12, 66], ['menu', 'MENU', 260, 66], ['carte', 'CARTE', 12, 190], ['sac', 'SAC', 260, 190]];
function icone(x, k, X, Y, c) {
  x.save(); x.translate(X, Y); x.strokeStyle = x.fillStyle = c; x.lineWidth = 5; x.lineCap = x.lineJoin = 'round'; x.beginPath();
  if (k === 'depot') { x.roundRect(-20, -10, 40, 32, 6); x.moveTo(-10, -10); x.arc(0, -12, 10, Math.PI, 0); x.moveTo(0, -1); x.lineTo(0, 15); x.moveTo(-8, 7); x.lineTo(8, 7); x.stroke(); }
  else if (k === 'menu') { for (const [y, u] of [[-14, 6], [2, -8], [18, 10]]) { x.moveTo(-22, y); x.lineTo(22, y); x.moveTo(u + 5, y); x.arc(u, y, 5, 0, 7); } x.stroke(); }
  else if (k === 'carte') { x.moveTo(-22, -12); x.lineTo(-7, -18); x.lineTo(8, -12); x.lineTo(22, -18); x.lineTo(22, 14); x.lineTo(8, 20); x.lineTo(-7, 14); x.lineTo(-22, 20); x.closePath(); x.moveTo(-7, -18); x.lineTo(-7, 14); x.moveTo(8, -12); x.lineTo(8, 20); x.stroke(); }
  else { x.roundRect(-18, -8, 36, 30, 9); x.moveTo(-9, -8); x.arc(0, -10, 9, Math.PI, 0); x.moveTo(-18, 6); x.lineTo(18, 6); x.stroke(); } x.restore();
}
function dessinerBracelet() {
  const i = O.infos(), c = [i.niv, i.pts, Math.ceil(i.vie), i.max, i.joueurs, i.pied, E.page, E.surB].join(); if (c === E.cb) return; E.cb = c; const { x } = B; x.fillStyle = '#041513'; x.fillRect(0, 0, BX, BY); x.textBaseline = 'middle'; x.font = `800 36px ${POL}`; x.textAlign = 'left'; x.fillStyle = '#d9fff4'; x.fillText(i.niv, 18, 34, 250); x.textAlign = 'right'; x.fillStyle = VERT; x.fillText(`${mille(i.pts)} PTS`, BX - 18, 34, 220);
  for (const [k, n, X, Y] of TOUCHES) { const a = E.page === k || E.surB === k, or = k === 'depot' || k === 'sac', q = or ? AMBRE : VERT; x.fillStyle = a ? q : or ? '#2a2210' : '#08312c'; x.beginPath(); x.roundRect(X, Y, 240, 116, 16); x.fill(); x.lineWidth = 4; x.strokeStyle = q; x.stroke(); const t = a ? '#062019' : q; icone(x, k, X + 52, Y + 56, t); x.textAlign = 'left'; x.fillStyle = t; x.font = `900 44px ${POL}`; x.fillText(n, X + 92, Y + 61, 138); }
  const p = Math.max(0, i.vie / i.max); x.fillStyle = '#10302b'; x.beginPath(); x.roundRect(18, 320, 150, 18, 6); x.fill(); x.fillStyle = p > .35 ? VERT : '#ff5a3a'; if (p > .03) { x.beginPath(); x.roundRect(18, 320, 150 * p, 18, 6); x.fill(); } x.textAlign = 'center'; x.font = `700 24px ${POL}`; x.fillStyle = '#9fd8c8'; x.fillText(i.pied, 304, 330, 240); for (let k = 0; k < 4; k++) { x.fillStyle = k < i.joueurs ? VERT : '#1b4a42'; x.fillRect(440 + k * 14, 336 - k * 5, 9, 5 + k * 5); } B.t.needsUpdate = true;
}
const mille = n => String(Math.floor(n)).replace(/\B(?=(\d{3})+$)/g, ' ');

/* ================= la fenêtre ================= */
let W = 0, H = 0; const LARG = .56, TAILLES = { depot: [1400, 560], menu: [1400, 560], sac: [1400, 560], carte: [1180, 836] };
function fenetre() {
  const g = new T.Group(); g.visible = false; O.S.add(g); const fond = new T.Mesh(new T.PlaneGeometry(1, 1), mb('#ffffff', { transparent: true, depthWrite: false })); fond.renderOrder = 60; g.add(fond);
  /* un mur ou un zombi plus près que l'écran ne le cache pas : on recule sa profondeur, sauf là où il y a une main de singe (bit 64), qu'on doit voir devant */ const creux = new T.Mesh(fond.geometry, new T.MeshBasicMaterial({ colorWrite: false, transparent: true, depthFunc: T.GreaterDepth, depthWrite: true, stencilWrite: true, stencilRef: 64, stencilFuncMask: 64, stencilWriteMask: 0, stencilFunc: T.NotEqualStencilFunc })); creux.renderOrder = 58; creux.position.z = -.07; g.add(creux);
  const sur = new T.Mesh(new T.PlaneGeometry(1, 1), mb('#bfffee', { transparent: true, opacity: .17, depthWrite: false, blending: T.AdditiveBlending })); sur.renderOrder = 63; sur.visible = false; g.add(sur); const art = new T.Group(); g.add(art);
  const c = ecran(640, 640), carte = new T.Mesh(new T.PlaneGeometry(1, 1), mb('#ffffff', { map: c.t, transparent: true, depthWrite: false })); carte.renderOrder = 61; carte.visible = false; g.add(carte);
  /* la lumière qui sort du bracelet */ const r = new T.BufferGeometry(); r.setAttribute('position', new T.BufferAttribute(new Float32Array(12), 3)); r.setAttribute('color', new T.BufferAttribute(new Float32Array([.12, .75, .62, .12, .75, .62, .01, .07, .06, .01, .07, .06]), 3)); r.setIndex([0, 1, 2, 2, 1, 3]); const rai = new T.Mesh(r, mb('#ffffff', { vertexColors: true, transparent: true, opacity: .26, side: 2, depthWrite: false, blending: T.AdditiveBlending })); rai.frustumCulled = false; rai.renderOrder = 59; rai.visible = false; O.S.add(rai);
  const trait = new T.Mesh(new T.CylinderGeometry(.0016, .0016, 1, 6).translate(0, .5, 0), mb(AMBRE, { depthTest: false })), bille = new T.Mesh(new T.SphereGeometry(.006, 12, 8), mb('#ffffff', { depthTest: false })); trait.renderOrder = bille.renderOrder = 64; trait.visible = bille.visible = false; O.S.add(trait, bille);
  const rond = new T.Mesh(new T.RingGeometry(.72, 1, 36), mb('#ffffff', { transparent: true, depthWrite: false })); rond.renderOrder = 65; rond.visible = false; g.add(rond);
  return { rond, creux, g, fond, sur, art, carte, cx: c.x, ct: c.t, rai, trait, bille, e: null };
}
function dimension(w, h) { if (W === w && H === h && F.e) return; W = w; H = h; F.e?.t.dispose(); F.e = ecran(w, h); F.fond.material.map = F.e.t; F.fond.material.needsUpdate = true; F.fond.scale.set(w / 1000, h / 1000, 1); F.creux.scale.copy(F.fond.scale); }
const ux = v => (v - W / 2) / 1000, uy = v => (H / 2 - v) / 1000;
/* ce qu'il faut pour dessiner ; chaque zone sensible est notée au moment où on la dessine */
const x_ = () => F.e.x, biseau = (x, [X, Y, w, h], k) => { x.beginPath(); x.moveTo(X + k, Y); x.lineTo(X + w - k, Y); x.lineTo(X + w, Y + k); x.lineTo(X + w, Y + h - k); x.lineTo(X + w - k, Y + h); x.lineTo(X + k, Y + h); x.lineTo(X, Y + h - k); x.lineTo(X, Y + k); x.closePath(); };
const mot = (t, X, Y, s, c, al = 'left', max, g = 700) => { const x = x_(); x.font = `${g} ${s}px ${POL}`; x.textAlign = al; x.fillStyle = c; x.fillText(t, X, Y, max); };
const zone = (b, agir, glisse) => Z.push({ b, agir, glisse });
/** genre : 0 simple, 1 plein vert, 2 plein ambre, 3 contour ambre, 4 éteint */
function touche(b, t, agir, genre = 0, s = 30) { const x = x_(), [X, Y, w, h] = b; biseau(x, b, 9); x.fillStyle = ['#0a3632', VERT, AMBRE, '#2a2312', '#12221f'][genre]; x.fill(); x.lineWidth = 2.5; x.strokeStyle = ['#2f9c88', '#c8fff0', '#ffe0a6', '#b98434', '#2c4a44'][genre]; x.stroke(); mot(t, X + w / 2, Y + h / 2 + 2, s, ['#8ff5dc', '#04231d', '#231402', AMBRE, '#6d8f87'][genre], 'center', w - 24, 800); if (agir) zone(b, agir); }
function cadre(titre, sous, droite) {
  const x = x_(); x.clearRect(0, 0, W, H); x.textBaseline = 'middle'; const b = [6, 6, W - 12, H - 12], d = x.createLinearGradient(0, 0, 0, H); d.addColorStop(0, 'rgba(6,44,42,.96)'); d.addColorStop(.25, 'rgba(3,22,23,.96)'); d.addColorStop(1, 'rgba(4,30,29,.96)'); biseau(x, b, 26); x.fillStyle = d; x.fill(); x.lineWidth = 3; x.strokeStyle = '#3fc9b0'; x.stroke();
  x.save(); biseau(x, b, 26); x.clip(); x.fillStyle = 'rgba(130,255,225,.028)'; for (let y = 8; y < H; y += 6) x.fillRect(0, y, W, 2); x.restore();
  x.strokeStyle = '#e9fffa'; x.lineWidth = 6; for (const [X, Y, a, c] of [[6, 6, 1, 1], [W - 6, 6, -1, 1], [6, H - 6, 1, -1], [W - 6, H - 6, -1, -1]]) { x.beginPath(); x.moveTo(X, Y + 70 * c); x.lineTo(X, Y + 26 * c); x.lineTo(X + 26 * a, Y); x.lineTo(X + 130 * a, Y); x.stroke(); }
  x.fillStyle = AMBRE; if (titre === 'EN PAUSE' || titre === 'OPTIONS') { x.fillRect(38, 34, 10, 36); x.fillRect(56, 34, 10, 36); } else for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(32 + i * 17, 64); x.lineTo(42 + i * 17, 40); x.lineTo(54 + i * 17, 40); x.lineTo(44 + i * 17, 64); x.fill(); }
  mot(titre, 98, 54, 46, '#ffffff', 'left', 260, 900); const l = Math.min(260, x.measureText(titre).width); if (sous) { x.fillStyle = '#2f9c88'; x.fillRect(116 + l, 34, 3, 38); mot(sous, 136 + l, 54, 30, VERT, 'left', 430); } if (droite) mot(droite, W - 104, 54, 38, VERT, 'right', 420, 800);
  touche([W - 82, 28, 52, 52], '✕', () => fermerTerminal(), 0, 32); x.fillStyle = 'rgba(80,220,190,.35)'; x.fillRect(24, 90, W - 48, 2);
}
/** pose un modèle en relief devant la case */
function relief(k, couleur, X, Y, l, h, z, grand) { const m = modele(k, couleur, l, h); m.position.set(ux(X), uy(Y), z); m.userData.ph = X * .01; m.userData.grand = grand; F.art.add(m); }
function grille(l, choisi, agir) {
  const x = x_(); l.forEach((q, i) => { const b = [26 + i % 4 * 224, 106 + (i / 4 | 0) * 124, 214, 114], s = q === choisi, [X, Y, w, h] = b; x.beginPath(); x.roundRect(...b, 10); const d = x.createLinearGradient(0, Y, 0, Y + h); d.addColorStop(0, s ? '#0c6a5e' : '#072825'); d.addColorStop(1, s ? '#0a4a43' : '#0a3532'); x.fillStyle = d; x.fill(); x.lineWidth = s ? 5 : 2; x.strokeStyle = s ? '#8dffe4' : '#2a7a6d'; x.stroke();
    mot(q.nom.toUpperCase(), X + w / 2, Y + h - 19, 24, '#eafff9', 'center', w - 16, 800); if (q.marque) { x.fillStyle = VERT; x.beginPath(); x.roundRect(X + 6, Y + 6, 62, 24, 6); x.fill(); mot(q.marque, X + 37, Y + 19, 18, '#04231d', 'center', 56, 900); } relief(q.k, q.couleur, X + w / 2, Y + 47, .165, .066, .03); zone(b, () => agir(q)); });
}
const CASE = [930, 106, 444, 362];
function fiche() { const x = x_(), [X, Y, w, h] = CASE; x.beginPath(); x.roundRect(X, Y, w, h, 12); x.fillStyle = '#062a27'; x.fill(); x.save(); x.clip(); x.strokeStyle = 'rgba(95,240,208,.09)'; x.lineWidth = 1; x.beginPath(); for (let i = 0; i < 24; i++) { x.moveTo(X + i * 22, Y); x.lineTo(X + i * 22, Y + h); x.moveTo(X, Y + i * 22); x.lineTo(X + w, Y + i * 22); } x.stroke(); x.restore(); x.lineWidth = 3; x.strokeStyle = '#3fc9b0'; x.beginPath(); x.roundRect(X, Y, w, h, 12); x.stroke(); }
const PAGES = {
  depot() {
    const D = O.depot, pts = D.points(), R = D.rayons(), l = R[E.rayon][1]; for (const q of l) q.marque = D.a(q) ? 'PRIS' : ''; if (!l.includes(E.choix)) { const a = l.filter(q => !q.marque); E.choix = a.filter(q => q.prix <= pts).sort((p, q) => q.prix - p.prix)[0] || a[0] || l[0]; }
    cadre('DÉPÔT', O.infos().niv, `${mille(pts)} POINTS`); grille(l, E.choix, q => { E.choix = q; }); fiche(); const q = E.choix, m = CASE[0] + CASE[2] / 2, pris = !!q.marque, non = D.refus(), manque = q.prix - pts; relief(q.k, q.couleur, m, 236, .33, .15, .05, 1);
    mot(q.nom.toUpperCase(), m, 138, 40, '#ffffff', 'center', 410, 900); mot(q.effet[0].toUpperCase() + q.effet.slice(1), m, 342, 27, '#d9fff4', 'center', 410); mot(pris ? '✓ PRIS' : `${mille(q.prix)} PTS`, m, 380, 34, pris ? VERT : AMBRE, 'center', 400, 900);
    if (!pris) { const ok = !non && manque <= 0; touche([946, 408, 412, 50], ok ? 'ACHETER' : non || `IL MANQUE ${mille(manque)} PTS`, () => { if (performance.now() - E.ta < 500) return; E.ta = performance.now(); /* une main qui tremble n'achète pas deux fois */ if (!ok) return Son.jouer('vide'); D.acheter(q); Son.jouer('gagne'); }, ok ? 2 : 4, 30); }
    R.forEach(([t], i) => touche([26 + i * 224, 484, 214, 50], t, () => { E.rayon = i; E.choix = null; }, i === E.rayon ? 1 : 0, 26)); touche([26 + R.length * 224, 484, W - 52 - R.length * 224, 50], 'CONTINUER  ›', () => fermerTerminal(), 0, 30);
  },
  menu() {
    const M = O.menu, t = M.arret() ? 'EN PAUSE' : 'OPTIONS', x = x_(); cadre(t); ['Confort', 'Son', 'Joueurs', 'Jeu'].forEach((n, i) => touche([370 + i * 232, 30, 222, 48], n, () => { E.ong = i; }, i === E.ong ? 2 : 0, 28));
    let l = M.lignes(E.ong), y = 106, n = 5; const grp = E.ong === 2 && !E.fe[2];
    if (grp) { const g = M.groupe(); mot('Mon groupe', 50, 138, 36, '#ffffff', 'left', 400, 800); mot(g.code ? `Code ${g.code}` : 'Seul', 700, 138, 28, AMBRE, 'center', 400); mot(`${g.l.length} / 4`, W - 50, 138, 36, VERT, 'right', 200, 800); for (let i = 0; i < 4; i++) { const X = 26 + i * 339, a = g.l[i]; x.beginPath(); x.roundRect(X, 172, 330, 84, 10); x.fillStyle = a ? '#0a3f39' : '#062421'; x.fill(); x.lineWidth = 2.5; x.strokeStyle = a ? VERT : '#2a6a5f'; x.stroke(); if (a) { x.fillStyle = a.c || VERT; x.beginPath(); x.arc(X + 44, 202, 12, 0, 7); x.arc(X + 44, 240, 20, Math.PI, 0); x.fill(); mot(a.n, X + 82, 215, 28, '#ffffff', 'left', 230, 800); } else mot('+', X + 165, 215, 44, '#4f9c8d', 'center'); } y = 272; n = 2; }
    /* les options, cinq à la fois */ const deb = grp ? 0 : E.ong === 2 ? 2 + (E.fe[2] - 1) * 5 : E.fe[E.ong] * 5, tot = E.ong === 2 ? 1 + Math.ceil(Math.max(0, l.length - 2) / 5) : Math.ceil(l.length / 5);
    l.slice(deb, deb + n).forEach(([nom, val, agir, , g], i) => { const b = [26, y + i * 73, W - 52, 65], Y = b[1] + 33; x.beginPath(); x.roundRect(...b, 9); x.fillStyle = 'rgba(20,92,84,.42)'; x.fill(); mot(nom, g ? 96 : 50, Y, 31, '#effffa', 'left', g ? 330 : 640); if (g) { x.strokeStyle = VERT; x.fillStyle = VERT; x.lineWidth = 4; x.beginPath(); x.moveTo(44, Y - 7); x.lineTo(53, Y - 7); x.lineTo(63, Y - 15); x.lineTo(63, Y + 15); x.lineTo(53, Y + 7); x.lineTo(44, Y + 7); x.fill(); x.beginPath(); x.arc(63, Y, 13, -.8, .8); x.stroke(); const X0 = 440, X1 = 1190, u = g.lire(), X = X0 + (X1 - X0) * u; x.lineCap = 'round'; x.lineWidth = 9; x.strokeStyle = '#2b5a53'; x.beginPath(); x.moveTo(X0, Y); x.lineTo(X1, Y); x.stroke(); x.strokeStyle = E.glisse?.nom === nom ? AMBRE : VERT; x.beginPath(); x.moveTo(X0, Y); x.lineTo(X, Y); x.stroke(); x.beginPath(); x.arc(X, Y, 13, 0, 7); x.fillStyle = '#ffffff'; x.fill(); x.lineWidth = 4; x.stroke(); mot(val(), W - 50, Y, 31, VERT, 'right', 150, 800); zone(b, null, { nom, poser: X => g.poser(Math.max(0, Math.min(1, (X - X0) / (X1 - X0)))) }); }
      else { mot(val() + '  ›', W - 50, Y, 31, VERT, 'right', 620, 800); zone(b, agir); } });
    const f = E.fe[E.ong] = Math.min(E.fe[E.ong], tot - 1); touche([26, 484, 420, 50], 'RETOUR À LA PLANQUE', () => { fermerTerminal(); M.rentrer(); }, 3, 28); touche([458, 484, 330, 50], 'Changer de groupe', () => { fermerTerminal(); M.changer(); }, 0, 28); if (tot > 1) touche([800, 484, 270, 50], `Page ${f + 1} / ${tot}  ›`, () => { E.fe[E.ong] = (f + 1) % tot; }, 0, 28); touche([1082, 484, 292, 50], 'Fermer', () => fermerTerminal(), 1, 28);
  },
  sac() {
    const D = O.sac, l = D.armes(), i = O.infos(); for (const q of l) q.marque = q.tenue ? 'MAIN' : ''; if (!l.some(q => q.k === E.sac)) E.sac = (l.find(q => q.tenue) || l[0])?.k; const c = l.find(q => q.k === E.sac); cadre('SAC', i.niv, `${mille(i.pts)} POINTS`);
    if (l.length) grille(l.slice(0, 12), c, q => { E.sac = q.k; }); else { mot('Aucune arme ici', 474, 260, 40, '#d9fff4', 'center', 800, 800); mot(D.vide(), 474, 306, 27, VERT, 'center', 860); } fiche(); const X = CASE[0] + 22, d = CASE[0] + CASE[2] - 22; if (c) { mot(c.nom.toUpperCase(), X, 136, 34, '#ffffff', 'left', 260, 900); mot(c.info, d, 136, 26, AMBRE, 'right', 160, 800); }
    D.lignes().slice(0, 6).forEach(([a, b, k], n) => { const y = 180 + n * 38; mot(a, X, y, 25, '#9fd8c8', 'left', 150); mot(b, d, y, 25, k || '#eafff9', 'right', 250, 800); }); if (c) touche([946, 408, 412, 50], c.tenue ? 'RANGER' : 'PRENDRE EN MAIN', () => { D.prendre(c.tenue ? null : c.k); }, c.tenue ? 0 : 2, 30);
    touche([26, 484, 438, 50], D.lampe() ? 'Éteindre la lampe' : 'Allumer la lampe', () => D.allumer(), 0, 28); touche([474, 484, 438, 50], 'Mon objectif', () => { fermerTerminal(); D.objectif(); }, 0, 28); touche([930, 484, 444, 50], 'Fermer', () => fermerTerminal(), 1, 28);
  },
  carte() {
    const D = O.carte, x = x_(); cadre('CARTE', D.nom()); if (D.sans()) { mot('Pas de carte ici', W / 2, H / 2, 44, '#d9fff4', 'center', 900, 800); F.carte.visible = false; return; }
    const b = [26, 106, 704, 704]; F.carte.visible = true; F.carte.scale.set(.704, .704, 1); F.carte.position.set(ux(b[0] + 352), uy(b[1] + 352), .001); zone(b, (X, Y) => { const e = 352 / portee(E.zoom), [dx, dz] = versMonde(X - b[0] - 352, Y - b[1] - 352, E.nord ? 0 : E.yaw, e); D.marquer(O.P.tete.p.x + dx, O.P.tete.p.z + dz); }); Z.at(-1).plat = 1;
    const X = 750, w = W - X - 26, z = d => () => { E.zoom = Math.max(0, Math.min(NZ - 1, E.zoom + d)); }; touche([X, 106, w / 2 - 5, 66], '+', z(-1), E.zoom ? 0 : 4, 44); touche([X + w / 2 + 5, 106, w / 2 - 5, 66], '−', z(1), E.zoom < NZ - 1 ? 0 : 4, 44); mot(`${portee(E.zoom) * 2} m de large`, X + w / 2, 196, 24, '#9fd8c8', 'center', w);
    touche([X, 218, w, 56], E.nord ? 'Nord en haut' : 'Tourne avec toi', () => { E.nord = E.nord ? 0 : 1; }, 0, 28); touche([X, 284, w, 56], D.marque() ? 'Retirer mon repère' : 'Touche la carte : repère', () => D.marquer(), D.marque() ? 3 : 4, 26);
    const L = [['#ffffff', 'Toi'], [AMBRE, 'Objectif'], ['#ff7ae0', 'Mon repère'], ['#6fd0ff', 'Équipier'], ['#ffe27a', 'Caisse'], ['#8dff6a', 'Soin'], ['#ff8ad0', 'Sérums'], ['#d5e2dd', 'Arme au sol']]; L.forEach(([c, t], i) => { const X0 = X + i % 2 * w / 2, Y0 = 374 + (i / 2 | 0) * 38; x.fillStyle = c; x.beginPath(); x.arc(X0 + 12, Y0, 9, 0, 7); x.fill(); mot(t, X0 + 32, Y0 + 1, 25, '#eafff9', 'left', w / 2 - 40); });
    x.beginPath(); x.roundRect(X, 528, w, 208, 12); x.fillStyle = '#062a27'; x.fill(); x.lineWidth = 2.5; x.strokeStyle = '#2f9c88'; x.stroke(); mot('OBJECTIF', X + 18, 556, 24, AMBRE, 'left', 200, 900); const d = D.distance(); if (d) mot(d, X + w - 18, 556, 24, VERT, 'right', 160, 800); let a = '', y = 592; x.font = `600 26px ${POL}`; for (const m of (D.objectif() || 'Rien pour le moment').split(' ')) { if (x.measureText(a + m).width > w - 36) { mot(a, X + 18, y, 26, '#eafff9', 'left', w - 36, 600); y += 32; a = ''; if (y > 720) break; } a += m + ' '; } if (y <= 720) mot(a, X + 18, y, 26, '#eafff9', 'left', w - 36, 600);
    touche([X, 752, w, 58], 'Fermer', () => fermerTerminal(), 1, 28);
  }
};
function redessiner() { if (!E.page) return; dimension(...TAILLES[E.page]); Z = []; F.art.clear(); F.carte.visible = false; F.sur.visible = false; PAGES[E.page](); F.e.t.needsUpdate = true; E.cb = ''; }

/* ================= ouvrir, placer, toucher ================= */
const m4 = new T.Matrix4(), a = V(), b = V(), c = V(), n = V(), q = new T.Quaternion(), q2 = new T.Quaternion(), HAUT = V(0, 1, 0), POSE = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(V(0, -.84, .54), V(0, .54, .84), V(-1, 0, 0)));
/** o : S, H, P, rig, taille() : échelle de la main dessinée, xr(), bras(), actif(), infos(), pause(oui), vibrer(h, force, ms), depot, menu, sac, carte */
export function batirPoignet(o) { O = o; B = bracelet(); F = fenetre(); }
export const terminal = () => E.page, terminalVise = () => !!E.page && !!E.vise;
export function ouvrirTerminal(page = 'menu', bras = 0) { if (!O || !PAGES[page]) return; if (page !== 'menu' && !O.actif()) return; const neuf = !E.page; E.page = page; E.bras = bras; E.choix = null; E.glisse = null; E.tir = 1; E.arme = 0; E.bloque = performance.now() + 250; O.pause(page !== 'carte'); if (neuf) { E.k = 0; E.place = 0; Son.jouer('metal', B.g.visible ? B.p : null, .25); } E.tc = 0; redessiner(); }
export function fermerTerminal() { if (!E.page) return; E.page = ''; E.vise = 0; E.glisse = null; E.cb = ''; F.g.visible = F.rai.visible = F.trait.visible = F.bille.visible = false; F.art.clear(); O.pause(false); O.ferme(); Son.jouer('prise', null, .4); }
/** l'endroit du bracelet, s'il se voit */
export const lieuBracelet = () => B?.g.visible ? B.p : null;
export const essaiTerminal = { E, get Z() { return Z; }, TOUCHES, get F() { return F; }, get B() { return B; }, redessiner };
/** sans casque, terminal ouvert : l'avant-bras gauche se lève en travers de la vue. Rend vrai si la main est placée */
export function leverBras(h) { if (h.i || !E.page || !O.actif() || O.xr()) return false; const t = O.P.tete; h.p.copy(a.set(.17, -.175, -.32).applyQuaternion(t.q)).add(t.p); h.q.copy(t.q).multiply(POSE); O.coude(b.set(-.9, .15, -1).applyQuaternion(t.q)); return true; }
export const brasLeve = () => !!E.page && O.actif() && !O.xr();
function placerBracelet(xr) {
  const M = O.actif() && (xr || E.page) ? O.bras() : null; B.g.visible = !!M; if (!brasLeve()) O.coude(null); if (!M) return; const e = M.elements; a.set(-e[4], -e[5], -e[6]); const l = a.length(); a.normalize(); /* le long de l'avant-bras, vers la main */ b.set(e[8], e[9], e[10]); b.addScaledVector(a, -b.dot(a)).normalize(); c.crossVectors(a, b); m4.makeBasis(a, b, c); B.g.quaternion.setFromRotationMatrix(m4); B.p.set(e[12], e[13], e[14]).addScaledVector(a, l * O.long - .082).addScaledVector(b, RB - .004); B.g.position.copy(B.p); B.g.updateMatrixWorld(); dessinerBracelet(); B.lum.material.color.set(E.page ? '#ffc56a' : '#d06a14');
}
/* au casque, la fenêtre reste où elle s'est ouverte, comme un vrai écran : elle ne suit ni les tremblements du poignet ni la tête. Sa place est notée par rapport au sol qui porte le joueur, elle avance donc avec lui */
const LOIN = .62, UP = V(0, 1, 0), but0 = V(), e0 = V();
/** où l'ouvrir : au-dessus du bracelet s'il vient d'être touché, sinon devant ; un peu sous les yeux, à portée d'index */
function ancrer(t, ech) {
  n.set(0, 0, -1).applyQuaternion(t.q).setY(0).normalize(); if (E.bras && B.g.visible) { e0.subVectors(B.p, t.p).setY(0); if (e0.lengthSq() > .01) n.multiplyScalar(.6).add(e0.normalize().multiplyScalar(.9)).normalize(); }
  const h = E.bras && B.g.visible ? Math.max(-.3, Math.min(-.06, B.p.y + H / 2000 * ech + .13 - t.p.y)) : -.12; but0.copy(n).multiplyScalar(Math.sqrt(LOIN * LOIN - h * h)).setY(h).add(t.p); const g = O.rig; (E.anc ||= V()).copy(but0).sub(g.position).applyAxisAngle(UP, -g.rotation.y);
}
function placerFenetre(dt, xr) {
  const t = O.P.tete, s = LARG / 1.4, k = E.place ? 1 : 0, ech = (E.page === 'carte' ? 1 : 1.14) * s; let but, vit = 9;
  if (xr) { F.g.scale.setScalar(ech); if (!k) ancrer(t, ech); const g = O.rig, lieu = () => but0.copy(E.anc).applyAxisAngle(UP, g.rotation.y).add(g.position); lieu();
    /* on ne la replace que si l'on s'est vraiment éloigné, retourné, ou collé dessus */ const L = but0.distanceTo(t.p), c0 = e0.subVectors(but0, t.p).setY(0).normalize().dot(n.set(0, 0, -1).applyQuaternion(t.q).setY(0).normalize()); E.hors = L > .95 || L < .34 || c0 < .42 ? (E.hors || 0) + dt : 0; if (E.hors > .45) { const b0 = E.bras; E.bras = 0; ancrer(t, ech); E.bras = b0; lieu(); E.hors = 0; E.va = 1; }
    but = but0; if (E.va > 0) { E.va -= dt; vit = 8; } else vit = 1e3; }
  else { /* devant les yeux ; elle ne tourne que si l'on regarde franchement ailleurs */ n.set(0, 0, -1).applyQuaternion(t.q); const y = Math.atan2(-n.x, -n.z); if (!k) E.cap = y; let d = y - E.cap; d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.abs(d) > .62) E.cap += d - Math.sign(d) * .62; const r = .7; but = a.set(-Math.sin(E.cap) * r, E.page === 'carte' ? .07 : .1, -Math.cos(E.cap) * r).add(t.p); vit = 40; F.g.scale.setScalar((E.page === 'carte' ? 1.3 : 1.62) * s); }
  /* en pause le temps du jeu est arrêté : on suit l'horloge réelle */ const u = k ? Math.min(1, dt * vit) : 1; F.g.position.lerp(but, u); if (!xr || !k || E.va > 0) { m4.lookAt(t.p, F.g.position, HAUT); q.setFromRotationMatrix(m4); k ? F.g.quaternion.slerp(q, u) : F.g.quaternion.copy(q); E.cr = F.g.quaternion.clone().premultiply(q2.setFromAxisAngle(UP, -O.rig.rotation.y)); } else F.g.quaternion.setFromAxisAngle(UP, O.rig.rotation.y).multiply(E.cr); E.place = 1; E.k = Math.min(1, E.k + dt * 6); F.g.scale.y *= .15 + .85 * (1 - (1 - E.k) ** 2); F.g.visible = true; F.g.updateMatrixWorld();
  F.rai.visible = B.g.visible; if (B.g.visible) { const p = F.rai.geometry.attributes.position, pt = (i, v) => p.setXYZ(i, v.x, v.y, v.z); pt(0, B.v.localToWorld(b.set(-EL / 2, 0, -EP / 2))); pt(1, B.v.localToWorld(b.set(EL / 2, 0, -EP / 2))); pt(2, F.g.localToWorld(b.set(-W / 2000 + .03, -H / 2000, 0))); pt(3, F.g.localToWorld(b.set(W / 2000 - .03, -H / 2000, 0))); p.needsUpdate = true; }
}
const dans = (l, X, Y) => l.find(z => X >= z.b[0] && X <= z.b[0] + z.b[2] && Y >= z.b[1] && Y <= z.b[1] + z.b[3]);
/** le doigt est moins précis qu'une souris : la touche la plus proche, jusqu'à m points à côté */
const pres = (l, X, Y, m) => { let r = dans(l, X, Y), d = m; if (!r) for (const z of l) { const [x, y, w, h] = z.b, e = Math.hypot(Math.max(x - X, 0, X - x - w), Math.max(y - Y, 0, Y - y - h)); if (e < d) { d = e; r = z; } } return r; };
/** une touche du bracelet */
function presser(k, bras) { if (E.page === k) fermerTerminal(); else ouvrirTerminal(k, bras); }
const TB = TOUCHES.map(t => ({ b: [t[2], t[3], 240, 116], t })), surBracelet = (X, Y, m = 0) => (m ? pres(TB, X, Y, m) : dans(TB, X, Y))?.t;
/** la main droite approche du bracelet ou de sa fenêtre : elle tend l'index */
export const indexPres = () => !!E.pres;
/** le bout de l'index droit, là où il est dessiné : même échelle que la main */
const bout = (h, o) => o.copy(DOIGT).multiplyScalar(O.taille()).applyQuaternion(h.q).add(h.ext);
/** la main dessinée s'arrête sur l'écran au lieu de passer au travers ; o : la main à dessiner, { p, q } */
export function retenirMain(h, o) { if (!h.i || !E.rec || h.objet) return o; return { p: (E.rp ||= V()).copy(o.p).add(E.rec), q: o.q }; }
const REC = V();
/* un appui : le doigt vient de devant (arme), puis touche la surface. Un doigt déjà derrière, ou venu par le côté, n'appuie pas */
const ARME = .013, TOUCHE = .003, FOND = -.13;
/** le doigt droit sur le bracelet et la fenêtre, ou le rayon et la gâchette (la souris, sans casque) */
function pointer(xr) {
  const P = O.P, d = O.H[1], abime = P.perdu & 2, mnt = performance.now(); let z = null, X = 0, Y = 0, appui = 0, tenu = 0; E.vise = 0; E.pres = false; E.rec = null; E.surB = ''; F.trait.visible = F.bille.visible = F.rond.visible = F.sur.visible = false;
  if (xr && !abime) { bout(d, c); if (B.g.visible && c.distanceTo(B.p) < .24) E.pres = true; } else E.arme = E.armeB = 0;
  if (E.page && xr && !abime) { const s = F.g.scale.x, l = F.g.worldToLocal(b.copy(c)), dz = l.z * s; X = l.x * 1000 + W / 2; Y = H / 2 - l.y * 1000; const des = X > -60 && X < W + 60 && Y > -60 && Y < H + 60; if (des && dz < .28 && dz > FOND) E.pres = true;
    if (!des || dz > .3 || dz < FOND) E.arme = 0; else if (dz > ARME) E.arme = 1;
    if (des && dz < .15 && (dz > ARME || E.arme || E.tenuD)) { E.vise = 1; z = pres(Z, X, Y, 16); if (E.arme && dz <= TOUCHE && mnt > E.bloque) { appui = 1; E.arme = 0; E.tenuD = 1; E.bloque = mnt + 130; E.eclat = mnt + 160; } else if (dz > ARME) E.tenuD = 0; tenu = E.tenuD; if (dz < 0) E.rec = REC.set(0, 0, 1).applyQuaternion(F.g.quaternion).multiplyScalar(-dz);
      /* un anneau sous le doigt : il se resserre en approchant */ const k = Math.max(0, Math.min(1, dz / .15)); F.rond.visible = true; F.rond.position.set(ux(X), uy(Y), .004); F.rond.scale.setScalar((.007 + .026 * k) / s); F.rond.material.opacity = 1 - .75 * k; F.rond.material.color.set(tenu ? AMBRE : '#ffffff'); fin(z, X, Y, appui, tenu, d); return; } E.tenuD = 0; }
  if (xr && !abime && B.g.visible) { /* le bracelet se touche du doigt, écran tourné vers les yeux */ const l = B.v.worldToLocal(b.copy(c)), dz = l.y, U = (l.x / EL + .5) * BX, W_ = (l.z / EP + .5) * BY; n.set(0, 1, 0).applyQuaternion(B.g.quaternion); const vu = n.dot(a.subVectors(P.tete.p, B.p).normalize()) > .25, t = vu && dz < .2 && dz > -.06 ? surBracelet(U, W_, 40) : null; if (!t && (dz > .2 || dz < -.06 || !vu)) E.armeB = 0; else if (dz > ARME) E.armeB = 1;
    if (t && dz < .06 && (dz > ARME || E.armeB || E.tenuB)) { E.vise = 1; E.surB = t[0]; if (dz < 0) E.rec = REC.copy(n).multiplyScalar(-dz); if (E.armeB && dz <= TOUCHE && mnt > E.bloque) { E.armeB = 0; E.tenuB = 1; E.eclat = mnt + 160; O.vibrer(d, .8, 40); presser(t[0], 1); E.bloque = mnt + 350; return; } } if (dz > ARME) E.tenuB = 0; }
  if (!E.page || E.surB) return; if (xr && E.pres && F.g.worldToLocal(b.copy(c)).z * F.g.scale.x < .2) return; /* si près, c'est l'index qui commande, pas le rayon */
  /* de loin : le rayon de la main, ou le regard */ const o = xr ? d.p : P.tete.p; if (xr) { const u = mnt - (E.rt || 0) > 200 ? 1 : .3; (E.rq ||= new T.Quaternion()).slerp(d.q, u); E.rt = mnt; } const dir = n.set(0, 0, -1).applyQuaternion(xr ? E.rq : P.tete.q);
  if (abime && xr) return; m4.copy(F.g.matrixWorld).invert(); a.copy(o).applyMatrix4(m4); b.copy(o).add(dir).applyMatrix4(m4).sub(a); const k = -a.z / b.z; if (k > 0 && k < 3) { X = (a.x + b.x * k) * 1000 + W / 2; Y = H / 2 - (a.y + b.y * k) * 1000; if (X > 0 && X < W && Y > 0 && Y < H) { E.vise = 1; z = dans(Z, X, Y); F.bille.position.copy(o).addScaledVector(dir, k); F.bille.visible = true; if (xr) { F.trait.visible = true; F.trait.position.copy(o); F.trait.scale.y = k; F.trait.quaternion.setFromUnitVectors(HAUT, dir); } } }
  if (!E.vise && !xr && B.g.visible) { m4.copy(B.v.matrixWorld).invert(); a.copy(o).applyMatrix4(m4); b.copy(o).add(dir).applyMatrix4(m4).sub(a); const k = -a.y / b.y, U = ((a.x + b.x * k) / EL + .5) * BX, W_ = ((a.z + b.z * k) / EP + .5) * BY; if (k > 0 && U > 0 && U < BX && W_ > 0 && W_ < BY) { E.vise = 1; F.bille.position.copy(o).addScaledVector(dir, k); F.bille.visible = true; const t = surBracelet(U, W_); if (d.tir && !E.tir && t) { E.tir = 1; return presser(t[0], 0); } } }
  appui = d.tir && !E.tir; tenu = d.tir; E.tir = d.tir ? 1 : 0; fin(z, X, Y, appui, tenu, d);
}
function fin(z, X, Y, appui, tenu, d) {
  if (E.glisse) { if (tenu) { E.glisse.poser(X); const v = Math.round(X / 8); if (v !== E.gx) { E.gx = v; redessiner(); } return; } E.glisse = null; redessiner(); }
  const s = F.sur; if (z && !z.plat) { s.visible = true; s.scale.set(z.b[2] / 1000, z.b[3] / 1000, 1); s.position.set(ux(z.b[0] + z.b[2] / 2), uy(z.b[1] + z.b[3] / 2), .002); s.material.opacity = performance.now() < E.eclat ? .5 : .17; } else s.visible = false; if (z && E.zv !== z.b.join()) { E.zv = z.b.join(); O.vibrer(d, .15, 12); } else if (!z) E.zv = '';
  if (!appui || !z) return; O.vibrer(d, .6, 30); if (z.glisse) { E.glisse = z.glisse; z.glisse.poser(X); return redessiner(); } Son.jouer('prise', null, .7); z.agir?.(X, Y); if (E.page) redessiner();
}
let av = 0;
/** à chaque image, une fois les bras placés */
export function majPoignet() {
  if (!O) return; const t = performance.now(), dt = Math.min(.05, (t - av) / 1000 || .016), xr = O.xr(), P = O.P; av = t; if (E.page && E.page !== 'menu' && !O.actif()) fermerTerminal(); placerBracelet(xr); if (E.page) placerFenetre(dt, xr); pointer(xr); if (!E.page) return;
  for (const m of F.art.children) m.rotation.y = Math.sin(t / 1000 * (m.userData.grand ? .8 : .9) + m.userData.ph) * (m.userData.grand ? .5 : .22);
  /* la fenêtre se redessine quand ce qu'elle montre change */ const i = O.infos(), cle = [E.page, i.niv, i.pts, E.page === 'sac' ? O.sac.cle() : E.page === 'menu' ? O.menu.cle() : E.page === 'carte' ? O.carte.cle() : O.depot.refus()].join(); if (cle !== E.cle) { E.cle = cle; redessiner(); }
  if (E.page === 'carte' && !O.carte.sans()) { const D = O.carte; releverCarte(P.tete.p, ...D.lieu(), E.tn ? 1.5 : 12, D.graines, D.bornes()); E.tn = 1; if (t - E.tc > 90) { E.tc = t; n.set(0, 0, -1).applyQuaternion(P.tete.q); E.yaw = Math.atan2(-n.x, -n.z); dessinerCarte(F.cx, 640, { p: P.tete.p, yaw: E.yaw, zoom: E.zoom, nord: E.nord, points: D.points(), route: D.route(), t: t / 1000 }); F.ct.needsUpdate = true; } } else E.tn = 0;
}
