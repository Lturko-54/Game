// Hard Monkey — spectateur : plus de vies, ou déjà sorti, on regarde les autres et on passe de l'un à l'autre
import * as T from './lib/three.module.js';
import * as Son from './son.js';
import { rayon, pousser } from './monde.js';
import { COULEURS } from './persos.js';
import { noir, estMonstre } from './chasse.js';
import { P, G, H, OPT, autres, temps, message, nomDe, panneau, Rendu } from './jeu.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), $ = i => document.getElementById(i), xr = () => Rendu.xr.isPresenting;
/** ceux qui jouent encore dans ce niveau, monstre compris */
export const enJeu = () => [...autres.values()].filter(a => !a.absent && a.zone === G.ch?.niveau).sort((a, b) => a.id - b.id);
const titre = a => estMonstre(a.id) ? `${nomDe(a.id)} (DARKMONKEY)` : nomDe(a.id);
/** faux s'il n'y a personne à regarder */
export function regarder(txt) { const l = enJeu(); if (!l.length) return false; P.vue = { id: -1, yeux: 1, c: V(), an: V(), l0: null, d: 2, neuf: 1, dos: 0, cran: [0, 0], t0: temps }; P.terre = 0; P.perdu = 0; P.repousse = [0, 0]; P.lampe = 0; P.hp = P.max; H.forEach(h => { h.prise = null; h.loin = null; }); suivreQui(l.find(a => !a.terre && !estMonstre(a.id)) || l[0]); message(txt, 5); return true; }
export function finVue() { if (!P.vue) return; P.vue = null; $('spec').hidden = true; $('mire').hidden = false; $('msg').style.bottom = ''; if (pan) pan.m.visible = false; }
export function suivreQui(a) { const v = P.vue; if (!v || !a || a.id === v.id) return; const premier = v.id < 0; v.id = a.id; v.neuf = 1; if (!premier) { noir('', '', .13, 14); Son.jouer('touche', null); } }
/** joueur suivant (1) ou précédent (-1) */
export function voisin(n) { const l = enJeu(), v = P.vue; if (!v || !l.length) return; const i = l.findIndex(a => a.id === v.id); suivreQui(l[((i < 0 ? 0 : i + n) + l.length) % l.length]); }
export function toucheVue(e) {
  const c = e.code, n = /^(?:Digit|Numpad)([1-4])$/.exec(c); if (n) { suivreQui(enJeu().find(a => a.id === n[1] - 1)); return true; }
  if (c === 'ArrowRight' || c === 'KeyD') voisin(1); else if (c === 'ArrowLeft' || c === 'KeyA') voisin(-1); else if (c === 'KeyC' || c === 'KeyV') yeux(); else return ['Space', 'KeyF', 'KeyG', 'KeyR', 'KeyH'].includes(c); return true;
}
const yeux = () => { P.vue.yeux ^= 1; P.vue.neuf = 1; noir('', '', .1, 16); };
const lacet = q => { const f = V(0, 0, -1).applyQuaternion(q); return Math.atan2(-f.x, -f.z); };
/** la caméra ne traverse pas les murs : elle se rapproche */
const libre = (c, d, L) => Math.max(.25, Math.min(L, rayon(c, d, L + .3) - .22));
export function suivre(dt, X, o) {
  const v = P.vue;
  if (X && !G.menu) { for (const h of H) if (h.tir && !h.tav && temps - v.t0 > .6) voisin(h.i ? 1 : -1); for (const h of H) { const x = h.ax?.[0] || 0; if (Math.abs(x) > .7 && !v.cran[h.i]) { v.cran[h.i] = 1; if (h.i) voisin(Math.sign(x)); else { o.regard(o.rig.rotation.y - Math.sign(x) * Math.PI / 6); v.dos = -4; } } else if (Math.abs(x) < .3) v.cran[h.i] = 0; } const y = H[1].ax?.[1] || 0; if (y < -.75 && !v.cy) { v.cy = 1; yeux(); } else if (y > -.3) v.cy = 0; }
  let a = autres.get(v.id); if (!a || a.absent || a.zone !== G.ch?.niveau) { const l = enJeu(); if (l.length && G.ch?.e !== 'fin') { suivreQui(l[0]); a = l[0]; } else a = null; }
  const tenir = p => { o.maj(); o.rig.position.add(V().subVectors(p, P.tete.p)); o.maj(); };
  if (!a) { if (v.fixe) X ? poserCasque(o, v) : tenir(v.fixe); return; }
  const m = estMonstre(a.id), loin = m ? 2.9 : 2.1, t = a.tete.p, saut = v.neuf || v.c.distanceTo(t) > 4; if (saut) v.c.copy(t); else v.c.lerp(t, 1 - Math.exp(-dt * 12)); const c = v.c.clone(); c.y += .12;
  if (!X) {
    if (v.yeux) { const f = V(0, 0, -1).applyQuaternion(a.tete.q); o.regard(Math.atan2(-f.x, -f.z), Math.asin(Math.max(-1, Math.min(1, f.y)))); tenir(t); }
    else { if (v.neuf) o.regard(lacet(a.tete.q), -.16); const q = new T.Quaternion().setFromEuler(new T.Euler(0, 0, 0)); o.maj(); q.copy(P.tete.q); if (v.neuf) q.setFromEuler(new T.Euler(-.16, lacet(a.tete.q), 0, 'YXZ')); const d = V(0, 0, 1).applyQuaternion(q).add(V(0, .1, 0)).normalize(), L = libre(c, d, loin); v.d = v.neuf || L < v.d ? L : v.d + (L - v.d) * Math.min(1, dt * 4); tenir(c.addScaledVector(d, v.d)); }
    v.fixe = P.tete.p.clone(); v.neuf = 0; return;
  }
  if (v.yeux) { /* au casque : la tête du joueur te porte, mais c'est toi qui regardes où tu veux */ if (saut) { v.an.copy(t); v.l0 = P.loc.clone(); o.regard(lacet(a.tete.q) - lacet(P.locq)); } else v.an.lerp(t, 1 - Math.exp(-dt * 16)); poserCasque(o, v); v.fixe = v.an; v.neuf = 0; return; }
  /* au casque : l'image ne tourne jamais toute seule. On suit à distance, comme au bout d'une ficelle ; en mode téléportation, par petits sauts */
  const h = V().subVectors(v.an, c).setY(0), D = h.length(), vers = D > .01 ? V().subVectors(v.an, c).normalize() : V(0, 0, 1), cache = !v.neuf && rayon(c, vers, D) < D - .3, sauts = OPT.dep === 'tp';
  const regard = V(0, 0, -1).applyQuaternion(P.tete.q).setY(0).normalize(), ec = D > .05 ? Math.acos(Math.max(-1, Math.min(1, -regard.dot(h.clone().normalize())))) : 0; v.dos = ec > 1.35 ? v.dos + dt : Math.min(0, v.dos + dt);
  if (saut || sauts && (D > 3.9 || cache) || D > 6 || v.dos > 1.6 || (v.pres = D < .8 ? (v.pres || 0) + dt : 0) > .5) { if (!v.neuf) noir('', '', .13, 14); const b = lacet(a.tete.q); let dm = null, lm = -1; for (const k of [0, .5, -.5, 1, -1, 1.7, -1.7, 2.6, -2.6, 3.1]) { const d = V(Math.sin(b + k), .1, Math.cos(b + k)).normalize(), L = libre(c, d, loin); if (L > lm + .35) { lm = L; dm = d; } } v.an.copy(c).addScaledVector(dm, lm); pousser(v.an, .2); v.l0 = P.loc.clone(); const e = V().subVectors(c, v.an); o.regard(Math.atan2(-e.x, -e.z) - lacet(P.locq)); v.dos = v.pres = 0; }
  else if (!sauts) { const L = Math.max(1.4, Math.min(loin + .3, D)), d = h.normalize(); d.y = .1; d.normalize(); const but = c.clone().addScaledVector(d, libre(c, d, L)); but.sub(v.an).multiplyScalar(Math.min(1, dt * (cache ? 8 : 4))); if (but.length() > dt * 7) but.setLength(dt * 7); v.an.add(but); }
  poserCasque(o, v); v.fixe = v.an; v.neuf = 0;
}
/** le corps garde ses petits mouvements de tête autour du point d'attache */
function poserCasque(o, v) { v.l0 ||= P.loc.clone(); o.rig.position.copy(v.an).sub(v.l0.clone().applyAxisAngle(V(0, 1, 0), o.rig.rotation.y)); o.maj(); }
/* ================= qui je regarde : pastilles à l'écran, panneau au casque ================= */
let pan = null, cle = ''; const hex = i => '#' + new T.Color(COULEURS[i % 4]).multiplyScalar(2.2).getHexString();
export function majVue() {
  const v = P.vue; if (!v) return; const l = enJeu(), X = xr(), tac = !$('tact').hidden, k = [X, tac, v.id, v.yeux, ...l.map(a => titre(a) + (a.terre ? '†' : ''))].join('|'), e = $('spec'); e.hidden = X; $('mire').hidden = true; $('msg').style.bottom = tac ? '' : '150px';
  if (k !== cle || !e.firstChild) { cle = k; e.textContent = ''; e.style.bottom = tac ? 'auto' : ''; e.style.top = tac ? '120px' : ''; const p = document.createElement('p'); p.textContent = !l.length ? 'Plus personne à regarder' : tac ? 'Spectateur : touche un joueur' : `Spectateur · clic ou ← → : changer de joueur · C : ${v.yeux ? 'vue de derrière' : 'voir par ses yeux'}`; for (const a of l) { const b = document.createElement('button'), i = document.createElement('i'); i.style.background = estMonstre(a.id) ? '#ff3a22' : hex(a.id); b.append(i, `${a.id + 1} · ${titre(a)}${a.terre ? ' †' : ''}`); b.className = a.id === v.id ? 'on' : ''; b.onclick = () => suivreQui(a); e.append(b); } e.append(p); if (X) ecrire(l, v); }
  if (!X) { if (pan) pan.m.visible = false; return; } if (!pan) ecrire(l, v); const f = V(0, -.6, -1.2).applyQuaternion(P.tete.q).add(P.tete.p); pan.m.visible = !G.menu; pan.m.position.distanceTo(f) > 1.2 ? pan.m.position.copy(f) : pan.m.position.lerp(f, .12); pan.m.lookAt(P.tete.p);
}
function ecrire(l, v) { pan ||= panneau(1024, 210, .95); const x = pan.x; x.clearRect(0, 0, 1024, 210); x.fillStyle = 'rgba(6,14,11,.82)'; x.beginPath(); x.roundRect(6, 6, 1012, 198, 30); x.fill(); const n = Math.max(1, l.length), w = 980 / n; l.forEach((a, i) => { const on = a.id === v.id, x0 = 22 + i * w; if (on) { x.strokeStyle = '#7dffb8'; x.lineWidth = 6; x.beginPath(); x.roundRect(x0 + 4, 24, w - 8, 92, 20); x.stroke(); } x.fillStyle = estMonstre(a.id) ? '#ff3a22' : hex(a.id); x.beginPath(); x.arc(x0 + 38, 70, 13, 0, 7); x.fill(); x.fillStyle = on ? '#fff' : '#b9ad95'; x.textAlign = 'left'; x.font = '700 34px system-ui,sans-serif'; x.fillText(estMonstre(a.id) ? 'DARKMONKEY' : nomDe(a.id) + (a.terre ? ' †' : ''), x0 + 64, 82, w - 80); }); x.textAlign = 'center'; x.fillStyle = '#ffe3ad'; x.font = '600 32px system-ui,sans-serif'; x.fillText(l.length ? 'Gâchettes : changer de joueur · stick droit en haut : vue' : 'Plus personne à regarder', 512, 168); pan.t.needsUpdate = true; }
