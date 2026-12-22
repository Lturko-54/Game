// La Canopée — partie à 4 max, liaison directe (WebRTC via PeerJS), l'hôte fait autorité
const PRE = 'canopee-vr-';
export const N = { hote: true, moi: 0, code: '', liens: new Map(), surMsg: () => { }, surArrivee: () => { }, surDepart: () => { }, flux: null, peer: null, seul: true };
const code = () => Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPRSTUVWXYZ'[Math.random() * 23 | 0]).join('');
const attendre = p => new Promise((ok, ko) => { const m = setTimeout(() => ko(new Error('Service de connexion injoignable')), 12000); p.on('open', () => { clearTimeout(m); ok(); }); p.on('error', e => { clearTimeout(m); ko(e); }); });
export async function micro() { try { N.flux = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch (e) { N.flux = null; } return !!N.flux; }
function entendre(a) { a.on('stream', s => { const e = new Audio(); e.srcObject = s; e.autoplay = true; e.play().catch(() => { }); }); }
function appels() { N.peer.on('call', a => { a.answer(N.flux || undefined); entendre(a); }); }
export async function creer() {
  for (let i = 0; i < 4; i++) { N.code = code(); const p = new Peer(PRE + N.code); try { await attendre(p); N.peer = p; break; } catch (e) { p.destroy(); if (e.type !== 'unavailable-id') throw e; } }
  N.hote = true; N.moi = 0; N.seul = false; appels(); N.peer.on('disconnected', () => { try { N.peer.reconnect(); } catch (e) { } });
  N.peer.on('connection', c => c.on('open', () => { const pris = [...N.liens.keys()], id = [1, 2, 3].find(k => !pris.includes(k)); if (!id) { c.send({ k: 'plein' }); setTimeout(() => c.close(), 500); return; }
    N.liens.set(id, c); c.send({ k: 'salut', id, pairs: [...N.liens].filter(([k]) => k !== id).map(([, x]) => x.peer) }); c.on('data', m => { m.de = id; N.surMsg(m); if (m.r) for (const [k, x] of N.liens) if (k !== id && x.open) x.send(m); }); c.on('close', () => { N.liens.delete(id); N.surDepart(id); diffuser({ k: 'parti', id }); }); N.surArrivee(id); }));
  return N.code;
}
export function rejoindre(c) {
  return new Promise(async (ok, ko) => { const p = new Peer(); try { await attendre(p); } catch (e) { return ko(e); } N.peer = p; N.hote = false; N.seul = false; N.code = c; appels(); p.on('error', e => ko(e)); const l = p.connect(PRE + c, { reliable: true }), m = setTimeout(() => ko(new Error('Pas de réponse : vérifie le code et que ton ami a bien la partie ouverte')), 15000);
    l.on('data', d => { if (d.k === 'plein') return ko(new Error('Partie complète (4 joueurs)')); if (d.k === 'salut') { clearTimeout(m); N.moi = d.id; N.liens.set(0, l); if (N.flux) [PRE + c, ...d.pairs].forEach(x => { const a = p.call(x, N.flux); a && entendre(a); }); ok(d.id); } else { d.de ??= 0; N.surMsg(d); } }); l.on('close', () => N.surDepart(0)); });
}
/** à tout le monde (relayé par l'hôte) */
export function diffuser(m) { if (N.hote) { m.de = 0; for (const l of N.liens.values()) l.open && l.send(m); } else { m.r = 1; N.liens.get(0)?.send(m); } }
/** à l'hôte seulement ; si on est l'hôte, traité sur place */
export function hote(m) { if (N.hote) { m.de = 0; N.surMsg(m); } else N.liens.get(0)?.send(m); }
