# Hard Monkey : fiches de livraison

Une fiche par version, la plus récente en haut. Le jeu est dans `canopee/`, les essais dans `tests/`, la préparation d'une version dans `outils/`.

## 9.9.1 : mains, armes au mur, bras arrachés, portes battantes (24 décembre 2026)

### Les trois causes, dans le code

1. **La deuxième main ne prenait rien.** Un corps, un membre ou une tête n'avait qu'une seule place pour une main (`c.pris` pour un corps, `pan.tenu` pour son ragdoll, `o.pris` pour un objet), et `corpsPres` comme `testerZ` sautaient tout ce qui était déjà tenu. Sur un zombie debout, la deuxième main remplaçait la première.
2. **Ce n'était pas la lame qui soulevait le joueur, c'était le poing.** Mesuré : 15,4 cm de montée avec ou sans arme. En déplacement par les bras, le poing qui pointe une arme vers le bas touche le sol et sert d'appui dans `porter()`. Au mur, aucun état d'ancrage n'existait : `buter()` faisait seulement rebondir l'arme.
3. **Un bras arraché envoyait 999 dégâts.** `majTenu` appelait la même fonction qu'un coup mortel : le zombie tombait à -320 points de vie, et l'élan de mort, calculé avec ces 999 dégâts, faisait éclater le corps.

### Ce qui change

- **Deux mains sur la même chose** : corps, tête, membre coupé, zombie debout, morceau d'ami. La traction vient de l'écart des deux poings au-delà de la longueur du corps tendu, plus la vitesse d'écartement. L'articulation la plus faible entre les deux mains cède, et chaque main garde son morceau. Un membre déjà blessé cède jusqu'à 60 % plus tôt. Deux mains sur une tête la font éclater. La main sent et entend la tension monter. Rien ne part sur le réseau avant la rupture (`crp` pour un corps, `qrp` pour un joueur), pour que tout le monde voie la même.
- **Lame vers le sol** : ce poing pousse le corps en avant, il ne le soulève plus. À main nue, rien ne change.
- **Ancrage mural `EMBEDDED_WALL`** : katana et machette à partir de 2,2 m/s, pied-de-biche 2,6, hache 2,8, à moins de 60° de la perpendiculaire du mur. Jamais dans un sol. Vibration courte, puis la poignée devient une prise : on se hisse, on la lâche, on la reprend. Pour la sortir : la gâchette, ou un coup sec en arrière. La masse et la batte rebondissent toujours.
- **Bras arraché à mains nues** : seul ce bras part et reste dans la main. Le zombie perd un peu de vie, saigne, reste debout et attaque avec ce qui lui reste. Il meurt si sa vie tombe à zéro ou si sa tête part.
- **Sandbox, banc d'essai** à droite du pupitre : ZOMBIES IMMORTELS, RESET BRAS / ZOMBIES, VOIR LES FORCES (traits de couleur et deux lignes au poignet).
- **Corps des grands monstres** : morts, ils s'enfonçaient dans le sol (jusqu'à 32 cm, la tête de DARKMONKEY était impossible à saisir). Leur vraie épaisseur compte maintenant : ils reposent dessus, et leurs têtes se prennent.
- **Zones touchables des grands monstres** : mesurées sur leur vraie peau, sans les cheveux ni la jupe. Avant, un coup à la mâchoire de MORDÉLIA comptait neuf fois sur dix pour le tronc, les pieds de FERROX ne répondaient qu'une fois sur quatre et le torse de DARKMONKEY une fois sur trois. Maintenant : 88 % pour la tête, 99 % et 79 %.
- **Couloir de la planque** : sept vraies lampes grillagées au plafond, l'ancien néon rouge qui clignotait est enlevé.
- **Chargement** : un fichier qui ne vient pas (réseau qui saute) est redemandé trois fois, et si un morceau du programme manque la page se recharge une fois toute seule. Avant, un seul raté sur les 446 fichiers du départ bloquait le jeu. Trouvé en vérifiant la mise en ligne.
- **Portes battantes** à deux battants, ouverture par le milieu : une au bout du couloir, une à l'entrée de la sandbox. Mains, têtes, corps, armes et objets lancés les poussent ; elles reviennent en balançant. Derrière celle de la sandbox, un petit sas : y entrer vaut un appui sur « Y ALLER ».

### Fichiers

