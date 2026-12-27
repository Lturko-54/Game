// Hard Monkey — le panneau des serveurs publics, sur le mur de droite de la planque
import * as Son from './son.js';
import * as T from './lib/three.module.js';
import { N } from './reseau.js';
import { LANGUES, publier, retirer, signaler, estPublic, chercher, oublierServeur } from './annuaire.js';
import { JEUX, NOMN } from './chasse.js';
import { choix, surPourQuitter, aConfirmer } from './planque.js';
import { P, G, nb, temps, message, nomDe, changerGroupe, OPT, memoriser } from './jeu.js';
const LIG = 5, E = { l: [], page: 0, cherche: 0, t: -99, fini: 0 }; let cle = '';
/** ce que les autres lisent sur ce groupe */
const fiche = () => { const c = choix(), n = !['histoire', 'survie'].includes(c.jeu); return { h: nomDe(N.moi), n: nb(), m: N.max, j: JEUX[c.jeu]?.[0] || '', v: n ? NOMN[c.niveau] || '' : '', e: G.ph !== 'planque' && G.ph !== 'attente' }; };
export const langue = () => { if (!LANGUES.some(l => l[0] === OPT.lang)) { const n = (navigator.language || 'fr').slice(0, 2).toLowerCase(); OPT.lang = n === 'fr' ? 'fr' : n === 'en' ? 'en' : 'xx'; } return OPT.lang; };
/** l'hôte ouvre son groupe à tous, dans la liste de cette langue ; crée d'abord un groupe s'il joue seul */
export async function rendrePublic(l = langue()) { if (N.seul) { await changerGroupe(null); if (N.seul) return false; } if (!N.hote) { message('Seul celui qui a créé le groupe peut le rendre public.', 4); return false; } publier(l, fiche); message(`Ton groupe est public (${LANGUES.find(q => q[0] === l)[1]}). Tout le monde peut entrer et t'entendre.`, 6); return true; }
export function rendrePrive() { retirer(); message('Ton groupe est privé : on y entre seulement avec le code.', 4); }
export async function actualiser() { if (E.cherche) return; E.cherche = 1; E.t = temps; try { await chercher((l, f) => { E.att = l.filter(i => i.c !== N.code); E.fini = f; poserListe(); }); } catch (e) { E.fini = 1; } E.cherche = 0; }
/** la liste ne bouge pas sous une main posée près de l'écran */
let fige = () => false; export const figerListe = f => { fige = f; };
function poserListe() { if (E.att && !fige()) { E.l = E.att; E.att = null; } }
const visibles = () => E.l.filter(i => i.l === langue()), pages = () => Math.max(1, Math.ceil(visibles().length / LIG));
export function batirServeurs({ ouvrirMur, bouton, cadre }) {
  ouvrirMur(5.965, .42, -Math.PI / 2); const txt = (c, t, x, y, f, k = '#fff3da', a = 'center', m) => { c.textAlign = a; c.fillStyle = k; c.font = f; c.fillText(t, x, y, m); }, S_ = 'system-ui,sans-serif';
  bouton('stitre', 0, 0, 2.83, 2.9, .3, (c, w, h) => { cadre(c, w, h, 'rgba(12,9,6,.9)', '#6b4a2a'); txt(c, 'Serveurs publics', w / 2, 52, '700 44px Georgia,serif', '#ffcf7a'); });
  LANGUES.forEach(([k, t], i) => bouton('slang', k, -.98 + i * .98, 2.52, .94, .26, (c, w, h, a, sur) => { const n = E.l.filter(q => q.l === k).length; cadre(c, w, h, a ? '#a8501a' : sur ? '#4a3a2a' : 'rgba(20,14,10,.92)', a ? '#ffcf7a' : '#6b4a2a', 14); txt(c, `${t}${n ? ` (${n})` : ''}`, w / 2, 44, `700 ${k === 'xx' ? 26 : 31}px ${S_}`, '#fff3da', 'center', w - 20); }));
  for (let i = 0; i < LIG; i++) bouton('serv', i, 0, 2.19 - i * .32, 2.9, .3, (c, w, h, a, sur) => {
    const s = visibles()[E.page * LIG + i]; if (!s) { c.fillStyle = 'rgba(12,9,6,.62)'; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, 14); c.fill(); if (!i) txt(c, E.cherche && !E.fini ? 'Recherche des serveurs…' : E.t < 0 ? 'Touche « Actualiser »' : 'Aucun serveur ouvert ici. Crée le premier !', w / 2, 50, `600 30px ${S_}`, '#c9b590'); return; }
    const p = s.n >= s.m; cadre(c, w, h, p ? 'rgba(30,22,16,.92)' : sur ? '#2f6a45' : '#1d3f2c', p ? '#5a4a3a' : '#9dffc4', 14); if (aConfirmer('serv' + s.c)) return txt(c, 'Quitter ton groupe ? Touche encore', w / 2, 52, `800 32px ${S_}`, '#ffcf7a'); txt(c, s.h, 24, 36, `800 32px ${S_}`, p ? '#a89a84' : '#fff', 'left', 250); txt(c, `${s.j}${s.v ? ' · ' + s.v : ''}${s.e ? ' · en partie' : ' · dans la planque'}`, 24, 65, `500 23px ${S_}`, '#cfe0d2', 'left', w - 210); txt(c, p ? 'complet' : `${s.n}/${s.m}`, w - 24, 52, `800 ${p ? 30 : 42}px ${S_}`, p ? '#d08a6a' : '#7dffb8', 'right'); });
  bouton('spub', 0, 0, .56, 2.9, .34, (c, w, h, a, sur) => { const l = estPublic(); cadre(c, w, h, l ? sur ? '#7a5226' : '#5a3a1a' : sur ? '#2f9a55' : '#1f7a40', '#9dffc4', 20); txt(c, l ? 'Mon groupe est PUBLIC · le rendre privé' : N.hote ? 'Rendre mon groupe public' : 'Groupe privé : le code pour entrer', w / 2, 57, `800 33px ${S_}`, '#fff', 'center', w - 30); });
  bouton('sact', 0, -.98, .22, .94, .27, (c, w, h, a, sur) => { cadre(c, w, h, sur ? '#4a3a2a' : 'rgba(20,14,10,.92)', '#6b4a2a', 14); txt(c, E.cherche ? 'Recherche…' : 'Actualiser', w / 2, 46, `700 32px ${S_}`); });
  bouton('spage', 0, 0, .22, .94, .27, (c, w, h, a, sur) => { cadre(c, w, h, sur ? '#4a3a2a' : 'rgba(20,14,10,.92)', '#6b4a2a', 14); txt(c, `Page ${E.page + 1}/${pages()}`, w / 2, 46, `700 32px ${S_}`); });
  bouton('smax', 0, .98, .22, .94, .27, (c, w, h, a, sur) => { cadre(c, w, h, sur ? '#4a3a2a' : 'rgba(20,14,10,.92)', '#6b4a2a', 14); txt(c, `Places : ${N.max}`, w / 2, 46, `700 32px ${S_}`); });
}
export const estServeur = k => ['stitre', 'slang', 'serv', 'spub', 'sact', 'spage', 'smax'].includes(k), actifServeur = b => b.k === 'slang' && b.v === langue();
export const cleServeur = b => b.k === 'serv' ? JSON.stringify(visibles()[E.page * LIG + b.v] || [E.cherche, E.fini, E.t < 0]) : [E.l.length, E.cherche, E.page, langue(), estPublic(), N.max, N.hote].join();
export async function presserServeur(b) {
  if (b.k === 'slang') { OPT.lang = b.v; E.page = 0; memoriser(); if (estPublic()) publier(b.v, fiche); return; } if (b.k === 'sact') return actualiser(); if (b.k === 'spage') { E.page = (E.page + 1) % pages(); return; } if (b.k === 'smax') { if (!N.hote) return message('Seul celui qui a créé le groupe règle les places.', 3); N.max = N.max >= 4 ? Math.max(2, nb()) : N.max + 1; signaler(); return; }
  if (b.k === 'spub') return estPublic() ? rendrePrive() : rendrePublic(); if (b.k === 'serv') { const s = visibles()[E.page * LIG + b.v]; if (!s) return; if (s.n >= s.m) return message('Ce serveur est complet.', 3); if (!surPourQuitter('serv' + s.c)) return; entrerServeur(s.c); }
}
/** entre dans un serveur ; s'il ne répond plus, il quitte la liste */
export async function entrerServeur(c) { retirer(); await changerGroupe(c); if (N.code !== c || N.seul) { oublierServeur(c); E.l = E.l.filter(i => i.c !== c); } }
/** à chaque image : la liste se met à jour toute seule quand on est devant */
export function majServeurs() { poserListe(); if (estPublic()) { const k = JSON.stringify(fiche()); if (k !== cle) { cle = k; signaler(); } } if (P.zone === 'planque' && G.ph === 'planque' && P.tete.p.x > 2.4 && P.tete.p.z > -3.6 && P.tete.p.z < 2.6 && temps - E.t > 12) actualiser(); if (E.page >= pages()) E.page = 0; }
export { LANGUES, chercher, libererRecherche, estPublic, etatAnnuaire } from './annuaire.js';
