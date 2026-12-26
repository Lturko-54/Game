// Hard Monkey — ce que pensent l'Écorché, la Traqueuse et le Recousu : ils voient, ils entendent, ils préviennent avant de frapper. L'hôte pense.
import * as T from './lib/three.module.js';
import { rayon, normale } from './monde.js';
import { nav, caseDe, centre, Route, droit, hasardPres } from './nav.js';
import { B, REGL } from './chabot.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), clamp = T.MathUtils.clamp, al = (a, b) => a + (b - a) * Math.random(), UP = V(0, 1, 0), BAS = V(0, -1, 0);
/** vue : portée des yeux ; cone : jusqu'où sur les côtés ; ou : finesse d'oreille ; ro, en, ch : vitesses (rôder, enquêter, chasser) ; mem : secondes avant de perdre la piste */
export const DON = {
  ecorche: { vue: 13, cone: .22, ou: .55, ro: 1.2, en: 2.1, ch: 3.1, mem: 3.4, prise: 1.75 },
  traqueuse: { vue: 15, cone: .08, ou: .75, ro: 1.45, en: 2.8, ch: 6.7, mem: 2.4, prise: 1.35 },
  recousu: { vue: 12, cone: .18, ou: .62, ro: 1.05, en: 1.9, ch: 2.75, mem: 4.2, prise: 1.5 }
};
/** ce qu'il fait quand l'histoire le tient : ni yeux ni oreilles */
const SCENE = ['offre', 'ouvre', 'branche', 'colle', 'meurt', 'main'];
/** réglages par difficulté : yeux et vitesse, prévenance de l'attaque, repos entre deux attaques */
const NIV = [{ k: .84, pre: 1.25, rec: 7 }, { k: 1, pre: 1, rec: 5.5 }, { k: 1.13, pre: .8, rec: 4 }];
let N = null, L_ = NIV[0], D = DON.ecorche; const a0 = V(), b0 = V(), c0 = V(), c1 = V(), c2 = V(), oe = V();
const etat = (e, o = {}) => { if (B.et !== e || o.re) { B.et = e; B.t = 0; B.ev?.({ e, ...o }); } };
export function naitreBete(genre, zone, p, diff, ev) { const gr = genre === 'traqueuse' && nav(zone + '_p'); N = gr || nav(zone + '_s'); B.grimpe = gr ? 1 : 0; B.tb = null; B.haut = al(0, 3); D = DON[genre]; L_ = NIV[diff] || NIV[0]; Object.assign(B, { genre, clair: zone === 'couloirs', R: REGL[diff] || REGL[0], ev, soup: 0, l: [], r: null, i: 0, pr: null, vus: {}, colere: 0, menace: 0, loin: 0, ecT: al(8, 13), rec: 3, faible: 0, lourd: 0, vit: 0, voit: {}, cible: null, silence: 0, pauseV: 0, dern: null, sp: 0, ronde: null, traque: null }); const k = caseDe(N, p, 10); if (k >= 0) centre(N, k, B.p); B.u.set(0, 1, 0); B.f.set(0, 0, -1); etat('rode', { re: 1 }); }
/** jamais de but hors du sol : la case praticable la plus proche */
function vers(p, R = 9) { const a = caseDe(N, B.p, 6), b = caseDe(N, p, R); if (a < 0 || b < 0) return false; B.r = new Route(N, a, b, !B.grimpe ? [1, 1, 1] : B.et === 'chasse' || B.et === 'fatigue' ? [1.05, 1.15, 1] : [2.8, 1.3, 1]); B.but.copy(p); return true; }
/* ---------- la Traqueuse rampe au plafond ---------- */
/** la case du plafond au-dessus d'un point ; -1 s'il est trop haut, trop bas ou encombré */
function dessus(p) { const h = rayon(p, UP, 6); if (h > 4.4 || h < .5) return -1; const k = caseDe(N, c1.copy(p).addScaledVector(UP, h - .4), 2); return k >= 0 && N.t[k] === 3 ? k : -1; }
/** un but de promenade : le plus souvent au plafond, près d'un joueur */
function balade(p, r0, r1) { let k = -1; for (let i = 0; i < 10; i++) { k = hasardPres(N, p, r0, r1, 1); if (k < 0 || Math.random() < .18) continue; const q = dessus(centre(N, k, c2)); if (q >= 0) return q; } return k; }
/** elle se laisse tomber sur sa proie : un cri, puis la chute, en se retournant comme un chat */
function chute(dt, viv) {
  const c = B.tb, q = viv.find(j => j.id === c.id); c.t += dt; if (c.t < c.a) { B.v = B.vit = 0; return; } c.v += 13 * dt; const h = rayon(B.p, BAS, 7);
  if (q) { a0.subVectors(q.p, B.p).setY(0); const d = a0.length(); if (d > .3) { a0.divideScalar(d); const m = Math.min(2.4 * dt, d - .3); if (rayon(B.p, a0, .8) > .55) B.p.addScaledVector(a0, m); B.f.lerp(a0, Math.min(1, dt * 6)); } }
  const an = B.u.angleTo(UP); if (an > .01) { b0.crossVectors(B.u, UP); if (b0.lengthSq() < .01) b0.copy(B.f); B.u.applyAxisAngle(b0.normalize(), Math.min(an, dt * 8)); } B.f.addScaledVector(B.u, -B.f.dot(B.u)); if (B.f.lengthSq() < .01) B.f.set(0, 0, -1); B.f.normalize();
  const m = c.v * dt; if (h - m > .5) { B.p.y -= m; B.v = 0; return; } B.p.y -= Math.max(0, h - .5); B.u.copy(UP); B.f.setY(0); if (B.f.lengthSq() < .01) B.f.set(0, 0, -1); B.f.normalize(); B.tb = null; B.l = []; B.r = null; B.vit = 0; B.sp = .5; B.reT = 0; B.ev?.({ e: 'pose' });
}
/** elle avance dans la carte des parois : son ventre reste tourné vers la surface */
function ramper(dt, vit) {
  const k0 = caseDe(N, B.p, 1), ty = k0 >= 0 ? N.t[k0] : 1; if (ty !== 1) vit = Math.min(vit, 5); if (B.i < B.l.length && vit > 0) { B.vit += (vit - B.vit) * Math.min(1, dt * 6); let m = B.vit * dt, n = 0; while (m > 0 && B.i < B.l.length && n++ < 40) { let i = B.i; while (i + 1 < B.l.length && i < B.i + 7 && droit(N, B.p, centre(N, B.l[i + 1], c0))) i++; B.i = i; centre(N, B.l[i], c0); const d = c0.distanceTo(B.p); if (d < .02) { B.i++; continue; } const k = Math.min(1, m / d); a0.subVectors(c0, B.p); if (n === 1) B.f.lerp(b0.copy(a0).normalize(), Math.min(1, dt * 7)); B.p.addScaledVector(a0, k); m -= d; if (k >= 1) B.i++; } } else B.vit *= Math.exp(-dt * 8);
  if (ty === 1) a0.copy(UP); else if (ty === 3) a0.copy(BAS); else { normale(B.p.x, B.p.y, B.p.z, a0); a0.y *= .25; if (a0.lengthSq() < .1) a0.copy(B.u); a0.normalize(); } if (B.u.dot(a0) < -.9) B.u.addScaledVector(B.f, .25); B.u.lerp(a0, Math.min(1, dt * 7)).normalize(); B.f.addScaledVector(B.u, -B.f.dot(B.u)); if (B.f.lengthSq() < .01) B.f.set(-B.u.z, .01, B.u.x); B.f.normalize(); B.v = B.vit;
}
export function entendreBete(n) {
  if (['absent', 'capture', 'sonne', 'tend', 'lance', 'mange', ...SCENE].includes(B.et) || !N) return 0; let d = B.p.distanceTo(n.p); a0.subVectors(n.p, B.p); const L = a0.length(); if (L > 1.2 && rayon(B.p, a0.divideScalar(L), L) < L - .7) d *= 1.6; const R = n.r * D.ou * B.R.ou; if (d > R) return 0; const c = 1 - d / R, er = (1 - c) * 3.6 + .3, e = V(n.p.x + al(-er, er), n.p.y, n.p.z + al(-er, er)), pri = c * n.r; B.regard.copy(n.p);
  if (B.et === 'chasse' || B.et === 'fatigue') { if (n.id !== undefined) { B.dern = e; B.silence = Math.min(B.silence, .6); } return c; }
  if (c > .62 && n.r > 6 && n.id !== undefined) { B.dern = e; lancer(n.id, 'bruit'); return c; } if (B.et === 'enquete' && pri < (B.pri || 0) * .8) return c; B.pri = pri; B.dern = e; vers(e); if (B.et !== 'enquete') etat('enquete'); return c;
}
/** la chasse commence ; la Traqueuse hurle d'abord, toujours */
function lancer(id, par) { B.cible = id; B.silence = 0; B.chasses = (B.chasses || 0) + 1; B.vit = 0; if (B.genre === 'traqueuse') { B.sp = 0; etat('tend', { id }); } else etat('chasse', { id, par }); if (B.dern) vers(B.dern); }
const visible = j => { oe.copy(B.p).addScaledVector(B.grimpe ? B.u : UP, B.grimpe && B.u.y < .8 ? .45 : .95); const d = a0.subVectors(j.p, oe).length(); if (d < .4) return d; a0.divideScalar(d); return rayon(oe, a0, d) > d - .3 ? d : 0; };
/** joueurs : [{ id, p (tête), v (vitesse), lib, lampe, sous (dans un conduit) }] */
export function penserBete(dt, J, saisir) {
  if (B.et === 'absent' || !N) return; B.t += dt; B.h = (B.h || 0) + dt; B.rec -= dt; if (B.tb) return chute(dt, J.filter(j => j.lib)); const viv = J.filter(j => j.lib), G_ = B.genre, prudent = !['capture', 'sonne', 'mange'].includes(B.et); let vit = 0; if (['capture', 'mange'].includes(B.et)) { if (B.et === 'mange' && B.t > 4.4) { B.loin = 9; B.cible = null; B.l = []; etat('rode'); } return; }
  /* les yeux : une silhouette qui bouge, ou une lampe allumée, se voit de plus loin ; immobile dans le noir, il faut être tout près */
  let vu = null, vd = 99; for (const j of viv) { const d = visible(j), pf = b0.subVectors(j.p, B.p).setY(0).normalize().dot(B.f), po = D.vue * L_.k * (B.nuit ? .42 : 1) * (j.lampe ? 1.2 : 1) * (j.v < .35 ? B.clair ? .85 : .6 : j.v < 1.3 ? B.clair ? 1 : .8 : 1), ok = d > 0 && d < po && (pf > D.cone || d < 1.7) && !j.sous && !j.cache; B.voit[j.id] = clamp((B.voit[j.id] || 0) + (ok ? dt * (2.6 - 1.9 * d / po) * L_.k : -dt * .5), 0, 1); if (ok && B.voit[j.id] > .55 && d < vd) { vu = j; vd = d; } if (j.id === B.cible && ok) j.net = 1; }
  if (prudent && vu && !['chasse', 'tend', 'lance', 'fatigue', ...SCENE].includes(B.et) && !(B.traque && B.et === 'ecoute')) { B.dern = vu.p.clone(); lancer(vu.id, 'vue'); } if (vu && ['chasse', 'fatigue'].includes(B.et)) { if (B.cible !== vu.id && !viv.some(j => j.id === B.cible && j.net)) B.cible = vu.id; const j = viv.find(j => j.id === B.cible) || vu; if (j.net || j === vu) { (B.dern ||= V()).copy(j.p); B.silence = 0; } }
  const pres = viv.reduce((m, j) => Math.min(m, j.p.distanceTo(B.p)), 99); if (!['chasse', 'fatigue'].includes(B.et)) B.menace += pres < 8 ? dt : -dt * .6; B.menace = clamp(B.menace, 0, 40); if (B.menace > 24) { B.loin = 15; B.menace = 0; if (B.et === 'rode') B.l = []; } B.loin = Math.max(0, B.loin - dt);
  if (B.r) { if (B.r.avance(900)) { if (B.r.fini > 0) { B.l = B.r.l; B.i = 0; } else if (B.et !== 'chasse') B.l = []; B.r = null; } } const arrive = !B.r && B.i >= B.l.length, cible = viv.find(j => j.id === B.cible);
  const fait = B.colere || 0; switch (B.et) {
    case 'rode': if (B.ronde) { /* la récréation : elle fait le tour en courant, et s'arrête où on lui dit d'écouter */ vit = B.ronde.v; if (arrive || B.t > 11) { B.t = 0; const q = B.ronde.suiv(); if (q === 'ecoute') { etat('ecoute'); break; } if (q) vers(q); } break; } vit = D.ro * (1 + fait * .5); if ((B.ecT -= dt) < 0) { B.ecT = al(10, 17); etat('ecoute'); break; } if (arrive || B.t > 24) { B.t = 0; const j = viv[Math.random() * viv.length | 0], k = B.grimpe ? balade(j ? j.p : B.p, B.loin ? 16 : 4, B.loin ? 30 : 13) : hasardPres(N, j ? j.p : B.p, B.loin ? 16 : 5, B.loin ? 30 : 15, 1); if (k >= 0) vers(centre(N, k)); } break;
    case 'ecoute': if (B.t > (B.grimpe && B.u.y < -.6 ? 4.6 : 2.6)) { etat('rode'); B.l = []; } break;
    case 'enquete': vit = D.en * (1 + fait); if (arrive && B.t > .4 || b0.subVectors(B.p, B.but).setY(0).length() < 1) { B.pri = 0; B.f0 = 0; etat('fouille'); } else if (B.t > 14) etat('fouille'); break;
    case 'fouille': vit = D.en * .7; if (arrive && B.t > (B.f0 || 0)) { B.f0 = B.t + 1.2; const k = B.grimpe ? balade(B.dern || B.p, .8, 4.2) : hasardPres(N, B.dern || B.p, .8, 4.2, 1); if (k >= 0) vers(centre(N, k)); } if (B.t > 7) { etat('rode'); B.l = []; } break;
    case 'chasse': {
      B.silence += dt; if (B.traque) { /* la course finale : elle sait toujours où tu es */ const j = viv.find(j => j.id === B.traque.id) || viv[0]; if (j) { B.cible = j.id; (B.dern ||= V()).copy(j.p); B.silence = 0; } } if (B.dern && !B.r && (B.reT = (B.reT || 0) - dt) < 0 && (B.dern.distanceTo(B.but) > .7 || arrive)) { B.reT = .28; vers(B.dern); } const d = cible ? cible.p.distanceTo(B.p) : 99;
      /* au-dessus de sa proie, elle lâche prise */
      if (B.grimpe && cible && B.u.y < .35 && cible.p.y < B.p.y + .3 && Math.hypot(cible.p.x - B.p.x, cible.p.z - B.p.z) < 1.6 && !cible.sous) { const h = rayon(B.p, BAS, 6); if (h > 1.1 && h < 5.2) { B.tb = { t: 0, v: 0, a: .30 * L_.pre, id: cible.id }; B.l = []; B.r = null; B.ev?.({ e: 'tombe', id: cible.id }); return; } }
      if (B.traque) vit = B.traque.v * Math.min(1, .3 + B.t); else if (G_ === 'traqueuse') { B.sp += dt; vit = Math.min(D.ch * (.9 + .1 * L_.k) * (1 + fait), 2.2 + B.sp * 5.5); if (B.sp > 3.3 / L_.pre + .3) { B.sp = 0; etat('fatigue'); break; } } else vit = D.ch * L_.k * (1 + fait) * Math.min(1, .4 + B.t);
      if (G_ === 'ecorche' && cible?.net && B.rec < 0 && B.t > .5 && d > 2.1 && d < 11) { B.vise = cible.p.clone(); etat('tend', { id: cible.id }); break; }
      if (G_ === 'recousu' && B.rec < 0 && B.t > .4 && cible && (cible.net && d < 6 || cible.sous && Math.hypot(cible.p.x - B.p.x, cible.p.z - B.p.z) < 4.5)) { etat('tend', { id: cible.id }); break; }
      if (B.silence > D.mem || arrive && B.silence > .9 && !B.r) { B.f0 = 0; B.cible = null; etat('fouille', { rate: 1 }); } break;
    }
    /* il prévient : c'est le moment de se cacher ou de s'écarter */
    case 'tend': { const p = cible?.p || B.dern; if (p) { b0.subVectors(p, B.p).setY(0); if (b0.lengthSq() > .01) { B.f.lerp(b0.normalize(), Math.min(1, dt * 8)); if (B.grimpe) B.f.addScaledVector(B.u, -B.f.dot(B.u)); B.f.normalize(); } B.regard.copy(p); } const T_ = { ecorche: 1.05, traqueuse: .95, recousu: 1.25 * (B.lourd || 1) }[G_] * L_.pre; if (G_ === 'ecorche' && cible && B.t < T_ * .72) B.vise.lerp(cible.p, Math.min(1, dt * 12));
      if (B.t > T_) { if (G_ === 'traqueuse') { B.sp = 0; etat('chasse', { id: B.cible, par: 'cri' }); } else if (G_ === 'ecorche') { const o = B.p.clone().addScaledVector(UP, .75), d = B.vise.clone().addScaledVector(UP, -.12).sub(o), L = d.length(); d.divideScalar(L); const r = Math.min(11.6, L + 1.5, rayon(o, d, 12) - .12); B.lia = { o, d, L: r, x: 0 }; etat('lance', { o: o.toArray(), d: d.toArray(), L: r }); } else { const ids = viv.filter(j => { const q = j.p.distanceTo(B.p); return q < 6.6 && visible(j) || j.sous && Math.hypot(j.p.x - B.p.x, j.p.z - B.p.z) < 5.5; }).map(j => j.id); etat('lance', { ids }); } } break; }
    case 'lance': if (G_ === 'ecorche') { const a = B.lia, x0 = a.x; a.x = Math.min(a.L, a.x + 17 * dt); for (const j of viv) { b0.copy(j.p).addScaledVector(UP, -.18).sub(a.o); const s = clamp(b0.dot(a.d), x0 - .2, a.x), e = b0.addScaledVector(a.d, -s).length(); if (e < .55 && !((B.imm[j.id] || 0) > B.h)) { const T_ = clamp(s / 7, .25, 1.4); B.pr = { id: j.id, t: 0, n: 0, plus: T_ }; B.l = []; B.r = null; B.rec = L_.rec; etat('capture', { id: j.id, T: T_ }); saisir(j.id, { T: T_ }); return; } } if (a.x >= a.L && B.t > a.L / 17 + .55) { B.rec = L_.rec; etat('chasse', { id: B.cible, re: 1, muet: 1 }); B.silence = .5; } } else if (B.t > .8) { B.rec = L_.rec + 2; etat('chasse', { id: B.cible, muet: 1 }); } break;
    case 'fatigue': vit = 1.15; if (B.t > 2.5 * L_.pre) { if (B.silence < D.mem && B.dern) lancer(B.cible); else { B.cible = null; etat('fouille', { rate: 1 }); } } break;
    case 'sonne': if (B.t > 2.6) { B.dern = B.p.clone(); etat('fouille'); } break;
  }
  if (B.faible) vit *= B.faible; if (B.pauseV > 0 && ['rode', 'fouille', 'enquete'].includes(B.et)) vit = 0;
  /* à portée de main */
  if ((!B.grimpe || B.u.y > .7) && ['chasse', 'rode', 'enquete', 'fouille', 'ecoute', 'fatigue'].includes(B.et)) for (const j of viv) { const dx = Math.hypot(j.p.x - B.p.x, j.p.z - B.p.z), dy = j.p.y - (B.p.y - .75); if (dx < (B.et === 'chasse' ? D.prise : .95) && dy > -.2 && dy < 2.5 && !j.sous && !j.cache && !((B.imm[j.id] || 0) > B.h) && !(B.traque && B.et === 'ecoute') && (B.et === 'chasse' || j.v > .3 || dx < .7) && visible(j)) { B.pr = { id: j.id, t: 0, n: 0 }; B.l = []; B.r = null; b0.subVectors(j.p, B.p).setY(0).normalize(); if (b0.lengthSq() > .1) B.f.copy(b0); etat('capture', { id: j.id }); saisir(j.id); return; } }
  if (B.grimpe) return ramper(dt, vit);
  /* il avance sur son chemin ; il ralentit dans les virages : c'est là qu'on le sème */
  if (B.i < B.l.length && vit > 0) { let i = B.i; while (i + 1 < B.l.length && i < B.i + 9 && droit(N, B.p, centre(N, B.l[i + 1], c0))) i++; B.i = i; centre(N, B.l[i], c0); a0.subVectors(c0, B.p).setY(0); const d = a0.length(); if (d > .01) { a0.divideScalar(d); const vir = clamp(.35 + .65 * a0.dot(B.f), .25, 1), v = vit * (G_ === 'traqueuse' ? vir * vir : .4 + .6 * vir); B.vit += (v - B.vit) * Math.min(1, dt * 6); B.f.lerp(a0, Math.min(1, dt * (G_ === 'traqueuse' && B.et === 'chasse' ? 5 : 7))).setY(0).normalize(); } let m = B.vit * dt; while (m > 0 && B.i < B.l.length) { centre(N, B.l[B.i], c0); const q = c0.distanceTo(B.p); if (q < .02) { B.i++; continue; } const k = Math.min(1, m / q); B.p.lerp(c0, k); m -= q; if (k >= 1) B.i++; } } else B.vit *= Math.exp(-dt * 8);
  B.v = B.vit; B.u.copy(UP);
}
export const manger = () => etat('mange');
/** l'histoire décide qu'elle attrape quelqu'un (un casier qui respire) */
export function saisirBete(id) { B.pr = { id, t: 0, n: 0 }; B.l = []; B.r = null; B.tb = null; B.ronde = null; etat('capture', { id }); }
/** elle se lance sur quelqu'un, sans prévenir */
export function lancerBete(id, p) { B.cible = id; B.silence = 0; B.vit = 0; B.sp = 0; B.dern = p.clone(); etat('chasse', { id, par: 'vue' }); vers(B.dern); }
/** on a dit le nom qui le touche : il se fige un instant, et perd sa proie de vue */
export function troubler() { if (!['rode', 'ecoute', 'enquete', 'fouille', 'chasse', 'fatigue', 'tend'].includes(B.et) || B.tb || !N) return false; B.cible = null; B.dern = null; B.l = []; B.r = null; for (const k in B.voit) B.voit[k] = 0; etat('sonne'); return true; }
/** on lui a désigné quelqu'un d'autre */
export const viser = id => { B.cible = id; };
