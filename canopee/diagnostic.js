// Hard Monkey — mesures et erreurs : ce que le jeu coûte vraiment, lieu par lieu, et ce qui casse. Tout reste sur l'appareil : rien ne part sans un appui
import { VERSION, BUILD } from './version.js';
const lire = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }, ecrire = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }, oter = k => { try { localStorage.removeItem(k); } catch (e) { } };
export const LIEUX = { salon: 'chez toi', vol: 'hélicoptère', planque: 'planque', labo: 'labo de l\'histoire', jungle: 'jungle', arene: 'canopée', epave: 'forêt du crash', couloirs: 'Backroom', ecole: 'collège', complexe: 'grand labo', bac: 'sandbox', bloc: 'salle d\'opération' };
const nomLieu = z => LIEUX[z] || z, vir = (v, n = 1) => v.toFixed(n).replace('.', ','), mille = v => v > 1e6 ? vir(v / 1e6) + ' M' : v > 999 ? Math.round(v / 1e3) + ' k' : String(Math.round(v)), mo = o => Math.round(o / 1048576);
/* ================= fluidité, par lieu et par nombre de joueurs ================= */
/** bornes en millisecondes : chaque image tombe dans une case, on en tire la durée que 95 % des images respectent */
const CASES = [8, 10, 12, 13, 14, 15, 16, 18, 21, 25, 28, 33, 42, 50, 67, 100];
let M = lire('hm-mesures', null); if (!M || M.b !== BUILD || !M.z) M = { b: BUILD, z: {} }; oter('hm-fluidite');
let tA = 0, tG = 0, cle = ''; const debut = Date.now(); let memMax = 0;
/** instantané affiché par le panneau, refait deux fois par seconde */
export const I = { n: 0, ms: 0, pire: 0, c: 0, d: 0, t: 0, l: [] };
export const memoire = () => performance.memory?.usedJSHeapSize || 0;
let cL = '', cN = 0, cX = false, cC = '';
/** début d'image */
export function cadence(t, xr, noir, lieu, nb, zombies) {
  const d = t - tA; tA = t; if (d > 300 || d <= 0 || noir) { cle = ''; return; } if (lieu !== cL || nb !== cN || xr !== cX) { cL = lieu; cN = nb; cX = xr; cC = (xr ? '' : 'pc:') + lieu + '/' + nb; } cle = cC;
  const s = M.z[cle] ||= { n: 0, ms: 0, r: 0, p: 0, c: 0, d: 0, a: 0, t: 0, z: 0, h: Array(CASES.length + 1).fill(0) }; s.n++; s.ms += d; if (d > 20.9) s.r++; if (d > s.p) s.p = d; if (zombies > s.z) s.z = zombies; let i = 0; while (i < CASES.length && d > CASES[i]) i++; s.h[i]++;
  I.n++; I.ms += d; if (d > I.pire) I.pire = d; if (t - tG > 15000) { tG = t; const m = memoire(); if (m > memMax) memMax = m; ecrire('hm-mesures', M); if (!document.hidden) ecrire('hm-seance', { l: lieu, n: nb, m: Math.round((Date.now() - debut) / 6e4), o: mo(m), b: BUILD }); }
}
/** fin d'image : temps de calcul, temps d'envoi à la carte graphique, appels et triangles */
export function cout(c, d, a, t) { I.c += c; I.d += d; if (!cle) return; const s = M.z[cle]; s.c += c; s.d += d; if (a > s.a) s.a = a; if (t > s.t) s.t = t; }
const sous = (s, k) => { let v = 0; for (let i = 0; i < s.h.length; i++) if ((v += s.h[i]) >= s.n * k) return CASES[i] || Math.round(s.p); return Math.round(s.p); };
/** pour la page d'accueil : une ligne par lieu, au casque */
export function fluidite() { const o = {}; for (const [k, s] of Object.entries(M.z)) if (!k.startsWith('pc:')) { const q = o[k.split('/')[0]] ||= [0, 0, 0]; q[0] += s.n; q[1] += s.ms; q[2] += s.r; } return Object.entries(o).filter(([, e]) => e[0] > 700).map(([z, e]) => `${nomLieu(z)} : ${Math.round(e[0] / e[1] * 1000)} images/s, ${vir(e[2] / e[0] * 100, e[2] / e[0] > .1 ? 0 : 1)} % en retard`); }
/* ================= erreurs ================= */
const ERR = lire('hm-soucis', []); let ouEst = () => '', eT = 0; oter('canopee-souci');
/** e : erreur ou texte ; une même erreur compte une fois de plus au lieu de remplir la liste */
export function souci(e, ou) {
  const pile = String(e?.stack || '').split('\n').filter(l => /\.js/.test(l)).slice(0, 3).map(l => l.trim().replace(/^at /, '').replace(/https?:\/\/[^ )]*\/([\w-]+\.js)[^:]*/g, '$1')).join(' < '), t = String(e?.message || e || 'erreur inconnue').replace(/https?:\/\/[^\s)]*\//g, '').slice(0, 200), nom = e?.name && e.name !== 'Error' && !t.startsWith(e.name) ? e.name + ' : ' : '', o = ERR.find(x => x.t === nom + t && x.s === pile && x.b === BUILD);
  if (o) o.n++; else { ERR.push({ t: nom + t, s: pile, l: ou || ouEst(), b: BUILD, n: 1, d: Date.now() }); while (ERR.length > 12) ERR.shift(); } if (!o || Date.now() - eT > 2000) { eT = Date.now(); ecrire('hm-soucis', ERR); } return !o;
}
export const soucis = () => ERR;
/** à l'ouverture de la page : tout ce qui casse est noté, même hors de la boucle du jeu */
export function surveiller(lieu, canvas) {
  ouEst = lieu; addEventListener('error', e => { if (e.target && e.target !== window) return souci('fichier introuvable : ' + String(e.target.src || e.target.href || '').split('/').pop().split('?')[0]); if (e.error || e.message) souci(e.error || e.message); }, true); addEventListener('unhandledrejection', e => souci(e.reason)); canvas?.addEventListener('webglcontextlost', () => souci('la carte graphique a perdu l\'image, souvent par manque de mémoire'));
  const s = lire('hm-seance', null); if (s) { ERR.push({ t: `le jeu s'est fermé d'un coup après ${s.m} min (plantage, mémoire pleine ou casque éteint) ; ${s.n} joueur${s.n > 1 ? 's' : ''}${s.o ? `, ${s.o} Mo utilisés` : ''}`, s: '', l: nomLieu(s.l), b: s.b, n: 1, d: Date.now() }); while (ERR.length > 12) ERR.shift(); ecrire('hm-soucis', ERR); oter('hm-seance'); }
  const propre = () => { oter('hm-seance'); if (ERR.length) ecrire('hm-soucis', ERR); ecrire('hm-mesures', M); }; addEventListener('pagehide', propre); document.addEventListener('visibilitychange', () => document.hidden && propre());
}
/* ================= réseau ================= */
/** liens : Map id → liaison PeerJS ; donne pour chacune le délai, le chemin et le débit moyen */
export async function reseau(liens) {
  const R = []; for (const [id, l] of liens) { try { const st = await l.peerConnection.getStats(); let p = null, loc = {}, t = null; st.forEach(s => { if (s.type === 'transport') t = s; if (s.type === 'local-candidate') loc[s.id] = s.candidateType; }); st.forEach(s => { if (s.type === 'candidate-pair' && (t?.selectedCandidatePairId === s.id || !t && s.nominated && s.state === 'succeeded')) p = s; }); if (p) R.push({ id, ms: Math.round((p.currentRoundTripTime || 0) * 1000), via: loc[p.localCandidateId] === 'relay' ? 'relais' : 'direct', e: p.bytesSent || 0, r: p.bytesReceived || 0, t: Date.now() - (l.hmT ||= Date.now()) }); } catch (e) { } } return R;
}
/* ================= rapport ================= */
/** octets des textures et des modèles envoyés à la carte graphique : une estimation, faite seulement pour le rapport */
const CANAUX = { 1021: 1, 1028: 1, 1029: 1, 1030: 2, 1031: 2, 1022: 3 }, OCTETS = { 1016: 2, 1015: 4, 1012: 2, 1014: 4, 1013: 4 };
function poids(S, R) { const vu = new Set(); let tx = 0, ge = 0; const tex = t => { if (!t?.isTexture || vu.has(t.source || t) || !R.properties.has(t) || !R.properties.get(t).__webglTexture) return; vu.add(t.source || t); const i = t.image; if (!i) return; const w = i.width || i.videoWidth || 0, h = i.height || i.videoHeight || 0; tx += w * h * (i.depth || 1) * (CANAUX[t.format] || 4) * (OCTETS[t.type] || 1) * (t.generateMipmaps ? 1.33 : 1); }; S.traverse(o => { const g = o.geometry; if (g && !vu.has(g)) { vu.add(g); for (const k in g.attributes) { const a = g.attributes[k].array || g.attributes[k].data?.array; if (a && !vu.has(a)) { vu.add(a); ge += a.byteLength; } } if (g.index) ge += g.index.array.byteLength; } for (const m of [].concat(o.material || [])) { if (vu.has(m)) continue; vu.add(m); for (const k in m) tex(m[k]); for (const k in m.uniforms || {}) tex(m.uniforms[k]?.value); } }); return { tx, ge }; }
const appareil = () => { const u = navigator.userAgent, q = u.match(/Quest( \w+)?( Pro)?/), n = u.match(/(OculusBrowser|Edg|OPR|Firefox|Chrome|Safari)\/([\d.]+)/); return `${q ? q[0] : /Android/.test(u) ? 'Android' : /iPhone|iPad/.test(u) ? 'iPhone ou iPad' : /Windows/.test(u) ? 'PC Windows' : /Mac/.test(u) ? 'Mac' : /Linux/.test(u) ? 'PC Linux' : 'autre'}, ${n ? n[1] + ' ' + n[2].split('.')[0] : 'navigateur inconnu'}`; };
const carte = R => { try { const g = R.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); return String(g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER)).replace(/ANGLE \(|\)$| ?\(0x\w+\)?/g, '').slice(0, 60); } catch (e) { return '?'; } };
/** le texte à copier : ni nom, ni code de groupe, ni voix */
export async function rapport({ R, S, liens, nb, xr }) {
  const l = [`HARD MONKEY, rapport technique`, `Version ${VERSION} (${BUILD}), ${new Date().toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}`, `Appareil : ${appareil()}, ${carte(R)}`], se = R.xr.getSession?.(), b = se?.renderState?.baseLayer; if (b?.framebufferWidth) l.push(`Image : ${b.framebufferWidth} × ${b.framebufferHeight} pour les deux yeux${se.frameRate ? `, ${Math.round(se.frameRate)} Hz` : ''}`); else l.push(`Image : ${R.domElement.width} × ${R.domElement.height}`);
  const p = poids(S, R), m = Math.max(memMax, memoire()); l.push(`Mémoire : ${m ? mo(m) + ' Mo de calcul au plus, ' : ''}textures environ ${mo(p.tx)} Mo, modèles environ ${mo(p.ge)} Mo (${R.info.memory.textures} textures, ${R.info.memory.geometries} modèles)`);
  const n = await reseau(liens); l.push(`Séance : ${Math.round((Date.now() - debut) / 6e4)} min, ${nb} joueur${nb > 1 ? 's' : ''}` + n.map(r => ` ; joueur ${r.id + 1} ${r.via} ${r.ms} ms, ${vir(r.r / Math.max(1, r.t))} ko/s reçus, ${vir(r.e / Math.max(1, r.t))} envoyés`).join('')); l.push('');
  const f = Object.entries(M.z).filter(([, s]) => s.n > 300).sort((a, b) => b[1].n - a[1].n).slice(0, 14); l.push(f.length ? 'Fluidité' : 'Fluidité : pas encore assez de jeu pour mesurer');
  for (const [k, s] of f) { const pc = k.startsWith('pc:'), [z, j] = k.replace('pc:', '').split('/'); l.push(`- ${nomLieu(z)}${pc ? ' (écran)' : ''}, ${j} joueur${j > 1 ? 's' : ''}, ${vir(s.ms / 6e4)} min : ${Math.round(s.n / s.ms * 1000)} images/s, ${vir(s.r / s.n * 100)} % en retard, 95 % sous ${sous(s, .95)} ms, 99 % sous ${sous(s, .99)} ms, pire ${Math.round(s.p)} ms, calcul ${vir(s.c / s.n)} ms, dessin ${vir(s.d / s.n)} ms, ${s.a} appels, ${mille(s.t)} triangles, ${s.z} zombies`); }
  l.push('', ERR.length ? `Erreurs (${ERR.length})` : 'Erreurs : aucune'); for (const e of ERR) l.push(`- ${e.n > 1 ? e.n + ' fois, ' : ''}${e.b}${e.l ? ', ' + e.l : ''}, ${new Date(e.d).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' })} : ${e.t}${e.s ? ' [' + e.s + ']' : ''}`); return l.join('\n');
}
export const effacerSoucis = () => { ERR.length = 0; ecrire('hm-soucis', ERR); };
/* ================= rapports reçus du groupe ================= */
export const RECUS = new Map(); let recu = null; export const quandRecu = f => { recu = f; };
/** t : texte d'un autre joueur, envoyé par lui-même */
export function recevoir(de, t) { if (typeof t !== 'string' || t.length > 12000) return false; const a = RECUS.get(de); if (a && Date.now() - a.d < 3000) return false; RECUS.set(de, { d: Date.now(), t: t.replace(/[^\p{L}\p{N}\p{P}\p{S}\p{Zs}\n]/gu, '') }); while (RECUS.size > 3) RECUS.delete(RECUS.keys().next().value); recu?.(de); return true; }
export const tousLes = moi_ => [moi_, ...[...RECUS].map(([i, r]) => `\n===== Joueur ${i + 1} =====\n${r.t}`)].join('\n');
/* ================= panneau ================= */
/** lignes du panneau ; q : { hz, info, zombies, charges, corps, morceaux, objets, effets, nb, lieu, res } */
export function lignes(q) {
  const n = Math.max(1, I.n), ms = I.ms / n, c = I.c / n, d = I.d / n, vise = 1000 / q.hz, lent = ms > vise * 1.12, cpu = c + d > vise * .85, gpu = !cpu || ms > Math.max(vise, c + d) * 1.9, l = [`${Math.round(1000 / Math.max(1, ms))} images/s   ${vir(ms)} ms   pire ${Math.round(I.pire)} ms`, `calcul ${vir(c)} ms   dessin ${vir(d)} ms`, !lent ? 'Cadence tenue' : cpu && gpu ? 'Freiné par le processeur et la carte graphique' : cpu ? 'Freiné par le processeur' : 'Freiné par la carte graphique', `${q.info.render.calls} appels   ${mille(q.info.render.triangles)} triangles`, `${memoire() ? mo(memoire()) + ' Mo   ' : ''}${q.info.memory.textures} textures   ${q.info.memory.geometries} modèles`, `zombies ${q.zombies} ici, ${q.charges} en tout   corps ${q.corps}`, `morceaux ${q.morceaux}   objets ${q.objets}   effets ${q.effets}`, `joueurs ${q.nb}${q.res.length ? '   ' + q.res.map(r => r.ms + ' ms' + (r.via === 'relais' ? ' (relais)' : '')).join(', ') : ''}`, `${nomLieu(q.lieu)}   ${BUILD}`]; const e = ERR[ERR.length - 1]; if (e && Date.now() - e.d < 6e5 && e.d > debut) l.push('! ' + e.t.slice(0, 44)); I.n = I.ms = I.pire = I.c = I.d = 0; return { l, lent };
}
