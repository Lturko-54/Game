// Hard Monkey — progression de l'histoire : chapitres finis, point de reprise, code à noter ; tout reste dans l'appareil, et chacun garde la sienne
import { bitsSucces, rendreSucces } from './succes.js';
/** [phase, titre]. Un chapitre, une carte. La clé d'un chapitre ne change jamais, elle est dans les sauvegardes ; 4, 5 et 6 (le temple, le siège, Morvan) se jouaient sur la même carte que le 3 et n'existent plus.
 *  Le numéro que voit le joueur, de 1 à 9, c'est rang(clé) */
export const CHAP = [null, ['salon1', 'La planque'], ['labo', 'Le laboratoire'], ['j1', 'La canopée'], null, null, null, ['chute', 'Numéro quatre'], ['c8', 'La surveillante'], ['c9', 'L\'homme sans peau'], ['c10', 'La main de Keller'], ['c11', 'Chez toi'], ['c12', 'L\'autre côté']], ACTE1 = 3, NC = CHAP.length - 1;
/** les clés dans l'ordre de l'histoire ; rang : le numéro affiché ; suivante : la clé du chapitre d'après */
export const CLES = CHAP.map((c, n) => c ? n : 0).filter(Boolean), rang = n => CLES.indexOf(n) + 1, suivante = n => CLES[CLES.indexOf(n) + 1] || 0, titreDe = n => CHAP[n]?.[1] || '';
/** les étapes de la canopée : la première zone, puis le temple, le siège, l'hélico */
const ETAPES = { portail1: 1, j2: 3, siege: 3, fin: 3, vol: 3, gagne: 3 };
const CLE = 'hm-histoire'; let S = { f: {}, i: {}, r: null, h: { m: 0, vm: 0, vs: 0, el: 0 }, v: 2 };
try { const o = JSON.parse(localStorage.getItem(CLE) || 'null'); if (o) S = { ...S, v: 0, ...o, h: { ...S.h, ...o.h } }; } catch (e) { }
/* une sauvegarde d'avant la 10.8 : le temple, le siège et Morvan font maintenant partie de la canopée ; on reprend là où on en était */
if (!S.v) { const f = S.f, i = S.i; if (f[6]) f[3] = f[6]; else if (f[3]) { S.r = { c: 3, s: S.r?.s || i[5] || i[4] || i[3] || null, pi: [0, 1], et: f[4] ? 'siege' : 'j2' }; delete f[3]; } for (const n of [4, 5, 6]) { delete f[n]; delete i[n]; } S.v = 2; }
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(S)); } catch (e) { } };
export const numero = ph => ETAPES[ph] || Math.max(0, CHAP.findIndex(c => c && c[0] === ph));
/** chapitres finis, un bit par chapitre : c'est ce que l'hôte montre aux autres */
export const bits = () => Object.keys(S.f).reduce((a, n) => a | 1 << n - 1, 0);
export const finiDe = (b, n) => !!(b >> n - 1 & 1), prochainDe = b => CLES.find(n => !finiDe(b, n)) || 0;
export const nbFinis = () => CLES.filter(n => finiDe(bits(), n)).length;
/** finis : à rejouer librement ; le suivant : ouvert ; les autres : verrouillés */
export const libreDe = (b, n) => finiDe(b, n) || n === prochainDe(b);
export const infos = n => S.f[n] || null;
/** chapitre terminé : la meilleure difficulté et le meilleur temps restent ; vrai la première fois */
export function terminer(n, d, t) { if (!CHAP[n]) return false; const a = S.f[n], neuf = !a; S.f[n] = { d: Math.max(d, a?.d ?? 0), t: t > 5 ? Math.min(t, a?.t || 1e9) : a?.t || 0 }; if (S.r?.c === n) S.r = null; garder(); return neuf; }
/** début d'un chapitre : on retient l'équipement, pour pouvoir le reprendre ou le rejouer */
export function commencer(n, inv) { if (!CHAP[n]) return; if (inv) S.i[n] = inv; if (n === prochainDe(bits())) S.r = { c: n, s: inv || S.r?.c === n && S.r.s || null }; garder(); }
/** avancée au milieu du chapitre en cours : pièces de radio, portes du laboratoire… */
export function pointer(n, o) { if (S.r?.c !== n) return; Object.assign(S.r, o); garder(); }
const DEF = { 2: [250, []], 3: [600, ['pied', 'pompe']], 7: [2100, ['pompe', 'katana', 'grenade', 'carabine']], 8: [2400, ['pompe', 'katana', 'grenade', 'carabine']], 9: [2700, ['pompe', 'katana', 'grenade', 'carabine']], 10: [3000, ['pompe', 'katana', 'grenade', 'carabine']], 11: [3300, ['pompe', 'katana', 'grenade', 'carabine']], 12: [3600, ['pompe', 'katana', 'grenade', 'carabine']] };
/** de quoi repartir au chapitre n : ce que tu avais, sinon un équipement correct */
export function reprise(n) { const r = S.r?.c === n ? S.r : null, d = DEF[n]; return { s: r?.s || S.i[n] || (d ? { p: d[0], s: ['machette', 'pistolet', ...d[1]] } : null), lab: r?.lab, pi: r?.pi, et: r?.et, go: r?.go, cp: r?.cp }; }
/** secrets d'un chapitre : trois à trouver, gardés pour toujours ; rend combien on en a */
export function secretTrouve(n, i) { S.sec ||= {}; S.sec[n] = (S.sec[n] || 0) | 1 << i; garder(); return secretsDe(n); }
export const secretsDe = n => [0, 1, 2].reduce((a, i) => a + ((S.sec?.[n] || 0) >> i & 1), 0);
/** la salle de l'anneau : le mur une fois cassé le reste, les pierres posées aussi (bit 0 : la verte) */
export const murTombe = () => !!S.mur, pierresPosees = () => S.po | 0; export function garderAnneau(o) { let c = 0; if (o.mur && !S.mur) { S.mur = 1; c = 1; } if (o.po && (S.po | 0) !== ((S.po | 0) | o.po)) { S.po = (S.po | 0) | o.po; c = 1; } if (c) garder(); }
/** La Chasse : manches jouées, victoires de chaque côté, joueurs éliminés */
export function compter(o) { for (const k in o) S.h[k] = (S.h[k] || 0) + o[k]; garder(); }
export const chasses = () => S.h;
/* ================= le code : 3 bits de version, 12 de chapitres, 24 de difficultés, 52 de succès, 8 de contrôle (les anciens se lisent toujours : 15 signes et 28 succès, puis 20 signes d'avant la 10.8, où la canopée se terminait au chapitre 6) ================= */
const AL = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', controle = b => { let c = 0x5a; for (let i = 0; i < b.length; i += 5) c = (c * 31 + parseInt(b.slice(i, i + 5).padEnd(5, '0'), 2) * 7 + 13) & 255; return c; }, bin = (v, n) => Math.floor(v).toString(2).padStart(n, '0').slice(-n);
const MASQUE = '101100111010010110001101011100101001101110010110100011010111'.padEnd(100, '10');
export function codeSauve() { let b = '011' + bin(bits(), 12); for (let n = 1; n <= 12; n++) b += bin(S.f[n]?.d || 0, 2); b += bin(bitsSucces() % 2 ** 52, 52); b += bin(controle(b), 8) + '0'; b = [...b].map((x, i) => +x ^ +MASQUE[i]).join(''); let s = ''; for (let i = 0; i < 100; i += 5) s += AL[parseInt(b.slice(i, i + 5), 2)]; return s.replace(/(.{5})(?=.)/g, '$1-'); }
/** ajoute ce que dit le code à ce qui est déjà gagné ; ne retire jamais rien. Renvoie le nombre de chapitres finis, ou -1 si le code est faux */
export function lireCode(t) {
  const s = String(t).toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1').replace(/[^0-9A-Z]/g, ''); const neuf = s.length === 20, fin = neuf ? 91 : 67; if (!neuf && s.length !== 15 || [...s].some(c => !AL.includes(c))) return -1; let b = [...s].map(c => bin(AL.indexOf(c), 5)).join(''); b = [...b].map((x, i) => +x ^ +MASQUE[i]).join('');
  const v = b.slice(0, 3); if (!(neuf ? ['010', '011'] : ['001']).includes(v) || parseInt(b.slice(fin, fin + 8), 2) !== controle(b.slice(0, fin))) return -1; const f = parseInt(b.slice(3, 15), 2); for (const n of CLES) if (finiDe(f, n) && (n !== 3 || v === '011' || finiDe(f, 6))) { const d = parseInt(b.slice(13 + n * 2, 15 + n * 2), 2), a = S.f[n]; S.f[n] = { d: Math.max(d, a?.d ?? 0), t: a?.t || 0 }; } if (S.r && finiDe(bits(), S.r.c)) S.r = null; garder(); rendreSucces(parseInt(b.slice(39, fin), 2)); return Object.keys(S.f).length;
}
