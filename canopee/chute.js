// Hard Monkey — ouverture du chapitre 7 : la colonne argentée, les instruments qui meurent, DARKMONKEY accroché au patin, et la chute
import * as T from './lib/three.module.js';
import * as Son from './son.js';
import { N, hote as versHote } from './reseau.js';
import { AUBE, TEX } from './monde.js';
import { gor, noir } from './chasse.js';
import { installerPilote, majPilote, piloteDit } from './pilote.js';
import { P, G, H, S, OPT, autres, temps, nb, emettre, message, choc, vibrer, objectifSet, Rendu, fumee, phase, helico_, tournerVue, monde, jauge } from './jeu.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), clamp = T.MathUtils.clamp, al = (a, b) => a + (b - a) * Math.random(), pas = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, xr = () => Rendu.xr.isPresenting, UN = V(1, 1, 1);
const R0 = 15.5, C = { on: 0, dit: {}, coups: 0, mains: [0, 0], fl: [0, 0], l: 0, t2: 0, col: null, gT: 0, env: 0, th: 0, tour: 0, coT: 0, bou: null, noirci: 0, al: null };
const besoin = () => 4 + 2 * Math.min(3, nb() - 1);
const BRUIT = 'float h_(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h_(i),h_(i+vec2(1,0)),f.x),mix(h_(i+vec2(0,1)),h_(i+vec2(1,1)),f.x),f.y);}';
function colonne() { const u = { uT: { value: 0 }, k: { value: 0 } }, m = new T.Mesh(new T.CylinderGeometry(2.3, 2.6, 120, 28, 1, true).translate(0, 60, 0), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, blending: T.AdditiveBlending, uniforms: u, vertexShader: 'varying vec2 u;varying float r;uniform float k;void main(){u=uv;vec3 p=position;p.y*=k;p.xz*=.15+.85*k;vec4 v=modelViewMatrix*vec4(p,1.);r=abs(dot(normalize(normalMatrix*normal),normalize(-v.xyz)));gl_Position=projectionMatrix*v;}', fragmentShader: `varying vec2 u;varying float r;uniform float uT,k;${BRUIT}void main(){float b=n_(vec2(u.x*11.,u.y*34.-uT*3.4))*.6+n_(vec2(u.x*27.,u.y*80.-uT*7.))*.4;gl_FragColor=vec4(vec3(.66,.78,.96)*pow(r,1.3)*(.25+1.1*b)*k*1.25,1.);}` })); m.frustumCulled = false; m.renderOrder = 8; const h = new T.Sprite(new T.SpriteMaterial({ map: TEX.halo, color: '#a8c4f0', transparent: true, depthWrite: false, blending: T.AdditiveBlending })); h.scale.setScalar(16); m.add(h); m.u = u; m.h = h; m.visible = false; S.add(m); return m; }
/** la scène commence, chacun à sa place dans la cabine */
export function ouvrirChute() {
  Object.assign(C, { on: 1, dit: {}, coups: 0, mains: [0, 0], fl: [0, 0], l: 0, t2: 0, gT: 0, th: 2.2, tour: 0, coT: 0, noirci: 0 }); C.col ||= colonne(); C.col.visible = true; C.col.u.k.value = 0; C.col.position.set(0, monde.sommet - 1.6, monde.TZ); AUBE.value = 1; C.bou ||= new Son.Bouche({ vol: 1.5 }); C.bou.charger('lea').catch(() => { }); const h = helico_(); h.visible = true; installerPilote(h); piloteDit(C.bou); if (!C.al) { C.al = new T.Sprite(new T.SpriteMaterial({ map: TEX.halo, color: '#ff2a1a', transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 })); C.al.position.set(0, .72, 1.5); C.al.scale.setScalar(.9); h.add(C.al); } C.al.material.opacity = 0; placer(h, 0); C.cap = h.rotation.y; tournerVue(h.rotation.y + Math.PI / 2, 1); objectifSet('Rentrer à la maison');
}
function placer(h, roulis) { const t = C.th; h.position.set(R0 * Math.sin(t), monde.sommet + 13.5, monde.TZ + R0 * Math.cos(t)); h.rotation.set(0, Math.atan2(Math.cos(t), -Math.sin(t)), roulis, 'YXZ'); }
const dire = (k, t) => { if (C.dit[k]) return; C.dit[k] = 1; const d = C.bou.dire(k, null), s = C.bou.texte(k); if (s) message(`LÉA : « ${s} »`, Math.max(2.6, d + .8)); };
/** bord de la porte droite où il s'agrippe, dans le repère de l'appareil */
const PRISES = [V(.84, -.74, .40), V(.84, -.74, -.40)], main = (h, i, o = V()) => o.copy(PRISES[i]).applyMatrix4(h.matrixWorld);
export const finChute = () => { if (!C.on) return; C.on = 0; const h = helico_(); h.visible = false; h.rotation.set(0, 0, 0); C.col.visible = false; C.al.material.opacity = 0; gor(9).cacher(); AUBE.value = 0; C.bou.taire(); piloteDit(null); jauge(0); };
export const partir = () => phase('chasse', { jeu: 'recit', niveau: 'epave', cp: 0 });
export function msgChute(m, de) {
  if (m.k === 'xcoup') { if (N.hote && G.ph === 'chute' && !C.l && C.dit.ch4) { C.coups++; emettre({ k: 'xcoup2', n: C.coups, h: m.h, f: C.coups >= besoin() ? 1 : 0 }); } return true; }
  if (m.k === 'xcoup2') { if (G.ph !== 'chute') return true; const h = helico_(), p = main(h, m.h); C.coups = m.n; C.fl[m.h] = 1; Son.jouer('os', p); Son.jouer(m.n % 2 ? 'rug' : 'gron', p); choc(.18); if (m.f) lacher_(); return true; }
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
  if (!C.l) { roulis -= .15 * la * (1 + .15 * Math.sin(temps * 3)); placer(h, roulis); if (N.hote && t > 44) { emettre({ k: 'xcoup2', n: besoin(), h: 0, f: 1 }); } }
  else {
    C.t2 += dt; const u = C.t2; if (u > .9) dire('ch6'); if (u > 5.2) dire('ch7'); const w = 1.25 * pas(.8, 2.6, u); C.tour += w * dt; roulis = -.15 * (1 - pas(0, .5, u)) + .20 * pas(1, 2.4, u) * Math.sin(u * 2.3); placer(h, roulis); h.position.y -= 3.4 * pas(3.2, 7, u) * Math.max(0, u - 3.2); h.rotation.y += C.tour; if (Math.random() < dt * 5) Son.jouer('tole', h.position); if (Math.random() < dt * 8) H.forEach(q => vibrer(q, .6, 90)); if (Math.random() < dt * 14) fumee(V(al(-.6, .6), 1.2, -2).applyMatrix4(h.matrixWorld), 1, '#1a1a1a', .4, 1.6, 1.2, .6, .6);
    if (u > 7.4 && !C.noirci) { C.noirci = 1; noir('', '', 0, 40); choc(1); H.forEach(q => vibrer(q, 1, 900)); for (const [n, d] of [['tole', 0], ['boum', 60], ['verre', 160], ['tronc', 260], ['bois', 420], ['tole', 640], ['chute', 900]]) setTimeout(() => Son.jouer(n, P.tete.p.clone().add(V(al(-2, 2), 0, al(-2, 2)))), d); } if (N.hote && u > 9.2 && G.ph === 'chute') partir();
  }
  { let d = h.rotation.y - C.cap; d = Math.atan2(Math.sin(d), Math.cos(d)); C.cap = h.rotation.y; tournerVue(d); } /* la vue tourne avec la cabine */
  h.updateMatrixWorld(true); h.tourner(dt * (panne ? .72 : 1), temps); majPilote(dt, temps, { cible: P.tete.p, danger: C.l ? 1 : panne ? .7 : .15 });
  /* lui : pendu sous la porte droite, la tête qui dépasse du plancher */
  const g = gor(9); if (la > 0 && !(C.l && C.t2 > .55)) { const chu = C.l ? pas(0, .55, C.t2) * 3 : (1 - la) * 1.6, ax = V(1, 0, 0).transformDirection(h.matrixWorld), haut = V(0, 1, 0), av = ax.clone().negate(); for (let i = 0; i < 2; i++) C.fl[i] = Math.max(0, C.fl[i] - dt * 1.5); const c = V(1.78, -1.02 + .05 * Math.sin(temps * 2.4) + .16 * (C.coups ? -Math.min(1, C.coups / besoin()) : 0), 0).applyMatrix4(h.matrixWorld); c.y -= chu; const ms = [0, 1].map(i => { const p = main(h, i); p.y -= chu + .05 * C.fl[i]; p.addScaledVector(ax, .16 * Math.sin(C.fl[i] * Math.PI)); const q = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(V(), av.clone().setY(-.25), haut)); return { p, q }; }); g.gueule = .55 + .4 * Math.abs(Math.sin(temps * 5)); g.poser(c, haut, av, dt, { mains: ms, serre: [1 - C.fl[0], 1 - C.fl[1]], sonde: null, regard: P.tete.p, penche: .12 }); g.eclairer(new T.Color(.05, .055, .07)); if ((C.env -= dt) < 0) { C.env = al(1.6, 3); Son.jouer(Math.random() < .5 ? 'souf' : 'gron', g.tetePos); } } else g.cacher();
  if (C.dit.ch4 && !C.l) { frapper(h, dt); objectifSet(`Tape-lui sur les doigts : ${Math.min(C.coups, besoin())}/${besoin()}`); } else if (C.l) objectifSet('On tombe !');
}
/** taper sur les doigts : au poing dans le casque, d'un clic à l'écran */
function frapper(h, dt) {
  if (temps < C.coT) return; for (const q of H) { const v = q.pV ? q.p.distanceTo(q.pV) / Math.max(dt, .004) : 0; (q.pV ||= V()).copy(q.p); if (xr()) { if (v < .9) continue; } else if (!(q.i && q.tir)) continue; for (let i = 0; i < 2; i++) { const p = main(h, i); if (xr()) { if (q.p.distanceTo(p) > .27) continue; } else { const e = V().subVectors(p, P.tete.p), L = e.length(); if (e.divideScalar(L).dot(V(0, 0, -1).applyQuaternion(P.tete.q)) < .90) continue; } C.coT = temps + .38; vibrer(q, 1, 90); versHote({ k: 'xcoup', h: i }); return; } }
}
export const CHUTE = C;
