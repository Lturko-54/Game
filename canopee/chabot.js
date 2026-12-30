// Hard Monkey — DARKMONKEY, le gorille aveugle : il ne voit rien, il écoute. L'hôte pense, chacun dessine.
import * as T from './lib/three.module.js';
import { distance, normale, rayon } from './monde.js';
import { nav, caseDe, centre, Route, droit, hasardPres } from './nav.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), clamp = T.MathUtils.clamp, al = (a, b) => a + (b - a) * Math.random();
/** réglages par difficulté : ouïe, vitesse de chasse, patience, temps avant d'arracher */
export const REGL = [{ ou: .88, ch: 4.1, en: 2.55, ro: 1.35, mem: 1.5, arr: 1.5, eff: 1.1, besoin: 0, vies: 3, fei: .4 }, { ou: 1, ch: 4.7, en: 2.8, ro: 1.55, mem: 2.4, arr: 1.15, eff: 1.8, besoin: 1, vies: 3, fei: .55 }, { ou: 1.28, ch: 5.6, en: 3.4, ro: 1.9, mem: 3.6, arr: .85, eff: 2.7, besoin: 2, vies: 2, fei: .7 }];
export const ETATS = ['absent', 'rode', 'ecoute', 'enquete', 'fouille', 'chasse', 'capture', 'sonne', 'tend', 'lance', 'fatigue', 'mange', 'fuit', 'offre', 'ouvre', 'branche', 'colle', 'meurt', 'main'];
export const B = { et: 'absent', t: 0, p: V(), u: V(0, 1, 0), f: V(0, 0, -1), v: 0, but: V(), l: [], i: 0, r: null, soup: 0, pr: null, vus: {}, imm: {}, R: REGL[0], colere: 0, regard: V(), clic: 0 };
let N = null; const a0 = V(), b0 = V(), c0 = V();
const etat = (e, o = {}) => { if (B.et !== e || o.re) { B.et = e; B.t = 0; B.ev?.({ e, ...o }); } };
export function naitre(zone, p, diff, ev) { N = nav(zone); B.fuit = 0; B.genre = 'gorille'; B.R = REGL[diff] || REGL[0]; B.ev = ev; B.soup = 0; B.l = []; B.r = null; B.pr = null; B.vus = {}; B.colere = 0; B.menace = 0; B.loin = 0; B.ecT = al(9, 14); B.fe = null; B.muet = 0; B.h = 0; B.feT = al(25, 40); B.jeT = al(35, 60); const k = caseDe(N, p); if (k >= 0) centre(N, k, B.p); B.u.set(0, 1, 0); B.dern = null; etat('rode', { re: 1 }); }
export const absent = () => { B.et = 'absent'; B.r = null; };
function aller_(p, cout) { const a = caseDe(N, B.p, 4), b = caseDe(N, p, 8); if (a < 0 || b < 0) return false; B.r = new Route(N, a, b, cout); B.but.copy(p); return true; }
/* ---------- ses ruses ---------- */
/** fin de la feinte ; rend 1 si on vient de tomber dans le piège */
export const finFeinte = () => { const r = B.fe && B.fe.ph > 0 ? 1 : 0; if (B.fe) { B.fe = null; B.muet = 0; B.feT = B.h + al(50, 80); } return r; };
/** il annonce qu'il s'en va, s'éloigne lourdement, se tait, puis revient sans un bruit là où il avait entendu quelqu'un */
function feinte(dt, viv) {
  const F = B.fe; F.t += dt; const fini = !B.r && B.i >= B.l.length;
  if (F.ph === 0) { if (!F.r) { let m = -1, q = null; for (let i = 0; i < 26; i++) { const k = hasardPres(N, B.p, 9, 20, .95); if (k < 0) continue; const c = centre(N, k); let n = 9; for (const j of viv) { const L = a0.subVectors(j.p, c).length(); n = Math.min(n, L - (rayon(c, a0.divideScalar(L || 1), L) > L - .8 ? 6 : 0)); } if (n > m) { m = n; q = c; } } if (!q || !aller_(q, [1, 1.5, 1.7])) { finFeinte(); return 0; } F.r = 1; } if (fini && F.t > 1 || F.t > 12) { F.ph = 1; F.t = 0; F.d = al(3.5, 6.5); B.muet = 1; B.l = []; B.r = null; } return B.R.ro * 1.7; }
  if (F.ph === 1) { if (F.t > F.d) { F.ph = 2; F.t = 0; const k = hasardPres(N, F.but, 1.9, 3.6, .95); aller_(k >= 0 ? centre(N, k) : F.but, [2.4, 1, .8]); } return 0; }
  if (fini && F.t > .6 || F.t > 18) { B.ecT = al(11, 19); finFeinte(); etat('ecoute', { retour: 1 }); return 0; } return B.R.ro * 1.3;
}
/** il lance quelque chose derrière toi pour te faire courir vers lui */
function appat(viv) { const l = viv.filter(j => { const d = j.p.distanceTo(B.p); return d > 5 && d < 18; }), j = l[Math.random() * l.length | 0]; if (!j) return; let m = -9, q = null; for (let i = 0; i < 16; i++) { const k = hasardPres(N, j.p, 5, 11, .95); if (k < 0) continue; const c = centre(N, k), v = c.distanceTo(B.p) - j.p.distanceTo(B.p); if (v > m) { m = v; q = c; } } if (q && m > 1) B.ev?.({ e: 'jet', q: [q.x, q.y, q.z].map(x => Math.round(x * 100) / 100) }); }
/** un bruit est arrivé à ses oreilles ? n = {p, r (portée en mètres), id, y (genre)} */
export function entendre(n) {
  if (B.et === 'absent' || B.et === 'capture' || B.et === 'sonne' || B.fuit || !N) return 0; let d = B.p.distanceTo(n.p); a0.subVectors(n.p, B.p); const L = a0.length(); if (L > 1.2 && rayon(B.p, a0.divideScalar(L), L) < L - .7) d *= 1.5; const R = n.r * B.R.ou * (B.et === 'ecoute' ? 1.25 : 1); if (d > R) return 0;
  const c = 1 - d / R, er = (1 - c) * 3.4 + .25, e = V(n.p.x + al(-er, er), n.p.y + al(-er, er) * .25, n.p.z + al(-er, er)), pri = n.pri ?? c * n.r; B.soup += c * .8 + .12; B.regard.copy(n.p); if (B.et === 'chasse') { if (n.id !== undefined || pri > 5) { B.dern = e; B.silence = 0; if (!B.r && (!B.lr || e.distanceTo(B.but) > 1)) aller_(e, [1, 1.1, 1.1]); } return c; }
  if ((B.soup > 1.05 || c > .58 && n.r > 5) && n.id !== undefined) { B.dern = e; B.silence = 0; B.chasses = (B.chasses || 0) + 1; aller_(e, [1, 1.1, 1.1]); etat('chasse', { ruse: finFeinte() }); return c; }
  if (B.et === 'enquete' && pri < (B.pri || 0) * .8) return c; B.pri = pri; B.dern = e; aller_(e, [1, 1.2, 1.2]); const ru = finFeinte(); if (B.et !== 'enquete') etat('enquete', { ruse: ru }); return c;
}
/** joueurs : [{id, p (tête), v (vitesse du mouvement le plus rapide), lib (peut être pris)}] */
export function penser(dt, J, saisir) {
  if (B.et === 'absent' || !N) return; B.t += dt; B.h = (B.h || 0) + dt; B.soup = Math.max(0, B.soup - dt * .11); const R = B.R, viv = J.filter(j => j.lib); let vit = 0;
  /* tension : jamais collé aux joueurs trop longtemps sans rien */
  const pres = viv.reduce((m, j) => Math.min(m, j.p.distanceTo(B.p)), 99); if (B.et !== 'chasse') B.menace += pres < 9 ? dt : -dt * .6; B.menace = clamp(B.menace, 0, 40); if (B.menace > 26) { B.loin = 16; B.menace = 0; B.et === 'rode' && (B.l = []); } B.loin = Math.max(0, B.loin - dt);
  if (B.pauseV > 0 && ['rode', 'fouille', 'enquete', 'ecoute'].includes(B.et)) { B.v = 0; return; }
  if (B.r) { if (B.r.avance(700)) { if (B.r.fini > 0) { B.l = B.r.l; B.i = 0; } else if (B.et !== 'chasse') B.l = []; B.r = null; } }
  const arrive = !B.r && B.i >= B.l.length;
  switch (B.et) {
    case 'rode': if (B.fe) { vit = feinte(dt, viv); break; } if ((B.jeT -= dt) < 0) { B.jeT = al(38, 70); if (Math.random() < .75) appat(viv); } vit = R.ro * (1 + B.colere * .5); if ((B.ecT -= dt) < 0 && !viv.some(j => j.p.distanceTo(B.p) < 2)) { B.ecT = al(11, 19); etat('ecoute'); break; } if (arrive || B.t > 22) { if (B.t > 1 && Math.random() < .4) { etat('ecoute'); break; } B.t = 0; const j = viv[Math.random() * viv.length | 0], k = hasardPres(N, j ? j.p : B.p, B.loin ? 17 : 6, B.loin ? 30 : 15, Math.random() < .55 ? .9 : .3); if (k >= 0) aller_(centre(N, k), Math.random() < .35 ? [2.6, 1, .8] : [1, 1.5, 1.7]); } break;
    /* il s'arrête et claque la langue : tout ce qui bouge à portée renvoie l'écho */
    case 'ecoute': if (B.t > 1.1 && B.t < 2.9) for (const j of viv) { const d = j.p.distanceTo(B.p); if (d < 8.5 * R.ou && j.v > (d < 3 ? .5 : .75)) { const L = a0.subVectors(j.p, B.p).length(); if (d < 3.5 || rayon(B.p, a0.divideScalar(L), L) > L - .8) { j.trahi = 1; B.dern = j.p.clone(); B.silence = 0; aller_(j.p, [1, 1.1, 1.1]); etat('chasse', { echo: j.id }); break; } } } if (B.et === 'ecoute' && B.t > 3.4) { etat('rode'); B.t = 0; B.l = []; } break;
    case 'enquete': vit = R.en * (1 + B.colere); if (arrive || B.p.distanceTo(B.but) < 1.1) { B.pri = 0; B.f0 = 0; etat('fouille'); } else if (B.t > 14) etat('fouille'); break;
    case 'fouille': vit = R.en * .75; if (arrive && B.t > (B.f0 || 0)) { B.f0 = B.t + 1.3; const k = hasardPres(N, B.dern || B.p, .6, 3.4, .85); if (k >= 0) aller_(centre(N, k), [1, 1.2, 1.4]); } if (B.t > 6.5) { B.loin = 0; B.l = []; if (B.h > B.feT && viv.some(j => j.p.distanceTo(B.p) < 15) && Math.random() < R.fei) { B.fe = { ph: 0, t: 0, but: (B.dern || B.p).clone() }; B.r = null; etat('rode', { feinte: 1 }); } else etat('rode'); } break;
    case 'chasse': vit = R.ch * (1 + B.colere) * Math.min(1, .35 + B.t * .9); B.silence += dt; if (B.dern && B.dern.distanceTo(B.but) > .9 && !B.r) aller_(B.dern, [1, 1.1, 1.1]); if (arrive && B.silence > .5 || B.silence > R.mem + 2.6) { B.f0 = 0; etat('fouille', { rate: 1 }); B.ecT = 4; } break;
    case 'sonne': if (B.t > 2.4) { etat('fouille'); B.dern = B.p.clone(); } break;
    case 'capture': return;
    case 'fuit': vit = Math.min(6.2, 2 + B.t * 3); if (arrive && B.t > .6 || B.t > 16) { absent(); return; } break;
  }
  /* il frôle quelqu'un : bouger, c'est se faire prendre ; immobile, il faut qu'il marche dessus */
  if (B.et !== 'sonne' && !B.fuit) for (const j of viv) { b0.copy(j.p); b0.y -= .22; const d = b0.distanceTo(B.p), L = Math.max(.01, d); if ((d < 1.55 && (j.v > .4 || B.et === 'chasse') || d < .98) && !((B.imm[j.id] || 0) > B.h) && rayon(B.p, a0.subVectors(b0, B.p).divideScalar(L), L) > L - .55) { B.pr = { id: j.id, t: 0, n: 0 }; B.l = []; B.r = null; B.f.copy(a0).setY(0).normalize(); etat('capture', { id: j.id, ruse: finFeinte() }); saisir(j.id); return; } }
  if (B.i < B.l.length && vit > 0) { let m = vit * dt; while (m > 0 && B.i < B.l.length) { let i = B.i; while (i + 1 < B.l.length && i < B.i + 9 && droit(N, B.p, centre(N, B.l[i + 1], c0))) i++; B.i = i; centre(N, B.l[i], c0); const d = c0.distanceTo(B.p); if (d < .02) { B.i++; continue; } const k = Math.min(1, m / d); a0.subVectors(c0, B.p); if (a0.lengthSq() > 1e-6) B.f.lerp(b0.copy(a0).normalize(), Math.min(1, dt * 7)); B.p.addScaledVector(a0, k); m -= d; if (k >= 1) B.i++; } }
  dressage(B.p, caseDe(N, B.p, 1), a0); if (B.u.dot(a0) < -.9) B.u.addScaledVector(B.f, .2); B.u.lerp(a0, Math.min(1, dt * 6)).normalize(); B.f.addScaledVector(B.u, -B.f.dot(B.u)); if (B.f.lengthSq() < .01) B.f.set(-B.u.z, .01, B.u.x); B.f.normalize(); B.v = vit;
}
/** il s'enfuit vers p et disparaît */
export function fuir(p) { aller_(p, [1, 1.1, 1.1]); B.fuit = 1; etat('fuit'); }
/** relâché de force */
export function lacherPrise(secoue) { if (B.et !== 'capture') return; const id = B.pr?.id; B.imm[id] = B.h + 5; B.pr = null; B.soup = 0; B.dern = null; if (secoue) etat('sonne'); else { etat('rode'); B.l = []; B.loin = 10; B.ecT = 9; } }
/* ================= le corps, chez chacun ================= */
const s0 = V(), s1 = V(), s2 = V();
/** point d'appui sous un membre : on descend depuis l'épaule ; un mur ou un meuble trop haut entre les deux rapproche l'appui du corps */
export function sonde(p, u, o, A) {
  for (let k = 0; k < 3; k++) {
    s0.copy(p); if (A) { s0.lerp(A, k * .45); if (k < 2 && distance(A.x, A.y, A.z) > .06) { s1.subVectors(s0, A); const L = s1.length(); if (L > .1) { s1.divideScalar(L); const r = rayon(A, s1, L); if (r < L - .04) s0.copy(A).addScaledVector(s1, Math.max(0, r - .1)); } } } else s0.addScaledVector(u, k * .3);
    if (distance(s0.x, s0.y, s0.z) < .06) continue; s2.copy(u).negate(); const L = rayon(s0, s2, 2.1); if (L > 2.05) continue; o.p.copy(s0).addScaledVector(s2, L); normale(o.p.x + u.x * .05, o.p.y + u.y * .05, o.p.z + u.z * .05, o.n); if (!(o.n.dot(u) > .35)) o.n.copy(u); return true;
  }
  const q = distance(p.x, p.y, p.z); if (q > 1.2 || q < -.4) return false; normale(p.x, p.y, p.z, s1); if (s1.dot(u) < -.2) return false; o.p.copy(p).addScaledVector(s1, -q); o.n.copy(s1); return true;
}
/** centre du torse : à la hauteur voulue au-dessus de son appui, ramassé s'il y a un plafond bas */
export function hauteur(p, u, voulue, o) { s2.copy(u).negate(); let b = rayon(p, s2, 2.4); if (b > 2.35) b = Math.min(b, Math.max(.2, distance(p.x, p.y, p.z))); const h = rayon(p, u, 1.7), H = Math.max(.42, Math.min(voulue, b + h - .62)); return o.copy(p).addScaledVector(u, H - b); }
/** le haut du corps : debout sur le sol et les meubles, contre la paroi ailleurs, la tête en bas au plafond */
export function dressage(p, k, o) { s2.set(0, -1, 0); const t = N ? N.t[k] : 1, b = rayon(p, s2, 1.3); if (b < 1.05) return o.set(0, 1, 0); if (t === 3) { s2.set(0, 1, 0); if (rayon(p, s2, 1.3) < 1.1) return o.set(0, -1, 0); } normale(p.x, p.y, p.z, o); if (t === 2 && Math.abs(o.y) < .8) o.y *= .3; return o.lengthSq() > .1 ? o.normalize() : o.set(0, 1, 0); }
