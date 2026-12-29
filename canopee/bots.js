// Hard Monkey — SINGES IA D'ESSAI (provisoire) : pour essayer La Chasse et Contagion avec un seul casque.
// Pour les retirer : supprimer ce fichier et chercher « bots. » et « OPT.bots » dans jeu.js, chasse.js et incarne.js.
// Tout reste chez l'hôte : les IA n'existent que s'il n'y a aucun vrai joueur avec lui.
import * as T from './lib/three.module.js';
import { N } from './reseau.js';
import { appui, aller, lieu } from './monde.js';
import { nav, Route, caseDe, centre, hasardPres } from './nav.js';
import { NIVEAUX } from './niveau.js';
import { Singe } from './persos.js';
import { P, G, OPT, autres, temps, partir } from './jeu.js';
import { PR, libreProie } from './chasse.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), Y = () => V(0, 1, 0), MONSTRES = ['gorille', 'ecorche', 'traqueuse', 'recousu'];
const voulu = () => N.hote && !N.liens.size && !G.va && (G.ph === 'planque' || G.ph === 'chasse' && ['monstre', 'contagion'].includes(G.ch?.jeu)) ? OPT.bots || 0 : 0;

function creer(id) {
  const a = { id, ia: { pos: V(), yaw: 0, but: V(), t: 0, sn: 0, der: V() }, s: new Singe(id), tete: { p: V(), q: new T.Quaternion() }, mains: [0, 1].map(() => ({ p: V(), q: new T.Quaternion() })), armes: [null, null], neuf: 1, nom: `IA ${id}`, skin: id, mon: MONSTRES[(Math.random() * 4) | 0], vip: false, acc: '', arm: [null, null], tient: [0, 0], g: [0, 0], perdu: 0, zone: '', c: new Array(21).fill(0) };
  autres.set(id, a); return a;
}
function poser(a, q) { if (!q) return; const b = a.ia; b.pos.set(q[0], q[1], q[2]); b.route = null; b.l = null; b.t = 0; a.neuf = 1; }
/** au début d'une manche : chacun à son départ */
function depart(a) {
  const C = G.ch, p = NIVEAUX[C.niveau]?.pts; a.perdu = 0; a.ia.mort = 0; if (!p) return;
  const q = C.m.includes(a.id) && p.monstre?.length ? p.monstre[a.id % p.monstre.length] : p.departs[a.id % p.departs.length]; poser(a, q);
}
/** un chemin à soi, calculé sur plusieurs images */
function viser(a, g, but) {
  const b = a.ia; if (b.src !== g) { b.src = g; b.N = { ...g, g: new Float32Array(g.t.length), p: new Int32Array(g.t.length), v: new Uint32Array(g.t.length), f: new Uint32Array(g.t.length), s: 0 }; }
  b.but.copy(but); b.route = new Route(b.N, caseDe(b.N, b.pos, 5), caseDe(b.N, but, 8), [1, 40, 60]);
}
function marcher(a, v, dt) {
  const b = a.ia; if (b.route?.avance(600)) { b.l = b.route.l?.map(k => centre(b.N, k)) || null; b.route = null; b.i = 1; }
  const q = b.l?.[b.i]; if (!q) return false; const dx = q.x - b.pos.x, dz = q.z - b.pos.z, d = Math.hypot(dx, dz), pas = v * dt;
  if (d <= pas) { b.pos.x = q.x; b.pos.z = q.z; b.i++; } else { b.pos.x += dx / d * pas; b.pos.z += dz / d * pas; b.yaw = Math.atan2(-dx, -dz); }
  b.pos.y = appui(b.pos.x, b.pos.y + .6, b.pos.z); return true;
}
const tete = id => id === N.moi ? P.tete.p : autres.get(id)?.tete.p;
function penser(a, dt, envoyer) {
  const C = G.ch, b = a.ia, g = nav(C.niveau); if (!g) return 0; const monstre = C.m.includes(a.id), tenu = Object.values(PR).some(p => p.a === a.id), pris = PR[a.id];
  if (tenu) { b.route = b.l = null; return 0; }
  if (b.choc > temps) return 0;
  if (b.liane) { const p = tete(b.liane.de); if (!p || temps - b.liane.t > 1.9) b.liane = null; else if (temps - b.liane.t > .16) { const d = V().subVectors(p, b.pos).setY(0); if (d.length() > 1) b.pos.addScaledVector(d.normalize(), 5 * dt); b.pos.y = appui(b.pos.x, b.pos.y + .6, b.pos.z); b.route = b.l = null; return 1; } }
  if (pris) { /* il tient quelqu'un : deux secondes et demie pour se débattre, puis il l'achève */
    const p = tete(pris.a); if (!p) return 0; b.yaw = Math.atan2(b.pos.x - p.x, b.pos.z - p.z); if (temps - pris.t > 2.5 && !(b.achever > temps)) { b.achever = temps + 1; envoyer({ k: 'carr', a: pris.a, os: 2, q: p.toArray() }); } b.route = b.l = null; return 0;
  }
  if ((b.t -= dt) < 0 && !b.route) {
    if (monstre) { /* le plus proche à attraper */ let c = null, m = 1e9; for (const i of [N.moi, ...autres.keys()]) if (libreProie(i)) { const d = tete(i).distanceTo(b.pos); if (d < m) { m = d; c = tete(i); } } b.t = .8; if (c) viser(a, g, V(c.x, appui(c.x, c.y, c.z), c.z)); else if (!b.l?.[b.i]) { const k = hasardPres(g, b.pos, 3, 12); if (k >= 0) viser(a, g, centre(g, k)); } }
    else { const M = C.m.map(tete).filter(Boolean), loin = q => Math.min(99, ...M.map(p => p.distanceTo(q))), peur = loin(b.pos) < 6; b.t = peur ? 1.2 : 3 + Math.random() * 4; let q = null; for (let i = 0; i < (peur ? 8 : 1); i++) { const k = hasardPres(g, b.pos, 4, 14); if (k >= 0) { const c = centre(g, k); if (!q || loin(c) > loin(q)) q = c; } } if (q && (peur || !b.l?.[b.i])) viser(a, g, q); }
  }
  let va = 0; if (C.e === 'jeu' || !monstre && C.e === 'pret') va = marcher(a, monstre ? 2.2 : 1.9, dt) ? 1 : 0;
  if (monstre && C.e === 'jeu' && !(b.prise > temps)) for (const i of [N.moi, ...autres.keys()]) if (libreProie(i) && Math.hypot(tete(i).x - b.pos.x, tete(i).z - b.pos.z) < 1.3 && Math.abs(tete(i).y - b.pos.y - 1) < 1.2) { b.prise = temps + 4; envoyer({ k: 'cprise', a: i, m: 0 }); break; }
  return va;
}
/** la pose envoyée au jeu : la tête, puis les deux mains */
function corps(a, va) {
  const b = a.ia, q = new T.Quaternion().setFromAxisAngle(Y(), b.yaw), t = V(b.pos.x, b.pos.y + 1, b.pos.z), pas = va ? temps * 9 + a.id : 0;
  const pts = [t, ...[-1, 1].map(s => V(s * .28, -.42 + (va ? .08 * Math.sin(pas + s * 1.6) : 0), -.25 + (va ? .16 * Math.sin(pas + s * 1.6) : 0)).applyQuaternion(q).add(t))];
  a.c = pts.flatMap(p => [p.x, p.y, p.z, q.x, q.y, q.z, q.w]); a.pieds = b.pos.y; a.vu = temps; a.absent = false;
}
/** à chaque image */
export function maj(dt) {
  const n = voulu(); for (const a of [...autres.values()]) if (a.ia && (a.id > n || N.liens.size)) partir(a.id);
  if (!n) return; for (let id = 1; id <= n; id++) if (!autres.has(id)) creer(id);
  const C = G.ch, ici = lieu.v;
  for (const a of autres.values()) {
    const b = a.ia; if (!b) continue; const envoyer = m => N.surMsg({ ...m, de: a.id }); let va = 0;
    if (G.ph === 'planque') { if (a.zone !== 'planque') { b.manche = -1; a.zone = 'planque'; poser(a, NIVEAUX.planque?.pts.departs[a.id % 4]); b.yaw = 0; a.perdu = 0; } }
    else if (C.e === 'charge') { envoyer({ k: 'cpret' }); b.manche = -1; a.zone = C.niveau; }
    else {
      try {
        aller(C.niveau);
        if (b.manche !== C.r) { b.manche = C.r; depart(a); }
        const mort = C.jeu === 'monstre' && !C.m.includes(a.id) && !(C.vies[a.id] > 0); a.zone = mort ? 'vue' : C.niveau;
        if (!mort && (C.e === 'jeu' || C.e === 'pret')) va = penser(a, dt, envoyer);
        /* le sonar : une IA qui vient de bouger est repérée */
        if (C.jeu === 'monstre' && C.sn && !(C.sn & 1) && b.sn !== C.sn) { b.sn = C.sn; if (!mort && va) envoyer({ k: 'cvu' }); }
      } finally { aller(ici); }
    }
    corps(a, va);
  }
}
/** un membre arraché à une IA */
export function arrache(id, bit) { const a = autres.get(id); if (a?.ia) a.perdu |= bit; }
/** liane et décharge agissent aussi sur elles */
export function liane(id, de) { const a = autres.get(id); if (a?.ia) a.ia.liane = { de, t: temps }; }
export function choc(ids) { for (const id of ids) { const a = autres.get(id); if (a?.ia) a.ia.choc = temps + 3; } }
