// Hard Monkey — le tableau du joueur, dans la planque : ce qu'il reste à faire aujourd'hui et jusqu'où il est allé.
import { defi, proche, cleSucces } from './succes.js';
import { CLES, rang, titreDe, bits, prochainDe, nbFinis } from './histoire.js';
import { meilleur } from './vagues.js';
const OS = 'Oswald,"Arial Narrow",system-ui,sans-serif', SY = 'system-ui,sans-serif';
const CARTES = [['jungle', 'Jungle'], ['arene', 'Canopée'], ['couloirs', 'Backroom'], ['ecole', 'Collège'], ['complexe', 'Laboratoire']];
export const cleJoueur = () => [cleSucces(), defi().t, bits(), CARTES.map(c => meilleur(c[0])).join()].join();
export function dessinerJoueur(c, w, h) {
  const mot = (t, x, y, px, col, max, po = SY, al = 'left') => { c.textAlign = al; c.fillStyle = col; c.font = `700 ${px}px ${po}`; c.fillText(t, x, y, max); };
  const case_ = (x, y, l, ht, f = '#221a11') => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, l, ht, 12); c.fill(); };
  const barre = (x, y, l, p, col) => { case_(x, y, l, 10, '#3a2e20'); if (p > 0) { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, Math.max(10, l * Math.min(1, p)), 10, 5); c.fill(); } };
  c.fillStyle = 'rgba(12,9,6,.96)'; c.beginPath(); c.roundRect(3, 3, w - 6, h - 6, 18); c.fill(); c.lineWidth = 5; c.strokeStyle = '#6b4a2a'; c.stroke();
  mot('TON TABLEAU', 22, 40, 30, '#ffcf7a', 300, OS);
  const d = defi(), p = proche(), ch = prochainDe(bits()), l = (w - 56) / 2, x2 = 36 + l;
  if (d.serie) mot(`Série : ${d.serie} jour${d.serie > 1 ? 's' : ''}`, w - 22, 38, 20, '#7dffb8', 260, SY, 'right');
  case_(22, 52, w - 44, 82, d.ok ? '#153d26' : '#4a3010'); mot(d.ok ? 'DÉFI DU JOUR RÉUSSI' : 'DÉFI DU JOUR', 38, 76, 17, '#ffb43a', 300); mot(d.t, 38, 104, 24, '#fff0d4', w - 180); mot(`${Math.min(d.ok ? d.but : d.n, d.but)} / ${d.but}`, w - 38, 104, 26, '#fff0d4', 120, OS, 'right'); barre(38, 116, w - 76, d.ok ? 1 : d.n / d.but, d.ok ? '#4fd38a' : '#ffb43a');
  case_(22, 144, l, 94); mot('HISTOIRE', 38, 168, 17, '#ffb43a', l - 32); mot(ch ? `Chapitre ${rang(ch)} : ${titreDe(ch)}` : 'Histoire terminée', 38, 198, 22, '#fff0d4', l - 32); barre(38, 214, l - 32, nbFinis() / CLES.length, '#ffb43a');
  case_(x2, 144, l, 94); mot(`PROCHAIN SUCCÈS (${p.total} / ${p.sur})`, x2 + 16, 168, 17, '#ffb43a', l - 32); if (p.s) { mot(p.s.n, x2 + 16, 193, 21, '#fff0d4', l - 100); mot(`${p.s.fait} / ${p.s.but}`, x2 + l - 16, 193, 18, '#cbb89a', 80, SY, 'right'); mot(p.s.t, x2 + 16, 214, 15, '#cbb89a', l - 32); barre(x2 + 16, 222, l - 32, p.s.fait / p.s.but, '#ffb43a'); } else mot('Tous les succès sont gagnés', x2 + 16, 200, 21, '#7dffb8', l - 32);
  mot('SURVIE : TA MEILLEURE VAGUE', 22, 266, 17, '#ffb43a', 400); const lc = (w - 44 - 32) / 5;
  CARTES.forEach(([k, nom], i) => { const x = 22 + i * (lc + 8), v = meilleur(k); case_(x, 276, lc, 66); mot(v || '—', x + lc / 2, 310, 30, v ? '#fff0d4' : '#6f6254', lc - 10, OS, 'center'); mot(nom, x + lc / 2, 332, 15, '#cbb89a', lc - 8, SY, 'center'); });
  if (p.acc) mot(`Accessoire « ${p.acc.n} » dans ${p.acc.reste} succès`, w - 22, 266, 15, '#cbb89a', 290, SY, 'right');
}