- Nouveaux : `canopee/tension.js` (deux mains), `canopee/ancrage.js` (mur et sol), `canopee/banc.js` (banc d'essai), `canopee/portes.js` (portes), `canopee/mod/sasvue.webp`, `tests/mains.js`, `canopee/empreintes.js` et `outils/origine.json` (écrits par `outils/preparer.py` : une carte, une image ou un son changé reçoit une nouvelle adresse, pour ne jamais mélanger une carte neuve et une image gardée dix minutes en mémoire par le navigateur ; seuls les 8 fichiers changés sont retéléchargés).
- Modifiés : `zombis.js`, `corps.js`, `mouv.js`, `coups.js`, `poigne.js`, `jeu.js`, `blesse.js`, `bac.js`, `planque.js`, `salle.js`, `son.js`, `charge.js`, `nav.js`, `index.html`, `version.js`, `tests/essais.py`, `outils/preparer.py`.
- Cartes recalculées : `mod/planque*` (lampes, portes, sas), `mod/bac.bin` et `mod/bac_l.webp` (les caisses de munitions sortaient noires).
- `PROTO` passe de 96 à 97 : un joueur resté en 9.9 ne peut pas entrer dans un groupe en 9.9.1, il lit qu'il doit recharger la page.

### Ce qui n'a pas changé

Règles, dégâts des armes, monstres et cartes des autres modes. Dans la salle de vote et dans tout le bâtiment de la planque, personne ne peut blesser personne. Le panneau SANDBOX se touche toujours, comme avant.

### Risques

- Les seuils de force viennent d'un casque simulé. S'ils paraissent trop durs ou trop mous au vrai casque : `RES` dans `tension.js`, `PLANTE` dans `ancrage.js`.
- Un joueur qui passe la porte de la sandbox vote pour elle. Si personne d'autre n'a voté, le départ se lance (8 secondes à plusieurs) ; un appui sur LANCER l'annule. C'est la règle du panneau, inchangée.
- Les corps des grands monstres coûtent un peu plus de calcul pendant qu'ils tombent (une à deux secondes), rien ensuite.
- Chaque joueur calcule les portes à partir des mêmes mains et des mêmes têtes, sans message : avec un mauvais réseau, un battant peut être vu un instant à un autre angle.

### Vérifié ici

Navigateur sans carte graphique, casque simulé, un à quatre joueurs simulés. Rien de tout cela n'a été essayé sur un vrai Quest, et rien n'est dit des images par seconde.

- Essais du dépôt : les 13 passent en une seule série sur l'état final (`demarrage, cartes, deplacement, arme, decoupe, piece, rapport, salon, versions, bac, physique, portes, quatre`). `physique` et `portes` sont nouveaux. `quatre` ouvre quatre jeux et demande presque 8 Go de mémoire : le lancer sans rien d'autre à côté.
- Traction : épaule, cou, hanche, genou et taille d'un cadavre de zombie cèdent entre les deux mains ; épaule, cou et genou sur les quatre grands monstres (genou de MORDÉLIA compris) ; sans vraie traction rien ne cède ; une machette coupe le corps tenu par l'autre main.
- Arme vers le sol : montée de 0 cm avec katana, machette, hache et masse, 15 cm à main nue comme avant. Même distance parcourue avec ou sans arme tenue normalement (10,95 m), même hauteur de saut.
- Mur : planter, se hisser, rester deux secondes, lâcher, reprendre, se hisser encore, sortir à la gâchette ou d'un coup sec, dans les deux façons de se déplacer. Un geste lent ne plante pas et ne décroche pas.
- Bras, jambe et tête arrachés à une main, bras à deux mains : le zombie sans bras reste debout et attaque, sans jambe il rampe, sans tête il meurt.
- Coups réels sur chaque monstre au casque simulé (hache, machette, katana, batte, trois directions, huit parties du corps) : 6 à 12 coups sur 12 touchent, la partie visée ou celle qui passe devant ; en 9.9 la tête de DARKMONKEY ne prenait qu'un coup sur onze, maintenant deux à sept sur dix.
- À deux joueurs : mêmes ruptures, même arme plantée (vue puis prise par l'ami), mêmes réglages du banc d'essai, mêmes battants.
- Anciens essais : histoire, reprise d'un chapitre, chasses, survie, réanimation, réalité mixte, délai pour se libérer d'un monstre, sans erreur. Ils ont tourné avant les derniers réglages des corps et des zones touchables des grands monstres, qui ne servent que dans la sandbox.
- Mauvais réseau simulé : 45 fichiers ratés une première fois, le jeu démarre quand même en 6 secondes ; un fichier absent pour de bon donne un message clair.
- Coût de dessin de la planque : 5 appels de plus dans la salle de vote (127 au lieu de 122), 12 à 16 de plus dans la grande salle (187 au plus).

### À vérifier sur un vrai Quest (5 minutes)

1. Katana en main, pointe vers le sol, avancer : on reste à la même hauteur.
2. Katana ou hache d'un coup franc dans un mur : une vibration, l'arme reste. Tirer vers le bas : on monte. Gâchette : elle sort.
3. Effleurer le même mur : rien ne se plante.
4. Zombie debout, prendre un bras et tirer : le bras reste dans la main, le zombie reste debout et attaque de l'autre.
5. Corps au sol, une main sur le torse, l'autre sur la tête ou un bras : écarter, ça cède, chaque main garde son morceau.
6. Deux mains sur une tête : écarter, elle éclate.
7. ZOMBIES IMMORTELS sur oui : couper sans tuer. RESET BRAS / ZOMBIES : ils sont entiers. VOIR LES FORCES : les traits apparaissent.
8. Pousser les portes de la main, passer sans les toucher des mains, lancer une arme dedans.
9. À deux : refaire 4 et 5, les deux voient le même morceau partir.
10. Panneau de mesures ouvert dans la planque et la sandbox : noter les images par seconde.

### Régressions connues

Aucune trouvée par les essais ci-dessus.

### Revenir en arrière

`git revert` des deux commits 9.9.1, `a28da90` puis `3c73e29` (la version 9.9 est `b1e70df`), puis `python3 outils/preparer.py 9.9 9.9c` et publier. Aucune sauvegarde n'est touchée.

## 9.9 : la SANDBOX (24 décembre 2026)

### Le concept, en court

- **Boucle** : tu presses un bouton, quelque chose arrive, tu te défends, tu découpes, tu lis tes dégâts, tu recommences. Aucun objectif, aucun score à atteindre, aucun succès à gagner.
- **La salle** : une halle de 62 × 42 m et 12 m de haut. Au sud le poste de commande (pupitre, râtelier d'armes), au milieu l'arène ronde sous un cube à quatre écrans, à l'ouest les sauts (plots de 1,5 à 4,2 m, trois trampolines, piste d'élan), au nord le mur d'escalade, les cordes et les passerelles, à l'est les pièges (trois lames, piques, presse, hélice) et le bassin, au sud-ouest le stand de tir, au sud-est les objets à lancer et le panier.
- **Le pupitre** (deux fois, au poste et au nord de l'arène) : DARKMONKEY, SKINLESS, MORDÉLIA, FERROX, MORVAN, LES ABYSSÉS, ZOMBIE, HORDE, ILS ATTAQUENT ou ILS SONT CALMES, PIÈGES, ENTRE SINGES (oui ou non), GRAVITÉ, SOINS, RESET ARÈNE. Chaque piège a aussi sa borne.
- **Règles** : un seul grand monstre à la fois, le nouveau remplace l'ancien ; 9 zombies au plus (7 sur Quest) ; par défaut tout ce qui apparaît attaque et poursuit ; quand on tombe, on revient au poste en moins de 3 secondes, sans limite de vies ; armes et munitions illimitées.
- **Les grands monstres se blessent pour de vrai** : plaies, bras et jambes coupés, tête tranchée, corps mou qu'on peut prendre et découper. Sans bras il ne tient plus personne, avec une jambe en moins SKINLESS et FERROX rampent.
- **Les dégâts** : barre de vie géante, total, dégâts par seconde et part de chacun sur le cube ; le dernier coup en petit au poignet (ou en haut à gauche sur PC, avec un petit cercle au viseur). Rien ne flotte devant les yeux.
- **72 images par seconde** : la carte fait 80 000 triangles pour environ 70 appels de dessin, sa lumière est calculée d'avance ; les écrans ne sont redessinés que s'ils changent ; les cadavres sont limités ; un seul grand monstre. **Ce chiffre n'a pas été mesuré sur un vrai Quest.**

### Fichiers

- `canopee/bac.js` (nouveau) : le mode entier (boutons, règles, écrans, pièges, trampolines, messages).
- `canopee/blesse.js` (nouveau) : les grands monstres saignent, se coupent, meurent. Il réutilise les os, les plaies, les coupes et les corps mous des zombies.
- `canopee/mod/bac*`, `nav_bac`, `par_bac`, `sol_bac`, `zom_bac`, `t_acier*`, `t_bardage*`, `t_larmee*`, `t_raye*` (nouveaux) : la carte.
- Branchements : `jeu.js` (entrée, sortie, dessin, messages, coups entre amis, gravité), `planque.js` (septième mode au mur de choix), `salle.js` (panneau « Y ALLER » dans la salle d'entraînement), `chasse.js` et `survie.js` (les monstres et les zombies acceptent la nouvelle carte), `zombis.js`, `coups.js`, `mouv.js` (les armes touchent aussi les grands monstres), `gorille.js`, `monstres.js`, `peau.js`, `tranche.js` (peaux qui se coupent), `succes.js` (gelés dans la sandbox), `son.js`, `serveurs.js`, `diagnostic.js`, `nav.js`.
- `canopee/version.js` : `PROTO` passe de 95 à 96. Un joueur en 9.8 ne peut pas entrer dans un groupe en 9.9, il lit qu'il doit recharger la page.

### Corrigé en passant, dans tous les modes

- DARKMONKEY avait un trou au sommet du crâne : il est refermé.
- Un rayon (balle, regard d'un monstre) pouvait traverser un objet mince posé dans la case suivante d'un grand espace vide.
- L'ombre ronde sous les personnages a un bord doux.

### Ce qui n'a pas changé

Les règles, les cartes et les monstres des autres modes. Hors de la sandbox, les grands monstres restent invincibles et les armes entre amis suivent toujours l'option de chacun.

### Risques

- Quatre joueurs, un grand monstre et sept zombies ensemble : c'est le cas le plus lourd, à mesurer au casque avec le panneau de mesures.
- Le premier passage charge environ 1,2 Mo de plus, et le corps de chaque monstre à sa première apparition.

### Vérifié ici

Tout a été fait dans un navigateur sans casque, avec un faux casque simulé et jusqu'à quatre joueurs simulés. Cela ne dit rien des images par seconde sur un vrai Quest.

- Sandbox seul : entrée par le mur de choix et par le panneau de la salle, bouton pressé avec la main au casque simulé et avec E sur PC, chaque monstre apparaît, est blessé, perd un bras, une jambe et la tête ; coups réels au casque simulé (hache, machette, katana planté puis retiré, batte), bras coupé pris et lancé.
- Monstres en attaque : poursuite, capture, mort, retour au poste.
- Zombies, ABYSSÉS, MORVAN ; chaque piège tue un zombie et blesse ou tue le joueur ; trampolines, piste d'élan, gravité, stand de tir.
- À deux, à trois (un ami arrive pendant qu'un monstre est là) et à quatre : même monstre, même vie, mêmes membres coupés, lames des pièges au même endroit, reset, départ d'un joueur, retour à la planque.
- Après la sandbox, une chasse normale : le monstre est entier et invincible comme avant.
- Coût de calcul comparé ici aux autres modes : sandbox avec FERROX, 7 zombies et tous les pièges, 107 appels de dessin et 366 000 triangles ; Survie dans la canopée, 121 appels et 490 000 triangles.
- Essais du dépôt : les 11 passent (`demarrage, cartes, deplacement, arme, decoupe, piece, rapport, salon, versions, bac, quatre`). Anciens essais : histoire, chapitres 7, chasses, survie, réanimation, réalité mixte, sans erreur.
- Une régression trouvée et corrigée avant la publication : frapper un zombie pendant son attaque provoquait une erreur.

### Reste à vérifier sur un vrai Quest (1 à 4 joueurs)

1. Seul : planque, mode SANDBOX, LANCER. Appuyer avec la main sur chaque bouton : il s'enfonce et vibre.
2. Seul : chaque monstre, d'abord calmes (couper un bras, une jambe, la tête), puis en attaque.
3. Seul : trampolines, piste d'élan, plots, mur d'escalade, gravité de la Lune. Pas de nausée, pas de blocage.
4. Seul : chaque piège sur soi, puis avec un zombie dessous.
5. À deux : l'invité appuie sur les boutons, les deux voient le même monstre perdre le même bras et la même vie.
6. À deux : ENTRE SINGES sur oui, puis sur non.
7. À trois ou quatre : un ami rejoint pendant qu'un monstre est là, un autre part, RESET ARÈNE.
8. À quatre : FERROX, HORDE et pièges ensemble, panneau de mesures ouvert ; noter les images par seconde.

### Mettre en ligne

Depuis la racine du dépôt :

1. `python3 outils/preparer.py 9.9` (une correction : `python3 outils/preparer.py 9.9 9.9b`).
2. `python3 tests/essais.py` : tout doit être bon.
3. `git add -A && git commit -m "Hard Monkey 9.9 : la sandbox" && git push origin main`. GitHub Pages publie tout seul en une à deux minutes.
4. `python3 tests/essais.py --en-ligne demarrage` : la page en ligne démarre et porte le bon numéro.
5. Chaque joueur recharge la page.

### Revenir en arrière

`git revert` du commit 9.9, puis `python3 outils/preparer.py 9.8 9.8c` et publier. Aucune sauvegarde n'est touchée.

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
