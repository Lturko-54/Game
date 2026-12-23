// Silverdread — les serveurs publics, sans serveur central : le premier hôte public d'une langue tient l'annuaire ; s'il part, un autre prend sa place
import { N } from './reseau.js';
const PRE = 'silverdread-liste-1-', CASES = ['a', 'b'], VIE = 15000;
export const LANGUES = [['fr', 'Français'], ['en', 'English'], ['xx', 'Autres langues']];
const A = { l: null, info: null, peer: null, lien: null, reg: new Map(), t: 0, ok: 0, occupe: 0, n: 0 }; let horloge = 0;
const texte = (s, n) => String(s ?? '').replace(/[^\p{L}\p{N} .,'·:!?()-]/gu, '').slice(0, n), attente = ms => new Promise(r => setTimeout(r, ms));
/** rien de ce qui vient du réseau n'est affiché tel quel */
const propre = i => i && /^[A-Z]{4}$/.test(i.c) ? { c: i.c, l: LANGUES.some(l => l[0] === i.l) ? i.l : 'xx', h: texte(i.h, 14) || 'Joueur 1', n: Math.max(1, Math.min(4, i.n | 0)), m: Math.max(2, Math.min(4, i.m | 0)), j: texte(i.j, 26), v: texte(i.v, 20), e: i.e ? 1 : 0 } : null;
export const estPublic = () => A.l;
const maFiche = () => propre({ ...A.info(), c: N.code, l: A.l });
/* ---------- côté annuaire ---------- */
function tenir(p) { A.peer = p; A.reg.clear(); p.on('connection', c => { if (A.reg.size > 90) return c.close(); c.on('data', m => { if (m?.i) { const i = propre(m.i); if (i) A.reg.set(c, { i, t: Date.now() }); c.send({ ok: 1 }); } else if (m?.q) c.send({ l: liste() }); }); c.on('close', () => A.reg.delete(c)); c.on('error', () => A.reg.delete(c)); }); p.on('disconnected', () => { try { p.reconnect(); } catch (e) { } }); p.on('error', () => { }); p.on('close', () => { if (A.peer === p) A.peer = null; }); }
const liste = () => { const t = Date.now(), l = A.l ? [maFiche()] : []; for (const [c, r] of A.reg) if (t - r.t < VIE) l.push(r.i); else { A.reg.delete(c); try { c.close(); } catch (e) { } } return l.filter(Boolean).slice(0, 60); };
/* ---------- côté hôte public ---------- */
const joindre = (id, r, ms) => new Promise((ok, ko) => { const p = N.peer; if (!p || p.destroyed) return ko(); const c = p.connect(id, { reliable: true, metadata: { r } }); if (!c) return ko(); const fin = f => { clearTimeout(m); p.off('error', er); f(); }, m = setTimeout(() => fin(() => { try { c.close(); } catch (e) { } ko(); }), ms), er = e => { if (e.type === 'peer-unavailable' && String(e.message).includes(id)) fin(() => { try { c.close(); } catch (_) { } ko(); }); }; p.on('error', er); c.on('open', () => fin(() => ok(c))); });
const prendre = id => new Promise((ok, ko) => { const p = new Peer(id), m = setTimeout(() => { p.destroy(); ko(); }, 9000); p.on('open', () => { clearTimeout(m); ok(p); }); p.on('error', e => { if (p.open) return; clearTimeout(m); p.destroy(); ko(e); }); });
async function inscrire() {
  if (A.occupe) return; A.occupe = 1; const n = A.n; try {
    /* la place est libre : je tiens l'annuaire ; elle est prise : je m'y inscris ; elle est prise mais muette : la suivante */
    for (const k of CASES) { const id = PRE + A.l + '-' + k; try { const p = await prendre(id); if (n !== A.n) return p.destroy(); return tenir(p); } catch (e) { } if (n !== A.n) return; try { const c = await joindre(id, 'h', 6500); if (n !== A.n) return c.close(); A.lien = c; A.ok = Date.now(); c.on('data', m => { if (m?.ok) A.ok = Date.now(); }); c.on('close', () => { if (A.lien === c) A.lien = null; }); c.send({ i: maFiche() }); return; } catch (e) { } if (n !== A.n) return; }
    await attente(1500 + Math.random() * 4000);
  } finally { A.occupe = 0; }
}
function battre() { if (!A.l || !N.peer || N.seul || !N.hote) return retirer(); if (A.peer) { if (!A.peer.destroyed) return; A.peer = null; } if (A.lien?.open) { if (Date.now() - A.ok > 13000) { const c = A.lien; A.lien = null; try { c.close(); } catch (e) { } return; } if ((A.t += 1) % 4 === 0) A.lien.send({ i: maFiche() }); } else inscrire(); }
/** rend le groupe visible dans la liste de cette langue ; info() donne { h: nom de l'hôte, n, m, j: jeu, v: niveau, e: en partie } */
export function publier(l, info) { retirer(); A.l = l; A.info = info; A.n++; horloge = setInterval(battre, 1000); battre(); }
/** un changement (arrivée, départ, partie lancée) se voit tout de suite */
export const signaler = () => { if (A.lien?.open) A.lien.send({ i: maFiche() }); };
export function retirer() { A.n++; A.l = null; clearInterval(horloge); try { A.lien?.close(); } catch (e) { } try { A.peer?.destroy(); } catch (e) { } A.lien = A.peer = null; A.reg.clear(); }
/* ---------- côté joueur ---------- */
let tmp = null; const MORTS = new Map(); /** un serveur qui n'a pas répondu disparaît un moment de la liste */
export const oublierServeur = c => MORTS.set(c, Date.now() + 40000);
/** cherche les serveurs de toutes les langues ; sur(liste, fini) est appelé à chaque réponse */
export async function chercher(sur) {
  let p = N.peer; if (!p || p.destroyed || p.disconnected) { if (!tmp || tmp.destroyed || tmp.disconnected) { try { tmp?.destroy(); } catch (e) { } tmp = new Peer(); await new Promise((ok, ko) => { const m = setTimeout(() => ko(new Error('Service de connexion injoignable')), 10000); tmp.on('open', () => { clearTimeout(m); ok(); }); tmp.on('error', e => { if (e.type !== 'peer-unavailable') { clearTimeout(m); ko(e); } }); }); } p = tmp; }
  const L = new Map(), donner = f => { const t = Date.now(); sur([...L.values()].filter(i => !((MORTS.get(i.c) || 0) > t)).sort((a, b) => (a.n >= a.m) - (b.n >= b.m) || b.n - a.n || a.c.localeCompare(b.c)), f); }; const attentes = [];
  if (A.peer) for (const i of liste()) L.set(i.c, i); for (const [l] of LANGUES) for (const k of CASES) { const id = PRE + l + '-' + k; if (A.peer?.id === id) continue; attentes.push(new Promise(ok => { const c = p.connect(id, { reliable: true, metadata: { r: 'c' } }); if (!c) return ok(); const fin = () => { clearTimeout(m); p.off('error', er); try { c.close(); } catch (e) { } ok(); }, m = setTimeout(fin, 6500), er = e => { if (e.type === 'peer-unavailable' && String(e.message).includes(id)) fin(); }; p.on('error', er); c.on('open', () => c.send({ q: 1 })); c.on('data', m_ => { if (Array.isArray(m_?.l)) { for (const i of m_.l.slice(0, 60)) { const q = propre(i); if (q) L.set(q.c, q); } donner(false); fin(); } }); })); }
  donner(false); await Promise.all(attentes); donner(true);
}
export const libererRecherche = () => { try { tmp?.destroy(); } catch (e) { } tmp = null; };
export const etatAnnuaire = () => ({ l: A.l, tient: !!A.peer, id: A.peer?.id, lie: !!A.lien?.open, inscrits: A.reg.size });
