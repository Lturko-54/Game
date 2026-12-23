// Silverdread — ce qui arrive sans prévenir : pannes, coups aux portes, télé qui s'allume, choses qui tombent
import * as T from './lib/three.module.js';
import * as Son from './son.js';
import { panne, NIVEAUX } from './niveau.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), al = (a, b) => a + (b - a) * Math.random(), rd = x => Math.round(x * 100) / 100, pif = l => l[Math.random() * l.length | 0];
/** ce que l'hôte retient : prochain événement, nuit (0 à 1), cloche qui couvre les bruits */
export const EV = { t: 30, der: '', nuit: 0, sourd: 0, n: 0 };
const FILE = [], ECR = []; let t0 = 0;
/* poids de chaque événement selon le lieu */
const POIDS = { couloirs: { porte: 3, tele: 2, chute: 2, noir: 2, passe: 3, musique: 2, souffle: 2 }, ecole: { cloche: 2, claque: 3, chute: 2, passe: 1, souffle: 2, noir: 1 }, complexe: { noir: 3, arcs: 3, chute: 2, passe: 2, souffle: 2 }, arene: { branche: 3, souffle: 2 }, labo: { chute: 2, souffle: 2 } };
export function debutEvenements() { EV.t = al(22, 34); EV.der = ''; EV.nuit = 0; EV.sourd = 0; EV.n = 0; vider(); }
export function vider() { FILE.length = 0; for (const e of ECR) e.m.visible = false; panne(0, 0, 0, 0); EV.nuit = 0; }
/** hôte : tire un événement au sort. o : { niveau, pts, J (joueurs en jeu), envoyer, entendre, sol (point au sol près de…) } */
export function tirerEvenement(dt, o) {
  EV.nuit = Math.max(0, EV.nuit - dt); EV.sourd = Math.max(0, EV.sourd - dt); if ((EV.t -= dt) > 0 || !o.J.length) return;
  const P = POIDS[o.niveau] || {}, l = Object.keys(P).filter(k => k !== EV.der && (k !== 'tele' || o.pts.teles?.length) && (k !== 'porte' || o.pts.portes?.length) && (k !== 'musique' || o.pts.fete)); if (!l.length) { EV.t = 30; return; }
  let s = l.reduce((a, k) => a + P[k], 0) * Math.random(), y = l[0]; for (const k of l) if ((s -= P[k]) < 0) { y = k; break; } EV.der = y; EV.n++; EV.t = al(24, 44); lancer(y, o);
}
export function lancer(y, o) {
  const j = pif(o.J), m = { k: 'cevt', y }, pres = (L, r) => { const q = L.filter(p => Math.hypot(p[0] - j.p.x, p[2] - j.p.z) < r); return pif(q.length ? q : L); }, bruit = (p, r, dans = 0) => setTimeout(() => o.entendre({ p: V(...p), r }), dans * 1000);
  if (y === 'porte') { m.p = pres(o.pts.portes, 22); bruit(m.p, 10, 1.2); } else if (y === 'tele') { m.i = o.pts.teles.indexOf(pres(o.pts.teles, 30)); bruit(o.pts.teles[m.i], 12, .8); } else if (y === 'noir') { m.d = al(7, 11); EV.nuit = m.d; } else if (y === 'passe') { const a = al(0, 6.3); m.a = [rd(j.p.x + Math.cos(a) * 26), rd(j.p.z + Math.sin(a) * 26)]; m.b = [rd(j.p.x - Math.cos(a) * 24), rd(j.p.z - Math.sin(a) * 24)]; m.d = 9; } else if (y === 'souffle') m.id = j.id; else if (y === 'cloche') EV.sourd = 7; else if (y === 'musique') m.p = o.pts.fete;
  else { const p = o.sol(j.p, 8, 17); if (!p) return; m.p = p.map(rd); bruit(m.p, y === 'arcs' ? 8 : 13); }
  o.envoyer(m);
}
/** chez chacun : ce qu'on voit et ce qu'on entend. m : message ; q : { moi, tete, dir, vibrer, niveau, S, message } */
export function jouerEvenement(m, q) {
  const p = m.p && V(...m.p); switch (m.y) {
    case 'porte': Son.jouer('toc', p); setTimeout(() => Son.jouer('porte', p), 2600); break;
    case 'claque': Son.jouer('porte', p); break; case 'chute': Son.jouer(pif(['metal', 'caisse', 'verre']), p); setTimeout(() => Son.jouer('chute', p), 180); break; case 'branche': Son.jouer('bois', p); setTimeout(() => Son.jouer('chute', p), 500); break;
    case 'cloche': Son.jouer('cloche'); setTimeout(() => Son.jouer('cloche'), 2600); q.message('La cloche couvre tes bruits pendant 7 secondes', 3); break;
    case 'souffle': if (m.id === q.moi) { const d = q.dir.clone().multiplyScalar(-.55).add(V(al(-.25, .25), 0, 0)); Son.jouer(pif(['souf', 'renif', 'plainte']), q.tete.clone().add(d)); q.vibrer(); } break;
    case 'musique': Son.jouer('manege', p); break;
    case 'arcs': Son.jouer('bobine', p); FILE.push({ y: 'zone', t: 0, d: 3.4, p, r: 7 }); break;
    case 'noir': Son.jouer('coupure'); FILE.push({ y: 'noir', t: 0, d: m.d }); break;
    case 'passe': FILE.push({ y: 'passe', t: 0, d: m.d, a: m.a, b: m.b, s: 0 }); break;
    case 'tele': allumer(m.i, q); break;
  }
}
/* l'écran d'une télé : neige et halo */
function allumer(i, q) {
  const l = NIVEAUX[q.niveau]?.pts.teles?.[i]; if (!l) return; let e = ECR.find(e => !e.m.visible); if (!e) {
    const m = new T.Group(), sh = (f, w, h) => new T.Mesh(new T.PlaneGeometry(w, h), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: { value: 0 }, k: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float t,k;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}void main(){' + f + '\n#include <colorspace_fragment>\n}' }));
    const a = sh('float n=h(floor(u*vec2(96.,64.))+floor(t*24.)),b=.7+.3*sin(u.y*90.+t*30.);gl_FragColor=vec4(vec3(.72,.85,1.)*n*b*k,1.);', .30, .235), b = sh('float d=length(u-.5)*2.;float f=.75+.25*h(vec2(floor(t*18.),3.));gl_FragColor=vec4(vec3(.35,.5,.75)*pow(max(0.,1.-d),2.)*k*f*.55,1.);', 2.6, 2.2); b.position.z = .03; m.add(a, b); q.S.add(m); e = { m, a, b }; ECR.push(e);
  }
  e.m.visible = true; e.m.position.set(l[0], l[1], l[2]); e.m.rotation.set(0, l[3], 0); FILE.push({ y: 'tele', t: 0, d: 9, e, p: V(l[0], l[1], l[2]), s: 0 });
}
/** à chaque image, dans la chasse */
export function majEvenements(dt, q) {
  t0 += dt; let x = 0, z = 0, r = 0, k = 0; for (let i = FILE.length; i--;) {
    const f = FILE[i]; f.t += dt; const u = f.t / f.d; if (u >= 1) { if (f.y === 'tele') f.e.m.visible = false; if (f.y === 'noir') Son.jouer('retour'); FILE.splice(i, 1); continue; }
    if (f.y === 'noir') { r = 400; k = f.t < 1.1 ? Math.random() < .45 + .5 * f.t ? 1 : 0 : f.d - f.t < .7 ? Math.random() < .5 ? 1 : 0 : 1; x = q.tete.x; z = q.tete.z; } else if (f.y === 'zone' && !r) { r = f.r; x = f.p.x; z = f.p.z; k = Math.random() < .7 ? 1 : .2; }
    else if (f.y === 'passe' && r < 100) { r = 4.6; k = Math.min(1, u * 8, (1 - u) * 8) * (.88 + .12 * Math.sin(f.t * 43)); x = f.a[0] + (f.b[0] - f.a[0]) * u; z = f.a[1] + (f.b[1] - f.a[1]) * u; const p = V(x, 1.6, z), d = p.distanceTo(q.tete); if ((f.s -= dt) < 0) { f.s = .9; Son.jouer('gresil', p); } if (d < 5 && !f.v) { f.v = 1; Son.jouer('souf', p); q.vibrer(); } }
    else if (f.y === 'tele') { const a = Math.min(1, f.t * 4, (f.d - f.t) * 3) * (Math.random() < .04 ? .2 : 1); for (const m of [f.e.a, f.e.b]) { m.material.uniforms.t.value = t0; m.material.uniforms.k.value = a; } if ((f.s -= dt) < 0) { f.s = 1.4; Son.jouer('neige', f.p); } }
  } panne(x, z, r, k);
}
