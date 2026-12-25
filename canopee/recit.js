// Hard Monkey — l'aiguillage de l'histoire : chaque chapitre qui se joue face à un monstre a son module ; la chasse et le reste du jeu ne connaissent que celui-ci
import * as C7 from './chap7.js';
import * as C8 from './chap8.js';
import * as C9 from './chap9.js';
import * as C10 from './chap10.js';
import * as C12 from './chap12.js';
import { G } from './jeu.js';
const M = { 7: C7, 8: C8, 9: C9, 10: C10, 12: C12 }, m = () => M[G.ch?.chap] || C7;
/** le monstre et la carte de chaque chapitre */
export const CHASSES = { 7: ['gorille', 'epave'], 8: ['traqueuse', 'ecole'], 9: ['ecorche', 'couloirs'], 10: ['recousu', 'complexe'], 12: ['gorille', 'autre'] }, monstreDe = n => CHASSES[n]?.[0] || 'gorille';
export const enRecit = () => G.ph === 'chasse' && G.ch?.jeu === 'recit', chapitre = () => enRecit() ? G.ch.chap || 7 : 0;
export const brancher = x => { for (const k in M) M[k].brancher(x); }, quitter = () => { for (const k in M) M[k].quitter(); };
export const preparer = () => m().preparer(), pts = () => (m().pts || m().ptsEpave)(), poses = () => m().poses(), nouvelle = () => m().nouvelle(), hote = (dt, J) => m().hote(dt, J), echec = y => m().echec(y), msg = (q, de) => m().msg(q, de), inter = () => m().inter(), maj = dt => m().maj(dt), dessiner = dt => m().dessiner(dt), but = () => m().but(), pourLea = t => m().pourLea(t), direLea = t => m().direLea(t), outil = o => m().outil(o);
/** les objets que chaque chapitre ajoute, et le bruit qu'ils font en tombant */
export const fab = y => { for (const k in M) if (M[k].FAB?.[y]) return M[k].FAB[y](); return null; }, bruitDe = y => { for (const k in M) if (M[k].BRUITS?.[y]) return M[k].BRUITS[y]; return 10; };
/** caché dans un casier, sous un bureau : le monstre ne le voit plus */
export const cache = id => enRecit() && !!m().cache?.(id), lampe = () => m().LAMPE ? 1 : 0, sortie = () => enRecit() && !!m().sortie?.();
/** ce que le chapitre ajoute au monstre : des éclairs, et le point vers lequel il tend la main */
/** chapitre 12 : le visage que Morvan prend est-il chargé ici ? */
export const visagePret = () => chapitre() !== 12 || C12.visagesOk();
export const arcs = E => enRecit() && m().arcs?.(E), vise = () => enRecit() && m().vise?.() || null;
export const noyade = (dt, c) => C7.noyade(dt, c), noye = () => C7.noye(), sonFeu = () => C7.sonFeu(), sonEau = () => C7.sonEau();
