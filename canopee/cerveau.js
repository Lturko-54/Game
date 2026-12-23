// Hard Monkey — l'esprit des monstres : ils comprennent ce qu'on leur dit, choisissent une réponse et changent de comportement. L'hôte pense.
const al = l => l[Math.random() * l.length | 0];
/** minuscules, sans accents, et les confusions habituelles de la reconnaissance */
export function nettoyer(t) {
  t = ' ' + t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').replace(/['’\-.,!?;:«»"]/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
  return t.replace(/ (dark|darque|d arc|duc) ?(monkey|manquait|manquer|monter|mode|manquez|omc|mon qui|monqui|mankey|key|qui) /g, ' darkmonkey ').replace(/ d augmenter /g, ' darkmonkey ').replace(/ (watch|ouais je|wech|ouech) /g, ' wesh ').replace(/ salle (cory|gorie|gorille) /g, ' sale gorille ').replace(/ tu peux $/, ' tu pues ').replace(/ (tipi|tu pu|tu puent|tu put) /g, ' tu pues ').replace(/ tenue $/, ' t es nul ').replace(/ (takeshi|tati|t es tu|taquis) $/, ' t es qui ').replace(/ (taisez vous|theo) $/, ' t es ou ').replace(/ et le monstre /g, ' he le monstre ').replace(/ (skin ?less?e?|skin laisse|stainless|sting ne laisse|ce qui (ne |me )?laisse|schindler) /g, ' skinless ').replace(/ (mort (d )?(elias?|elie|mandela)|mort delias?|borde l ia|mordait l ia|mordillat|mort lia|mordelie) /g, ' mordelia ').replace(/ (ferox|feroxe|ferroxe|feroce|fer rox|c est rox|ces rox|ferhat|faire rox) /g, ' ferrox ').replace(/ mlles? /g, ' mademoiselle ').replace(/ dr /g, ' docteur ').replace(/ docteur qu elle (est|ait|r|air) /g, ' docteur keller ').replace(/ salle (robot|monstre|folle|tete|gueule) /g, ' sale $1 ').replace(/ tes /g, ' t es ').replace(/ ta (?=une|faim|peur|rien)/g, ' t as ');
}
/** ce que le micro a entendu est-il la voix du monstre elle-même ? */
export const echo = (dit, t) => { const a = new Set(nettoyer(dit).trim().split(' ')), b = nettoyer(t).trim().split(' '); return b.filter(m => a.has(m)).length / b.length > .5; };
export const APPEL = / (monstre|monstres|darkmonkey|skinless|mordelia|ferrox|gorille|la bete|gros singe|vieux singe|hola|toi la bas|surveillante|ecorche|frankenstein|morvan) /;
/* l'ordre compte : la première idée reconnue gagne */
const IDEES = [
  ['pitie', / (pitie|epargne|s il te plait|s il vous plait|je t en supplie|supplie) /], ['autre', / (attrape|prends?|mange|tue|chope|va (chercher|voir|sur)|occupe toi) .{0,14}(l autre|lui|elle|le|la|les|mon (pote|ami|copain|frere)|ma (soeur|copine)|joueur) | il est la bas | elle est la bas | c est lui | c est elle | pas moi /], ['lache', / (lache|laches|lachez|relache) | laisse moi (?!sortir|partir)/],
  ['pue', / (pues?|puent|schlingues?|odeur|douche|lave toi|deodorant|tu sens (mauvais|fort|pas bon|la)) /], ['tuer', / (te tuer|te crever|te buter|te defoncer|te frapper|te casser|vais t avoir|je te tue|creve|te faire la peau) /], ['insulte', / (con|cons|connard|connasse|conne|encule|enculer|batard|salaud|salope|pute|merde|foutre|debile|idiot|imbecile|abruti|cretin|bouffon|tocard|clochard|minable|naze|nul|nulle|stupide|bete|folle|cinglee?|psychopathe|taree?|ferraille|robot|sale (tete|gueule|gorille|singe|monstre)|gros (tas|lard|nul|porc)|t es gros) /], ['silence', / (ta gueule|ferme la|ferme ta|tais toi|taisez vous|la ferme) /],
  ['moche', / (moche|laid|horrible|affreux|degueulasse|sale tete) /], ['singe', / (espece de|sale|vieux) (singe|macaque|primate) /], ['brave', / (pas peur|meme pas peur|peur de rien|tu fais pas peur|me fais pas peur) /], ['peur', / (j ai peur|peur|flippe|flipper|terrifie|je tremble|angoisse) /], ['aide', / (au secours|a l aide|aidez moi|aide moi|help|sauvez moi) /],
  ['aveugle', / (aveugle|tu vois (rien|pas)|yeux|lunettes|tu me vois) /], ['defi', / (m aura(s)? pas|n aura(s)? pas|m attraper|attrape moi|attrapes pas|trop (lent|nul)|essaie|essaye|cours apres) /], ['ou', / (t es ou|tu es ou|ou es tu|ou est (le|ce) monstre|il est ou|ou il est|ou t es|te caches) /], ['viens', / (viens|approche|par ici|je suis (la|ici)|on est (la|ici)|ici) /],
  ['aime', / (je t aime|bisou|calin|t es beau|mignon|adorable) /], ['ami', / (amis?|copains?|potes?|gentil) /], ['faim', / (faim|manger|manges|banane|bananes|repas|diner) /], ['sortie', / (sortie|sortir|porte|issue) /], ['bouton', / (boutons?|plaques?) /], ['blague', / (blague|rigole|drole|fais moi rire|raconte) /], ['chante', / (chante|chanson|berceuse|musique) /],
  ['appel', / (tu m entends?|m entends tu|tu m ecoutes?|y a quelqu un|t es la|allo) /], ['nom', / (je m appelle|mon nom|moi c est) /], ['qui', / (t es qui|tu es qui|qui es tu|qui t es|c est qui|comment tu t appelles?|ton nom|comment t appelle) /], ['pourquoi', / (pourquoi) /], ['partir', / (partir|rentrer|laisse moi sortir|m en vais|au revoir|a plus|bye|adieu) /], ['maman', / (maman|mere|papa) /], ['mensonge', / (menteur|tu mens|mensonge|c est faux) /], ['cava', / (ca va|tu vas bien|comment vas tu|bien dormi) /], ['merci', / merci /], ['arrete', / (arrete|arretez|stop|degage|casse toi|va t en|barre toi) /], ['chut', / chut /], ['rire', / (ha ha|haha|mdr|lol|hihi|mort de rire) /], ['salut', / (salut|bonjour|bonsoir|coucou|hello|hey|wesh|yo) /]
];
/* ce que chacun est seul à comprendre : son histoire */
const PROPRE = {
  ecorche: [['thomas', / thomas /], ['lea', / (lea|(ta|sa|une) soeur) /], ['peau', / (peau|fourrure|manteau|couverture|froid|poils?) /]],
  traqueuse: [['poli', / (mademoiselle|madame|aline) /], ['eau', / (eau|robinet|boire|soif) /], ['haut', / (plafond|en haut|la haut|au dessus|araignee) /], ['ecole', / (ecole|college|classe|devoirs?|cours|prof|maitresse|surveillante|punition|punie?|retenue|colle|cantine|recre|recreation|eleves?|carnet) /]],
  morvan: [['thomas', / (thomas|lea|(ta|sa) soeur|frere|skinless) /], ['keller', / (keller|equipe|collegues?|ferrox) /], ['numero', / (darkmonkey|gorille|numero (quatre|4)|cobayes?) /], ['pierre', / (pierres?|portail|hollow|serum) /]],
  recousu: [['docteur', / (docteur|keller|medecin|hopital|chirurgien|infirmiere?|malade) /], ['main', / (ta main|sa main|cette main|ton bras|bras (de|en) (fer|metal)|couture|recousu|cousu) /]]
}, FORTES = ['pitie', 'autre', 'lache', 'tuer', 'insulte', 'silence'];
/** le nom qui le touche : une seule fois par manche et par joueur, il se fige ; et quand il te tient, il peut lâcher */
const SENS = { ecorche: / (lea|thomas|(ta|sa) soeur) /, traqueuse: / (mademoiselle|maitresse|aline|madame) /, recousu: / (keller|docteur) /, morvan: / (keller|hollow) / };
const NOMS = [['gorille', / (darkmonkey|gorille) /], ['ecorche', / (skinless|ecorche) /], ['traqueuse', / (mordelia|surveillante) /], ['recousu', / (ferrox|frankenstein) /], ['morvan', / (morvan|docteur|doc) /]];
const TU = / (tu|toi|te|t es|t as) /;
export function comprendre(t) { const n = nettoyer(t), appel = APPEL.test(n) || !!NOMS.find(([k]) => k === MO)?.[1].test(n), f = IDEES.find(([, r]) => r.test(n))?.[0], q = PROPRE[MO]?.find(([, r]) => r.test(n))?.[0]; return { n, appel, i: (q && !FORTES.includes(f) ? q : f) || null, tu: TU.test(n), sens: !!SENS[MO]?.test(n) }; }
/** humeur et mémoire, gardées d'une partie à l'autre chez l'hôte */
let ME = null; const mem = () => { if (!ME) try { ME = JSON.parse(localStorage.getItem('hm-memoire') || localStorage.getItem('silverdread-memoire') || '{}'); } catch (e) { ME = {}; } return ME; }, garder = () => { try { localStorage.setItem('hm-memoire', JSON.stringify(ME)); } catch (e) { } };
export const C = { t: 0, dit: '', recent: [], conv: {}, hum: 0, grace: {}, furie: null, prefere: null, relance: 0, mot: {} };
export function manche() { C.t = 0; C.conv = {}; C.hum = 0; C.grace = {}; C.furie = null; C.prefere = null; C.recent = []; C.relance = 0; C.libre = 0; C.rode = 25; C.arr = 0; C.mot = {}; C.file = null; C.crT = 0; C.obT = 0; C.btT = 0; C.hautT = 0; }
export function noter(k, id) { const m = mem(); m[k] = (m[k] || 0) + 1; garder(); }
export const compte = k => mem()[k] || 0;
/** les répliques du monstre présent, rangées par sujet : « pue1 », « pue2 »… vont ensemble */
let LIG = {}, MO = 'gorille'; export function installer(mo, lignes) { MO = mo; LIG = {}; for (const k in lignes || {}) (LIG[k.replace(/\d+$/, '')] ||= []).push(k); }
/** une réplique de ce sujet, jamais deux fois de suite la même */
export function choisirLigne(k) { const l = LIG[k]; if (!l) return null; const libre = l.filter(q => !C.recent.includes(q)), r = al(libre.length ? libre : l); C.recent.push(r); if (C.recent.length > 14) C.recent.shift(); return r; }
/**
 * quelqu'un a parlé. ctx : { id, d (distance), ecrit (tapé au clavier : il répond toujours), tenu (il le tient), n (nombre de joueurs libres), rayon }
 * rend null (il ignore) ou { l: réplique, acte } ; acte : 'va' (il vient voir), 'furie' (il charge), 'grace' (il lâche), 'autre' (il change de proie), 'pause' (il s'arrête pour écouter), 'trouble' (il se fige : on a dit le nom qu'il ne fallait pas)
 */
