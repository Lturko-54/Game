// Silverdread — partie à 4 max, liaison directe (WebRTC via PeerJS), l'hôte fait autorité ; se reconnecte seule
const PRE = 'silverdread-6-';
export const N = { hote: true, moi: 0, code: '', liens: new Map(), surMsg: () => { }, surArrivee: () => { }, surDepart: () => { }, surPerdu: () => { }, flux: null, peer: null, seul: true };
const code = () => Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPRSTUVWXYZ'[Math.random() * 23 | 0]).join('');
const attendre = p => new Promise((ok, ko) => { const m = setTimeout(() => ko(new Error('Service de connexion injoignable')), 12000); p.on('open', () => { clearTimeout(m); ok(); }); p.on('error', e => { clearTimeout(m); ko(e); }); });
export async function micro() { try { N.flux = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch (e) { N.flux = null; } return !!N.flux; }
/** niveau de ma voix, de 0 à 1 : DARKMONKEY l'entend */
let an = null, anB = null, fond = .006, voi = 0, voiT = 0; export function voix() { if (!N.flux) return 0; try { if (!an) { const c = new (window.AudioContext || window.webkitAudioContext)(); an = c.createAnalyser(); an.fftSize = 512; anB = new Float32Array(512); c.createMediaStreamSource(N.flux).connect(an); an.c = c; } if (an.c.state === 'suspended') an.c.resume(); const t = performance.now(); if (t - voiT < 45) return voi; voiT = t; an.getFloatTimeDomainData(anB); let s = 0; for (const x of anB) s += x * x; s = Math.sqrt(s / 512); fond += (s - fond) * (s < fond ? .2 : .004); voi = Math.max(0, Math.min(1, (s - fond * 2.4 - .012) / .11)); return voi; } catch (e) { return 0; } }
const sons = new Map(); function entendre(a) { a.on('stream', s => { const e = sons.get(a.peer) || new Audio(); sons.set(a.peer, e); e.srcObject = s; e.autoplay = true; e.play().catch(() => { }); }); }
function appels() { N.peer.on('call', a => { a.answer(N.flux || undefined); entendre(a); }); N.peer.on('disconnected', () => { try { N.peer.reconnect(); } catch (e) { } }); }
export async function creer() {
  for (let i = 0; i < 4; i++) { N.code = code(); const p = new Peer(PRE + N.code); try { await attendre(p); N.peer = p; break; } catch (e) { p.destroy(); if (e.type !== 'unavailable-id') throw e; } }
  N.hote = true; N.moi = 0; N.seul = false; appels(); N.peer.on('error', () => { });
  N.peer.on('connection', c => c.on('open', () => { const v = +c.metadata?.id || 0; let id = v && (!N.liens.get(v)?.open || c.metadata.cle === N.cles?.[v]) ? v : [1, 2, 3].find(k => !N.liens.has(k)); if (!id) { c.send({ k: 'plein' }); setTimeout(() => c.close(), 500); return; }
    const vieux = N.liens.get(id); (N.cles ||= {})[id] = c.metadata?.cle; N.liens.set(id, c); if (vieux && vieux !== c) try { vieux.close(); } catch (e) { } c.send({ k: 'salut', id, pairs: [...N.liens].filter(([k]) => k !== id).map(([, x]) => x.peer) }); c.on('data', m => { m.de = id; N.surMsg(m); if (m.r) for (const [k, x] of N.liens) if (k !== id && x.open) x.send(m); }); c.on('close', () => { if (N.liens.get(id) === c) N.surDepart(id); }); N.surArrivee(id, !!v); }));
  return N.code;
}
const cle = Math.random().toString(36).slice(2);
/** ouvre le lien vers l'hôte ; sert aussi à revenir après une coupure */
function lier(c, retour) {
  return new Promise((ok, ko) => { const p = N.peer, l = p.connect(PRE + c, { reliable: true, metadata: { id: retour ? N.moi : 0, cle } }); if (!l) return ko(new Error('Connexion impossible')); const m = setTimeout(() => { try { l.close(); } catch (e) { } ko(new Error('Pas de réponse : vérifie le code et que ton ami a bien la partie ouverte')); }, 15000), er = e => { clearTimeout(m); p.off('error', er); ko(e); }; p.on('error', er);
    l.on('data', d => { if (d.k === 'plein') return ko(new Error('Partie complète (4 joueurs)')); if (d.k === 'salut') { clearTimeout(m); p.off('error', er); N.moi = d.id; N.liens.set(0, l); if (N.flux) [PRE + c, ...d.pairs].forEach(x => { const a = p.call(x, N.flux); a && entendre(a); }); ok(d.id); } else { d.de ??= 0; N.surMsg(d); } }); l.on('close', () => { if (N.liens.get(0) === l) revenir(); }); });
}
let essai = 0; async function revenir() { if (essai) return; N.surDepart(0); for (essai = 1; essai < 26; essai++) { await new Promise(r => setTimeout(r, essai < 4 ? 900 : 3500)); try { if (N.peer.destroyed) { N.peer = new Peer(); await attendre(N.peer); appels(); } else if (N.peer.disconnected) N.peer.reconnect(); await lier(N.code, true); essai = 0; hote({ k: 'resync' }); return; } catch (e) { } } essai = 0; N.surPerdu(); }
export async function rejoindre(c) { const p = new Peer(); await attendre(p); N.peer = p; N.hote = false; N.seul = false; N.code = c; appels(); return lier(c); }
/** à tout le monde (relayé par l'hôte) */
export function diffuser(m) { if (N.hote) { m.de = 0; for (const l of N.liens.values()) l.open && l.send(m); } else { m.r = 1; const l = N.liens.get(0); l?.open && l.send(m); } }
/** à l'hôte seulement ; si on est l'hôte, traité sur place */
export function hote(m) { if (N.hote) { m.de = 0; N.surMsg(m); } else { const l = N.liens.get(0); l?.open && l.send(m); } }
