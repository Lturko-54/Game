// Hard Monkey — le monstre qu'un joueur incarne : un singe monstre. Ses cris, et son atout : liane, décharge ou vitesse
import * as T from './lib/three.module.js';
import * as Son from './son.js';
import * as bots from './bots.js';
import { N, hote } from './reseau.js';
import { rayon, appui } from './monde.js';
import { NIVEAUX } from './niveau.js';
import { Lianes, Eclairs } from './monstres.js';
import { VARIANTES, figerSinge } from './persos.js';
import { figerTete } from './tetes.js';
import { SKINS, singeDe } from './skins.js';
import { visiere } from './zombis.js';
import { P, G, H, S, OPT, autres, temps, emettre, message, memeLieu, choc, vibrer, lacher, Rendu, cam, moi, formeDe, horde } from './jeu.js';
import { estMonstre, enChasse, PR, libreProie } from './chasse.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), a0 = V(), b0 = V(), d0 = V(), al = (a, b) => a + (b - a) * Math.random(), rd = x => Math.round(x * 100) / 100, xr = () => Rendu.xr.isPresenting, m4 = new T.Matrix4();
/** portée en mètres, repos en secondes ; rate : repos quand la liane n'a rien attrapé ; charge : le temps qu'il lui faut avant de foudroyer */
export const POUVOIR = {
  gorille: { n: 'Écholocalisation', t: 'Son cri montre tout le monde à travers les murs. Lui aussi.', v: ['Il voit les proies à travers', 'les murs, 3 s. Elles aussi', 'le voient. Une par minute.'], repos: 60, duree: 3 },
  ecorche: { n: 'Liane', t: 'Ses lianes attrapent de loin.', v: ['Elle attrape à 10 m', 'et tire la proie à toi.', 'Une par minute.'], portee: 10, repos: 60, rate: 60 },
  traqueuse: { n: 'Vitesse', t: 'Elle fonce, plus vite que tous, pendant 8 secondes.', v: ['Un tiers plus vite que tous', 'les autres, pendant 8 s.', 'Une fois par minute.'], repos: 60, duree: 8 },
  recousu: { n: 'Décharge', t: 'Il électrocute tout ce qu\'il voit.', v: ['Tout ce qui est devant', 'lui, à 7 m, est sonné.', 'Une par minute.'], portee: 7, repos: 60, charge: .9 }
};
const VOIX = { gorille: { cri: 'rug', souf: ['gron', 'souf', 'souf'] }, ecorche: { cri: 'ecri', souf: ['erale', 'gronm', 'erale'] }, traqueuse: { cri: 'tcri', souf: ['croa', 'sanglot', 'essouf'] }, recousu: { cri: 'rcri', souf: ['gronf', 'souf', 'gronf'] } };
export const nomForme = id => SKINS[singeDe(formeDe(id))].n, criDe = id => VOIX[formeDe(id)].cri, CRI = m => VOIX[m].cri;
/** à charger avant la partie : chaque joueur peut devenir monstre */
export function chargerFormes() { const l = new Set([OPT.mon, ...[...autres.values()].map(a => a.mon || 'gorille')]); for (const m of l) horde.peint(SKINS[singeDe(m)]); }
/* ---------- où il est, vu par chacun ---------- */
const corps = id => id === N.moi ? moi : autres.get(id)?.s, tete = id => id === N.moi ? P.tete : autres.get(id)?.tete, main = (id, i) => id === N.moi ? H[i].ext : autres.get(id)?.mains[i].p;
/** un point de son torse, donné debout au repos */
const surTorse = (id, x, y, z) => { const s = corps(id); return s?.M ? V(x, y, z).applyMatrix4(m4.multiplyMatrices(s.M[1], VARIANTES[5].inv[1])) : V(); };
const vu = (a, b) => { const d = d0.subVectors(b, a), L = d.length(); return L < .3 || rayon(a, d.divideScalar(L), L) > L - .35; };
/* ---------- moi, le monstre ---------- */
let pret = 0, charge = 0, rapide = 0; const FX = { li: new Map(), ec: new Map() }, REP = {}, TIRE = new Map(); let ECL = null; const LI = new Map();
export const oublierPouvoirs = () => { pret = charge = rapide = 0; ECHO.t = -99; if (ECHO.m) ECHO.m.visible = ECHO.sol.visible = false; FX.li.clear(); FX.ec.clear(); TIRE.clear(); for (const k in REP) delete REP[k]; for (const l of LI.values()) l.cacher(); ECL?.cacher(); };
/** une ligne pour le poignet et pour l'écran */
export function etatPouvoir(court) { const k = POUVOIR[OPT.mon], r = Math.ceil(pret - temps); return charge ? 'CHARGE…' : rapide > temps ? `À FOND : ${Math.ceil(rapide - temps)} s` : temps - ECHO.t < 3 && ECHO.moi ? 'TU LES VOIS' : r > 0 ? `${k.n} dans ${r} s` : court ? `${k.n} prête` : ({ ecorche: 'lancer une liane', recousu: 'décharge électrique', gorille: 'écholocalisation', traqueuse: 'foncer' })[OPT.mon]; }
/** la jauge du bras gauche : 0 vide, 1 prêt */
export const jaugePouvoir = () => Math.max(0, Math.min(1, 1 - (pret - temps) / POUVOIR[OPT.mon].repos));
/** MORDÉLIA fonce */
export const fonce = () => rapide > temps;
/** une phrase au départ, pour celui qui a un atout */
export const aideAtout = () => ({ ecorche: xr() ? ' De loin, la gâchette lance une liane.' : ' De loin, le clic lance une liane.', recousu: xr() ? ' La gâchette, dans le vide, électrocute ceux qui sont devant toi.' : ' Le clic, dans le vide, électrocute ceux qui sont devant toi.', traqueuse: xr() ? ' La gâchette, dans le vide, te fait foncer 8 secondes.' : ' Le clic, dans le vide, te fait foncer 8 secondes.', gorille: xr() ? ' La gâchette, dans le vide : tu vois tout le monde à travers les murs, et eux te voient.' : ' Le clic, dans le vide : tu vois tout le monde à travers les murs, et eux te voient.' })[OPT.mon] || '';
export const pouvoirPret = () => !charge && temps >= pret;
/** gâchette ou clic, sans personne à portée de main */
export function pouvoir(h) {
  const k = POUVOIR[OPT.mon]; if (charge) return false; if (temps < pret) { if (pret - temps > .6) { vibrer(h, .15, 30); message(`${k.n} : encore ${Math.ceil(pret - temps)} s`, .8); } return false; }
  if (!k.portee) { /* quelqu'un est presque dans ses mains : c'est une prise manquée, l'atout n'est pas gaspillé */ for (const a of autres.values()) if (libreProie(a.id) && a.tete.p.distanceTo(P.tete.p) < 2.4) return false; pret = temps + k.repos; H.forEach(q => vibrer(q, .8, 300)); if (OPT.mon === 'traqueuse') { rapide = temps + k.duree; Son.jouer('tcri', P.tete.p); message('FONCE !', 1.2); } else hote({ k: 'cecho' }); return true; }
  const X = xr(), o = X ? h.ext.clone() : P.tete.p.clone(), d = V(0, X ? -.12 : 0, -1).applyQuaternion(X ? h.q : P.tete.q).normalize();
  if (OPT.mon === 'recousu') { charge = temps + k.charge; pret = temps + k.repos; hote({ k: 'ccharge' }); H.forEach(q => vibrer(q, .4, 850)); return true; }
  /* la proie la plus proche de l'axe, visible, à portée */
  let b = null, m = .26; for (const a of autres.values()) if (libreProie(a.id)) { const c = a0.copy(a.tete.p).setY(a.tete.p.y - .15), v = b0.subVectors(c, o), L = v.length(); if (L > k.portee || L < .5) continue; const w = Math.acos(Math.max(-1, Math.min(1, v.divideScalar(L).dot(d)))) - Math.atan(.32 / L); if (w < m && (vu(P.tete.p, a.tete.p.clone()) || vu(P.tete.p, c.clone()))) { m = w; b = a; } }
  const L = Math.min(k.portee, rayon(o, d, k.portee)), q = b ? b.tete.p : o.clone().addScaledVector(d, L); pret = temps + (b ? k.repos : k.rate); hote({ k: 'cliane', a: b ? b.id : -1, m: X ? h.i : 0, q: q.toArray().map(rd) }); vibrer(h, .8, 120); return true;
}
/** à chaque image, quand je suis monstre */
export function majPouvoir() { if (charge && temps > charge) { charge = 0; const d = V(0, 0, -1).applyQuaternion(P.tete.q); hote({ k: 'cfoudre', d: [rd(d.x), rd(d.z)] }); H.forEach(q => vibrer(q, 1, 400)); choc(.35); } }
/* ---------- les messages ; l'hôte vérifie, chacun voit ---------- */
export function msgIncarne(m, de) {
  const C = G.ch; switch (m.k) {
    case 'cecho': { if (N.hote && !m.id) { if (C.e === 'jeu' && C.m.includes(de) && formeDe(de) === 'gorille' && !((REP[de] || 0) > temps)) { REP[de] = temps + 58; emettre({ k: 'cecho', id: de + 1 }); } return true; } if (!m.id) return true; const id = m.id - 1, p = tete(id)?.p; if (p) Son.jouer('rug', p); Son.jouer('sonar', null); if (P.zone !== C.niveau) return true;
      if (id === N.moi) { const l = [...autres.keys()].filter(libreProie); figer(l, 1, id); message(l.length ? `${l.length} proie${l.length > 1 ? 's' : ''} en vue. Elles te voient aussi !` : 'Personne', 2.5); } else if (!estMonstre(N.moi)) { figer([id], 0, id); if (!P.dehors) { message('DARKMONKEY t\'a repéré. Tu le vois aussi !', 2.5); H.forEach(h => vibrer(h, .7, 250)); } } return true; }
    case 'cliane': { if (!N.hote || C.e !== 'jeu' || !C.m.includes(de) || formeDe(de) !== 'ecorche' || (REP[de] || 0) > temps || PR[de]) return true; const p = tete(de)?.p, bon = m.a >= 0 && libreProie(m.a) && p && tete(m.a) && p.distanceTo(tete(m.a).p) < POUVOIR.ecorche.portee + 1.5; REP[de] = temps + 58; emettre({ k: 'cliar', id: de, a: bon ? m.a : -1, m: m.m ? 1 : 0, q: m.q });
      if (bon) TIRE.set(de, { a: m.a, m: m.m ? 1 : 0, t: temps }); return true; }
    case 'cliar': { FX.li.set(m.id, { a: m.a, m: m.m, q: V(...m.q), t: temps }); if (m.a >= 0) bots.liane(m.a, m.id); const p = tete(m.id)?.p; if (p) { Son.jouer('fouet', p); Son.jouer('liane', p); } if (m.a === N.moi) { P.liane = { id: m.id, t: temps }; Son.jouer('mal'); message('SES LIANES TE TIRENT !', 1.6); H.forEach(h => { h.prise = null; vibrer(h, 1, 700); }); choc(.35); } else if (m.id === N.moi && m.a >= 0) message(xr() ? 'ATTRAPÉ ! Serre la main pour le garder' : 'Attrapé de loin !', 1.8); return true; }
    case 'ccharge': { if (N.hote && !m.id) { if (C.e === 'jeu' && C.m.includes(de) && formeDe(de) === 'recousu') emettre({ k: 'ccharge', id: de + 1 }); return true; } if (!m.id) return true; const id = m.id - 1, p = tete(id)?.p; FX.ec.set(id, { c: temps, t: 0, ids: [] }); if (p) { Son.jouer('charge', p); if (id !== N.moi && !estMonstre(N.moi) && p.distanceTo(P.tete.p) < 12) message(`${nomForme(id)} SE CHARGE : CACHE-TOI !`, 1.4); } return true; }
    case 'cfoudre': { if (!N.hote || C.e !== 'jeu' || !C.m.includes(de) || formeDe(de) !== 'recousu' || (REP[de] || 0) > temps) return true; REP[de] = temps + 58; const o = tete(de)?.p; if (!o) return true; const l = [N.moi, ...autres.keys()].filter(i => { if (!libreProie(i)) return false; const p = tete(i).p, v = V().subVectors(p, o), L = v.length(); if (L > POUVOIR.recousu.portee) return false; v.setY(0).normalize(); return v.x * m.d[0] + v.z * m.d[1] > .25 && (vu(o.clone(), p.clone()) || vu(o.clone(), p.clone().setY(p.y - .3))); }); emettre({ k: 'cfoud', id: de, ids: l }); return true; }
    case 'cfoud': { bots.choc(m.ids); const f = FX.ec.get(m.id) || {}; FX.ec.set(m.id, { ...f, c: 0, t: temps, ids: m.ids }); const p = tete(m.id)?.p; if (p) { Son.jouer('foudre', p); choc(Math.max(0, Math.min(.5, .6 - p.distanceTo(P.tete.p) * .05))); }
      if (m.ids.includes(N.moi) && !P.tenu) { P.chocT = temps + 3.2; if (P.lampe) P.lampe = 0; H.forEach(h => { if (h.objet) lacher(h, 1); h.prise = null; vibrer(h, 1, 900); }); visiere(.25); Son.jouer('mal'); message('ÉLECTROCUTÉ : tu te traînes pendant 3 s', 3); } else if (m.id === N.moi) message(m.ids.length ? `${m.ids.length > 1 ? m.ids.length + ' proies électrocutées' : 'Électrocuté'} : fonce !` : 'Personne à portée', 2); return true; }
  } return false;
}
/** une liane me tient : elle me tire vers lui */
export function tirerParLiane() { const l = P.liane; if (!l) return; const p = tete(l.id)?.p; if (!p || temps - l.t > 1.5 || P.tenu || P.mortCh || P.dehors) { P.liane = null; return; } if (temps - l.t < .16) return; const d = a0.subVectors(p, P.tete.p), L = d.length(); if (L > 1.25) P.vel.lerp(d.setLength(Math.min(11, 3 + L * 2.2)), .35); else P.vel.multiplyScalar(.6); }
/** l'hôte : la proie est arrivée contre lui (ou presque, si quelque chose l'a bloquée) : elle est ligotée */
function ligoter() { const C = G.ch; for (const [de, l] of TIRE) { const p = tete(de)?.p, q = tete(l.a)?.p, te = temps - l.t; if (!p || !q || C.e !== 'jeu' || !C.m.includes(de) || PR[de] || !libreProie(l.a) || te > 1.9) { TIRE.delete(de); continue; } const L = p.distanceTo(q); if (te > .3 && L < 1.8 || te > 1.4 && L < 4) { TIRE.delete(de); emettre({ k: 'csai', a: l.a, par: de, m: l.m, li: 1 }); } } }
/* ---------- l'écholocalisation : des silhouettes figées à l'instant du cri, vues à travers les murs, qui s'effacent en trois secondes ---------- */
const ECHO = { t: -99, moi: 0, m: null };
function figer(ids, moi_, de) {
  if (!ECHO.m) { ECHO.m = new T.Group(); ECHO.mat = new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, fog: false, side: T.FrontSide, blending: T.CustomBlending, blendEquation: T.MaxEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor, uniforms: { t: { value: 0 }, v: { value: 22 }, o: { value: V() }, c: { value: new T.Color() } }, vertexShader: 'varying vec3 w,n;void main(){w=position;n=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 w,n;uniform float t,v;uniform vec3 o,c;void main(){float d=distance(w,o),e=t-d/v;if(e<0.)discard;
/* le contour surtout ; le corps n'est qu'une ombre traversée par les échos */float f=1.-abs(dot(normalize(n),normalize(cameraPosition-w)));float bord=smoothstep(.45,.95,f),front=exp(-e*7.),ec=pow(.5+.5*sin((d-t*1.6)*42.),6.)*exp(-e*1.1),vie=pow(max(0.,1.-t/3.),1.4);float k=(.05+.62*bord+.30*ec+.75*front*(.35+bord))*vie;gl_FragColor=vec4(c*k,1.);
#include <colorspace_fragment>
}` });
    /* l'onde qui court au sol, depuis celui qui a crié */ ECHO.sol = new T.Mesh(new T.PlaneGeometry(90, 90).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { t: ECHO.mat.uniforms.t, v: ECHO.mat.uniforms.v, c: ECHO.mat.uniforms.c }, vertexShader: 'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 p;uniform float t,v;uniform vec3 c;void main(){float d=length(p),k=0.;for(int i=0;i<3;i++){float r=(t-float(i)*.16)*v,q=r-d;if(r>0.)k+=(exp(-abs(q)*9.)+.30*step(0.,q)*exp(-q*1.1))*(1.-float(i)*.3);}k*=.30*exp(-d*.055)*smoothstep(45.,30.,d);gl_FragColor=vec4(c*k,1.);
#include <colorspace_fragment>
}` })); ECHO.sol.frustumCulled = false; ECHO.sol.renderOrder = 3; ECHO.sol.visible = false; S.add(ECHO.sol); S.add(ECHO.m); }
  for (const m of [...ECHO.m.children]) { m.geometry.dispose(); m.removeFromParent(); }
  for (const id of ids) { const s = corps(id), sk = SKINS[s?.skin]; if (sk?.mon) horde.tetes?.poser(s, sk.mon); for (const g of [figerSinge(s), sk?.mon ? figerTete(s) : null]) if (g) { g.computeVertexNormals(); const m = new T.Mesh(g, ECHO.mat); m.frustumCulled = false; m.renderOrder = 46; ECHO.m.add(m); } }
  ECHO.t = temps; ECHO.moi = moi_; { const p = (tete(de)?.p || P.tete.p).clone(), u = ECHO.mat.uniforms; let L = 0; for (const i of ids) L = Math.max(L, tete(i)?.p.distanceTo(p) || 0); u.v.value = Math.max(16, L / .9); u.o.value.copy(p); u.c.value.set(...(moi_ ? [.42, .66, .72] : [.62, .20, .14])); u.t.value = 0; ECHO.sol.position.set(p.x, appui(p.x, p.y, p.z) + .03, p.z); }
}
function majEcho() { if (!ECHO.m) return; const e = temps - ECHO.t, on = e < 3; ECHO.m.visible = on && ECHO.m.children.length > 0; ECHO.sol.visible = on; ECHO.mat.uniforms.t.value = e; }
/* ---------- ce qu'on voit et ce qu'on entend ---------- */
function lianeDe(id) { let l = LI.get(id); if (!l) LI.set(id, l = new Lianes(S)); return l; }
/** les autres monstres soufflent, les lianes fouettent, la foudre court entre les bobines */
export function dessinerIncarne(dt) {
  const C = G.ch; majEcho(); if (N.hote && TIRE.size) ligoter(); if (C.e === 'jeu') tirerParLiane(); let ec = 0;
  for (const i of C.m) {
    const s = corps(i), a = autres.get(i), t = tete(i); if (!t || i !== N.moi && (!a || a.absent || !memeLieu(a.zone))) { LI.get(i)?.cacher(); continue; }
    if (a) { const d = t.p.distanceTo(P.tete.p); if (!estMonstre(N.moi)) G.peur = Math.max(G.peur, Math.max(0, Math.min(1, 1.35 - d / 10))); if ((a.soT = (a.soT || 1) - dt) < 0) { a.soT = al(2.6, 5); const l = VOIX[formeDe(i)].souf; Son.jouer(l[Math.random() * l.length | 0], t.p); } }
    const l = FX.li.get(i); if (l) { const te = temps - l.t, bout = l.a >= 0 ? tete(l.a)?.p : null, o = main(i, l.m), fin = l.a >= 0 ? Object.values(PR).some(p => p.a === l.a) ? 0 : 1.5 : .62; if (te > fin || !o) { FX.li.delete(i); LI.get(i)?.cacher(); } else { const but = (bout || l.q).clone(); if (bout) but.y -= .18; const L = o.distanceTo(but), k = l.a >= 0 ? Math.min(1, te * 26 / L) : te < .34 ? Math.min(1, te * 30 / L) : Math.max(0, 1 - (te - .34) / .28), b = o.clone().lerp(but, k), f = lianeDe(i), n = NIVEAUX[P.zone], li = n?.lumiere ? n.lumiere(o.x, o.z) : { r: .5, g: .5, b: .5 }; f.U.uAmb.value.set(li.r, li.g, li.b).multiplyScalar(.9).addScalar(.03); f.U.uC.value[0].set(li.r, li.g, li.b).multiplyScalar(1.1); f.tendre([o.clone(), surTorse(i, .12, 1.45, -.10), surTorse(i, -.12, 1.45, -.10), surTorse(i, .16, 1.34, -.12), surTorse(i, -.16, 1.34, -.12)], b, temps, l.a >= 0 && k >= 1 ? .04 : .08, null); } }
    if (formeDe(i) === 'recousu' && s) {
      if (!ECL) ECL = new Eclairs(S); if (!ec) { ECL.debut(cam.getWorldPosition(a0).clone()); ec = 1; } const f = FX.ec.get(i), c = f?.c ? Math.min(1, (temps - f.c) / .9) : 0, A = surTorse(i, .241, 1.606, -.188), B = surTorse(i, -.241, 1.606, -.188); if (i !== N.moi || c || f?.t) {
        if (c > .1 || Math.random() < .22) ECL.arc(A, B, .05 + .05 * c, .010 + .008 * c); if (c > .2) for (let j = 0; j < 1 + 4 * c; j++) { const w = Math.random() * 6.28, r = .4 + .9 * Math.random(), x = t.p.x + Math.cos(w) * r, z = t.p.z + Math.sin(w) * r; ECL.arc(j % 2 ? A : B, V(x, appui(x, t.p.y, z) + .02, z), .14, .013); }
        if (f?.t && temps - f.t < .5) { for (const q of f.ids) { const p = tete(q)?.p; if (p) { const e = p.clone().setY(p.y - .25); ECL.arc(A, e, .22, .028); ECL.arc(B, e, .22, .028); } } for (let j = 0; j < 5; j++) { const w = Math.random() * 6.28, r = 1.5 + 4 * Math.random(), x = t.p.x + Math.cos(w) * r, z = t.p.z + Math.sin(w) * r; ECL.arc(j % 2 ? A : B, V(x, appui(x, t.p.y, z) + .05, z), .3, .022); } } else if (f?.t) FX.ec.delete(i); if (f?.c && temps - f.c > 2) FX.ec.delete(i);
      }
    }
  }
  for (const [i, l] of LI) if (!C.m.includes(i)) l.cacher(); if (ec) ECL.fin(1.2); else ECL?.cacher();
}

/** pour les essais : [formes visibles, secondes avant le prochain atout] */
export const echoVu = () => [ECHO.m?.visible ? ECHO.m.children.length : 0, Math.ceil(pret - temps)];
