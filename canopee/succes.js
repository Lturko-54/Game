// Hard Monkey — succès, défi du jour, titres et accessoires : gardés dans l'appareil, aucun avantage en jeu
const L = [
  ['sortie', 'Dehors !', 'S\'échapper d\'une chasse', 1], ['quatre', 'Tour des cartes', 'S\'échapper des quatre cartes', 4], ['fantome', 'Fantôme', 'S\'échapper sans déclencher de poursuite', 1], ['souffle', 'Au dernier souffle', 'Sortir à moins de 3 secondes', 1],
  ['cauchemar', 'Cauchemar', 'S\'échapper en Cauchemar', 1], ['anguille', 'Anguille', 'Se libérer 5 fois des mains d\'un monstre', 5], ['magicien', 'Magicien', 'Lancer 15 leurres', 15], ['insolent', 'Insolent', 'Doigt d\'honneur à un monstre, puis sortir vivant', 1],
  ['baratineur', 'Baratineur', 'Obtenir sa pitié en le suppliant', 1], ['secouriste', 'Secouriste', 'Relever 3 amis', 3], ['patient0', 'Patient zéro', 'Contaminer 5 joueurs', 5], ['survivant', 'Survivant', 'Être le dernier survivant en Contagion', 1],
  ['predateur', 'Prédateur', 'Attraper 10 joueurs en DARKMONKEY', 10], ['labo', 'Évadé', 'Sortir du laboratoire de l\'histoire', 1], ['morvan', 'Trop de bruit', 'Faire fuir DARKMONKEY dans la canopée', 1], ['histoire', 'Bon vol', 'Finir l\'histoire', 1],
  ['boucher', 'Boucher', 'Couper 100 membres', 100], ['exterminateur', 'Exterminateur', 'Abattre 500 zombies', 500], ['tete', 'Entre les deux yeux', '50 zombies tués à la tête', 50], ['colosse', 'Colossal', 'Abattre un Colosse en Survie', 1],
  ['increvable', 'Increvable', 'Atteindre la vague 10', 1], ['intouchable', 'Intouchable', '3 vagues sans une égratignure', 3], ['agile', 'Singe agile', 'Parcours de la sandbox en moins de 90 s', 1], ['fouineur', 'Fouineur', 'Trouver une pièce secrète de la Backroom', 1],
  ['numero4', 'Le collier', 'Finir le chapitre 4', 1], ['sourd', 'Pas un bruit', 'Finir le chapitre 4 sans le réveiller', 1], ['or7', 'Tout fouillé', 'Trouver les 3 secrets du chapitre 4', 1],
  ['aline', 'Elle s\'appelait Aline', 'Finir le chapitre 5', 1], ['invisible', 'Élève invisible', 'Finir le chapitre 5 sans être vu', 1], ['or8', 'Bon élève', 'Trouver les 3 secrets du chapitre 5', 1],
  ['thomas', 'Il a répondu', 'Finir le chapitre 6', 1], ['standard', 'Standardiste', 'Finir le chapitre 6 sans rater un appel', 1], ['pizza', 'Quatre fromages', 'Offrir une pizza à SKINLESS', 1], ['or9', 'Oreille d\'or', 'Trouver les 3 secrets du chapitre 6', 1],
  ['keller', 'Il s\'est souvenu', 'Finir le chapitre 7', 1], ['courtjus', 'Pas de courant', 'Finir le chapitre 7 sans que FERROX t\'attrape', 1], ['aimant', 'Attraction fatale', 'Coller un chariot à FERROX', 1], ['or10', 'Chef de service', 'Trouver les 3 secrets du chapitre 7', 1],
  ['maison11', 'Fais comme chez toi', 'Finir le chapitre 8', 1], ['pasvolee', 'Pas touche', 'Finir le chapitre 8 sans perdre une pierre', 1], ['quatuor', 'Quatuor', 'Employer les quatre pierres dans la même vague', 1], ['or11', 'Propriétaire', 'Trouver les 3 secrets du chapitre 8', 1],
  ['lautre', 'Plus de bruit', 'Finir le chapitre 9', 1], ['piedsur', 'Pied sûr', 'Finir le chapitre 9 sans tomber dans le vide', 1], ['foudre12', 'Coup de foudre', 'Faire foudroyer ta propre doublure', 1], ['visage', 'Trois visages', 'Briser les trois visages de Morvan', 3], ['or12', 'De l\'autre côté', 'Trouver les 3 secrets du chapitre 9', 1]
];
export const SUC = L.map(([id, n, t, but]) => ({ id, n, t, but }));
/** accessoires : [identifiant, nom, succès nécessaires] */
export const ACC = [['', 'Aucun', 0], ['bandeau', 'Bandeau rouge', 4], ['yeuxv', 'Yeux verts', 8], ['cornes', 'Cornes', 12], ['aureole', 'Auréole', 16], ['epines', 'Dos d\'épines', 20]];
const NOMC = { arene: 'la forêt', couloirs: 'la Backroom', ecole: 'le collège', complexe: 'le grand laboratoire' };
const DEFI = [
  { t: 'S\'échapper de la Backroom', but: 1, q: (e, c) => e === 'sortie' && c.niveau === 'couloirs' }, { t: 'Couper 25 membres de zombies', but: 25, q: e => e === 'boucher' }, { t: 'S\'échapper du collège', but: 1, q: (e, c) => e === 'sortie' && c.niveau === 'ecole' },
  { t: 'Finir une vague de Survie sans une égratignure', but: 1, q: e => e === 'intouchable' }, { t: 'S\'échapper du grand laboratoire', but: 1, q: (e, c) => e === 'sortie' && c.niveau === 'complexe' }, { t: 'Se libérer 2 fois des mains d\'un monstre', but: 2, q: e => e === 'anguille' }, { t: 'S\'échapper de la forêt', but: 1, q: (e, c) => e === 'sortie' && c.niveau === 'arene' }
];
const jour = (d = new Date()) => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(), hier = () => { const d = new Date(); d.setDate(d.getDate() - 1); return jour(d); };
let E = { n: {}, c: {}, d: { j: 0, n: 0, ok: 0 }, s: 0, sj: 0 }; try { E = Object.assign(E, JSON.parse(localStorage.getItem('hm-succes') || localStorage.getItem('silverdread-succes') || '{}')); } catch (e) { }
let sale = 0, sur = () => { }; const garder = () => { sale = 0; try { localStorage.setItem('hm-succes', JSON.stringify(E)); } catch (e) { } };
export const fait = id => { const s = SUC.find(q => q.id === id); return !!s && (E.n[id] || 0) >= s.but; };
/** pour le code de sauvegarde : un bit par succès gagné */
export const bitsSucces = () => SUC.reduce((a, s, i) => a + (fait(s.id) ? 2 ** i : 0), 0), rendreSucces = b => { SUC.forEach((s, i) => { if (Math.floor(b / 2 ** i) % 2) E.n[s.id] = s.but; }); garder(); };
export const total = () => SUC.reduce((a, s) => a + (fait(s.id) ? 1 : 0), 0);
export const titres = () => ['', ...SUC.filter(s => fait(s.id)).map(s => s.id)];
export const nomTitre = id => SUC.find(s => s.id === id)?.n || '';
export const accLibres = () => { const t = total(); return ACC.filter(a => t >= a[2]).map(a => a[0]); };
/** f(texte, genre) : comment annoncer une réussite */
export const annoncer = f => { sur = f; };
export function defi() { const j = jour(); if (E.d.j !== j) E.d = { j, n: 0, ok: 0 }; const d = DEFI[new Date().getDay()]; return { ...d, n: E.d.n, ok: E.d.ok, serie: E.sj === j || E.sj === hier() ? E.s : 0 }; }
/** quelque chose vient d'arriver ; k : combien ; c : contexte (niveau…) */
let gel = 0; export const gelerSucces = v => { gel = v; };
export function evt(e, k = 1, c = {}) {
  if (gel && !c.libre) return; /* rien ne se gagne dans la sandbox, sauf le parcours */
  const d = defi(); if (!d.ok && d.q(e, c)) { E.d.n += k; sale = 1; if (E.d.n >= d.but) { E.d.ok = 1; E.s = E.sj === hier() ? E.s + 1 : 1; E.sj = jour(); sur(`Défi du jour réussi !${E.s > 1 ? ` ${E.s} jours de suite` : ''}`, 'defi'); garder(); } }
  if (e === 'sortie' && NOMC[c.niveau] && !E.c[c.niveau]) { E.c[c.niveau] = 1; evt('quatre'); }
  const s = SUC.find(q => q.id === e); if (!s || (E.n[e] || 0) >= s.but) return sale && garderBientot(); const a0 = accLibres().length; E.n[e] = Math.min(s.but, (E.n[e] || 0) + k); sale = 1;
  if (E.n[e] >= s.but) { garder(); const a = accLibres(); sur(`Succès : ${s.n}${a.length > a0 ? `. Accessoire gagné : ${ACC.find(q => q[0] === a[a.length - 1])[1]}` : ''}`, 'succes'); } else garderBientot();
}
let tG = 0; function garderBientot() { if (!tG) tG = setTimeout(() => { tG = 0; if (sale) garder(); }, 4000); }
addEventListener('pagehide', () => { if (sale) garder(); });
export const cleSucces = () => JSON.stringify([E.n, E.d, E.s]);
/** le grand tableau de la salle */
export function dessinerSucces(c, w, h) {
  const d = defi(); c.fillStyle = 'rgba(12,9,6,.95)'; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, 26); c.fill(); c.lineWidth = 8; c.strokeStyle = '#6b4a2a'; c.stroke(); c.textAlign = 'left'; c.fillStyle = '#ffcf7a'; c.font = '700 52px Georgia,serif'; c.fillText('Succès', 36, 70); c.textAlign = 'right'; c.fillStyle = '#e9dcc0'; c.font = '700 40px system-ui,sans-serif'; c.fillText(`${total()} / ${SUC.length}`, w - 36, 68);
  c.fillStyle = d.ok ? '#1f5a35' : '#5a3a14'; c.beginPath(); c.roundRect(28, 92, w - 56, 74, 16); c.fill(); c.textAlign = 'left'; c.fillStyle = '#ffe2b0'; c.font = '700 30px system-ui,sans-serif'; c.fillText(`Défi du jour : ${d.t}`, 50, 139, w - 330); c.textAlign = 'right'; c.fillStyle = d.ok ? '#9dffc4' : '#fff3da'; c.fillText(d.ok ? `Réussi${d.serie > 1 ? ` · ${d.serie} jours` : ''}` : d.but > 1 ? `${d.n} / ${d.but}` : 'À faire', w - 52, 139);
  /* quatre colonnes quand la liste est longue ; les lettres suivent la hauteur des cases, rien ne se chevauche */
  const co = SUC.length > 36 ? 4 : 3, nl = Math.ceil(SUC.length / co), lw = (w - 56 - 12 * (co - 1)) / co, lh = (h - 192 - 20) / nl, a = lh - 7, f1 = Math.min(29, a * .44), f2 = Math.min(21, a * .33); SUC.forEach((s, i) => { const x = 28 + (i / nl | 0) * (lw + 12), y = 184 + (i % nl) * lh, n = E.n[s.id] || 0, ok = n >= s.but; c.fillStyle = ok ? 'rgba(42,96,62,.85)' : 'rgba(58,44,30,.6)'; c.beginPath(); c.roundRect(x, y, lw, a, 11); c.fill(); if (!ok && n) { c.fillStyle = 'rgba(200,120,40,.35)'; c.beginPath(); c.roundRect(x, y, lw * n / s.but, a, 11); c.fill(); } c.textAlign = 'left'; c.fillStyle = ok ? '#e4ffe9' : '#d8c8a8'; c.font = `700 ${f1}px system-ui,sans-serif`; c.fillText((ok ? '★ ' : '') + s.n, x + 12, y + a * .45, lw - (s.but > 1 && !ok ? 92 : 22)); c.fillStyle = ok ? '#a8e6bd' : '#a8997e'; c.font = `500 ${f2}px system-ui,sans-serif`; c.fillText(s.t, x + 12, y + a * .84, lw - 22); if (!ok && s.but > 1) { c.textAlign = 'right'; c.fillStyle = '#ffcf7a'; c.font = `700 ${f1 * .85}px system-ui,sans-serif`; c.fillText(`${n}/${s.but}`, x + lw - 11, y + a * .45); } });
}
/** pour le tableau du joueur : les trois succès pas encore gagnés les plus avancés, et le prochain accessoire */
export function proches() { const l = SUC.filter(q => !fait(q.id)).sort((a, b) => (E.n[b.id] || 0) / b.but - (E.n[a.id] || 0) / a.but).slice(0, 3), t = total(), a = ACC.find(q => q[2] > t); return { l: l.map(s => ({ ...s, fait: E.n[s.id] || 0 })), total: t, sur: SUC.length, acc: a && { n: a[1], but: a[2] } }; }
