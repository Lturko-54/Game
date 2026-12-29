// Hard Monkey — le tableau du joueur, dans la planque : ce qu'il reste à faire aujourd'hui et jusqu'où il est allé.
import { defi, proches, cleSucces } from './succes.js';
const OS = 'Oswald,"Arial Narrow",system-ui,sans-serif', SY = 'system-ui,sans-serif';
export const cleJoueur = () => [cleSucces(), defi().t].join();
export function dessinerJoueur(c, w, h) {
  const mot = (t, x, y, px, col, max, po = SY, al = 'left') => { c.textAlign = al; c.fillStyle = col; c.font = `700 ${px}px ${po}`; c.fillText(t, x, y, max); };
  const case_ = (x, y, l, ht, f = '#221a11') => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, l, ht, 12); c.fill(); };
  const barre = (x, y, l, p, col) => { case_(x, y, l, 10, '#3a2e20'); if (p > 0) { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, Math.max(10, l * Math.min(1, p)), 10, 5); c.fill(); } };
  c.fillStyle = 'rgba(12,9,6,.96)'; c.beginPath(); c.roundRect(3, 3, w - 6, h - 6, 18); c.fill(); c.lineWidth = 5; c.strokeStyle = '#6b4a2a'; c.stroke();
  mot('TON TABLEAU', 22, 40, 30, '#ffcf7a', 300, OS);
  const d = defi(), p = proches();
  if (d.serie) mot(`Série : ${d.serie} jour${d.serie > 1 ? 's' : ''}`, w - 22, 38, 20, '#7dffb8', 260, SY, 'right');
  case_(22, 52, w - 44, 82, d.ok ? '#153d26' : '#4a3010'); mot(d.ok ? 'DÉFI DU JOUR RÉUSSI' : 'DÉFI DU JOUR', 38, 76, 17, '#ffb43a', 300); mot(d.t, 38, 104, 24, '#fff0d4', w - 180); mot(`${Math.min(d.ok ? d.but : d.n, d.but)} / ${d.but}`, w - 38, 104, 26, '#fff0d4', 120, OS, 'right'); barre(38, 116, w - 76, d.ok ? 1 : d.n / d.but, d.ok ? '#4fd38a' : '#ffb43a');
  mot('TES PROCHAINS SUCCÈS', 22, 160, 17, '#ffb43a', 400);
  p.l.forEach((s, i) => { const y = 170 + i * 48; case_(22, y, w - 44, 42); mot(s.n, 38, y + 22, 19, '#fff0d4', 230); mot(s.t, 282, y + 22, 15, '#cbb89a', w - 400); mot(`${s.fait} / ${s.but}`, w - 38, y + 22, 18, '#cbb89a', 80, SY, 'right'); barre(38, y + 29, w - 76, s.fait / s.but, '#ffb43a'); });
  if (!p.l.length) mot('Tous les succès sont gagnés', 38, 200, 21, '#7dffb8', 400);
  mot(p.acc ? `Accessoire « ${p.acc.n} » : ${p.total} / ${p.acc.but} succès` : `${p.total} / ${p.sur} succès`, 22, 334, 17, '#ffcf7a', w - 44); barre(22, 342, w - 44, p.acc ? p.total / p.acc.but : p.total / p.sur, '#7dffb8');
}
