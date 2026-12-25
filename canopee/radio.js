// Hard Monkey — Léa à la radio, et ce que partagent les chapitres 8 à 12 : file de répliques, variantes, secrets, craie sur les tableaux
import * as T from './lib/three.module.js';
import * as Son from './son.js';
import { TEX, appui } from './monde.js';
import { objet, monter } from './charge.js';
import { dictaphone } from './objets7.js';
import { nettoyer } from './cerveau.js';
import { secretTrouve } from './histoire.js';
import { evt } from './succes.js';
import { hote as versHote, N } from './reseau.js';
import { P, temps, emettre, message } from './jeu.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
/** la voix de Léa dans l'oreille. L'hôte choisit et envoie, chacun entend et lit */
export class Radio {
  constructor(paquet) { this.q = paquet; this.b = new Son.Bouche({ vol: 1.5, ref: 3 }); this.r = []; this.dernier = { fin: 0, t: '' }; this.raz(); }
  charger() { return this.b.charger(this.q).catch(e => console.warn('voix', this.q, e)); }
  raz() { this.f = []; this.d = {}; this.libre = 0; }
  /** l'hôte : o.un, une seule fois ; o.dans, secondes ; o.vite, coupe le reste */
  dire(k, o = {}) { if (o.un && this.d[k]) return; this.d[k] = temps; if (o.vite) this.f.length = 0; this.f.push({ k, t: temps + (o.dans || 0), vite: o.vite }); }
  dite(k) { return !!this.d[k]; }
  depuis(k) { return this.d[k] ? temps - this.d[k] : 1e9; }
  get occupee() { return this.f.length > 0 || temps < this.libre; }
  /** une réplique au hasard parmi celles de même nom, sans se répéter */
  variante(k) { const l = Object.keys(this.b.l || {}).filter(q => q === k || q.replace(/\d+$/, '') === k); if (!l.length) return null; const n = l.filter(q => !this.r.includes(q)), c = n.length ? n : l, q = c[Math.random() * c.length | 0]; this.r.push(q); if (this.r.length > 8) this.r.shift(); return q; }
  tour() { const q = this.f[0]; if (!q || temps < q.t || temps < this.libre && !q.vite) return; this.f.shift(); const l = this.variante(q.k); if (!l) return; const d = this.b.l[l][3] || 2.5; this.libre = temps + d + .35; emettre({ k: 'rl', l, d }); }
  /** chez chacun */
  entendre(m, p) { const d = this.b.dire(m.l, p || null), t = this.b.texte(m.l); this.dernier = { fin: temps + (m.d || d), t }; if (t) message(`LÉA : « ${t} »`, Math.max(2.6, (m.d || d) + .8)); }
  /** ma phrase est-elle pour elle ? et n'est-ce pas sa propre voix revenue dans mon micro ? */
  pour(t, seule) { const n = nettoyer(t); return / lea /.test(n) || seule && !/ (aline|mordelia|mademoiselle|thomas|keller|ferrox|skinless|monstre) /.test(n); }
  echo(t) { return temps < this.dernier.fin + .6 && this.dernier.t && nettoyer(this.dernier.t).includes(nettoyer(t).trim().slice(0, 14)); }
  taire() { this.b.taire(); }
}
/** deux enregistrements et une banane d'or par chapitre ; places : [V, V, V], bandes : [réplique, titre] des deux premiers */
export class Secrets {
  constructor(n, places, bandes, S, radio) { this.n = n; this.pl = places; this.ba = bandes; this.b = new Son.Bouche({ vol: 1.5, ref: 2.6 }); this.radio = radio; this.S = S; this.fin = 0; }
  async charger() { const bn = await objet('bananes'); this.d = this.ba.map(() => dictaphone(TEX.halo)); this.d.forEach((d, i) => { d.position.copy(this.pl[i]); d.rotation.y = i * 2 + .4; this.S.add(d); }); const or = new T.MeshStandardMaterial({ color: '#ffc62a', emissive: '#6a4300', metalness: .95, roughness: .22 }), b = monter(bn), g = this.or = new T.Group(); b.traverse(o => { if (o.isMesh) o.material = or; }); b.position.sub(new T.Box3().setFromObject(b).getCenter(V())); g.add(b); g.position.copy(this.pl[2]); this.S.add(g); this.cacher(); this.b.l = this.radio.b.l; this.b.p = this.radio.b.p; this.b.q = this.radio.b.q; }
  cacher() { this.d?.forEach(d => { d.visible = false; }); if (this.or) this.or.visible = false; }
  /** pris : bits des secrets de cette partie */
  inter(pris) { const l = []; this.d?.forEach((d, i) => { if (!(pris >> i & 1)) l.push({ p: d.position, r: .3, mot: 'écouter', agir: () => versHote({ k: 'rsec', i }), plein: 1 }); }); if (this.or && !(pris >> 2 & 1)) l.push({ p: this.or.position, r: .34, mot: 'prendre', agir: () => versHote({ k: 'rsec', i: 2 }), plein: 1 }); return l; }
  /** l'hôte note, puis chacun reçoit */
  noter(m, de, r, etat) { if (N.hote && !(r.sec >> m.i & 1)) { r.sec |= 1 << m.i; etat(); emettre({ k: 'rsec2', i: m.i, a: de }); } }
  trouver(m) { const p = this.pl[m.i]; Son.jouer('gagne', null); if (m.i < 2) { const k = this.ba[m.i][0]; this.b.dire(k, p); const d = this.b.l?.[k]?.[3] || 8; this.fin = temps + d; if (p.distanceTo(P.tete.p) < 14) message(`« ${this.b.texte(k)} »`, d); } const n = secretTrouve(this.n, m.i); if (n === 3) evt('or' + this.n); setTimeout(() => message(`Secret ${n}/3 : ${m.i < 2 ? this.ba[m.i][1] : 'Banane d\'or'}`, 3.5), m.i < 2 ? (this.fin - temps) * 1000 + 300 : 200); }
  maj(pris) { this.d?.forEach((d, i) => { if (!d.pose) { /* posé sur ce qu'il y a dessous, jamais en l'air */ d.pose = 1; const p = d.position, y = appui(p.x, p.y + .15, p.z); if (y > p.y - .3 && y < p.y) p.y = y + .024; } d.visible = !(pris >> i & 1) || temps < this.fin; d.voyant.material.opacity = Math.sin(temps * 4 + i) > .2 ? 1 : .12; }); if (this.or) { this.or.visible = !(pris >> 2 & 1); this.or.rotation.y = temps * .9; this.or.position.y = this.pl[2].y + .04 * Math.sin(temps * 2); } }
}
/* ---------- la craie : des chiffres tracés à la main ---------- */
const TR = { 0: [[[.5, .04], [.16, .16], [.08, .5], [.2, .88], [.52, .97], [.84, .82], [.92, .46], [.8, .12], [.46, .04]]], 1: [[[.24, .26], [.56, .03], [.55, .5], [.56, .97]]], 2: [[[.12, .24], [.32, .04], [.66, .04], [.84, .24], [.74, .46], [.38, .72], [.1, .95], [.5, .92], [.9, .95]]], 3: [[[.14, .1], [.5, .02], [.8, .16], [.74, .4], [.4, .48], [.8, .56], [.88, .8], [.56, .97], [.1, .9]]], 4: [[[.62, .02], [.34, .34], [.08, .66], [.92, .64]], [[.66, .4], [.66, .98]]], 5: [[[.84, .04], [.26, .06], [.2, .44], [.56, .38], [.86, .56], [.82, .84], [.5, .98], [.12, .9]]], 6: [[[.78, .06], [.38, .2], [.14, .56], [.18, .88], [.5, .98], [.82, .84], [.8, .58], [.5, .48], [.18, .64]]], 7: [[[.1, .06], [.52, .08], [.9, .04], [.6, .5], [.4, .98]], [[.32, .5], [.76, .48]]], 8: [[[.5, .46], [.2, .28], [.32, .04], [.68, .04], [.8, .26], [.5, .46], [.14, .7], [.24, .95], [.72, .97], [.88, .7], [.5, .46]]], 9: [[[.82, .36], [.56, .54], [.22, .42], [.2, .14], [.54, .03], [.82, .16], [.8, .56], [.6, .98]]] };
/** trait de craie : plusieurs passes tremblées, avec des manques */
export function trait(x, pts, l, coul = '232,236,226', k = 1) { for (let p = 0; p < 5; p++) { x.strokeStyle = `rgba(${coul},${(.20 + .22 * Math.random()) * k})`; x.lineWidth = l * (.35 + .65 * Math.random()); x.lineCap = x.lineJoin = 'round'; x.beginPath(); const j = () => (Math.random() - .5) * l * .7; pts.forEach(([a, b], i) => { if (!i) return x.moveTo(a + j(), b + j()); const [c, d] = pts[i - 1]; if (i === 1) x.lineTo((a + c) / 2 + j(), (b + d) / 2 + j()); else x.quadraticCurveTo(c + j(), d + j(), (a + c) / 2 + j(), (b + d) / 2 + j()); if (i === pts.length - 1) x.lineTo(a + j(), b + j()); }); x.stroke(); } }
/** une écriture à la main, trait par trait : capitales maigres et pressées */
const LET = { A: 'M0,1 L.42,0 L.86,1 M.18,.62 L.70,.58', B: 'M.1,0 L.1,1 L.6,.92 L.72,.70 L.5,.5 L.1,.48 L.55,.42 L.64,.2 L.45,.03 L.1,0', C: 'M.8,.14 L.5,.0 L.16,.2 L.06,.55 L.2,.9 L.52,1 L.82,.84', D: 'M.1,0 L.12,1 L.55,.88 L.8,.5 L.6,.12 L.1,0', E: 'M.74,.02 L.12,.04 L.1,.98 L.76,.96 M.12,.5 L.6,.46', F: 'M.76,.02 L.12,.04 L.1,1 M.12,.5 L.6,.46', G: 'M.8,.16 L.5,0 L.14,.22 L.06,.6 L.24,.95 L.6,.98 L.82,.8 L.8,.56 L.5,.56', H: 'M.1,0 L.12,1 M.76,0 L.74,1 M.12,.52 L.75,.48', I: 'M.2,0 L.22,1', J: 'M.6,0 L.58,.78 L.4,1 L.1,.86', K: 'M.1,0 L.12,1 M.74,0 L.13,.56 L.78,1', L: 'M.12,0 L.1,.97 L.72,.95', M: 'M.04,1 L.12,0 L.46,.62 L.82,0 L.9,1', N: 'M.1,1 L.12,0 L.74,1 L.76,0', O: 'M.44,0 L.12,.2 L.06,.6 L.26,.97 L.6,.98 L.82,.7 L.78,.24 L.44,0', P: 'M.1,1 L.12,.02 L.6,.04 L.74,.28 L.54,.52 L.12,.54', Q: 'M.44,0 L.12,.2 L.06,.6 L.26,.97 L.6,.98 L.82,.7 L.78,.24 L.44,0 M.54,.74 L.9,1.06', R: 'M.1,1 L.12,.02 L.6,.04 L.72,.26 L.54,.5 L.12,.52 M.36,.52 L.78,1', S: 'M.74,.12 L.44,0 L.14,.18 L.2,.42 L.62,.56 L.76,.8 L.5,1 L.08,.88', T: 'M0,.04 L.84,0 M.42,.03 L.44,1', U: 'M.1,0 L.1,.7 L.3,.98 L.6,.96 L.76,.7 L.76,0', V: 'M.04,0 L.42,1 L.82,0', W: 'M.02,0 L.24,1 L.46,.4 L.68,1 L.9,0', X: 'M.06,0 L.78,1 M.78,0 L.06,1', Y: 'M.04,0 L.42,.5 L.8,0 M.42,.5 L.42,1', Z: 'M.08,.04 L.78,.02 L.06,.97 L.8,.95', '\'': 'M.3,-.04 L.22,.24', '-': 'M.1,.54 L.6,.5', '.': 'M.2,.94 L.26,1', '?': 'M.1,.2 L.34,0 L.66,.12 L.6,.38 L.36,.54 L.36,.72 M.35,.92 L.37,.98', '!': 'M.3,0 L.28,.7 M.27,.92 L.29,.98', '°': 'M.2,0 L.06,.14 L.2,.28 L.36,.14 L.2,0' }, ACC = { É: ['E', 'M.3,-.12 L.56,-.3'], È: ['E', 'M.56,-.12 L.3,-.3'], À: ['A', 'M.56,-.12 L.3,-.3'], Ô: ['O', 'M.22,-.12 L.44,-.3 L.66,-.12'], Û: ['U', 'M.22,-.12 L.44,-.3 L.66,-.12'], Ç: ['C', 'M.5,1 L.42,1.2'] };
const traits = s => s.split('M').slice(1).map(q => q.trim().split(' ').map(p => p.replace('L', '').split(',').map(Number)));
export function manuscrit(x, texte, cx, cy, h, coul, l = h * .10, k = 1.5) { const lettres = [...texte.toUpperCase()], larg = c => c === ' ' ? .42 : 'I\'.!'.includes(c) ? .46 : 'MW'.includes(c) ? 1.06 : .96, tot = lettres.reduce((a, c) => a + larg(c), 0) * h * .72; let X = cx - tot / 2; for (const c of lettres) { const a = ACC[c], src = a ? [LET[a[0]], a[1]] : [LET[c] || (TR[c] ? null : '')], y = cy - h / 2 + (Math.random() - .5) * h * .10, i = (Math.random() - .5) * .10; if (TR[c] && !LET[c]) chiffre(x, c, X, y, h, coul, k); else for (const s of src) for (const t of traits(s || '')) trait(x, t.map(([u, v]) => [X + (u + v * i) * h * .72, y + v * h]), l, coul, k); X += larg(c) * h * .72; } }
/** les manques : la craie n'accroche pas partout */
export function grain(x, w, h, q = .35) { const i = x.getImageData(0, 0, w, h), d = i.data; for (let k = 3; k < d.length; k += 4) if (d[k]) d[k] *= Math.random() < q ? .25 + .5 * Math.random() : 1; x.putImageData(i, 0, 0); }
export function chiffre(x, n, X, Y, h, coul, k) { for (const t of TR[n]) trait(x, t.map(([a, b]) => [X + a * h * .62, Y + b * h]), h * .085, coul, k); }
