# Hard Monkey : fiches de livraison

Une fiche par version, la plus récente en haut. Le jeu est dans `canopee/`, les essais dans `tests/`, la préparation d'une version dans `outils/`.

## 9.8 : mesures, erreurs, numéro de version, essais (24 décembre 2026)

Aucun déplacement, arme, monstre ni message de jeu n'a changé.

### Fichiers

- `canopee/diagnostic.js` (nouveau) : fluidité par carte et par nombre de joueurs, mémoire, délai entre joueurs, erreurs, texte du rapport, panneau.
- `canopee/version.js` et `canopee/version.json` (nouveaux) : le numéro de version, et `PROTO`, le numéro des messages entre joueurs.
- `canopee/jeu.js` : la boucle appelle les mesures ; deux lignes dans Options, page Jeu ; touche F3 ; message `rap` (rapport envoyé au groupe).
- `canopee/reseau.js` : la version voyage à la connexion. Même `PROTO` et version différente : on joue, avec un avertissement. `PROTO` différent : refus, avec un message clair des deux côtés.
- `canopee/index.html` : bloc « Rapport technique », liste des modules versionnés, rechargement automatique quand une version plus récente est en ligne.
- `canopee/sang.js` : compte les effets affichés, pour le panneau. `canopee/CREDITS.txt` : nom du jeu corrigé.
- `tests/` (nouveau) : dix essais automatiques. `outils/preparer.py` (nouveau) : écrit le numéro partout avant de publier.

### Ce qui existait déjà et reste

La mesure de fluidité par lieu au casque (dans « Ma progression »), le secours quand une image échoue, la reconnexion automatique d'un ami.

### Risques

- Le panneau ajoute une texture et un affichage deux fois par seconde quand il est allumé. Éteint, la mesure coûte moins d'une microseconde par image.
- « Fermé d'un coup » dans le rapport peut aussi vouloir dire que le casque s'est éteint, pas seulement un plantage.
- La mémoire des textures est une estimation : le navigateur ne donne pas la vraie valeur.

### Essais faits

`python3 tests/essais.py` : démarrage, huit cartes, déplacement avec les bras, lancer et rattraper une arme, découpe franche et molle, vrais murs en réalité mixte, rapport, salon à deux et départ de l'hôte, versions incompatibles, partie à quatre. Tous réussis, dans Chromium sans carte graphique, casque simulé.

Rencontre avec un joueur resté en 9.7 : la partie marche, l'hôte est prévenu.

### Reste à faire sur un vrai Quest 3 et 3S

Lire le panneau, jouer au moins cinq minutes par carte, seul puis à plusieurs, et envoyer le rapport. Aucune fluidité réelle n'est connue avant ça.

### Limites connues

- Si l'hôte coupe brutalement (réseau perdu, casque en veille), les autres attendent encore plus d'une minute avant de retrouver leur propre groupe. S'il quitte la page normalement, c'est immédiat. Prévu en 10.0.
- Les scènes de l'histoire (jungle, canopée, laboratoire) restent en mémoire une fois visitées. Prévu en 9.9.

### Revenir en arrière

`git revert` du commit de la 9.8, puis publier. Les sauvegardes, les options et les codes de progression sont compatibles dans les deux sens.
