// Hard Monkey — le mur d'information de la planque : des onglets, des pages courtes qu'on lit au casque.
const OS = 'Oswald,"Arial Narrow",system-ui,sans-serif', SY = 'system-ui,sans-serif';
export const ONGLETS = [['neuf', 'Nouveautés'], ['aide', 'Commandes'], ['regles', 'Règles'], ['monstres', 'Monstres']];
const PAGES = {
  neuf: [['Version 10.18', ['Ce mur d\'information remplace le dossier des monstres,', 'qui reste dans l\'onglet « Monstres ».', '', 'Le laser marche sur les trois écrans du bureau.', '', 'Contact (RED4LIFE Games) :', 'red4lifegames@gmail.com']],
    ['Le poste multijoueur', ['Écran de gauche : crée un groupe ou tape un code.', 'Écran du milieu : les joueurs de ton groupe.', 'Écran de droite : les serveurs publics.']]],
  aide: [['Les manettes', ['Grip : grimper, prendre, ouvrir, arracher', 'Gâchette : tirer, choisir', 'B ou X maintenu : la roue des armes (en chasse : la lampe)', 'A : lancer, sauter', 'Y : options et retour à la planque', 'Clic du joystick gauche : ton objectif']],
    ['Se déplacer avec les bras', ['Pose les mains au sol et pousse vers l\'arrière.', 'Lève les mains pour garder ton élan, repose-les pour freiner.', 'Contre un mur : tire main après main pour grimper.', 'Pousse le sol vers le bas pour sauter.']]],
  regles: [['Bien jouer ensemble', ['Respecte les autres joueurs : ni insultes, ni haine,', 'ni harcèlement.', 'Des enfants peuvent t\'entendre.', 'Pas de triche.']],
    ['Un joueur te gêne ?', ['Coupe sa voix : bouton Y, options, page des joueurs.', 'L\'hôte du groupe peut l\'exclure au même endroit.', 'Tu peux aussi quitter le groupe quand tu veux.', 'Pour le signaler : red4lifegames@gmail.com']]]
};
export const pagesDe = o => o === 'monstres' ? 4 : PAGES[o].length;
export function ecranInfo(c, w, h, o, k) {
  const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#17130e'); g.addColorStop(1, '#070605'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  const l = PAGES[o], [titre, lignes] = l[k % l.length]; c.textAlign = 'left';
  c.fillStyle = '#ffcf7a'; c.font = `700 40px ${OS}`; c.fillText(titre, 26, 58, w - 52); c.fillStyle = '#6b4a2a'; c.fillRect(26, 74, w - 52, 3);
  c.fillStyle = '#f0e2c8'; c.font = `500 25px ${SY}`; lignes.forEach((t, i) => c.fillText(t, 26, 118 + i * 38, w - 52));
  c.fillStyle = '#a08c78'; c.font = `600 20px ${SY}`; c.textAlign = 'right'; c.fillText(`Page ${k % l.length + 1} / ${l.length} · touche l'écran : suite`, w - 20, h - 18);
}
export function ecranOnglet(c, w, h, nom, choisi, sur) {
  c.beginPath(); c.roundRect(3, 3, w - 6, h - 6, 12); c.fillStyle = choisi ? '#5a3312' : '#15110d'; c.fill(); c.lineWidth = sur ? 6 : 4; c.strokeStyle = choisi ? '#ffb43a' : sur ? '#fff3da' : '#6b4a2a'; c.stroke();
  c.textAlign = 'center'; c.fillStyle = choisi ? '#ffe9c4' : '#cbb89a'; c.font = `700 30px ${OS}`; c.fillText(nom, w / 2, h / 2 + 11, w - 16);
}