export function repondre(texte, c, t) {
  const q = comprendre(texte), conv = (C.conv[c.id] || -99) > t - 9; if (!c.tenu && c.d > (q.appel ? 75 : 34)) return null; let i = q.i; const autreNom = NOMS.some(([k, r]) => k !== MO && r.test(q.n)) && !NOMS.find(([k]) => k === MO)?.[1].test(q.n); if (autreNom && LIG.erreur && (!i || i === 'appel')) i = 'erreur';
  if (!q.appel && !conv && !c.tenu && !c.ecrit) { if (!i) return null; const fort = q.sens || ['insulte', 'silence', 'pue', 'tuer', 'autre', 'pitie', 'defi', 'moche', 'singe', 'aide', 'peur', 'peau', 'eau', 'haut', 'ecole', 'main', 'pierre', 'numero', 'thomas', 'keller'].includes(i); if (!(fort && (q.tu || c.d < 14)) && Math.random() > (c.n < 2 ? .92 : .4)) return null; }
  const vif = q.appel || c.tenu || q.sens || ['insulte', 'silence', 'tuer', 'pue'].includes(i); if (t - C.t < (vif || c.ecrit ? 1.6 : 4)) return null; if (!i) { if (!q.appel && !c.ecrit && Math.random() < (c.n < 2 ? .12 : .4)) return null; i = q.appel && q.n.trim().split(' ').length < 4 ? 'appel' : 'quoi'; }
  C.t = t; C.conv[c.id] = t; C.relance = t + 11 + Math.random() * 6; C.relId = c.id;
  if (i === 'autre' && c.n < 2) i = 'ami'; /* tout seul : personne à dénoncer */ if (!LIG[i]) i = 'quoi'; const mot = q.sens && !C.mot[c.id]; if (mot) C.mot[c.id] = 1;
  if (c.tenu) { if ((mot ? Math.random() < .6 : i === 'pitie' && !C.grace[c.id] && Math.random() < (MO === 'gorille' ? .34 : .15) && C.hum < 2)) { C.grace[c.id] = 1; return { l: 'grace', acte: 'grace' }; } if (!['pitie', 'lache', 'insulte', 'pue', 'aide', 'maman', 'aime', 'arrete', 'lea', 'thomas', 'docteur', 'poli'].includes(i)) i = Math.random() < .5 ? 'lache' : i; return { l: choisirLigne(i), acte: 'retarde' }; }
  if (mot && !['insulte', 'silence', 'tuer'].includes(i)) return { l: choisirLigne(i), acte: 'trouble' };
  if (['insulte', 'silence', 'moche', 'pue', 'tuer', 'singe'].includes(i)) { C.hum = Math.min(3, C.hum + (i === 'insulte' || i === 'silence' ? 1 : .6)); noter('insultes'); return { l: choisirLigne(i), acte: C.hum > 1.5 || i === 'insulte' ? 'furie' : 'va' }; }
  if (i === 'autre') return { l: choisirLigne(i), acte: c.n > 1 ? 'autre' : 'va' }; if (['aime', 'ami', 'blague', 'chante', 'cava', 'merci', 'lea', 'thomas', 'docteur', 'ecole', 'poli', 'keller', 'numero', 'pierre'].includes(i)) { C.hum = Math.max(-1, C.hum - .5); return { l: choisirLigne(i), acte: 'pause' }; }
  return { l: choisirLigne(i), acte: ['appel', 'viens', 'defi', 'aide', 'peur', 'quoi', 'salut', 'ou', 'peau', 'haut', 'eau', 'main'].includes(i) ? 'va' : 'pause' };
}
