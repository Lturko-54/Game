// Hard Monkey — ouverture du chapitre 7 : la colonne argentée, les instruments qui meurent, DARKMONKEY accroché au patin, et la chute
import * as T from './lib/three.module.js';
import * as Son from './son.js';
import { N, hote as versHote } from './reseau.js';
import { AUBE, TEX } from './monde.js';
import { gor, noir } from './chasse.js';
import { installerPilote, majPilote, piloteDit } from './pilote.js';
import { ARMES } from './persos.js';
import { placerArme, AX } from './poigne.js';
import { gicler } from './sang.js';
import { P, G, H, S, OPT, autres, temps, nb, emettre, message, choc, vibrer, objectifSet, Rendu, fumee, phase, helico_, tournerVue, monde, jauge, enMain, subir } from './jeu.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), clamp = T.MathUtils.clamp, al = (a, b) => a + (b - a) * Math.random(), pas = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, xr = () => Rendu.xr.isPresenting, UN = V(1, 1, 1);
const R0 = 15.5, C = { on: 0, dit: {}, coups: 0, mains: [0, 0], fl: [0, 0], l: 0, t2: 0, col: null, gT: 0, env: 0, th: 0, tour: 0, coT: 0, bou: null, noirci: 0, al: null };
/** coups francs pour lui faire lâcher prise */
const besoin = () => 8 + 3 * Math.min(3, nb() - 1);
const BRUIT = 'float h_(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h_(i),h_(i+vec2(1,0)),f.x),mix(h_(i+vec2(0,1)),h_(i+vec2(1,1)),f.x),f.y);}';
function colonne() { const u = { uT: { value: 0 }, k: { value: 0 } }, m = new T.Mesh(new T.CylinderGeometry(2.3, 2.6, 120, 28, 1, true).translate(0, 60, 0), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, blending: T.AdditiveBlending, uniforms: u, vertexShader: 'varying vec2 u;varying float r;uniform float k;void main(){u=uv;vec3 p=position;p.y*=k;p.xz*=.15+.85*k;vec4 v=modelViewMatrix*vec4(p,1.);r=abs(dot(normalize(normalMatrix*normal),normalize(-v.xyz)));gl_Position=projectionMatrix*v;}', fragmentShader: `varying vec2 u;varying float r;uniform float uT,k;${BRUIT}void main(){float b=n_(vec2(u.x*11.,u.y*34.-uT*3.4))*.6+n_(vec2(u.x*27.,u.y*80.-uT*7.))*.4;gl_FragColor=vec4(vec3(.66,.78,.96)*pow(r,1.3)*(.25+1.1*b)*k*1.25,1.);}` })); m.frustumCulled = false; m.renderOrder = 8; const h = new T.Sprite(new T.SpriteMaterial({ map: TEX.halo, color: '#a8c4f0', transparent: true, depthWrite: false, blending: T.AdditiveBlending })); h.scale.setScalar(16); m.add(h); m.u = u; m.h = h; m.visible = false; S.add(m); return m; }
/** la scène commence, chacun à sa place dans la cabine */
export function ouvrirChute() {
  Object.assign(C, { on: 1, dit: {}, coups: 0, mains: [0, 0], fl: [0, 0], l: 0, t2: 0, gT: 0, th: 2.2, tour: 0, coT: 0, noirci: 0 }); C.col ||= colonne(); C.col.visible = true; C.col.u.k.value = 0; C.col.position.set(0, monde.sommet - 1.6, monde.TZ); AUBE.value = 1; C.bou ||= new Son.Bouche({ vol: 1.5 }); C.bou.charger('lea').catch(() => { }); const h = helico_(); h.visible = true; installerPilote(h); piloteDit(C.bou); if (!C.al) { C.al = new T.Sprite(new T.SpriteMaterial({ map: TEX.halo, color: '#ff2a1a', transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 })); C.al.position.set(0, .72, 1.5); C.al.scale.setScalar(.9); h.add(C.al); } C.al.material.opacity = 0; Object.assign(C, { j: 0, jv: 0, bras: null, prT: 0, repos: 21, rec: 0 }); equiper(h); placer(h, 0); C.cap = h.rotation.y; tournerVue(h.rotation.y + Math.PI / 2, 1); objectifSet('Rentrer à la maison');
}
function placer(h, roulis) { const t = C.th; h.position.set(R0 * Math.sin(t), monde.sommet + 18, monde.TZ + R0 * Math.cos(t)); h.rotation.set(0, Math.atan2(Math.cos(t), -Math.sin(t)), roulis, 'YXZ'); }
const dire = (k, t) => { if (C.dit[k]) return; C.dit[k] = 1; const d = C.bou.dire(k, null), s = C.bou.texte(k); if (s) message(`LÉA : « ${s} »`, Math.max(2.6, d + .8)); };
/** bord de la porte droite où il s'agrippe, dans le repère de l'appareil */
const PRISES = [V(.84, -.74, .40), V(.84, -.74, -.40)], main = (h, i, o = V()) => o.copy(PRISES[i]).applyMatrix4(h.matrixWorld);
export const finChute = () => { if (!C.on) return; C.on = 0; const h = helico_(); ranger7(); h.visible = false; h.rotation.set(0, 0, 0); C.col.visible = false; C.al.material.opacity = 0; gor(9).cacher(); AUBE.value = 0; C.bou.taire(); piloteDit(null); jauge(0); };
export const partir = () => phase('chasse', { jeu: 'recit', niveau: 'epave', cp: 0 });
export function msgChute(m, de) {
  if (m.k === 'xcoup') { if (N.hote && G.ph === 'chute' && !C.l && C.dit.ch4) { C.j = Math.min(1, C.j + m.f / besoin()); if (C.bras && C.bras.i === m.h) C.repos = Math.max(C.repos, G.t + 2.2); emettre({ k: 'xcoup2', n: rd(C.j), h: m.h, v: m.f, f: C.j >= 1 ? 1 : 0 }); } return true; }
  if (m.k === 'xcoup2') { if (G.ph !== 'chute') return true; const h = helico_(); C.j = m.n; if (m.h >= 0) toucher(h, m); if (m.f) lacher_(); return true; }
  if (m.k === 'xbras') { if (G.ph === 'chute' && !C.l) { C.bras = { i: m.i, a: m.a, t: 0 }; Son.jouer('rug', main(helico_(), m.i)); } return true; }
  if (m.k === 'xpris') { if (N.hote && G.ph === 'chute' && !C.l) { C.j = Math.max(0, C.j - .12); emettre({ k: 'xcoup2', n: rd(C.j), h: -1, f: 0 }); } return true; }
  return false;
}
function lacher_() { if (C.l) return; C.l = 1; C.t2 = 0; Son.jouer('rug', main(helico_(), 0)); message('Il lâche… non : il a la queue !', 2.4); }
/** à chaque image, pendant la scène */
export function majChute(dt) {
  if (!C.on) return; const h = helico_(), t = G.t, X = xr(); C.col.u.uT.value = temps;
  /* la colonne sort du temple et mange le jour */ const k = pas(6.2, 7.8, t); C.col.u.k.value = k; C.col.h.material.opacity = k * (.5 + .1 * Math.sin(temps * 9)); if (t > 6.2 && !C.dit.boum) { C.dit.boum = 1; Son.jouer('boum', C.col.position); Son.jouer('portail', C.col.position); choc(.5); H.forEach(q => vibrer(q, 1, 500)); } AUBE.value = 1 - pas(8, 11.5, t); jauge(pas(8, 11.5, t));
  if (t > .8) dire('ch1'); if (t > 7.6) dire('ch2'); if (t > 11.8) dire('ch3'); const panne = t > 11.2; if (panne) { C.al.material.opacity = Math.sin(temps * 7) > 0 ? .9 : .05; if ((C.gT -= dt) < 0) { C.gT = al(.5, 1.4); Son.jouer(Math.random() < .5 ? 'gresil' : 'refus', C.al.getWorldPosition(V())); } }
  let roulis = .02 * Math.sin(temps * 1.3) + (panne ? .02 * Math.sin(temps * 9) : 0); C.th += dt * .115 * (1 - .4 * pas(11, 14, t));
  if (t > 15.4 && !C.dit.choc) { C.dit.choc = 1; Son.jouer('chute', main(h, 0)); Son.jouer('tole', main(h, 0)); choc(.7); H.forEach(q => vibrer(q, 1, 400)); } const la = pas(15.4, 16, t); if (t > 16.4) dire('ch4'); if (t > 20) dire('ch5');
  if (!C.l) { roulis -= .15 * la * (1 + .15 * Math.sin(temps * 3)); placer(h, roulis); if (N.hote && t > 62) emettre({ k: 'xcoup2', n: 1, h: 0, v: 1, f: 1 }); }
  else {
    C.t2 += dt; const u = C.t2; if (u > .9) dire('ch6'); if (u > 5.2) dire('ch7'); const w = 1.25 * pas(.8, 2.6, u); C.tour += w * dt; roulis = -.15 * (1 - pas(0, .5, u)) + .20 * pas(1, 2.4, u) * Math.sin(u * 2.3); placer(h, roulis); h.position.y -= 3.4 * pas(3.2, 7, u) * Math.max(0, u - 3.2); h.rotation.y += C.tour; if (Math.random() < dt * 5) Son.jouer('tole', h.position); if (Math.random() < dt * 8) H.forEach(q => vibrer(q, .6, 90)); if (Math.random() < dt * 14) fumee(V(al(-.6, .6), 1.2, -2).applyMatrix4(h.matrixWorld), 1, '#1a1a1a', .4, 1.6, 1.2, .6, .6);
    if (u > 7.4 && !C.noirci) { C.noirci = 1; noir('', '', 0, 40); choc(1); H.forEach(q => vibrer(q, 1, 900)); for (const [n, d] of [['tole', 0], ['boum', 60], ['verre', 160], ['tronc', 260], ['bois', 420], ['tole', 640], ['chute', 900]]) setTimeout(() => Son.jouer(n, P.tete.p.clone().add(V(al(-2, 2), 0, al(-2, 2)))), d); } if (N.hote && u > 9.2 && G.ph === 'chute') partir();
  }
  { let d = h.rotation.y - C.cap; d = Math.atan2(Math.sin(d), Math.cos(d)); C.cap = h.rotation.y; tournerVue(d); } /* la vue tourne avec la cabine */
  h.updateMatrixWorld(true); h.tourner(dt * (panne ? .72 : 1), temps); majPilote(dt, temps, { cible: P.tete.p, danger: C.l ? 1 : panne ? .7 : .15 });
  if (la > 0 && !(C.l && C.t2 > .55)) lui(h, dt, la); else gor(9).cacher();
  outil(h, dt); barre(h, dt, C.dit.ch4 && !C.l);
  if (C.dit.ch4 && !C.l) { if (N.hote) { C.j = Math.max(0, C.j - dt * .008); if (!C.bras && t > C.repos && t < 58) { const l = [N.moi, ...[...autres.values()].filter(a => !a.absent && a.zone === 'vol').map(a => a.id)], a = l[Math.random() * l.length | 0]; C.repos = t + al(4.2, 5.8); emettre({ k: 'xbras', i: C.cote = C.cote ? 0 : 1, a }); } } frapper(h, dt); objectifSet(C.ou?.h ? `Tape-lui sur les mains au pied-de-biche : ${Math.round(C.j * 100)} %` : 'Prends le pied-de-biche, sur le montant de la porte'); } else if (C.l) objectifSet('On tombe !');
}
const rd = x => Math.round(x * 1000) / 1000, Y = V(0, 1, 0), vA = V(), vB = V(), vC = V(), M4 = new T.Matrix4();
/** l'effort par à-coups : il se hisse, retombe, recommence */
const hisse = t => { const u = t % 3.4 / 3.4; return u < .35 ? pas(0, .35, u) : u < .6 ? 1 - .15 * Math.sin((u - .35) * 60) : 1 - pas(.6, .82, u); };
/** un bras se lâche, se tend vers quelqu'un, griffe, puis se raccroche : 0 agrippé, 1 tendu */
const DB = { arme: .55, va: .85, tient: 1.7, fin: 2.3 };
const tendu = t => t < DB.arme ? 0 : t < DB.va ? pas(DB.arme, DB.va, t) : t < DB.tient ? 1 : 1 - pas(DB.tient, DB.fin, t);
function lui(h, dt, la) {
  const g = gor(9), chu = C.l ? pas(0, .55, C.t2) * 3 : (1 - la) * 1.6, ax = V(1, 0, 0).transformDirection(h.matrixWorld), haut = V(0, 1, 0), av = ax.clone().negate(); for (let i = 0; i < 2; i++) C.fl[i] = Math.max(0, C.fl[i] - dt * 1.7);
  const b = C.bras; if (b && !C.l) { b.t += dt; if (b.t > DB.fin) C.bras = null; } const k = b ? tendu(b.t) : 0, leve = b && b.t < DB.arme ? Math.sin(b.t / DB.arme * Math.PI) : 0, his = hisse(temps) * (1 - .5 * C.j) * (1 - k), mal = Math.max(C.fl[0], C.fl[1]);
  /* le corps : il se hisse, se balance du côté de la main qui tient, se cabre quand on le frappe, fatigue avec la barre */
  const tient = b ? 1 - b.i : -1, cz = b ? (PRISES[tient].z * .55) * Math.max(k, leve) : 0, c = V(1.78 - .16 * his - .30 * k + .14 * mal, -1.06 + .30 * his + .24 * k - .22 * C.j - .12 * mal + .03 * Math.sin(temps * 5.1), cz + .13 * Math.sin(temps * 1.9) + .05 * Math.sin(temps * 4.3)).applyMatrix4(h.matrixWorld); c.y -= chu;
  const but = b && (b.a === N.moi ? P.tete.p : autres.get(b.a)?.tete.p) || P.tete.p; C.mp ||= [V(), V()];
  const ms = [0, 1].map(i => {
    const p = main(h, i); p.y -= chu + .05 * C.fl[i]; p.addScaledVector(ax, .10 * Math.sin(C.fl[i] * Math.PI)); /* les doigts glissent, il se rattrape */ p.addScaledVector(ax, .10 * C.j * (.5 + .5 * Math.sin(temps * 3.1 + i * 2))); let ha = haut, dir = av.clone().setY(-.25);
    if (b?.i === i && (k > 0 || leve > 0)) { /* il vise la poitrine ; la griffe balaie de gauche à droite */ vA.copy(but); vA.y -= .22; vB.set(0, 0, 1).transformDirection(h.matrixWorld); vA.addScaledVector(vB, .16 * Math.sin(b.t * 9) * k).addScaledVector(ax, .20); p.lerp(vA, k); p.addScaledVector(haut, .34 * leve + .10 * Math.sin(k * Math.PI)).addScaledVector(ax, .16 * leve); dir = vC.subVectors(vA, main(h, i)).setY(-.10).clone(); ha = V(0, 1, 0).addScaledVector(vB, .5 * Math.sin(b.t * 9) * k); }
    C.mp[i].copy(p); return { p, q: new T.Quaternion().setFromRotationMatrix(M4.lookAt(V(), dir, ha)) }; });
  g.gueule = clamp(.35 + .35 * Math.abs(Math.sin(temps * 5)) + .6 * mal + .5 * Math.max(k, leve), 0, 1.2);
  g.poser(c, V(0, 1, 0).addScaledVector(V(0, 0, 1).transformDirection(h.matrixWorld), .10 * Math.sin(temps * 1.9)).normalize(), av, dt, { mains: ms, serre: [0, 1].map(i => b?.i === i && b.t < DB.tient ? .15 + .5 * Math.max(0, Math.sin(b.t * 9)) * k : 1 - .8 * C.fl[i]), sonde: null, regard: mal > .4 ? C.mp[C.fl[0] > C.fl[1] ? 0 : 1] : but, penche: .12 - .25 * k + .2 * his }); g.eclairer(new T.Color(.05 + .10 * mal, .055, .07));
  /* il touche : on le sent, la barre recule, mais personne ne meurt ici */
  if (b && !C.l && b.a === N.moi && !b.eu && b.t > DB.va && b.t < DB.tient && C.mp[b.i].distanceTo(vA.copy(P.tete.p).setY(P.tete.p.y - .2)) < .42) { b.eu = 1; if (P.hp > 30) subir(8, C.mp[b.i]); choc(.6); H.forEach(q => vibrer(q, 1, 350)); Son.jouer('coupe', C.mp[b.i].clone()); versHote({ k: 'xpris' }); if (Math.random() < .6) message('Frappe la main qui se tend !', 2); }
  if ((C.env -= dt) < 0) { C.env = al(1.1, 2.2); Son.jouer(Math.random() < .5 ? 'souf' : 'gron', g.tetePos); if (Math.random() < .5) Son.jouer('tole', main(h, 0)); }
  /* les mains ouvertes saignent goutte à goutte */ if (C.j > .15 && Math.random() < dt * 9 * C.j) gicler(C.mp[Math.random() * 2 | 0].clone(), 2, V(0, -1, 0), .5);
}
/** un coup reçu : du sang, la main s'ouvre, une trace sur le plancher ; rien ne se coupe */
function toucher(h, m) {
  C.fl[m.h] = 1; if (C.bras?.i === m.h && C.bras.t < DB.tient) C.bras.t = DB.tient; const p = C.mp ? C.mp[m.h].clone() : main(h, m.h), f = m.v || 1, d = V(1, .5, 0).transformDirection(h.matrixWorld); gicler(p, 16 + 14 * f | 0, d, 2.4); gicler(p.clone().addScaledVector(Y, .05), 8, V(0, 1, 0), 1.4); Son.jouer('os', p); Son.jouer(f > .9 ? 'rug' : 'gron', p); choc(.10 + .10 * f); trace(h, m.h);
}
/* ---------- le sang sur le bord du plancher : il voyage avec l'appareil ---------- */
let txT = null; function trace(h, i) {
  C.tr ||= []; if (!txT) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#fff'; for (let n = 0; n < 46; n++) { const a = al(0, 6.28), d = Math.pow(Math.random(), 1.6) * 54, r = al(1.5, 17) * (1 - d / 70); x.beginPath(); x.ellipse(64 + Math.cos(a) * d, 64 + Math.sin(a) * d, r * al(1, 1.8), r, a, 0, 7); x.fill(); } txT = new T.CanvasTexture(c); }
  const t = C.tr.length < 14 ? new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshStandardMaterial({ color: '#2e0202', alphaMap: txT, transparent: true, depthWrite: false, roughness: .22, polygonOffset: true, polygonOffsetFactor: -3 })) : C.tr.shift(); if (!t.parent) h.add(t); C.tr.push(t); t.rotation.set(-Math.PI / 2, 0, al(0, 6)); t.scale.setScalar(al(.14, .30)); t.position.set(al(.62, .90), -.822 + C.tr.length * .0004, PRISES[i].z + al(-.12, .12));
}
/* ---------- la barre : ce qui lui reste de prise ---------- */
function barre(h, dt, la) {
  if (!C.ba) { const c = document.createElement('canvas'); c.width = 512; c.height = 96; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const m = C.ba = new T.Mesh(new T.PlaneGeometry(.80, .15), new T.MeshBasicMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false })); m.renderOrder = 30; m.x = c.getContext('2d'); m.vu = -1; S.add(m); }
  const m = C.ba; m.visible = !!la; if (!la) return; C.jv += (C.j - C.jv) * Math.min(1, dt * 9); m.position.set(1.15, .34, 0).applyMatrix4(h.matrixWorld); m.lookAt(P.tete.p); const v = Math.round(C.jv * 200) / 200; if (v === m.vu) return; m.vu = v; const x = m.x; x.clearRect(0, 0, 512, 96); x.fillStyle = 'rgba(8,8,8,.80)'; x.beginPath(); x.roundRect(2, 2, 508, 92, 18); x.fill(); x.fillStyle = '#e9dcc0'; x.font = '700 26px Oswald,system-ui,sans-serif'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText('FAIS-LUI LÂCHER PRISE', 20, 26); x.textAlign = 'right'; x.fillText(`${Math.round(v * 100)} %`, 492, 26); x.fillStyle = '#2a2320'; x.beginPath(); x.roundRect(18, 48, 476, 32, 10); x.fill(); if (v > .01) { const g = x.createLinearGradient(18, 0, 494, 0); g.addColorStop(0, '#7a0f0a'); g.addColorStop(1, '#ff5a2a'); x.fillStyle = g; x.beginPath(); x.roundRect(18, 48, Math.max(20, 476 * v), 32, 10); x.fill(); } m.material.map.needsUpdate = true;
}
/* ---------- le pied-de-biche de bord : le seul objet qui compte ---------- */
const CLIP = V(.90, -.22, .92);
function equiper(h) { if (!C.ou) { const m = ARMES.pied.m.clone(); m.traverse(q => { if (q.material) { q.material = q.material.clone(); q.material.color?.set('#d2321e'); q.material.emissive?.set('#3a0a04'); } }); C.ou = { m }; } const o = C.ou; o.h = null; o.t = 0; o.a = V(); o.b = V(); o.n = 0; o.m.visible = true; S.add(o.m); C.tr?.forEach(t => h.remove(t)); C.tr = []; }
function ranger7() { const o = C.ou; if (o) { const q = o.h; o.h = null; if (q?.objet?.k === 'pied7') { q.objet = null; q.neuf = 1; } S.remove(o.m); } C.tr?.forEach(t => t.parent?.remove(t)); if (C.ba) C.ba.visible = false; }
function prendre7(q) { const o = C.ou; if (!C.on || o.h || q.objet || P.perdu & 1 << q.i) return; o.h = q; o.n = 0; const b = { k: 'pied7', a: 'pied', lacher: k => { if (C.on && o.h === k) { k.objet = b; k.neuf = 0; } } }; q.objet = b; q.neuf = 1; Son.jouer('prise', q.ext); vibrer(q, .7, 80); message(xr() ? 'Tape-lui sur les mains, fort !' : 'Vise ses mains et clique', 3); }
/** ce qu'on peut attraper dans la cabine */
export const interChute = () => C.on && C.ou && !C.ou.h && C.dit.choc ? [{ p: CLIP.clone().add(V(0, .16, 0)).applyMatrix4(helico_().matrixWorld), r: .24, mot: 'prendre le pied-de-biche', agir: prendre7 }] : [];
function outil(h, dt) {
  const o = C.ou; if (!o) return; if (o.h && (o.h.objet?.k !== 'pied7' || P.perdu & 1 << o.h.i)) { if (o.h.objet?.k === 'pied7') o.h.objet = null; o.h = null; }
  if (o.h) placerArme(o.m, o.h.ext, o.h.q, null); else { o.m.position.copy(CLIP).applyMatrix4(h.matrixWorld); o.m.quaternion.setFromUnitVectors(AX, vA.set(0, 1, 0).transformDirection(h.matrixWorld)); if (C.dit.ch4 && (o.t += dt) > (xr() ? 9 : 2)) { const q = [H[1], H[0]].find(q => !q.objet && !(P.perdu & 1 << q.i)); if (q) prendre7(q); } }
}
/** taper sur les mains : la vitesse du bout de la barre compte, dans le repère de l'appareil */
function frapper(h, dt) {
  const o = C.ou, q = o?.h; if (!q || dt <= 0 || !C.mp) return; const L = .43; vA.copy(AX).multiplyScalar(L).applyQuaternion(q.q).add(q.ext); vC.copy(q.ext); const bout = h.worldToLocal(vA.clone()), man = h.worldToLocal(vC.clone()), v = o.n++ ? bout.distanceTo(o.b) / Math.max(dt, .004) : 0; o.vit = Math.max(v, (o.vit || 0) * Math.exp(-dt * 14)); const av0 = o.b.clone(), am = o.a.clone(); o.b.copy(bout); o.a.copy(man); if (temps < C.coT || o.n < 3) return;
  if (xr()) { if (v < 1.5) return; } else if (!q.tir) return;
  for (let i = 0; i < 2; i++) { const p = h.worldToLocal(C.mp[i].clone()); let ok = 0; if (xr()) { /* le bout balaie : on regarde aussi entre les deux images */ for (let k = 0; k <= 4 && !ok; k++) { const a = am.clone().lerp(man, k / 4), b = av0.clone().lerp(bout, k / 4), e = b.clone().sub(a), u = clamp(p.clone().sub(a).dot(e) / e.lengthSq(), .25, 1); ok = a.addScaledVector(e, u).distanceTo(p) < .17; } } else { const e = V().subVectors(C.mp[i], P.tete.p), l = e.length(); ok = e.divideScalar(l).dot(V(0, 0, -1).applyQuaternion(P.tete.q)) > .90; }
    if (!ok) continue; C.coT = temps + (xr() ? .32 : .5); vibrer(q, 1, 110); versHote({ k: 'xcoup', h: i, f: rd(xr() ? clamp(v / 4, .5, 1.5) : 1) }); return; }
}
export const CHUTE = C;
