// Hard Monkey — progression de l'histoire : chapitres finis, point de reprise, code à noter ; tout reste dans l'appareil, et chacun garde la sienne
import { bitsSucces, rendreSucces } from './succes.js';
/** [phase, titre] ; acte 1 : 1 à 6 ; acte 2 : 7 à 12, ajoutés un par un */
export const CHAP = [null, ['salon1', 'Chez toi'], ['labo', 'Le laboratoire'], ['j1', 'La canopée'], ['j2', 'Le temple'], ['siege', 'Le siège'], ['boss', 'Morvan'], ['chute', 'Numéro quatre'], ['c8', 'La surveillante'], ['c9', 'L\'homme sans peau'], ['c10', 'La main de Keller'], ['c11', 'Chez toi'], ['c12', 'L\'autre côté']], ACTE1 = 6, NC = CHAP.length - 1;
/** les chapitres écrits mais pas encore construits : on montre leur carte, sans pouvoir y entrer */
export const SUITE = {}, titreDe = n => CHAP[n]?.[1] || SUITE[n] || '';
const CLE = 'hm-histoire'; let S = { f: {}, i: {}, r: null, h: { m: 0, vm: 0, vs: 0, el: 0 } };
try { const o = JSON.parse(localStorage.getItem(CLE) || '{}'); S = { ...S, ...o, h: { ...S.h, ...o.h } }; } catch (e) { }
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(S)); } catch (e) { } };
export const numero = ph => ph === 'portail1' ? 1 : Math.max(0, CHAP.findIndex(c => c && c[0] === ph));
/** chapitres finis, un bit par chapitre : c'est ce que l'hôte montre aux autres */
export const bits = () => Object.keys(S.f).reduce((a, n) => a | 1 << n - 1, 0);
export const finiDe = (b, n) => !!(b >> n - 1 & 1), prochainDe = b => { for (let n = 1; n <= NC; n++) if (!finiDe(b, n)) return n; return 0; };
/** finis : à rejouer librement ; le suivant : ouvert ; les autres : verrouillés */
export const libreDe = (b, n) => finiDe(b, n) || n === prochainDe(b);
export const infos = n => S.f[n] || null;
/** chapitre terminé : la meilleure difficulté et le meilleur temps restent ; vrai la première fois */
export function terminer(n, d, t) { if (n < 1 || n > NC) return false; const a = S.f[n], neuf = !a; S.f[n] = { d: Math.max(d, a?.d ?? 0), t: t > 5 ? Math.min(t, a?.t || 1e9) : a?.t || 0 }; if (S.r?.c === n) S.r = null; garder(); return neuf; }
/** début d'un chapitre : on retient l'équipement, pour pouvoir le reprendre ou le rejouer */
export function commencer(n, inv) { if (n < 1 || n > NC) return; if (inv) S.i[n] = inv; if (n === prochainDe(bits())) S.r = { c: n, s: inv || S.r?.c === n && S.r.s || null }; garder(); }
/** avancée au milieu du chapitre en cours : pièces de radio, portes du laboratoire… */
export function pointer(n, o) { if (S.r?.c !== n) return; Object.assign(S.r, o); garder(); }
const DEF = { 2: [250, []], 3: [600, ['pied', 'pompe']], 4: [900, ['pompe', 'hache', 'grenade']], 5: [1300, ['pompe', 'hache', 'grenade', 'carabine']], 6: [1700, ['pompe', 'katana', 'grenade', 'carabine']], 7: [2100, ['pompe', 'katana', 'grenade', 'carabine']], 8: [2400, ['pompe', 'katana', 'grenade', 'carabine']], 9: [2700, ['pompe', 'katana', 'grenade', 'carabine']], 10: [3000, ['pompe', 'katana', 'grenade', 'carabine']], 11: [3300, ['pompe', 'katana', 'grenade', 'carabine']], 12: [3600, ['pompe', 'katana', 'grenade', 'carabine']] };
/** de quoi repartir au chapitre n : ce que tu avais, sinon un équipement correct */
export function reprise(n) { const r = S.r?.c === n ? S.r : null, d = DEF[n]; return { s: r?.s || S.i[n] || (d ? { p: d[0], s: ['machette', 'pistolet', ...d[1]] } : null), lab: r?.lab, pi: r?.pi, cp: r?.cp }; }
/** secrets d'un chapitre : trois à trouver, gardés pour toujours ; rend combien on en a */
export function secretTrouve(n, i) { S.sec ||= {}; S.sec[n] = (S.sec[n] || 0) | 1 << i; garder(); return secretsDe(n); }
export const secretsDe = n => [0, 1, 2].reduce((a, i) => a + ((S.sec?.[n] || 0) >> i & 1), 0);
/** la salle de l'anneau : le mur une fois cassé le reste, les pierres posées aussi (bit 0 : la verte) */
export const murTombe = () => !!S.mur, pierresPosees = () => S.po | 0; export function garderAnneau(o) { let c = 0; if (o.mur && !S.mur) { S.mur = 1; c = 1; } if (o.po && (S.po | 0) !== ((S.po | 0) | o.po)) { S.po = (S.po | 0) | o.po; c = 1; } if (c) garder(); }
/** La Chasse : manches jouées, victoires de chaque côté, joueurs éliminés */
export function compter(o) { for (const k in o) S.h[k] = (S.h[k] || 0) + o[k]; garder(); }
export const chasses = () => S.h;
/* ================= le code : 3 bits de version, 12 de chapitres, 24 de difficultés, 52 de succès, 8 de contrôle (les anciens codes, à 15 signes et 28 succès, se lisent toujours) ================= */
const AL = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', controle = b => { let c = 0x5a; for (let i = 0; i < b.length; i += 5) c = (c * 31 + parseInt(b.slice(i, i + 5).padEnd(5, '0'), 2) * 7 + 13) & 255; return c; }, bin = (v, n) => Math.floor(v).toString(2).padStart(n, '0').slice(-n);
const MASQUE = '101100111010010110001101011100101001101110010110100011010111'.padEnd(100, '10');
export function codeSauve() { let b = '010' + bin(bits(), 12); for (let n = 1; n <= 12; n++) b += bin(S.f[n]?.d || 0, 2); b += bin(bitsSucces() % 2 ** 52, 52); b += bin(controle(b), 8) + '0'; b = [...b].map((x, i) => +x ^ +MASQUE[i]).join(''); let s = ''; for (let i = 0; i < 100; i += 5) s += AL[parseInt(b.slice(i, i + 5), 2)]; return s.replace(/(.{5})(?=.)/g, '$1-'); }
/** ajoute ce que dit le code à ce qui est déjà gagné ; ne retire jamais rien. Renvoie le nombre de chapitres finis, ou -1 si le code est faux */
export function lireCode(t) {
  const s = String(t).toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1').replace(/[^0-9A-Z]/g, ''); const neuf = s.length === 20, fin = neuf ? 91 : 67; if (!neuf && s.length !== 15 || [...s].some(c => !AL.includes(c))) return -1; let b = [...s].map(c => bin(AL.indexOf(c), 5)).join(''); b = [...b].map((x, i) => +x ^ +MASQUE[i]).join('');
  if (b.slice(0, 3) !== (neuf ? '010' : '001') || parseInt(b.slice(fin, fin + 8), 2) !== controle(b.slice(0, fin))) return -1; const f = parseInt(b.slice(3, 15), 2); for (let n = 1; n <= NC; n++) if (finiDe(f, n)) { const d = parseInt(b.slice(13 + n * 2, 15 + n * 2), 2), a = S.f[n]; S.f[n] = { d: Math.max(d, a?.d ?? 0), t: a?.t || 0 }; } if (S.r && finiDe(bits(), S.r.c)) S.r = null; garder(); rendreSucces(parseInt(b.slice(39, fin), 2)); return Object.keys(S.f).length;
}
