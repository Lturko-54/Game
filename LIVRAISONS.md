# Hard Monkey : fiches de livraison

Une fiche par version, la plus récente en haut. Le jeu est dans `canopee/`, les essais dans `tests/`, la préparation d'une version dans `outils/`.

## 10.73 (en préparation, pas publiée) : coude qui ne se torsade plus, écran du terminal fixe, index refait

Retours de Fatih au casque : le coude se torsade à 180°, l'écran projeté est mal ancré et trop près, l'interaction avec l'index est à revoir.

- Coude : la rotation du poignet se répartit maintenant le long du bras (40 % au-dessus du coude, 60 % en dessous) au lieu de se faire d'un bloc au coude. Le coude suit la main et ne se retourne plus quand le bras est presque tendu. Vaut pour tous les skins, les autres joueurs et les corps au sol.
- Écran du terminal : il s'ouvre à 62 cm des yeux (48 cm au minimum avant), un peu plus grand, et reste fixe. Il ne suit plus le poignet ni la tête ; il avance avec le joueur et ne se replace que si l'on s'éloigne ou se retourne.
- Index : la main se voit devant l'écran (elle passait derrière) et s'arrête dessus. Un anneau montre où le doigt va toucher. Un appui ne compte que si le doigt vient de devant ; une touche manquée de peu est prise quand même. L'index se tend aussi quand le jeu est en pause. De loin, le rayon et la gâchette marchent toujours, avec un rayon plus stable.

Fichiers : `persos.js`, `poignet.js`, `jeu.js`, `corps.js`, `argent.js`, `monde.js`, `tests/terminal.py` (nouvel essai `casquecoude`). `PROTO` inchangé. Essais arrêtés à la demande de Fatih : 42 réussis dans le simulateur, 2 ratés à revoir avant de publier (`bureau` : départ d'un groupe ; `physique` : épaule arrachée à deux mains), les autres pas lancés. Pas essayé sur un vrai Quest, fluidité non mesurée.

## 10.72 : nage à la brasse, étang vivant, relief, entrée de DARKMONKEY (30 décembre 2026)

Demandes de Fatih (points 12, 19 et 14 des retours casque du 30 décembre).

- Nage : on avance avec ses mains, à la brasse, dans la direction du regard ; le joystick reste mais va moins vite. En plongeant : gerbe, bulles autour du visage, eau trouble, bulles de respiration, petites bulles qui montent du fond.
- Étang et rivière (`mare.js`) : nénuphars poussés par le nageur, lotus, grenouilles qui sautent et plongent quand on approche, coassent si on est trop près et peuvent attirer DARKMONKEY. Impossible de les tuer.
- Relief plus creusé : bois, écorce, pierre, falaise, chaume, mousse, rouille, tôle, feuilles et meubles de la planque, dans tous les niveaux ; touffes d'herbe en volume.
- DARKMONKEY entre en scène : il tombe des arbres devant le joueur, hurle et se frappe la poitrine (environ 5 s, sans attaquer). Si la place manque, il arrive comme avant. Deux répliques de Léa retirées, une seule consigne après la scène.
- Mission « sauver Léa » (chapitre 7) : une tâche à la fois (1/3, 2/3, 3/3), introduction de 9 s au plus, plus d'échec au chronomètre en Facile ni en Normal. La sirène, le flair et l'explosion restent en mode Dur.

Fichiers : `mare.js` (nouveau), `jeu.js`, `monde.js`, `niveau.js`, `relief.js`, `epave.js`, `arene.js`, `son.js`, `chasse.js`, `rencontre.js`, `chap7.js`, `outils/hauteurs.py`. `PROTO` 117. Essayé dans le simulateur seulement : demarrage, casquenage, relief, canopee, canopee2, casquecanopee, chapitres, corrections, terminal, cartes, stand, laboratoire, casque10, casque11, mixte11. L'entrée de DARKMONKEY a été vue en images et le chapitre 7 joué par un script à part (Normal et Dur, un seul joueur). Pas essayé sur un vrai Quest : la fluidité avec ce relief plus creusé reste à vérifier. Sons non écoutés.

## 10.71 : zombis et Ratés plus durs à achever, démembrement léger (30 décembre 2026)

Demandes de Fatih (points 16 et 18 des retours casque du 30 décembre).

- Zombis : plus de mort en un seul coup à la tête à l'arme blanche. En Normal, trois coups de machette ou deux de hache ; un de plus dans les modes durs. La lame peut rester bloquée dans le crâne, il faut la retirer. La carabine tue toujours d'une balle dans la tête.
- Petits monstres des cuves et du niveau de FERROX : deux coups de lame ou trois coups de poing. Une lame leur coupe un bras ou un pied, la tête part au dernier coup. Le morceau vole, retombe et reste au sol ; il court moins vite sans pied et ne s'accroche plus sans bras.
- Corrigé : à plusieurs, un petit monstre sorti de sa cuve loin d'un invité pouvait rester invisible chez lui.

Fichiers : `zombis.js`, `coups.js`, `rates.js`, `cuvees.js`, `chap10.js`, `chap11.js`. `PROTO` 116. Essayé dans le simulateur seulement : demarrage, crane, decoupe, bac, bras2, foule, chap10, casque10, chap11, casque11, canopee, laboratoire, casquelabo, labo2, rondes, quatre. `quatre` avait d'abord échoué au chargement de la page, machine surchargée, puis réussi seul. Pas essayé sur un vrai Quest, sons non écoutés.

## 10.70 : leviers à prendre en main, monstre de l'hélico qui se débat (30 décembre 2026)

Demandes de Fatih (points 2 et 7 des retours casque du 30 décembre).

- Leviers des disjoncteurs du laboratoire et du groupe électrogène du tunnel : on referme la main sur la poignée et on la tire (canopee/levier.js). Le levier a un poids, un frottement et une butée, il accroche dans ses mâchoires en bas et remonte tout seul si on le lâche trop tôt. La main est dessinée posée sur la poignée, comme sur la manivelle du treuil. Une arme tenue est rangée puis rendue.
- Monstre agrippé à l'hélico : il se débat, se hisse, tend un bras et peut nous griffer (8 de dégâts, jamais mortel). Un pied-de-biche rouge est accroché au montant de la porte ; on lui tape sur les mains pour remplir la barre « FAIS-LUI LÂCHER PRISE ». Il saigne, il n'est jamais démembré. S'il nous touche, la barre recule. Au bout d'une minute il tombe quand même.

Fichiers : `levier.js` (nouveau), `disjoncteur.js`, `labo.js`, `chap10.js`, `poigne.js`, `treuil.js`, `chute.js`, `jeu.js`. `PROTO` 115. Essayé dans le simulateur seulement : demarrage, casquelevier, casquechute, laboratoire, casquetreuil, chap10, casque10, labo2, canopee, casquecanopee, salon, corrections. Un premier passage de chap10 avait échoué (invité pas alourdi), il a réussi ensuite sans changement. Pas essayé sur un vrai Quest, sons non écoutés.

## 10.69 : retours casque du 30 décembre, premier lot (30 décembre 2026)

- Laboratoire : les plans peints aux murs sont retirés, la carte est au poignet.
- Armes : un chapitre lancé depuis la planque ne garde plus les armes de la planque, et un chapitre commencé sans sauvegarde ne donne plus d'armes gratuites (machette et pistolet, plus les points pour le SHOP). Une sauvegarde qui contient toute l'armurerie est remise à ces deux armes.
- Points : prime fixe par zombie tué (marcheur 60, coureur et grimpeur 70, blindé 120, docteur 150, +40 à la tête) ; les coups ne paient que quatre fois par zombie. Prix du SHOP inchangés.
- Mort : le menu du poignet se ferme et le temps n'est plus arrêté pendant le compte à rebours (cause probable du blocage, non reproduit).
- Hélico : après le décollage, fondu au noir « Chapitre 4 » puis la suite, sans touche à presser ; « passer la scène » retiré. Chaque chapitre 1 à 4 s'ouvre sur son titre en fondu. L'orbite du chapitre 4 monte de 4,5 m pour ne plus traverser les reliefs.
- Mains : index droit tendu près du bracelet et de sa fenêtre, ou poignée serrée sans la gâchette ; doigt d'honneur redressé.
- DARKMONKEY : pas sourds et souffle, plus de bruit de chaîne.
- Petits monstres des cuves et de FERROX environ 25 % plus rapides. Mode Normal environ 1,3 fois plus dur.

Fichiers : `jeu.js`, `labo.js`, `histoire.js`, `zombis.js`, `chute.js`, `persos.js`, `poignet.js`, `rates.js`, `chabot.js`, `chasse.js`, `son.js`. `PROTO` inchangé. Essayé dans le simulateur seulement : demarrage, terminal, casqueterminal, canopee, casquecanopee, laboratoire, casquelabo, chapitres, corrections, arme, casqueincarne, rondes, stand. Pas essayé sur un vrai Quest, sons non écoutés.

## 10.68 : un monstre qui te tient ne te lâche plus tout seul (30 décembre 2026)

- Quand un monstre attrapait le joueur et le traînait, les mains traînées avec le corps passaient pour des coups de poing : il lâchait prise presque aussitôt, une fois sur deux environ dans les essais. Désormais, en casque et tant qu'on est tenu, seul un vrai geste du bras compte comme un coup. Frapper pour se libérer marche toujours, secouer les bras et serrer les gâchettes sans bras aussi.

Essayé dans le simulateur seulement : demarrage, arme, casquecanopee, canopee, incarne, casqueincarne, casque8 et casque10 réussis.

## 10.67 : du relief sur les murs et les sols, le noir du tunnel en fondu (30 décembre 2026)

Demande de Fatih : « il y a aucun relief sur les textures », « mur, sol, sur tout », et « plus de fondu sur le noir ».

- Relief en profondeur (canopee/relief.js) sur les murs, sols et plafonds de la planque, de la sandbox, du bloc, des couloirs, de l'école, du complexe, de la maison et du laboratoire, et sur la terre de la jungle et de la clairière. L'œil suit la surface derrière le mur : les joints se creusent, les pierres et les briques ressortent, et jettent une ombre dessous. Technique : parallax occlusion mapping. On creuse au lieu de faire dépasser : le sang, les affiches et les boutons posés sur les murs restent visibles, les collisions ne changent pas.
- 25 images de creux (canopee/mod/t_*_h.webp, un mégaoctet en tout) faites par outils/hauteurs.py. Il a montré que la plupart des images de relief étaient lues à l'envers en hauteur dans ces cartes : corrigé. Béton, sol en béton, carrelage et murs de l'école n'avaient presque pas de relief : refait.
- Coût : six ou dix lectures d'image de plus par point à moins de onze mètres, aucun triangle ni dessin de plus. En casque, si la cadence reste sous 80 % pendant huit secondes, le relief s'éteint en douceur ; il revient si le ralentissement venait d'ailleurs.
- Tunnel du chapitre 1 : le noir s'étale sur quatre mètres de murs, de sol et de plafond, en ondulant, avec des nappes de brouillard de plus en plus légères ; les morts sortent peu à peu de l'ombre.
- Non couverts : rochers, écorces, tôles et meubles ; damier de l'école (image de relief qui ne lui correspond pas).

Essayé dans le simulateur seulement : demarrage, relief (nouveau), salon, corrections, rondes, laboratoire, casquebloc, canopee, chap8, chapitres, bac réussis. casquecanopee (les gâchettes ne libèrent plus sans bras) et impacts (matière du comptoir du stand) échouent, et échouaient déjà pareil en 10.66. Pas mesuré sur un Quest : c'est le point à surveiller.

## 10.66 : les armes du stand posées à plat (30 décembre 2026)

Demande de Fatih. Les fusils et pistolets du comptoir sont couchés sur le flanc, dans la longueur du plateau.

Fichiers : `stand.js`. `PROTO` inchangé. Essais au simulateur : `demarrage`, `stand`, image du comptoir. Pas essayé sur Quest.

## 10.65 : le terminal au poignet (30 décembre 2026)

Demande de Fatih, d'après sa vidéo du bracelet.

- Un bracelet mécanique remplace le bouton du poignet gauche. Quatre touches : SHOP, MENU, CARTE, SAC. L'index droit les touche, une fenêtre lumineuse s'ouvre au-dessus ; on y choisit du doigt, ou de loin avec la gâchette. Sans casque : V (dépôt, carte, sac), M (menu), souris pour viser et cliquer.
- SHOP : le DÉPÔT s'ouvre quand on veut pendant les chapitres 1 à 3 et la survie. Armes et sérums aux prix d'avant, plus les potions de la survie. L'achat est gardé dans la sauvegarde du chapitre. Il refuse dans la planque (les armes y seraient perdues au départ) et dans les niveaux où l'on se cache, qui n'ont pas d'armes.
- La boutique de fin de chapitre ne s'ouvre plus ; un message rappelle le SHOP si on a des points.
- MENU : toutes les options d'avant, en quatre onglets et par pages ; volumes réglables en glissant ; le groupe affiché.
- CARTE : vue de dessus de chaque niveau, relevée sur ses vrais murs. Le joueur est au milieu, la carte tourne avec lui ou garde le nord en haut, boussole, zoom. Points : objectif et distance, équipiers (et ceux à relever), caisses, sérums, bananes, armes au sol, noms des salles. Toucher la carte pose un repère, visible dans le décor. Les monstres n'y sont pas. Le trajet se dessine si les « Aides » sont activées. Le jeu continue pendant qu'on la regarde.
- SAC : armes et munitions, prendre ou ranger, vie, sérums, potions, lampe, objectif.

Fichiers : `poignet.js` (refait), `carte.js` (nouveau), `boutique.js` (ne garde que les articles), `jeu.js`, `labo.js`, `persos.js`, `index.html`, `tests/terminal.py` (nouveau). `PROTO` inchangé. Essais au simulateur : les 60 essais du jeu, dont `terminal`, `cartesterminal` (8 niveaux) et `casqueterminal` (nouveaux) ; 59 réussis. `impacts` échoue, comme en 10.64 : une balle sur le comptoir du stand sonne le métal au lieu du bois. Pas essayé sur un vrai Quest, fluidité non mesurée, sons non écoutés.

## 10.64 : les morts sortent du noir, les zombies du laboratoire font leur ronde (29 décembre 2026)

Retours de Fatih, avec trois captures.

- Chapitre 1, tunnel : les zombies apparaissaient devant la porte fermée. La porte du fond se lève maintenant 22 secondes après la prise de la machette, sur un noir absolu. Ils naissent 2,70 m derrière, dans un brouillard noir en huit nappes (un seul dessin), et se dévoilent en marchant. Le noir reste derrière la porte ; on ne peut ni y entrer, ni les blesser tant qu'ils y sont. La porte retombe à la fin.
- Chapitre 2, laboratoire : les zombies attendaient debout, immobiles. Chacun suit une ronde tracée dans sa salle, et passe au point suivant si quelque chose le bloque. Ils remarquent toujours le joueur à la même distance.
- Mode PC : le bras gauche caché montrait un moignon en regardant vers le bas ; il est caché en entier. Ce défaut n'existait pas au casque. Skin Néon : les grosses taches vertes de la main deviennent de fins traits (PC et casque).

Fichiers : `noirceur.js` (nouveau), `salle.js`, `passage.js`, `portes.js`, `jeu.js`, `zombis.js`, `labo.js`, `persos.js`. `PROTO` inchangé. Essais au simulateur : `rondes` (nouveau, une minute de rondes puis le tunnel à deux joueurs), `laboratoire`, `casquelabo`, `labo2`, `chapitres`, `corrections`, `canopee`, `arme`, `demarrage`. Pas essayé sur un vrai Quest, fluidité non mesurée.

## 10.63 : de vrais fusibles au laboratoire (29 décembre 2026)

Demande de Fatih, d'après sa photo d'une cartouche.

- Les trois fusibles du chapitre 2 sont des cartouches de porcelaine usée : embouts en métal sertis et rayés, calibre imprimé, crasse. La couleur (rouge, jaune, bleu, plus sourds) reste en bandes à chaque bout.
- Ils ne brillent plus : seule une très faible lueur aide à repérer un fusible libre dans le noir.
- Tableau électrique : trois porte-fusibles à pinces avec un petit voyant remplacent les ronds lumineux ; les fusibles s'y logent debout.

Fichiers : `fusible.js` (nouveau), `labo.js`. Rien de changé entre joueurs (`PROTO` 114). Essais au simulateur : `laboratoire`, `casquelabo`, `labo2`, `demarrage`, `corrections`. Pas essayé sur un vrai Quest, fluidité non mesurée.

## 10.62 : les cuves du laboratoire s'ouvrent, le fusible s'arrache du corps (29 décembre 2026)

Demandes de Fatih, chapitre 2.

- Un Raté (les petits monstres du niveau de FERROX) dort dans chacune des cinq cuves. Il se tourne vers toi et cogne au verre quand tu t'approches. Très fragile : un seul coup, une balle ou une grenade le tue. Il mord et retombe, il ne s'accroche pas.
- Le fusible jaune est couché tout au fond de sa cuve, sous son Raté. Deux coups cassent le verre ; les quatre autres cuves se fendent et éclatent l'une après l'autre, les lumières vacillent, et il faut les tuer. Les anciens zombies de ces cuves sont retirés.
- Le corps qui a avalé le fusible bleu : les coups ouvrent le ventre, le bout dépasse, on l'attrape et on tire. La peau se tend, les fibres s'étirent, claquent une à une ; si on lâche, il rentre. Le corps ne quitte pas sa table. Sans casque : E, et la main tire toute seule. Les deux autres corps se réveillent toujours si on les ouvre.
- Laboratoire plus sombre, moins de néons, coupures brèves (pas de vacillement avec le réglage « calme »).

Fichiers : `cuvees.js`, `extraire.js` (nouveaux), `labo.js`, `cuves.js`, `jeu.js`, `mod/nav_labo.bin`, `mod/sol_labo.bin`, `tests/laboratoire.py` (nouveau). `PROTO` 114 : tous les joueurs d'un groupe doivent avoir cette version. Essais au simulateur : `laboratoire`, `casquelabo`, `labo2` (nouveaux), `demarrage`, `corrections`, `chapitres`, `canopee`, `casquecanopee`, `chap10`, `versions`. Pas essayé sur un vrai Quest, fluidité non mesurée, sons non écoutés.

## 10.61 : on ne secoue plus jamais la tête pour se libérer (29 décembre 2026)

Demande de Fatih : au casque, ne jamais faire secouer la tête. Le mouvement de la tête comptait quand un monstre tenait un joueur sans bras ; il est retiré. On se libère en secouant les bras, comme avant ; sans aucun bras, en serrant les gâchettes ou les poignées à répétition. Avant, sans bras, rien ne marchait contre les Abyssés, les mannequins, le mur et les Ratés (chapitres 7 à 11) : les gâchettes y marchent aussi. Au clavier, rien ne change (Espace). Fichiers : `lutte.js` (nouveau), `chasse.js`, `chap7.js` à `chap11.js`. `PROTO` inchangé.
Essais au casque simulé : `casquecanopee` (la tête secouée ne fait plus rien, avec ou sans bras ; les gâchettes libèrent sans bras), `casque8` à `casque11`, `chap8`, `chap10`, `canopee`, `incarne`, `demarrage`. Pas essayé : l'Abyssé du chapitre 7 au casque, ni un vrai Quest.

## 10.60 : le laboratoire deux fois plus grand (29 décembre 2026)

Demande de Fatih : le laboratoire du chapitre 2, déjà agrandi, restait trop petit.

- Toutes les salles agrandies : environ 1 480 m² au lieu de 655, plafond de 3,70 m au lieu de 3,10 m. Deux salles nouvelles, la chambre froide (entre la morgue et l'observation) et la réserve (entre le générateur et les archives) : on peut maintenant faire le tour des deux côtés sans repasser par le couloir.
- Énigmes, coffres, plan au mur, panneaux, sas à gaz, couloir de sortie et zombies replacés. Cinq cuves au lieu de trois ; la jaune est toujours celle du fusible. Quatre piliers ronds dans le hall, tuyaux au plafond, tables d'autopsie arrondies, socles de cuves ronds, cages vides.
- Corrigé : des zombies s'arrêtaient à 70 cm d'une porte et n'en bougeaient plus (`zombis.js`).
- Le décor est coupé salle par salle et on ne dessine que ce qu'on peut voir (`visibles` dans `labo.js`) : 35 000 à 190 000 triangles selon la salle, contre 137 000 à 167 000 avant.

Fichiers : `labo.js`, `gaz.js`, `disjoncteur.js`, `limites.js`, `nav.js`, `zombis.js`, `jeu.js`. `PROTO` inchangé. Essais au simulateur : chapitre rejoué de la cage à la jungle, chaque salle atteinte à pied, un zombie par salle rejoint le joueur (quatre positions), `demarrage`, `cartes`, `chapitres`, `corrections`, `canopee`, `canopee2`, `casquecanopee`. Pas essayé sur un vrai Quest, fluidité non mesurée.

## 10.59 : évanouissement, cage dégagée, écran au poignet (29 décembre 2026)

Demandes de Fatih.
- Au gaz : les paupières tombent, le singe gémit et s'écroule. La vue bascule au clavier ; au casque la tête n'est pas bougée (mal au cœur), seul le noir se ferme.
- Le zombie qui attendait devant les cages est retiré.
- Poignet gauche : un bouton allume un écran avec MENU et BOUTIQUE (touche V au clavier). La boutique se tient au poignet et se rouvre pendant les chapitres à pied.
- Essayé au simulateur, pas sur Quest ; son non écouté.

## 10.58 : capture au gaz, porte du fond, images des chapitres (29 décembre 2026)

Demandes de Fatih sur le début de l'histoire.
- Fin du chapitre 1 : un gaz passe sous la porte du fond, tout devient noir, on se réveille en cage. Plus de marche jusqu'au tunnel.
- Le rideau du couloir est peint en porte blindée (voyant rouge, « zone fermée »).
- Les trois images des chapitres 1 à 3 sur le mur montrent le rendu actuel.
- Le laboratoire n'est pas agrandi dans cette version. Rien essayé sur Quest, son non écouté.

## 10.57 : téléphone, les tableaux ne doivent plus revenir vides (29 décembre 2026)

Retour de Fatih (capture) : après avoir quitté l'application puis être revenu, le mur des skins était vide. Cause probable : Android efface les toiles 2D gardées par la puce graphique. Sur téléphone et tablette, elles sont maintenant gardées en mémoire ; rien ne change sur Quest ni sur PC.

Fichiers : `index.html`. `PROTO` inchangé. Essais : `demarrage`, `vestiaire`, et un démarrage avec un navigateur Android simulé. Panne non reproduite au simulateur : à confirmer sur le téléphone.

## 10.56 : un skin ne se charge plus qu'après « Valider » (29 décembre 2026)

Retour de Fatih sur PC : les skins se chargeaient au survol et ralentissaient le jeu. Viser une carte ne fait plus que l'agrandir ; cliquer la sélectionne (cadre turquoise, portrait et prix à droite) ; « Valider » charge le singe en 3D, puis Essayer et Acheter apparaissent.

Fichiers : `vestiaire.js`, `tests/incarne.py`. `PROTO` inchangé. Essais : `demarrage`, `vestiaire`, `bureau`. Fluidité non mesurée.

## 10.55 — Les quatre monstres d'après les planches de Fatih

- Matières tirées des quatre planches (`mod/planches.webp`, 7 tuiles) et posées sur les corps et sur les têtes d'origine : toile, peau veinée, muscle, os, peau cousue, cuir, peau de gorille.
- DARKMONKEY : poil plus fin et plus dense, crinière jusqu'aux arcades, mains grenues. Sans boucles d'oreilles.
- SKINLESS : vraie cage thoracique ronde, ouverte au milieu, et clavicules. Les branches ne luisent plus en orange.
- MORDÉLIA : cheveux qui pendent, petits yeux blancs dans des orbites sombres, spirale de sang dans le dos, manches hautes raccourcies.
- FERROX : bobines cuivrées, coutures rouges, épaule verdie, bande du crâne posée sur l'os, trou du dos fermé.
- Portraits du vestiaire et des affiches refaits. Têtes, tailles et pouvoirs inchangés ; monstres de l'Histoire inchangés.
- Essais : démarrage, incarne, vestiaire, sur simulateur. Fluidité et rendu sur Quest non vérifiés.

## 10.54 : le tableau « Ton singe » d'après la maquette (29 décembre 2026)

Demande de Fatih (maquette jointe). Cadre métal à bande jaune et noire et lanternes, cartes bordées de bronze sans prix, « possédé » sur les skins gratuits, halo turquoise sur la carte visée. À droite : nom, prix, portrait, boutons Essayer et Acheter. Toucher une carte payante la montre sur le singe de démonstration ; Essayer la fait porter. Acheter n'ouvre aucun paiement.

Fichiers : `vestiaire.js`, `tests/incarne.py`. `PROTO` inchangé. Essais : `demarrage`, `bureau`, `vestiaire`, image au faux casque. Pas essayé sur un vrai Quest.

## 10.53 : les corps se déforment au choc, écran DÉPÔT, treuil du piège à rondins (29 décembre 2026)

Trois demandes de Fatih.
Déformation (`ecrase.js`, accord Opus « Oui, tout le corps ») : un corps mort jeté ou écrasé contre un mur, le sol ou une table s'enfonce là où il touche, rebondit un peu et garde une partie de la bosse. Le crâne s'aplatit, se fend, puis éclate quand le choc est trop fort. Torse, bras et jambes s'enfoncent moins. La batte et la masse marquent aussi. Message réseau `cre`. Limites : un grand monstre vivant ne montre ses bosses qu'une fois mort ; les singes des joueurs ne se déforment pas ; à l'écrasement maximal, la mâchoire de DARKMONKEY fait une pointe près du cou juste avant d'éclater.
DÉPÔT (`boutique.js`) : boutique de fin de chapitre refaite d'après la maquette, douze cases, fiche à droite avec l'arme en relief, ACHETER, CONTINUER. Prix inchangés. La fiche s'ouvre sur le plus cher des articles à portée. Le nom « Singe volant » est gardé.
Piège à rondins (`treuil.js`) : après le lâcher, les rondins pendent ; il faut quatre tours de manivelle au pied du poteau gauche pour les remonter, un cliquet retient. Au clavier, huit appuis sur E. Deux mâts portent les rondins relevés. Messages `tre`, `tre2` ; l'état part avec l'arrivant. `PROTO` passe à 113. Nouveaux essais `treuil` et `casquetreuil`.
Essais au simulateur : `demarrage`, `decoupe`, `arme`, `physique`, `bloc`, `casquebloc`, `bras2`, `canopee`, `casquecanopee`, `corrections`, `treuil`, `casquetreuil`, bosses identiques chez deux joueurs, achat au DÉPÔT. Rien d'essayé sur un vrai Quest, fluidité non mesurée.

## 10.52 : Méca-Cyber plus mûr, bras plus fins de Singe de rue et DJ Étoile (29 décembre 2026)

Fin des fiches GPT de Singe de rue, DJ Étoile et Méca-Cyber. Singe de rue et DJ Étoile : bras 20 % plus fins, buste et mains inchangés (`bras` dans `skins.js`). Méca-Cyber : teint hâlé, sillons du nez à la bouche, joues creuses, barbe rase, une balafre (matière seulement, tête inchangée). Portraits de ces trois skins refaits. Fichiers : `skins.js`, `pelage.js`, `mod/portraits.webp`. `PROTO` inchangé. Essais : rendus face, trois quarts, profil, dos, `demarrage`, `vestiaire`, `incarne`. Pas essayé au casque.

## 10.51 : la pierre verte ne traîne plus dans la salle de vote (29 décembre 2026)

Retour de Fatih : un ballon à moitié dans le sol, avec un halo, au chargement. C'était la pierre portée du mode Histoire ; elle n'apparaît plus qu'à partir du couloir. Essayé au simulateur, pas sur Quest.

## 10.50 : quatre fusils et quatre pistolets au stand, sons de tir refaits (29 décembre 2026)

Demande de Fatih. Le comptoir du stand porte un fusil et un pistolet devant chacun des quatre couloirs. Les sons de tir du pistolet, du fusil à pompe et de la carabine sont refaits (fabriqués par `outils/sons_tir.py`, un des deux sons de carabine ne durait que 0,2 s) ; un tir n'est plus coupé quand beaucoup de sons jouent en même temps.

Fichiers : `stand.js`, `son.js`, `son/`. `PROTO` inchangé. Essais au simulateur : `demarrage`, `stand`, `fusils`, `bac`, image du comptoir. Sons non écoutés au casque, pas essayé sur Quest.

## 10.49 : le grand laboratoire (29 décembre 2026)

Demande de Fatih (liste des 49 points, partie 8, et plan du laboratoire). Trois salles de plus : Observation, Archives, Sortie sécurisée. Les lignes de couleur au sol sont retirées ; un plan du laboratoire est accroché aux cages, dans le couloir et en Observation, avec la couleur du fusible à trouver dans chaque salle, et les panneaux nomment chaque porte. Nouvelle énigme : le fusible rouge est dans un des six tiroirs des Archives, le numéro (tiré au hasard) est sur l'écran d'Observation ; un mauvais tiroir attire un zombie. Observation et Archives donnent aussi sur le couloir central, on ne revient plus sur ses pas.

Zombies : ils n'apparaissent plus dans la salle d'un joueur ni dans une salle voisine ; à la décontamination, ceux du hall se relèvent du sol dans le gaz. Leur nombre au départ ne change pas. La voix qui disait de suivre les lignes est coupée après « bleu ».

Fichiers : `labo.js`, `limites.js`, `jeu.js`, `voix/l_courant.mp3`. Essais au simulateur : chemins entre les onze salles, chaque nouvelle porte à pied, tiroirs, fusible jusqu'à l'armoire, marche jusqu'à la jungle, `demarrage`, `corrections`, `canopee`, `canopee2`, `casquecanopee`. Pas essayé sur Quest, voix coupée non écoutée.

## 10.48 : les skins HM-008 à HM-021 refaits d'après les fiches (29 décembre 2026)

Demande de Fatih : intégrer les skins terminés par GPT, dans le jeu et sur les affiches. Silhouettes, accessoires et prix inchangés, seulement les matières. Pelage en vraies mèches au lieu des couches de points (aussi pour Onsen, Champion, Singe de rue, DJ Étoile, Boulon, Néon). Requin : peau grenue et dents inégales. DJ Electro, Graffiti, Baroudeur, Agent rebelle, Agent d'élite, L'Élégante : tissu tramé, plis, usure. Gummy : grains de sucre, moins plastique. DJ K-Pop et DJ Étoile : veste nacrée sans tache blanche. Méca-Cyber : blindage mat sombre. Lave : roche poreuse, fissures en partie refroidies. Raider toxique : toile froissée et salie. Givre : givre sur la peau. Les 20 portraits du vestiaire et des affiches sont refaits.

Fiches HM-002, HM-003 et HM-005 aussi : Boulon en acier sombre et peinture écaillée, Néon avec pelage et motifs lumineux craquelés, Onsen avec ceinture drapée et perles dorées, sans cordon qui pend.

Non fait : le visage plus mûr de Méca-Cyber, les bras féminins un peu moins musclés de Singe de rue et DJ Étoile. Fichiers : `pelage.js`, `persos.js`, `skins.js`, `mod/portraits.webp`. `PROTO` inchangé. Triangles mesurés : Classique 51 000 (83 700 avant), Givre 51 700 (84 400), DJ Electro 49 600. Mèches préparées en 0,1 s au premier affichage d'un skin, sur ce PC. Essais : rendus face, profil, dos, `demarrage`, `vestiaire`, `incarne`. Fluidité à vérifier sur un vrai Quest.

## 10.47 : le couloir de sortie du laboratoire se traverse (29 décembre 2026)

Depuis la 10.39, passé quelques mètres dans le couloir sombre à la fin du chapitre 2, on était renvoyé au début du laboratoire : la limite de la carte s'arrêtait avant le bout. Elle va maintenant jusqu'à la lumière verte.

Fichier : `limites.js`. Essais au simulateur : marche du sas jusqu'à la jungle, `demarrage`, `canopee`, `corrections`. Pas essayé sur Quest.

## 10.46 : la table d'opération refaite (29 décembre 2026)

Demande de Fatih. Table plus large (1,16 m au lieu de 0,80), plus longue (2,70 m au lieu de 2,26) et plus basse de 14 cm. Le corps est posé bras et jambes sur la table et y reste. Un bras tiré par-dessus le bord retombe, le reste ne bouge pas ; bras tendu, si on tire encore, le corps glisse ; pris par le tronc, il se déplace. Le bouton SANGLES devient FIXER LE CORPS : fixé là où il est couché, on peut tirer, arracher et couper. Un morceau coupé n'est plus retenu par la sangle de l'épaule ou de la hanche.

Fichiers : `bloc.js`, `blocvue.js`, `mouv.js`, `niveau.js`, `monde.js`, `chair.js`, `zombis.js`, `passage.js`, `tests/bloc.py`. Essais au simulateur : `demarrage`, `decoupe`, `physique`, `bloc`, `casquebloc`, `canopee`, et les quatre monstres en image. Un ami qui arrive en cours voit le corps à sa place de départ s'il a été déplacé sans être fixé. Pas essayé sur Quest.

## 10.45 : la sandbox et la salle de vote ne font qu'une carte (29 décembre 2026)

Demande de Fatih : saccades toujours là et sandbox pas chargée au milieu du couloir. Cause mesurée au simulateur : la sandbox n'était dessinée, donc envoyée à la carte graphique, qu'en approchant de la porte. Elle part maintenant tout entière au chargement et reste dessinée avec la salle de vote. Coût : depuis la salle de vote, environ deux fois plus de triangles à dessiner (jusqu'à 273 000). Essais : `demarrage`, `cartes`, `bac`, `bloc`, `portes`, `foule`, `salon`, `retard`, `canopee`. Fluidité non mesurée sur Quest.

## 10.44 : les quatre monstres jouables refaits d'après les planches (29 décembre 2026)

Demande de Fatih : coller aux planches HM-400 de GPT. DARKMONKEY : vraies mèches de poils au lieu des points, crâne arrondi, yeux voilés, cicatrices, pas de boucles d'oreilles. MORDÉLIA : robe de toile en lambeaux, peau veinée, mains rougies, cheveux noirs mats, bras secondaires lents et souples. SKINLESS : fibres des muscles, os ternis, tête avancée. FERROX : éclats du col retirés, cou cousu et col de toile, tête avancée, peau tachée, cuir, cœur violet lumineux. Portraits des affiches refaits. Pouvoirs, commandes et monstres des autres modes inchangés.

Fichiers : `pelage.js` (nouveau), `persos.js`, `tetes.js`, `peau.js`, `mod/portraits.webp`. `PROTO` inchangé. Triangles mesurés : DARKMONKEY 58 000 (56 700 avant), MORDÉLIA 45 300 (43 400), FERROX 40 700 (33 300), SKINLESS 35 100 (inchangé). Essais : rendus face, profil, dos, `demarrage`, `vestiaire`, `incarne`. Fluidité à vérifier sur un vrai Quest.

## 10.43 : l'image ne vibre plus contre les meubles (29 décembre 2026)

Retour de Fatih. En marchant sans casque (ou en déplacement au stick), l'image vibrait près d'une table ou d'un décor : la hauteur du sol, mesurée à quelques centimètres près, faisait monter et descendre le corps à chaque image. Debout, on ne bouge plus pour un écart de moins de 4,5 cm, et un meuble repousse sur le côté seulement. La locomotion « singe » au casque n'est pas changée.

Testé au simulateur : demarrage, canopee, deplacement, casquecanopee, corrections ; au laboratoire, 17 endroits où l'image vibrait, plus aucun. Pas essayé sur Quest.

## 10.42 : les caisses devant le choix du monstre retirées (29 décembre 2026)

Demande de Fatih : les deux caisses en bois du coin cachaient le menu des monstres. Retirées du dessin et des collisions, et leur ombre effacée du sol.

Fichiers : `mod/planque.bin`, `mod/planque_l.webp`. `PROTO` inchangé. Essais : `demarrage`, image au faux casque. Pas essayé sur un vrai Quest.

## 10.41 : les zombies à terre se traînent avec les mains (29 décembre 2026)

Retour de Fatih. Un zombie à terre n'avance plus que quand une main posée tire son corps ; les épaules vont vers cette main et le bassin suit avec du retard, au lieu de pivoter sur place. Il tourne plus lentement. Sans bras, il n'avance plus et ne tourne plus.

Testé au simulateur : demarrage, canopee, arme, decoupe, et un essai de deux zombies à terre. Pas essayé sur Quest.

## 10.40 : la sandbox chargée dès le démarrage (29 décembre 2026)

Demande de Fatih : saccades dans le couloir de la sandbox. La sandbox et les cartes du mur se construisaient pendant qu'on marchait ; elles se chargent maintenant derrière l'écran de chargement, avec les reflets de la planque et de la sandbox. Le chargement du début est plus long (environ 3 s avant, 13 s après sur la machine d'essai sans carte graphique).

Fichiers : `jeu.js`, `bac.js`, `reflets.js`. `PROTO` inchangé. Essais : `demarrage`, `cartes`, `bloc`, `canopee`, `chap9`. Fluidité non mesurée, à juger au casque.

## 10.39 : histoire corrigée, voix refaites, couloir de sortie (29 décembre 2026)

Demandes de Fatih sur l'histoire.
- Incohérences des chapitres corrigées, avec un peu d'humour ; six nouvelles répliques au chapitre 1.
- Voix de Léa et journaux de Morvan réenregistrés, moins déformés ; les répliques mal comprises sont refaites (lea8 d2 et lea12 z5 restent peu nettes à la transcription).
- Léa explique le gaz : le sérum de Morvan est dans le désinfectant.
- Pendant le chapitre 1, les panneaux de la planque sont rangés et les écrans éteints.
- Après la dernière porte du laboratoire : un couloir sombre jusqu'à une lumière verte, puis la jungle.
- Portails de la planque et anneau ouvert : rester une seconde devant déclenche un son propre à chaque portail, puis on y entre.

## 10.38 : la boutique de fin de chapitre (29 décembre 2026)

Demandes de Fatih.
- Quand un chapitre de l'Histoire est fini, une boutique s'ouvre devant chaque joueur (`boutique.js`, nouveau) : les 4 sérums (prix inchangés) et 8 armes au prix de leur force (batte 400, pied-de-biche 600, grenades 900, hache 1200, fusil à pompe 1600, katana 1800, masse 2200, carabine 3000). On touche deux fois pour acheter, puis « Continuer ».
- Plus de caisses d'armes au laboratoire ni dans la canopée, ni d'étagères de sérums dans ces chapitres. La survie, le chapitre 11 et le jeu dans la pièce ne changent pas.

Testé au simulateur : demarrage, canopee, canopee2, casquecanopee, corrections, un achat. Pas essayé sur Quest. Reprendre un chapitre sauvegardé rend les points et objets d'avant la boutique.

## 10.37 : FERROX, tête replacée (29 décembre 2026)

Fiche HM-400. La tête de FERROX est avancée et redressée au-dessus du buste, le cou suit et sa nuque est moins sombre. Même crâne, même taille, capacité inchangée. Son portrait d'affiche est refait. Les autres monstres ne changent pas.

Fichiers : `tetes.js`, `mod/portraits.webp`. `PROTO` inchangé. Essais : rendus avant et après au simulateur, `vestiaire`, `incarne`. Pas vu sur un vrai Quest.

## 10.36 : vestiaire façon boutique et tableaux habillés (29 décembre 2026)

Demande de Fatih. Le mur « Ton monstre » disparaît : on choisit son monstre sous le mur d'information, onglet « Monstres », avec le dossier. Cartes des skins colorées selon le prix (vert 0,99 €, bleu 1,99 €, or 2,99 €), carte visée agrandie, vitrine avec le prix derrière le singe de démonstration, qui salue, se frappe le torse et montre ses bras. Cadres biseautés sur les panneaux. Aucun paiement, tout reste portable. Affiches des skins : après les images de GPT.

Fichiers : `cadres.js` (nouveau), `vestiaire.js`, `planque.js`, `infos.js`, `tableau.js`, `index.html`. `PROTO` inchangé. Essais : `demarrage`, `vestiaire`, `bureau`, images au faux casque. Pas essayé sur un vrai Quest.

## 10.35 : les trois pièces de la radio (29 décembre 2026)

Retours de Fatih sur la canopée.
- Les trois pièces sont reconnaissables : pile, antenne, combiné (`pieceradio.js`, nouveau). Une fois rapportées, on les voit montées sur le poste en haut du temple.
- La première n'est plus dans la cabane : elle est sur la plateforme, à découvert. La troisième n'est plus dans le mur du temple : elle flotte devant le gardien de gauche.
- La cabane des plateformes est un abri ouvert (cloison au fond, deux poteaux devant).

Testé au simulateur : demarrage, canopee, canopee2, casquecanopee, corrections, captures. Pas essayé sur Quest.

## 10.34 : nouvelles images des monstres sur les affiches (29 décembre 2026)

Demande de Fatih : les images des monstres des affiches étaient moches. Les quatre portraits (dossier des monstres, mur de vote, choix du monstre) sont refaits à partir des modèles du jeu : pose menaçante, gueule ouverte, lumière d'affiche, contours nets. Les portraits des skins ne changent pas.

Fichiers : `mod/portraits.webp`, `vestiaire.js`. `PROTO` inchangé. Essais : `demarrage`, `vestiaire`, image du dossier au simulateur. Pas vu sur un vrai Quest.

## 10.33 : disjoncteurs, gaz argenté, armes gardées à la canopée (29 décembre 2026)

Retours de Fatih sur le laboratoire et la canopée.
- Les deux leviers sont devenus des disjoncteurs muraux à abaisser, avec grincement et choc.
- La décontamination lâche un gaz argenté (panneau « agent argent ») ; 3 secondes après, les cadavres restés entiers se relèvent. La vague de zombies d'avant reste.
- À la sortie du laboratoire on garde la machette et on a le pistolet en main : plus de caisse d'armes au camp.

Testé au simulateur : demarrage, canopee, casquecanopee, corrections, canopee2, plus un essai du cadavre relevé. Pas essayé sur Quest ; le son n'a pas été écouté.

## 10.32 : la porte du tunnel et les débris de la jungle (29 décembre 2026)

Demandes de Fatih : la sortie du laboratoire dans la jungle n'était pas dessinée, et de la terre flottait en l'air. La porte est refaite (`porte.js`, nouveau) : arche en pierres taillées, passage voûté, porte blindée à deux battants avec volant et lampe en cage. Même place et même collision. La plaque de racines scannée, à deux endroits de la jungle, est remplacée par une souche.

`PROTO` inchangé. Essais : `demarrage`, `cartes`, `canopee`, `arme`, `deplacement`, captures au simulateur. Pas essayé sur un vrai Quest.

## 10.31 : chaque monstre n'a que sa compétence (29 décembre 2026)

Demande de Fatih : quand on joue un monstre, il garde sa propre compétence, quels que soient la carte et le mode. Le sonar commun de La Chasse (toutes les 45 secondes) et de Contagion (toutes les 42 secondes) est retiré. Restent : écholocalisation de DARKMONKEY, liane de SKINLESS, vitesse de MORDÉLIA, décharge de FERROX.

Fichier : `chasse.js`. `PROTO` inchangé. Essais : `demarrage`, `incarne`. Pas essayé sur un vrai Quest.

## 10.30 : néons plus discrets, modes hors Histoire plus clairs (29 décembre 2026)

Demande de Fatih : bruit des néons trop présent, cartes trop sombres hors Histoire. Le bourdon des néons est environ trois fois plus faible, planque comprise, et de larges coins sont silencieux. La Chasse, Contagion et DARKMONKEY sont plus lumineux, avec moins de brume ; l'Histoire ne change pas. Les coupures de courant au hasard restent. Le message de départ de Contagion ne parle plus des boutons.

Fichiers : `son.js`, `niveau.js`, `jeu.js`, `chasse.js`. `PROTO` inchangé. Essais : `demarrage`, `incarne`, images au simulateur. Le son n'a pas été écouté, et rien n'a été essayé sur un vrai Quest.

## 10.29 : réapparition au dernier endroit sûr (29 décembre 2026)

Liste des 49 améliorations, réapparition. Aux chapitres à pied (planque, laboratoire, canopée), après une mort on revient au dernier endroit déjà traversé sans mort à moins de 5 m, avec ses armes et 3 secondes de protection. Si toute l'équipe tombe en même temps, le chapitre ne recommence plus. Les chapitres à points de passage gardent leur propre système.

Testé au simulateur : demarrage, canopee, canopee2, casquecanopee (un échec au premier passage, réussi au second), corrections. Pas essayé sur Quest.


## 10.28 : plus de détail dans le Backroom (29 décembre 2026)

Demande de Fatih : commencer la refonte par le Backroom, avec Sonnet. Sur la carte `couloirs` seulement : plinthes, corniches, prises, interrupteurs, grilles, feuilles au sol et câbles pendants (`details.js`, nouveau), joints et taches du faux plafond, coulures et salissures sur les murs, grain plus fin de près, grain sur les objets (`niveau.js`). La forme des objets et les monstres ne changent pas.

`PROTO` inchangé. Essais : `demarrage`, `cartes`, `chap9`, `casque9`, captures avant et après au simulateur. Pas essayé sur un vrai Quest : la carte passe d'environ 128 000 à 230 000 triangles.


## 10.27 : la machette gardée au laboratoire, ambiance plus sombre (29 décembre 2026)

Demande de Fatih : au laboratoire, on garde la machette en main et la caisse d'armes devant les cages disparaît.

Liste des 49 améliorations, ambiance : pendant le chapitre 1 à la planque et au laboratoire, lumière plus basse, néons qui faiblissent par moments, bruits isolés venant de la distance ; option « Réduire les clignotements » ; le panneau de la sandbox est cloué de planches pendant le chapitre 1.

Fichiers : `ambiance.js` (nouveau), `jeu.js`, `tests/canopee.py`. Essais : `demarrage`, `canopee`, `casquecanopee`, `corrections`. Pas essayé sur un vrai Quest.


## 10.26 : les objets importants de l'histoire flottent (29 décembre 2026)

Demande de Fatih : plus de socle sous la machette. Elle flotte, pointe en haut, tourne sur elle-même avec une légère oscillation dans un halo doux. Même effet pour les objets d'histoire à prendre : extincteur, coupe-boulons et trousse (chapitre 4), clé et pierre jaune (chapitre 5), pierre bleue (chapitre 7), pièces de radio (oscillation). Les fusibles flottaient déjà. Les caisses d'armes ne changent pas.

Fichiers : `flotte.js` (nouveau), `jeu.js`, `chasse.js`, `chap8.js`, `chap10.js`. Essais : `demarrage`, `canopee`, `casquecanopee`, `chap8`, `chap10`, `chap12`, `corrections`. Pas essayé sur un vrai Quest.

## 10.25 : le tableau du joueur sans doublon (29 décembre 2026)

Remarque de Fatih : le chapitre en cours répétait l'affiche de l'histoire. Retirés aussi : les records de Survie, déjà sur les boutons de lieux. Restent le défi du jour, les trois succès les plus proches et le prochain accessoire.

Fichiers : `tableau.js`, `succes.js`. `PROTO` inchangé. Essais : `demarrage`, `bureau`, image au faux casque. Pas essayé sur un vrai Quest.


## 10.24 : le tableau du joueur (29 décembre 2026)

Demande de Fatih : un élément utile sur le mur vide près de la sandbox. Défi du jour et série, chapitre en cours, succès le plus proche, meilleure vague de Survie par carte, prochain accessoire. Lecture seule, avec les données déjà gardées sur l'appareil.

Fichiers : `tableau.js` (nouveau), `planque.js`, `succes.js`. `PROTO` inchangé. Essais : `demarrage`, `bureau`, image au faux casque. Pas essayé sur un vrai Quest.

## 10.23 : un Raté dans chaque cuve du complexe (29 décembre 2026)

Demande de Fatih : mettre les petits monstres dans les tubes. Lecture retenue : les Ratés. Hors de l'histoire, un Raté endormi remplace la silhouette dans chaque cuve pleine du complexe (`vitrine.js`, nouveau) ; une cuve cassée perd le sien. Au chapitre 10, rien ne change.

Fichiers : `vitrine.js`, `cuves.js`, `rates.js`, `jeu.js`. `PROTO` inchangé. Essais : `demarrage`, `cartes`, `chap10`, `casque10`, captures au simulateur. Pas essayé sur un vrai Quest.

## 10.22 : des singes IA pour essayer seul (29 décembre 2026, provisoire)

Demande de Fatih : des singes IA pour tester avec un seul casque, à retirer plus tard. Menu Options, onglet Joueurs, « Singes IA (essai) » : 0 à 3. Ils se choisissent à la planque, puis on lance La Chasse ou Contagion comme à plusieurs. Ils fuient, se font attraper, et en monstre ils poursuivent, attrapent et achèvent après 2,5 secondes. Ils disparaissent dès qu'un vrai joueur est avec nous.

Fichiers : `bots.js` (nouveau), `jeu.js`, `chasse.js`, `incarne.js`. `PROTO` inchangé. Pour les retirer : voir l'en-tête de `bots.js`. Essais : `demarrage`, `incarne`, et au simulateur avec un seul joueur (Contagion sur deux cartes, une IA tuée en La Chasse). Pas essayé sur un vrai Quest, et la liane et la décharge sur les IA ne sont pas essayées.

## 10.21 : trois améliorations visuelles (29 décembre 2026)

Demande de Fatih, après l'audit visuel : contre-jour sur le feuillage (`monde.js`), variation de teinte sur les grandes surfaces unies des cartes (`niveau.js`), reflets cuits à partir de chaque carte pour le métal, les armes et le sang (`reflets.js`, nouveau, appelé par `jeu.js`). Les reflets sont pris une fois par carte et par partie, à la première image : un court à-coup est possible à cet instant.

`PROTO` inchangé. Essais : `demarrage`, `cartes`, captures avant et après au simulateur. Pas essayé sur un vrai Quest, fluidité non mesurée.


## 10.20 : la machette au centre, plus de lames dans les murs (29 décembre 2026)

Demande de Fatih (liste des 49 améliorations, chapitre 1). À la planque, le chapitre 1 commence dans la salle de vote : plus de caisse ni de pistolet, une seule machette posée au centre. Aucun zombie avant de l'avoir prise ; la prendre lance les dialogues, puis les zombies arrivent. À plusieurs, chacun a la sienne une fois prise, et la première prise lance l'histoire. La version « chez toi » (salon) ne change pas.

Autre demande de Fatih : plus aucune arme ne se plante dans un mur (machette, katana, hache, pied-de-biche), trop de défauts selon la surface. Les lames se plantent toujours dans les corps.

Fichiers : `jeu.js`, `ancrage.js`, `index.html`, `version.js`, `tests/`. `PROTO` passe à 112. Essais : `demarrage`, `canopee`, `canopee2`, `casquecanopee`, `corrections`, `physique`, `arme`, `decoupe`. Pas essayé sur un vrai Quest.


## 10.19 : Contagion sans chronomètre, comme Gorilla Tag (29 décembre 2026)

Demande de Fatih : se rapprocher le plus possible de Gorilla Tag. Lecture retenue : les manches de Contagion. Plus de chronomètre, de paliers ni de boutons : la manche finit quand tout le monde est infecté, puis la suivante part après 5 secondes. Le sonar, le bonus du dernier survivant et La Chasse ne changent pas. Le succès « Survivant » va au dernier infecté.

Fichiers : `chasse.js`, `succes.js`. `PROTO` passe à 111. Essais : `demarrage`, `incarne`, et une manche de Contagion à trois joueurs au simulateur. Pas essayé sur un vrai Quest.

## 10.18 : le mail de contact sur le mur d'information (29 décembre 2026)

Demande de Fatih : afficher red4lifegames@gmail.com (RED4LIFE Games), onglets Nouveautés et Règles.

Fichier : `infos.js`. `PROTO` inchangé. Essais : `demarrage`, `bureau`. Pas essayé sur un vrai Quest.

## 10.17 : le mur d'information de la planque (28 décembre 2026)

Demande de Fatih : remplacer l'écran à droite du bureau par un mur d'information. Quatre onglets : Nouveautés, Commandes, Règles, Monstres (l'ancien dossier). On touche l'écran pour la page suivante. Les retours des joueurs ne sont pas encore faits.

Fichiers : `infos.js` (nouveau), `planque.js`. `PROTO` inchangé. Essais : `demarrage`, `bureau`, faux casque (onglets à la gâchette). Pas essayé sur un vrai Quest.

## 10.16 : le laser sur les écrans du bureau (28 décembre 2026)

Demande de Fatih : pointer les trois écrans à la manette, comme le mur de vote. Au casque, le laser apparaît sur tout l'écran et la gâchette appuie sur la touche visée. Le toucher du doigt reste. Remplace la règle HM-100 « rien ne s'active de loin ».

Fichier : `planque.js`. `PROTO` inchangé. Essais : `demarrage`, `bureau`, faux casque (laser sur les trois écrans, une lettre tapée de loin). Pas essayé sur un vrai Quest.

## 10.15 : le poste informatique multijoueur (27 décembre 2026)

### Pourquoi

Fiche HM-100, validée et autorisée par Fatih : on arrive, on touche, on joue.

### Ce qui change

- **Bureau.** Trois écrans toujours allumés, avancés de 20 cm, reliés à une unité centrale par des câbles. Plus d'agrandissement ni de bouton « Fermer ».
- **Écran de gauche.** 23 lettres (I, O et Q ne servent jamais dans les codes), Corriger, Effacer, Rejoindre, Créer un groupe. Les erreurs s'écrivent sur l'écran.
- **Écran du milieu.** Quatre fiches : vrai portrait du skin, pseudo, nom du skin, chef, « toi », état ; nombre de joueurs et code du groupe.
- **Écran de droite.** Serveurs publics, comme avant. La liste ne bouge plus sous la main.
- **Au casque.** On touche du bout du doigt, un appui par contact. Rien ne s'active de loin sur ces écrans.
- **Rejoindre sans perdre son groupe.** Le jeu demande d'abord au groupe visé s'il existe et s'il a une place. À plusieurs, quitter se confirme en touchant deux fois.

### Fichiers

`planque.js`, `serveurs.js`, `vestiaire.js`, `reseau.js`, `jeu.js`, `mod/planque*`, `tests/incarne.py` (essai `bureau`), `tests/essais.py`. `PROTO` passe à 110.

### Ce qui n'a pas changé

Vote, vestiaire, dossier des monstres, règles des groupes et des serveurs. Pas de rang ni de niveau : le jeu n'en a pas.

### Risques

La dernière place d'un groupe peut être prise juste après la réponse ; l'erreur s'affiche alors et le groupe quitté n'est pas repris.

### Vérifié ici

Casque simulé : 23 lettres une par une, main gauche et droite, appui long, cinquième lettre, correction, effacement, rien de loin. Trois joueurs : mauvais code, groupe complet, changement de groupe. Quatre joueurs : mêmes fiches chez tous. Images.

### Pas vérifié

Rejoindre un serveur public depuis le nouvel écran ; confort, lisibilité et fluidité sur un vrai Quest.

### Revenir en arrière

Reprendre la version 10.14.

## 10.14 : Boulon refait en cyborg industriel (27 décembre 2026)

### Pourquoi

Fiche HM-002, d'après la planche de référence validée par Fatih. Boulon était le skin le plus vide.

### Ce qui change

- **Boulon.** Plastron et plaque de dos en acier usé à bande jaune, harnais, bras droit mécanique (épaulière, vérins, coude, avant-bras), main d'acier, œil rouge vissé, support d'antenne, cicatrices. Même corps, même visage et mêmes yeux qu'avant.
- **Portraits.** Refaits ; les bras arrière de MORDÉLIA n'y sont plus à moitié transparents.

### Fichiers

`skins.js`, `mod/h_boulon*`, `mod/habits.json`, `mod/portraits.webp`. Le réseau ne change pas (`PROTO` 109).

### Risques

Boulon passe de pièces simples à un skin peint : 20 000 triangles et 650 Ko. Les vérins sont fixes sur le bras.

### Vérifié ici

Images sous six angles, vestiaire, trois joueurs simulés.

### À essayer sur un vrai Quest

Sa propre main d'acier vue de près, grimper, le bras coupé.

### Revenir en arrière

Reprendre la version 10.13 (commit f3f6bde).

## 10.13 : écholocalisation plus sobre (27 décembre 2026)

### Pourquoi

Demande de Fatih : moins flashy, plus proche d'une vraie écholocalisation.

### Ce qui change

- Une onde part du cri et court au sol. Chaque silhouette apparaît quand l'onde la touche, par ses contours, traversée d'échos, puis s'efface. Couleurs éteintes : gris bleu pour DARKMONKEY, rouge sombre pour les proies.

### Fichiers

`incarne.js`. Le réseau ne change pas (`PROTO` 109).

### Vérifié ici

Images des deux points de vue à trois moments ; trois joueurs simulés.

### À essayer sur un vrai Quest

La lisibilité derrière un mur, sur une carte claire et sur une carte sombre.

### Revenir en arrière

Reprendre la version 10.12.

## 10.12 : écholocalisation, la vraie silhouette (26 décembre 2026)

### Pourquoi

Demande de Fatih : voir la vraie silhouette du singe, pas un bonhomme simplifié.

### Ce qui change

- La silhouette est tirée du vrai corps, figé à l'instant du cri : tenue, oreilles, doigts, membres manquants, et la vraie tête de DARKMONKEY.

### Fichiers

`persos.js`, `tetes.js`, `incarne.js`, `tests/incarne.py`. Le réseau ne change pas (`PROTO` 109).

### Risques

Le calcul se fait en une fois au moment du cri : une petite saccade est possible sur Quest, surtout avec trois proies.

### Vérifié ici

Images des deux points de vue ; trois joueurs simulés.

### À essayer sur un vrai Quest

La fluidité à l'instant du cri, et une silhouette derrière un mur.

### Revenir en arrière

Reprendre la version 10.11.

## 10.11 : écholocalisation de DARKMONKEY, atouts une fois par minute (26 décembre 2026)

### Pourquoi

Demande de Fatih : DARKMONKEY ne voit rien, il lui faut un atout ; les atouts en chasse doivent être limités.

### Ce qui change

- **DARKMONKEY : écholocalisation.** Gâchette (ou clic) dans le vide : il voit la silhouette de chaque proie à travers les murs, figée à l'instant du cri, pendant 3 secondes, de moins en moins forte. Les proies voient la sienne pendant le même temps.
- **Tous les monstres joués.** Un atout par minute : liane, décharge, écholocalisation, course. Une liane manquée compte aussi.
- **MORDÉLIA.** Sa vitesse n'est plus permanente : elle fonce 8 secondes, une fois par minute.
- **Bras gauche.** Le nom de l'atout, les secondes qui restent et une jauge.
- Si une proie est à moins de 2,4 m, DARKMONKEY et MORDÉLIA ne gaspillent pas leur atout sur une prise manquée.

### Fichiers

`incarne.js`, `jeu.js`, `tests/incarne.py`. `PROTO` passe à 109.

### Ce qui n'a pas changé

Le sonar toutes les 45 secondes de La Chasse, les prises, les monstres joués par l'ordinateur.

### Vérifié ici

À trois joueurs simulés : silhouettes des deux côtés, disparition, recharge, vitesse ; au casque simulé : la liane. Images des silhouettes, sans mur entre les joueurs.

### À essayer sur un vrai Quest

L'écholocalisation à travers un mur, la jauge au bras gauche, l'équilibre d'une minute.

### Revenir en arrière

Reprendre la version 10.10 (commit d1f92b3).

## 10.10 : bureau à écrans, coin des monstres, affiches de La Chasse (26 décembre 2026)

### Pourquoi

Suite du rapport final consolidé, étapes 1 et 4.

### Ce qui change

- **Affiches.** En La Chasse et en Contagion, chaque carte du mur de vote montre le monstre joué, avec son vrai corps et sa vraie tête.
- **Bureau.** Le panneau des amis et celui des serveurs publics sont maintenant sur les écrans d'un bureau. On touche un écran : les deux s'agrandissent devant soi. Ils rentrent avec « Fermer les écrans » ou quand on s'éloigne. L'écran du milieu montre qui est dans le groupe.
- **Mezzanine supprimée.** À sa place, un grand écran présente les quatre monstres joués, l'un après l'autre.

### Fichiers

`planque.js`, `mur.js`, `vestiaire.js`, `mod/planque*`.

### Ce qui n'a pas changé

Les règles du vote, les groupes, les serveurs, le réseau (`PROTO` reste à 108). Restent à faire : couloir chargé par morceaux, interface tactile, vérification de la physique.

### Vérifié ici

Images du mur, du bureau fermé et ouvert, du coin ; essais automatiques cités dans le message de publication.

### À essayer sur un vrai Quest

Toucher un écran, taper un code, fermer ; lire l'écran des monstres.

### Revenir en arrière

Reprendre la version 10.9 (commit 267be9b).

## 10.9 : têtes des monstres joués, sandbox au toucher, LA BRÈCHE (26 décembre 2026)

### Pourquoi

Début du rapport final consolidé : étapes 1 à 3, et moins de caisses.

### Ce qui change

- **Monstres joués.** SKINLESS, MORDÉLIA et FERROX gardent leur tête d'origine, à la bonne taille pour le corps. Un vrai cou relie la tête aux épaules. Plus de cheveux devant la bouche de MORDÉLIA. Portraits refaits.
- **Sandbox.** Le fusil à pompe est au mur, la boîte de soins est partie. Au casque, boutons et pupitres s'activent au premier contact de la main, jamais de loin, sans rond de visée. Même règle en salle d'opération, en salle de commande et au laboratoire.
- **LA BRÈCHE** (avant : « Chez toi »). Deux ouvertures sur des murs opposés, avec une couronne d'énergie. Les zombies marchent vraiment avant de traverser. Les balles s'arrêtent sur le voile.
- **Caisses.** Deux au plus par niveau : une près du départ, une loin.

### Fichiers

`tetes.js`, `persos.js`, `salle.js`, `planque.js`, `bac.js`, `blocvue.js`, `labo.js`, `jeu.js`, `zombis.js`, `chasse.js`, `mod/bac.*`, `mod/portraits.webp`. `PROTO` passe à 108.

### Ce qui n'a pas changé

Cartes, histoire, armes, réseau. Restent à faire : affiches de La Chasse et du vote, bureau multi-écrans, mezzanine, couloir chargé par morceaux, interface tactile.

### Risques

Une petite pièce réelle peut n'offrir qu'un seul mur utilisable : une seule brèche s'ouvre alors.

### Vérifié ici

Images des têtes, du mur d'armes et des deux brèches ; essai de LA BRÈCHE au casque simulé ; essais automatiques cités dans le message de publication.

### À essayer sur un vrai Quest

Toucher des boutons des deux mains, deux brèches dans ta pièce, tir sur une brèche.

### Revenir en arrière

Reprendre la version 10.8 (commit f20ad51).

## 10.8 : la suite du rapport du 25 décembre (26 décembre 2026)

### Pourquoi

Le reste des corrections demandées dans le rapport : la canopée, Léa, la Backroom de l'histoire, l'abattoir, la sandbox, les sons.

### Ce qui change

- **Histoire, canopée.** Un chapitre par carte, neuf en tout. On arrive les mains vides, chacun s'arme à la caisse. DARKMONKEY, aveugle, remplace MORVAN : on le fait fuir, il revient sur l'hélicoptère. Léa pilote, des fusées montrent la sortie.
- **Léa.** Elle ne tremble plus, regarde son écran ou celui qui lui parle, bouge ses mains naturellement. Son coin a quatre écrans de surveillance, un ordinateur, une chaise et un vrai matelas. Nouvelle voix française pour toutes ses répliques et toutes les consignes.
- **Backroom.** Presque noire, avec quelques îlots de lumière : la lampe est indispensable. Les bras sortent plus loin, les néons sautent, on entend son cœur. Si personne ne décroche, Léa s'énerve puis rappelle quoi faire.
- **Abattoir.** Une fois le courant coupé, la porte de sortie s'ouvre 30 secondes. Ensuite FERROX se relève, fou, et poursuit tout le monde.
- **Stand de tir.** Une galerie de 20 mètres derrière le comptoir, quatre couloirs. Sur le comptoir : une carabine, un pistolet et le bouton DÉPART. Séance de 45 secondes, cibles fixes, qui glissent ou qui avancent, singes bleus à épargner, score par joueur et record.
- **Ballons.** Ceux du décor se poussent, se prennent, se lancent et rebondissent. Les ballons gonflés s'envolent si on lâche la ficelle, et éclatent sous une balle ou une lame.
- **Sons d'impact.** Métal, bois, béton, terre, verre et tissu ne sonnent plus pareil, pour les balles comme pour les armes.
- **Cris et grognements.** De vrais animaux, sans effet : très graves pour DARKMONKEY et FERROX, plus hauts pour SKINLESS, aigus pour MORDÉLIA.
- **MORDÉLIA.** Ses deux autres bras se touchent, se coupent et s'arrachent, comme les premiers.
- **DARKMONKEY.** Un bras coupé n'emporte plus un morceau de la peau du flanc, et le corps n'a plus de trou à cet endroit.
- **MORVAN.** Ses bras se plient et suivent le corps avec du poids.

### Fichiers

- Nouveaux : `rencontre.js`, `camp.js`, `pilote.js`, `poste.js`, `ballons.js`, `stand.js`, `impact.js`, `tests/canopee.py`, `tests/decor.py`.
- Refaits : la carte de la planque, celle de la sandbox, les paquets de voix de Léa, les cris des monstres.
- `PROTO` passe à 107 : tout le monde doit avoir la 10.8 pour jouer ensemble. La page se met à jour toute seule.

### Ce qui n'a pas changé

Les règles de La Chasse, de Contagion, de la survie et de « Chez toi », les chapitres 8, 11 et 12, les skins. Les répliques parlées des monstres gardent leur voix.

### Risques

La Backroom de l'histoire est très sombre : à juger dans le casque. La sandbox a une pièce de plus à dessiner. Les anciennes sauvegardes de l'histoire sont converties aux neuf chapitres.

### Vérifié ici

Essais automatiques dans un navigateur, sans casque réel : 52 essais du dossier `tests/`, seul, à deux, à trois et à quatre joueurs, au clavier et au casque simulé. Nouveaux : `canopee`, `canopee2`, `casquecanopee`, `chapitres`, `stand`, `ballons`, `impacts`, `bras2`. `bac` a trouvé une vraie erreur (le stand et le bouton SOINS se partageaient un nom de message), corrigée avant la mise en ligne. `chap12` échouait une fois sur deux parce que les joueurs de l'essai restaient immobiles et se faisaient prendre par leur doublure : c'est l'essai qui a été corrigé. Images regardées : le poste de Léa, la Backroom, le stand, DARKMONKEY découpé, MORVAN. Les 380 répliques de Léa ont été réécoutées par un logiciel de dictée, pas par une oreille humaine.

Le simulateur ne dit rien de la fluidité dans le casque.

### À essayer sur un vrai Quest

L'acte 1 en entier à deux, la Backroom avec la lampe, une séance au stand, la sortie de l'abattoir, un ballon pris par la ficelle.

### Défauts connus

Un joueur qui arrive en cours de partie voit les ballons à leur place de départ. La galerie de tir n'est pas connue des zombies : ils n'y entrent pas.

### Revenir en arrière

Republier la 10.7.1 (`bfbf9a4`).

## 10.7.1 : les vraies têtes des monstres joués (26 décembre 2026)

### Pourquoi

Quand un joueur devenait un monstre, sa tête était une tête de singe déguisée : elle déformait trop l'original.

### Ce qui change

- **DARKMONKEY, SKINLESS, MORDÉLIA et FERROX joués par un joueur ont la tête d'origine**, celle du monstre du jeu : même modèle, même peau, mêmes cheveux, même mâchoire. Le corps ne change pas.
- **Les deux bras arrière de MORDÉLIA bougent tout seuls**, chacun son tour : ils se tendent, essaient d'attraper, puis reviennent.
- Portraits du vestiaire refaits.

### Fichiers

- Nouveau : `tetes.js`. Modifiés : `persos.js`, `jeu.js`, `mod/portraits.webp`, `tests/incarne.py`. `PROTO` reste à 106.

### Ce qui n'a pas changé

Les corps, les atouts, les règles, les cartes, les singes.

### Risques

Chaque monstre joué ajoute un objet animé à dessiner. Il n'y en a qu'un dans La Chasse, jusqu'à trois en fin de Contagion. À mesurer sur un vrai Quest.

### Vérifié ici

`vestiaire`, `incarne` (trois joueurs, les quatre monstres : la vraie tête est vue par les autres, jamais par celui qui joue), `casqueincarne` (casque simulé), `corrections`, `demarrage`. Images des quatre monstres de face, de côté et de dos, et en partie. Le simulateur ne dit rien de la fluidité dans le casque.

### À essayer sur un vrai Quest

La Chasse à deux avec chaque monstre ; Contagion à quatre pour la fluidité.

### Défauts connus

Les bras arrière de MORDÉLIA sont un mouvement automatique : ils ne visent personne et n'attrapent rien. Ils peuvent croiser les bras avant.

### Revenir en arrière

Republier la 10.7 (`f5683bd`).

## 10.7 : un vrai vestiaire, vingt singes, et les monstres à jouer (25 décembre 2026)

### Pourquoi

Le mur des personnages ne montrait plus les bons skins, l'étagère et la corde gênaient, et devenir un monstre donnait toujours le même singe. Cette version contient aussi les premières corrections du rapport du 25 décembre.

### Ce qui change

- **Le vestiaire.** Tout le mur de gauche de la planque : vingt singes en portrait, le tien tourne sur l'estrade. L'étagère et la corde ont disparu, le canapé a bougé.
- **Quinze nouveaux skins.** Broussard, Mousse et Cosmo sont partis. « Chatte de rue » s'appelle Singe de rue. DJ K-Pop, DJ Étoile, Agent rebelle et Singe de rue ont une silhouette un peu plus fine.
- **Quatre monstres à jouer** dans La Chasse et Contagion : DARKMONKEY, SKINLESS (liane), MORDÉLIA (vitesse), FERROX (décharge). Même aspect que les monstres du jeu, un corps de singe sans bassin, un peu plus grand, qui se joue avec les mains.
- **Les membres ne s'étirent plus sur des mètres.** Passé une vingtaine de centimètres, la jointure la plus tendue cède, ou la main lâche.
- **Corps et coups.** Un corps lancé contre le sol perd des morceaux. Un zombie sans mains ne blesse plus. Les zombies du tunnel ne se touchent pas avant d'en être sortis.
- **Décor.** Plus de plaque striée dans la canopée ni dans la Backroom. Les briques d'un mur cassé s'effacent après une quinzaine de secondes.
- **Salle d'opération.** Pupitre 30 cm plus bas, bloc de gel retiré.
- **Aides coupées d'office.** L'objectif est dit une fois. Aides activées : un rappel toutes les cinq minutes au plus, et un repère lumineux en forêt. Plus de flèches au laboratoire, à l'abattoir ni dans la Backroom de l'histoire.
- **Pause.** Seul, options ouvertes ou souris libérée : toute l'histoire s'arrête. Nouveau son de lampe. L'écran final dit « FIN ».

### Fichiers

- Nouveaux : `vestiaire.js`, `incarne.js`, `mod/portraits.webp`, les tenues des skins et des monstres, `tests/incarne.py`, `tests/corrections.py`.
- Modifiés : `planque.js`, `skins.js`, `persos.js`, `corps.js`, `chasse.js`, `tension.js`, `zombis.js`, `mouv.js`, `bac.js`, `bloc.js`, `blocvue.js`, `salle.js`, `anneau.js`, `jeu.js`, `son.js`, `epilogue.js`, `index.html`, la carte de la planque et celle de la salle d'opération.
- `PROTO` passe à 106 : tout le monde doit avoir la 10.7 pour jouer ensemble. La page se met à jour toute seule.

### Ce qui n'a pas changé

Les chapitres, les monstres de l'histoire, la sandbox. Aucun déblocage ni paiement.

### Risques

- Un ancien numéro de skin est converti ; un skin supprimé devient le Classique.
- Plus d'images en mémoire : les reliefs des monstres sont passés de 2048 à 1024 points pour compenser.

### Vérifié ici

Navigateur sans carte graphique et casque simulé. Rien n'a été essayé sur un vrai Quest par moi.

- Nouveaux essais : `vestiaire`, `incarne` (trois joueurs), `casqueincarne`, `pause`, `corrections`.
- Rejoués sur une copie figée : demarrage, pause, bloc, vestiaire, casqueincarne, incarne, quatre, decoupe, physique, foule, salon, versions, rapport, cartes, deplacement, piece, arme, fusils, bac, rapides, morvan, portes, balancer, grimpe, fond, veille, gardien, chap8, casque8, chap9, casque9, casque10, chap11, casque11, mixte11, chap12, casque12, renfort, retard, chap10 (ces deux derniers seuls, une fois la machine libre), puis les anciens essais (histoire complète, chasse, survie, deux joueurs, casque simulé en réalité mixte et en réalité virtuelle, se libérer des monstres)
- Images regardées une par une : la planque, le vestiaire, les quinze skins, les quatre monstres vus par un autre joueur.

### À essayer sur un vrai Quest

- La Chasse avec chacun des quatre monstres : la taille, la liane, la décharge.
- Tirer un membre d'un corps coincé : il doit céder, jamais s'étirer.
- La fluidité dans la planque, avec les vingt portraits.

### Défauts connus

- À plusieurs, ouvrir les options n'arrête pas la partie des autres.
- Le reste du rapport du 25 décembre arrive dans les versions suivantes.

### Revenir en arrière

`git revert` du commit « 10.7 ».

## 10.6 : prêt pour le casque, premiers pas vers le Meta Store (25 décembre 2026)

### Pourquoi

Meta demande qu'un jeu se mette en pause quand le menu du casque s'ouvre, et qu'il se lance vite. Les deux servent aussi dès maintenant, sur la version web.

### Ce qui change

- **Le menu du Quest met en pause.** Seul, tout s'arrête et repart au retour ; tes mains et ton arme disparaissent pendant ce temps. À plusieurs, le jeu continue pour les autres, mais la gâchette ne tire plus à travers le menu.
- **Les fichiers restent dans l'appareil.** Au deuxième lancement, 2 fichiers demandés au lieu de 422. On peut même jouer seul sans connexion. Une nouvelle version remplace l'ancienne comme avant.
- **Une icône.** Le navigateur peut ajouter HARD MONKEY à tes applications ; un bouton apparaît sur la page quand c'est possible.
- **Un avertissement** sur les lumières qui clignotent, sur la page d'accueil.

### Fichiers

- Nouveaux : `sw.js`, `manifest.webmanifest`, `icones/`, `tests/appareil.py`.
- Modifiés : `jeu.js` (pause), `index.html`, `tests/casque.js`, `tests/essais.py`, `outils/preparer.py` (vérifie que les fichiers sans numéro ne changent jamais).
- `PROTO` reste à 105 : la 10.5 et la 10.6 jouent ensemble.

### Ce qui n'a pas changé

Tout le jeu. Aucune règle de déblocage ni de paiement.

### Risques

- Les fichiers gardés prennent de la place : jusqu'à 125 Mo si on visite tout et qu'on utilise le micro. Le navigateur peut les effacer s'il manque de place ; ils se retéléchargent alors.
- Si un fichier gardé ne va plus avec la page, elle vide tout et recharge une fois, toute seule.

### Vérifié ici

Navigateur sans carte graphique et casque simulé. Rien n'a été essayé sur un vrai Quest.

- Nouvel essai `veille` : seize zombies en marche, le menu s'ouvre, plus rien ne bouge, l'arme disparaît, la gâchette ne tire pas ; au retour tout repart, l'arme est toujours en main. À deux, le temps continue de passer.
- Nouvel essai `gardien` : 422 fichiers au premier lancement, 2 au deuxième, partie lancée serveur coupé, puis une nouvelle version qui remplace tous les anciens modules.
- Rejoués aussi, parce que la boucle du jeu a changé : `demarrage`, `physique` (deux fois), `casquebloc`, `arme`, `fusils`, `deplacement`, `piece`, `rapport`, `versions`, `balancer`, `mixte11`, `casque8`, `casque12`, `quatre`, et l'ancienne suite en réalité mixte, en VR et libre. Tout passe.

### À essayer sur un vrai Quest

- Ouvrir le menu du Quest en pleine partie, attendre, revenir.
- Lancer le jeu deux fois de suite et comparer le temps de chargement.
- Ajouter le jeu à tes applications depuis le menu du navigateur.

### Défauts connus

- La page web s'ouvre toujours avant la VR : l'ouverture directe en VR demande l'application du Store.

### Revenir en arrière

`git revert` du commit « 10.6 ». La page suivante vide seule les fichiers gardés.

## 10.5 : la salle d'opération de la sandbox (25 décembre 2026)

### Pourquoi

Une pièce blanche dans la sandbox pour poser un élément sur une table, le couper, l'étirer, et mesurer ce qui se passe. Un vrai laboratoire d'essais, avec ses règles.

### Ce qui change

- **La salle.** Une porte battante blanche au fond du coin repos de la sandbox. On la pousse et on y est, sans chargement ni téléportation. Voyant au-dessus de la porte : LIBRE, ESSAI EN COURS, À NETTOYER.
- **Le poste de commande**, dix touches : élément d'avant, élément d'après, POSER, SANGLES, ÉLASTIQUE, TRACTION, DÉCHARGE, RALENTI, PROTOCOLE, NETTOYER.
- **Six éléments** : un bloc de gel, un zombie, DARKMONKEY, SKINLESS, MORDÉLIA, FERROX.
- **Le gel** est une vraie matière molle : il plie, s'étire à deux mains (ou à deux joueurs), s'amincit, puis se déchire vers +120 %. Une lame le tranche là où elle passe, jusqu'à quatorze morceaux. Une balle y laisse son trajet : le pistolet s'arrête à 33 cm, le fusil à pompe à 18 cm, la carabine traverse.
- **Les corps** : sanglés, on tire un membre à la main ou à la machine ; l'écran donne la force, l'allongement, la courbe et l'articulation qui cède.
- **La scie** pend au plafond au bout de son câble : gâchette serrée, on l'appuie, elle coupe en une à deux secondes.
- **Le règlement**, affiché au mur et appliqué : un seul élément à la fois ; pas de traction sans sangles ; jamais trois décharges de suite (il se réveille et te saute dessus) ; pas de bagarre entre joueurs ; on nettoie avant de sortir.
- **Le protocole** : six étapes chronométrées, avec une note de A à D.
- L'arche d'entrée souffle le sang de tes bras et de tes armes.
- **Corrigé** : le tableau des succès était illisible, les 47 lignes se chevauchaient (visible aussi en 10.3 et 10.4). L'ombre d'un corps coupé dessinait des parois grises sous lui quand il était en hauteur.

### Fichiers

- Nouveaux : `bloc.js`, `blocvue.js`, `gel.js`, `mod/bloc*`, `mod/t_clinique*`, `mod/t_inox*`, `mod/t_laque*`, `mod/t_plafond*`, `mod/t_resine*`, `tests/bloc.py`.
- Modifiés : `bac.js`, `chair.js` (ombre), `chasse.js`, `diagnostic.js`, `jeu.js`, `limites.js`, `monde.js`, `mouv.js` (sangles, élastique, ralenti), `niveau.js`, `passage.js`, `portes.js`, `son.js`, `succes.js`, `tension.js`, `zombis.js`, `mod/bac*` (la porte), `index.html`, `tests/essais.py`.
- `PROTO` passe à 105 : tous les joueurs d'un groupe doivent recharger la page.

### Ce qui n'a pas changé

L'histoire, les chasses, la survie, le reste de la sandbox. Aucune règle de déblocage ni de paiement.

### Risques

- C'est l'endroit le plus sanglant du jeu : à regarder de près avant le Meta Store.
- Le gel demande du calcul : environ 1 ms par image ici quand un bloc bouge, davantage dans un casque. Quand plus de deux morceaux bougent, chacun est calculé moins finement.
- Les chiffres (newtons, centimètres) sont cohérents entre eux, mais ce sont des valeurs de jeu, pas des mesures médicales.

### Vérifié ici

Navigateur sans carte graphique et casque simulé. Rien n'a été essayé sur un vrai Quest, et ces mesures ne disent pas sa vitesse réelle.

- Nouvel essai `bloc` : deux joueurs entrent à pied, posent, sanglent, arrachent, tirent à la machine, étirent le gel chacun de son côté ; un troisième puis un quatrième arrivent en cours de route et voient la même table.
- Nouvel essai `casquebloc` : au casque simulé, du bout du doigt et avec de vrais gestes, bras arraché à la main, cuisse sciée, gel étiré à deux mains et tranché au katana, trois armes à feu, trois décharges, protocole complet, et chaque monstre posé sur la table. Il a trouvé que la rangée du bas du poste était hors de portée du doigt : corrigé.
- Tous les essais passent (35 en tout, plus l'ancienne suite). Trois ont dû être relancés seuls : `bloc` (un clic trop lent, machine chargée), `physique` (un corps mal attrapé, réussi quatre fois de suite ensuite), `portes` (il comptait deux battants, il y en a quatre).
- Au plus 131 appels de dessin et 147 000 triangles dans la salle, avec les réglages d'un ordinateur.

### À essayer sur un vrai Quest

- Appuyer sur les dix touches du bout du doigt, surtout la rangée du bas.
- Attraper la main du zombie sanglé et reculer jusqu'à la rupture ; recommencer avec ÉLASTIQUE.
- Le gel à deux mains, puis à deux joueurs.
- La scie : est-ce qu'on la prend bien, est-ce que le câble gêne ?
- La fluidité quand le gel est coupé en dix morceaux.

### Défauts connus

- Un bras de MORDÉLIA reste levé quand elle est couchée.
- Au clavier, on ne tient qu'un bout du gel à la fois : sangle-le ou demande à un ami.
- Le dessous du gel ondule un peu au repos.

### Revenir en arrière

Remettre le commit de la version 10.4 : `git revert` du commit « 10.5 ».

## 10.4 : histoire, chapitre 12, « L'autre côté », et la fin du jeu (25 décembre 2026)

### Pourquoi

Terminer l'histoire principale. Après ce chapitre, l'histoire se joue d'un bout à l'autre : douze chapitres, un épilogue, un générique.

### Ce qui change

- **Une nouvelle carte.** Des rochers et un temple suspendus dans un ciel d'argent, sans sol. La carte entière se retourne : chaque pierre touchée inverse la pesanteur, et ce qui était au-dessus de ta tête devient le sol. Tomber dans le vide ramène au dernier rocher, sans perdre de vie.
- **LES DOUBLURES.** Des singes d'argent refont tes propres gestes, trois secondes après toi. Si l'une d'elles te rattrape, elle prend ta place. On les détruit avec les bornes à foudre du temple : tu touches une borne, tu t'éloignes, ta doublure la touche à son tour et prend la foudre.
- **DARKMONKEY casse la roche.** Une pierre est prise dans un bloc. Un gong l'attire, et il frappe. Il écrase aussi les doublures : il est aveugle, elles ne le trompent pas.
- **Le grand tronc** à escalader, avec ta doublure derrière toi.
- **Le dernier combat.** Morvan, en argent liquide, prend le visage de SKINLESS, de MORDÉLIA, puis de FERROX. Il faut l'attirer contre la pierre de sa couleur et la toucher. La verte ne le vise pas : elle réveille DARKMONKEY.
- **La fin et l'épilogue** dans la planque : le collier « N° 4 », un téléphone qui n'est pas branché, un sixième emplacement. Ensuite l'anneau reste éteint et le collier y pend.
- Le chapitre 11 mène directement au chapitre 12.
- **Trois secrets**, cinq succès (47 au total), trois points de reprise, 69 répliques.
- **Corrigé** : un ami qui rejoignait un groupe en plein chapitre (7 à 10) gardait un écran noir. Il voit et il est au bon endroit.

### Fichiers

- Nouveaux : `chap12.js`, `autre.js`, `epilogue.js`, `mod/autre*`, `mod/ciel12.webp`, `voix/monstres/lea12*`.
- Modifiés : `recit.js`, `histoire.js`, `succes.js`, `chasse.js`, `chap11.js`, `anneau.js`, `argent.js`, `jeu.js`, `monde.js` (collisions par grille et retournement), `nav.js`, `niveau.js`, `son.js`, `mod/acte2.webp`, `index.html`, `tests/histoire.py`, `tests/essais.py`.
- `PROTO` passe à 104 : tous les joueurs d'un groupe doivent recharger la page.

### Ce qui n'a pas changé

Chapitres 1 à 10 (sauf l'écran noir ci-dessus), chasses, survie, sandbox. Aucune règle de déblocage ni de paiement.

### Risques

- **Le vertige.** On grimpe au-dessus du vide et la carte se retourne derrière un voile d'argent. C'est le chapitre le plus dur pour quelqu'un qui supporte mal la VR.
- Le ciel lance des éclairs et les bornes éclatent en lumière. Un avertissement et une option sont prévus avant le Meta Store.
- Trois monstres en plus sont chargés pour le dernier combat. À quatre : au plus 98 appels de dessin et 415 000 triangles avec les réglages du Quest.
- Le chapitre ajoute 1,4 Mo de carte et 1,2 Mo de voix, chargés seulement à son lancement.

### Vérifié ici

Navigateur sans carte graphique et casque simulé. Rien n'a été essayé sur un vrai Quest, et ces mesures ne disent pas sa vitesse réelle.

- Trois nouveaux essais. `chap12` : le chapitre entier à deux, chute rattrapée, quatre doublures foudroyées et vues au même endroit sur les deux écrans, gong frappé par l'invité, trois visages, pierre d'argent posée par l'invité, épilogue chez les deux. `casque12` : relais, borne, gong et pierres touchés à la main. `renfort` : un ami arrive en plein chapitre retourné.
- Un robot a parcouru au clavier tous les rochers, le temple et le tronc, sans tomber.
- À quatre : doublures de chacun, tout le monde à terre puis reprise au bon point.
- Les trois secrets, et le retour à la planque en plein milieu d'une carte retournée.
- Tous les anciens essais du dépôt.

### À essayer sur un vrai Quest

1. Sauter de rocher en rocher avec les bras : un saut est-il trop long ?
2. Toucher un relais : le retournement est-il supportable ?
3. Toucher une borne puis s'écarter : comprend-on l'idée du premier coup ?
4. Le gong : a-t-on le temps de fuir ?
5. Attirer SKINLESS contre la pierre rouge et la toucher sans se faire prendre.
6. La fin : la voix de DARKMONKEY s'entend-elle bien ?

### Défauts connus

- Les doublures traversent les murs et les colonnes comme toi trois secondes plus tôt : elles ne les contournent pas si tu viens de réapparaître ailleurs.
- Au clavier, le pied du tronc se grimpe d'une traite, sans avoir besoin des champignons.

### Revenir en arrière

Remettre le dossier `canopee/` de la version 10.3 (commit `6954a9d`), puis lancer `outils/preparer.py` avec un nouveau numéro. Les sauvegardes restent lisibles.

## 10.3 : histoire, chapitre 11, « Chez toi », et le mur de choix refait (25 décembre 2026)

### Pourquoi

Suite de l'histoire principale. Deux demandes en plus : mettre le mode histoire en avant sur le mur, avec sa propre image, et donner un vrai rôle à la carabine face au pistolet.

### Ce qui change

- **Chapitre 11, dans un vrai salon en 3D, ou dans ta vraie pièce au casque.** Quatre pierres dans l'anneau : il s'ouvre chez toi. Léa est là, en personne, avec une machine qui stabilise le passage. Trois vagues : les morts qui sortent du mur, la nuit avec LES RATÉS, puis LES FIGÉS. Entre les vagues, une main d'argent descend du plafond pour voler une pierre.
- **Le pouvoir des pierres.** Chacune sert une fois par vague : la verte montre les corps à travers les murs, la jaune ralentit l'ennemi, la rouge lance une liane, la bleue décharge la foudre.
- **Parler à Léa** : à la voix ou au clavier, elle répond.
- **La fin** : la pierre d'argent, le bras qui emporte Léa, et le saut derrière elle.
- **Le mur de choix.** À gauche, une grande affiche avec la progression et un seul bouton : COMMENCER, CONTINUER ou REJOUER. À droite, un onglet par mode, puis les cartes de ce mode.
- **Pistolet et carabine.** Pistolet : une main, rapide, de près (il perd la moitié de sa force à 20 m). Carabine : à deux mains, 10 par balle à toute distance, elle traverse les ennemis, fait 1,7 fois plus mal aux géants et montre un point rouge là où la balle ira. Tenue d'une seule main, elle est imprécise et lente.
- **Chez toi, en solo au casque** : une option choisit la vraie pièce ou le salon en 3D.
- **Trois secrets**, quatre succès (42 au total), trois points de reprise.
- **Corrigé** : les mannequins restaient parfois coincés contre un meuble ou flottaient une fois tombés. Cela existait aussi dans les chapitres 8 et 10.
- **Corrigé** : quand quelqu'un quittait brutalement un groupe de quatre, un nouveau venu était refusé. La place se libère.

### Fichiers

- Nouveaux : `chap11.js`, `argent.js`, `pouvoirs.js`, `mur.js`, `mod/bras*`, `mod/maison*`, `mod/histoire.webp`, `mod/t_banane*`, `mod/t_blanc*`, `mod/t_peint*`, `mod/t_tissu*`, `voix/monstres/lea11*`.
- Modifiés : `anneau.js`, `chasse.js`, `figes.js`, `histoire.js`, `jeu.js`, `lea.js`, `monde.js`, `nav.js`, `persos.js`, `planque.js`, `rates.js`, `reseau.js`, `succes.js`, `survie.js`, `zombis.js`, `mod/acte2.webp`, `index.html`, `tests/histoire.py`, `tests/essais.py`.
- `PROTO` passe à 103 : tous les joueurs d'un groupe doivent recharger la page.

### Ce qui n'a pas changé

Chapitres 1 à 10 (sauf les mannequins), chasses, survie, sandbox. Aucune règle de déblocage ni de paiement n'a été ajoutée.

### Risques

- **La vraie pièce.** Tout dépend de ce que le casque a scanné : meubles, murs, place libre. Ici, seule une pièce simulée a été essayée.
- La troisième vague à quatre est la scène la plus lourde : au plus 158 appels de dessin et 387 000 triangles avec les réglages du Quest.
- Le chapitre ajoute environ 900 Ko de voix, chargés seulement à son lancement.
- Des lumières clignotent (foudre, coupures). Un avertissement et une option sont prévus avant le Meta Store.

### Vérifié ici

Navigateur sans carte graphique et casque simulé. Rien n'a été essayé sur un vrai Quest, et ces mesures ne disent pas sa vitesse réelle.

- Quatre nouveaux essais. `chap11` : le chapitre entier à deux, pierres touchées par l'un et l'autre, main frappée par l'invité, mannequins aux mêmes places. `casque11` : tout à la main, main du plafond frappée au poing, Raté et mannequin secoués, saut. `mixte11` : la vraie pièce simulée. `fusils` : portée, force et traversée des deux armes.
- À quatre : tout le monde à terre puis reprise au bon point, un joueur arrivé en pleine troisième vague, un départ en cours de chapitre.
- Seul : mort et reprise à chaque point, les trois secrets, parler à Léa, l'anneau complet qui ouvre le chapitre.
- Tous les anciens essais du dépôt.

### À essayer sur un vrai Quest

1. Le chapitre dans ton vrai salon : la machine, Léa et la caisse sont-elles posées à des endroits logiques ?
2. Toucher les pierres sur la machine : est-ce qu'elles partent du premier coup ?
3. Frapper la main du plafond.
4. La carabine à deux mains : le point rouge est-il lisible ?
5. Le nouveau mur : trouve-t-on tout de suite comment lancer l'histoire ?

### Défauts connus

- Sans scan de la pièce, la réalité mixte ne connaît aucun meuble.
- Le chapitre 11 emmène à la fin vers le chapitre 12, qui n'est pas encore là : il finit sur « À suivre ».

### Revenir en arrière

Remettre le dossier `canopee/` de la version 10.2 (commit `45120e0`), puis lancer `outils/preparer.py` avec un nouveau numéro. Les sauvegardes restent lisibles.

## 10.2 : histoire, chapitre 10, « La main de Keller » (25 décembre 2026)

### Pourquoi

Suite de l'histoire principale (chapitres 8 à 12, un par un).

### Ce qui change

- **Chapitre 10, dans le grand laboratoire, contre FERROX.** Il dort debout au milieu de la grande salle, branché au plafond. Trois générateurs, un par aile : on arrache trois fusibles, puis on baisse le levier. Chaque coupure éteint une aile entière.
- **LES RATÉS.** L'ancienne équipe de Morvan, recousue en petites bêtes à quatre pattes. Les coupures ouvrent leurs cuves. Ils chassent en meute dans les ailes éteintes, tournent autour de leur proie, sautent dessus et ralentissent celui qu'ils tiennent. Ta lampe les fait fuir, la lampe d'un ami te libère, on se secoue, on les frappe ou on leur lance un objet. Trop de temps sous la meute coûte une vie.
- **Le combat dans le noir.** Après la troisième coupure, les lampes meurent aussi : seule la dynamo de FERROX éclaire. Quand il se charge, le métal s'envole vers lui. Un chariot poussé près de lui se colle à son torse et le bloque : c'est le moment d'arracher un des deux câbles de son dos. Deux fois.
- **La fin.** À genoux, il laisse prendre la pierre bleue. Puis sa main de fer se referme, et c'est la voix de Keller qui sort. Il donne la clé de son bureau.
- **Des chariots qui roulent** : on les saisit, on les pousse, on les lance. Tout le monde les voit au même endroit.
- **Trois secrets**, quatre succès, trois points de reprise, et de nouvelles répliques pour Léa, Morvan, FERROX et Keller.
- **Corrigé** : les dictaphones des secrets flottaient à quelques centimètres du sol dans les chapitres 8 et 9. Ils sont posés.
- **Corrigé** : dans les chapitres 8, 9 et 10, un feu, une alarme ou une pierre éclairait les murs mais pas les personnages. Ils reçoivent maintenant la même lumière.

### Fichiers

- Nouveaux : `chap10.js`, `rates.js`, `mod/rate*`, `voix/monstres/lea10*`.
- Modifiés : `recit.js`, `histoire.js`, `succes.js`, `chasse.js`, `betes.js`, `chabot.js`, `monstres.js` (quatre poses), `cuves.js`, `decor.js`, `niveau.js` (trois zones noires au lieu d'une, lumière des personnages), `radio.js`, `son.js`, `jeu.js` (ralentir un joueur chargé), `voix/monstres/recousu*`, `index.html`, `tests/histoire.py`, `tests/essais.py`.
- `PROTO` passe à 102 : tous les joueurs d'un groupe doivent recharger la page.

### Ce qui n'a pas changé

Chapitres 1 à 9 (sauf les deux corrections ci-dessus), chasses, survie, sandbox, salle de vote. Le grand laboratoire est rendu tel quel en quittant le chapitre : cuves, lumières et chemins.

### Risques

- **Le noir.** Le combat final se joue avec très peu de lumière. Sur l'écran d'un Quest, le réglage exact est à vérifier.
- Dix Ratés, FERROX et quatre joueurs : au plus 111 appels de dessin et 489 000 triangles. C'est la scène la plus lourde de l'histoire.
- Le chapitre ajoute 150 Ko de modèle, 560 Ko d'images et environ 800 Ko de voix, chargés seulement à son lancement.

### Vérifié ici

Navigateur sans carte graphique et casque simulé. Rien n'a été essayé sur un vrai Quest, et ces mesures ne disent pas sa vitesse réelle.

- Deux nouveaux essais. `chap10` : le chapitre entier à deux, fusibles et levier faits par l'invité, meute vue pareil des deux côtés, un Raté accroché puis arraché par l'ami, secoué, chassé à la lampe et tué en deux coups, chariot collé, deux câbles arrachés ensemble, pierre et clé, chapitre gardé chez les deux. `casque10` : arracher les fusibles à la main, baisser le levier, secouer un Raté, frapper, lancer un chariot, tirer un câble, prendre la pierre.
- À quatre : meute, mort sous la meute, chariot tenu par le quatrième joueur et vu au même endroit par tous.
- Seul : trois morts et reprise aux trois points, avec les bonnes ailes éteintes et les Ratés déjà dehors ; les trois secrets ; le combat final jusqu'à la planque.
- Tous les anciens essais du dépôt, et l'histoire, la chasse, la survie et le mode chez soi avec l'ancienne série.

### À essayer sur un vrai Quest

1. Enlever les trois fusibles à la main puis baisser le levier : est-ce que tout s'attrape du premier coup ?
2. Se faire sauter dessus par un Raté et se secouer. Puis laisser un ami l'éclairer.
3. Pousser un chariot et le lâcher en marchant.
4. Le combat dans le noir : voit-on assez où sont les chariots ?
5. Passer derrière FERROX et tirer un câble.

### Défauts connus

- Les chariots traversent les Ratés au lieu de les bousculer.
- Au clavier, la clé de Keller paraît grande parce qu'elle est tenue près des yeux.

### Revenir en arrière

Remettre le dossier `canopee/` de la version 10.1 (commit `8a78d2c`), puis lancer `outils/preparer.py` avec un nouveau numéro. Les sauvegardes restent lisibles.

## 10.1 : histoire, chapitre 9, « L'homme sans peau » (25 décembre 2026)

### Pourquoi

Suite de l'histoire principale (chapitres 8 à 12, un par un).

### Ce qui change

- **Chapitre 9, dans la Backroom, contre SKINLESS.** Quatre vieux téléphones sonnent l'un après l'autre. Au bout du fil, Thomas, le frère de Léa. Ne pas répondre attire la créature. À plusieurs, deux téléphones sonnent en même temps et chacun peut prendre un appel.
- **Les murs bougent.** Douze pans de mur descendent ou remontent entre deux appels et coupent le chemin connu. Aucun ne descend sur quelqu'un.
- **LES ENTRAVÉS.** Des gens pris dans le papier peint : leur visage et leurs mains poussent derrière, leurs bras sortent et retiennent ceux qui longent les murs. On se libère en secouant les bras (environ 2 secondes), ou un ami nous arrache. Rester pris dix secondes coûte une vie.
- **La lumière vire au rouge** après le quatrième appel. Un cinquième téléphone sonne, avec la voix du joueur. Thomas tend la pierre rouge au milieu de la grande salle, ses côtes s'ouvrent, et il faut courir jusqu'à la sortie. La voix de sa sœur l'arrête quelques secondes.
- **Un téléphone rose**, une pizzeria, et une vraie pizza livrée dans la Backroom. SKINLESS s'arrête pour la manger.
- **Trois secrets**, quatre succès, deux points de reprise, 71 nouvelles répliques.
- **Code de sauvegarde** : il passe de 15 à 20 signes, parce que l'ancien ne gardait que 28 succès et qu'il y en a maintenant 34. Les anciens codes marchent toujours.
- **Corrigé** : quand le monstre disparaissait en tenant un joueur (fin de chapitre), ce joueur restait bloqué. Il est relâché.

### Fichiers

- Nouveaux : `chap9.js`, `entraves.js`, `mod/entrave*`, `voix/monstres/lea9*`.
- Modifiés : `recit.js`, `histoire.js`, `succes.js`, `chasse.js`, `betes.js`, `chabot.js`, `monstres.js` (deux poses), `decor.js`, `radio.js` (écriture à la main), `voix/monstres/ecorche*`, `index.html`, `tests/histoire.py`, `tests/essais.py`.
- `PROTO` passe à 101 : tous les joueurs d'un groupe doivent recharger la page.

### Ce qui n'a pas changé

Chapitres 1 à 8, chasses, survie, sandbox, salle de vote. La Backroom des chasses normales est rendue telle quelle en quittant le chapitre : lumière, brouillard, murs et chemins.

### Risques

- **La voix du joueur.** Pour le cinquième téléphone, trois secondes au plus de sa voix sont gardées dans son appareil, jamais envoyées, et effacées en quittant le chapitre. C'est écrit à côté de la case du micro. Sans micro, une réplique enregistrée passe à la place. À déclarer dans la fiche du Meta Store.
- La lumière rouge bat à moins d'un battement par seconde pendant la fuite : à vérifier au casque pour le confort.
- Le chapitre ajoute 260 Ko de modèle, 307 Ko d'images et 900 Ko de voix, chargés seulement à son lancement.

### Vérifié ici

Navigateur sans carte graphique et casque simulé. Rien n'a été essayé sur un vrai Quest, et ces mesures ne disent pas sa vitesse réelle.

- Deux nouveaux essais. `chap9` : le chapitre entier à deux, deux appels à la fois, l'invité attrapé par un mur puis arraché par l'hôte, attrapé de nouveau et libéré seul, pizza livrée au même endroit chez les deux et mangée, pierre prise, fuite de 58 mètres, chapitre gardé chez les deux. `casque9` : décrocher à la main, le combiné suit la main, se libérer en secouant les bras, prendre la pierre dans la paume, sortir.
- Chaque disposition des murs vérifiée sur la carte des chemins : les six téléphones, le milieu et la sortie restent atteignables à chaque étape.
- À quatre : pierre prise par un joueur, tombée à sa mort, ramassée par un autre ; au plus 90 appels de dessin et 432 000 triangles.
- La poursuite mesurée en facile, normal et difficile, pour un bon coureur et pour un lent (2,7 m/s) : le lent s'en sort en facile et en normal, il est rattrapé en difficile.
- Seul : voix gardée puis rejouée au cinquième téléphone, trois morts, reprise au dernier point avec les bons murs.
- Tous les anciens essais du dépôt, et l'histoire, la chasse, la survie et le mode chez soi avec l'ancienne série.

### À essayer sur un vrai Quest

1. Décrocher et garder le combiné à l'oreille ; s'éloigner pour couper la ligne.
2. Longer un mur habité, se libérer en secouant les bras, puis se faire arracher par un ami.
3. Parler un peu avant le cinquième téléphone et écouter ce qu'il dit.
4. La fuite avec les bras : est-elle trop facile, trop dure ?
5. La lumière rouge : confort et lisibilité.

### Défauts connus

- Le visage d'un Entravé peut paraître un peu plus sombre que son mur dans les coins mal éclairés.
- Le pan de mur qui ferme la petite porte du garage paraît plus sombre que son mur.

### Revenir en arrière

Remettre le dossier `canopee/` de la version 10.0 (commit `3139f71`), puis lancer `outils/preparer.py` avec un nouveau numéro. Les sauvegardes restent lisibles ; un code à 20 signes ne se lit pas dans l'ancienne version.

## 10.0 : histoire, chapitre 8, « La surveillante » (25 décembre 2026)

### Pourquoi

Suite de l'histoire principale demandée par Fatih. Le scénario validé de l'acte 2 prévoit six chapitres (7 à 12), ajoutés un par un.

### Ce qui change

- **Chapitre 8, au collège, contre MORDÉLIA.** La clé pend en haut d'une corde du gymnase ; la prendre coupe le courant et réveille LES FIGÉS, des mannequins d'anatomie qui n'avancent que lorsque personne ne les regarde. Quatre chiffres, un par salle : gardé par les mannequins, sous un gribouillage à effacer, à la craie qui luit dans le noir, dans la gaine du plafond. Un coffre à quatre molettes, un micro qui envoie la vraie voix du joueur dans les haut-parleurs du collège pour attirer la surveillante, puis une course jusqu'à une grille pendant que les portes coupe-feu se ferment.
- **La sonnerie.** Elle sonne à intervalles réguliers. Quand elle s'arrête, MORDÉLIA fait sa ronde en courant. On se cache dans dix casiers ou sous quatre bureaux ; bouger ou parler près d'elle fait trembler la porte, et la deuxième fois elle l'arrache.
- **Trois secrets** (deux enregistrements, une banane d'or), trois succès, deux points de reprise.
- **Voix** : 57 nouvelles répliques (Léa à la radio, le journal d'Aline, une note de Morvan, MORDÉLIA).
- **Pierres de l'anneau** : la jaune, la rouge et la bleue sont taillées en facettes.
- **Corrigé** : en histoire, après avoir perdu toutes ses vies, le joueur seul revenait dans la carte avec les murs de la planque (il restait coincé en l'air) et la reprise se déclenchait deux fois. Le défaut était dans la version en ligne, chapitre 7 compris. Entre-temps, l'écran reste noir au lieu de montrer la planque.
- **Corrigé** : un titre trop long sur fond noir dépassait du panneau au casque.

### Fichiers

- Nouveaux : `chap8.js`, `figes.js`, `recit.js` (choisit le chapitre), `decor.js` (matière et objets posés dans une carte), `radio.js` (voix de Léa, secrets, craie), `mod/fige*`, `voix/monstres/lea8*`, `tests/histoire.py`.
- Modifiés : `anneau.js`, `betes.js`, `chasse.js`, `histoire.js`, `jeu.js`, `son.js`, `succes.js`, `voix/monstres/traqueuse*`, `index.html`, `tests/essais.py`.
- `PROTO` passe à 100 : tous les joueurs d'un groupe doivent recharger la page.

### Ce qui n'a pas changé

Chapitres 1 à 7, chasses, survie, sandbox, salle de vote, sauvegardes. Le collège des chasses normales est rendu tel quel en quittant le chapitre : portes, casiers et obstacles.

### Risques

- La cachette bloque la tête à 20 cm près : au casque, avancer pour de vrai dans la pièce fait reculer le décor. À essayer assis et debout.
- Le micro de l'école demande l'autorisation du micro. Sans elle, un enregistrement de Léa passe à la place.
- Le chapitre ajoute un fichier de 304 Ko, 740 Ko d'images et 800 Ko de voix, chargés seulement à son lancement.

### Vérifié ici

Navigateur sans carte graphique et casque simulé. Rien n'a été essayé sur un vrai Quest, et ces mesures ne disent pas sa vitesse réelle.

- Tous les essais du dépôt, dont deux nouveaux. `chap8` : le chapitre entier à deux, l'invité prend la clé, efface le tableau, ouvre le coffre et porte la pierre jusqu'à la grille ; les Figés avancent sans regard et s'arrêtent sous un regard, au même endroit chez les deux ; elle passe à 1,1 m des casiers sans trouver personne. `casque8` : la corde montée main après main, se libérer d'un mannequin en 1,4 s, effacer à la main, entrer et sortir du casier, molettes et poignée.
- Chapitre 7 rejoué du début à la fin, chasses au collège après avoir quitté le chapitre, survie, chez soi en réalité mixte simulée, dévoré et réanimé à deux.
- À quatre joueurs dans le chapitre 8 : au plus 117 appels de dessin et 382 000 triangles, comme une chasse normale au collège.
- Mourir trois fois seul : écran noir, puis reprise au dernier point, une seule fois, avec les bons murs.

### À essayer sur un vrai Quest

1. Grimper à la corde, décrocher la clé, sortir du gymnase à reculons.
2. Se cacher dans un casier pendant la ronde, sans bouger, puis en bougeant.
3. Effacer le tableau à la main et avec l'éponge ; tourner les molettes, tenir la poignée.
4. Parler dans le micro du bureau et vérifier que les amis entendent la voix.
5. La course finale à deux, avec une porte fermée à pousser.

### Défauts connus

- Un Figé peut s'arrêter à moitié dans une table : il ne la pousse pas.
- MORDÉLIA peut traverser la porte du bureau tant qu'elle est fermée à clé.

### Revenir en arrière

`git revert` de ce commit. Une sauvegarde qui contient le chapitre 8 reste lisible : l'ancienne version ignore ce chapitre.

## 9.10.1 : l'écran noir après le chapitre 7 (25 décembre 2026)

### Pourquoi

Trouvé en préparant le chapitre 8 : quand on finissait le chapitre 7, le fondu au noir ne se levait plus une fois revenu à la planque. On entendait tout, on ne voyait rien.

### Ce qui change

- `jeu.js`, une ligne : en quittant une chasse ou un chapitre, l'écran noir se lève toujours.

### Ce qui n'a pas changé

Tout le reste. Le réseau garde le même numéro : 9.10 et 9.10.1 jouent ensemble.

### Vérifié ici

Fin du chapitre 7 rejouée avant et après la correction (noir pour toujours, puis noir levé), démarrage du jeu. Navigateur sans carte graphique, pas de vrai Quest.

### Revenir en arrière

`git revert` de ce commit : aucune donnée n'est touchée.

## 9.10 : la sandbox refaite, Morvan refait, zombies rapides (25 décembre 2026)

### Pourquoi

Retours de Fatih après la 9.9.3 : deux tables de commande, une première petite sandbox mal rangée, des tableaux cachés, un mur d'escalade où l'on tenait partout et dont les prises n'étaient que des cubes, un Morvan qui paraissait inachevé, avec des pustules laides. Il a aussi demandé un bouton « zombies rapides » et des prises pour se balancer au plafond.

### Ce qui change

- **Une seule grande salle.** La première sandbox (salle d'entraînement) a disparu. Ses éléments sont répartis dans la grande : armes au mur sud, stand de tir juste à côté avec un comptoir face aux cibles et dix emplacements marqués, mannequins, coin repos avec les succès près de la porte, tableau des épreuves au nord. Un seul poste de commande ; la table au pied du mur d'escalade est enlevée.
- **Parcours neuf** : disque vert, marches, plateforme suspendue, haut du mur, cube central, anneaux au plafond, cloche. Le temps se garde sous une nouvelle clé : les records de l'ancien tracé ne se mélangent pas.
- **Mur d'escalade** (`ancrage.js`, `monde.js`) : 53 prises redessinées (réglettes, bacs, pinces, trous, plats), cinq voies de couleur, trois volumes. On ne tient que sur les prises ; le reste du mur glisse, au casque comme au clavier.
- **Se balancer** (`balance.js`, nouveau) : 9 anneaux, 11 trapèzes, 4 cordes et 3 pneus qui bougent avec leur porteur. Au casque, la corde retient la main et l'élan se garde en lâchant ; au clavier, on tient Espace et on se balance avec ZQSD. Les autres joueurs voient la prise bouger.
- **Zombies rapides** : un bouton du poste, une pression pour x2, une autre pour x3, une troisième pour revenir à la normale. La foulée s'allonge avec la vitesse (`mouv.js`), pour que les pieds ne patinent pas.
- **Morvan** : modèle, textures et organes refaits. Blouse déchirée, cicatrice d'autopsie, bras écorché, poumons dans le dos, huit yeux, seringues. Ses cinq pustules sont de vrais volumes qui battent, éclatent et laissent un cratère (`pustule.js`, nouveau).
- **Corrigé** : après un coup sur une pustule, tout son corps restait orange ; au-delà de 14 blessures, le ventre et la poitrine ouverts ne s'affichaient plus. Les deux défauts touchaient aussi le chapitre 6.

### Fichiers

- Nouveaux : `canopee/balance.js`, `canopee/pustule.js`, `mod/pustule*`, `mod/pustulec*`, `mod/morvan_n.webp`, `mod/morvan_o.webp`, `mod/t_prise_*`, `mod/t_escal_*`.
- Modifiés : `ancrage.js`, `bac.js`, `banc.js`, `chair.js`, `charge.js`, `jeu.js`, `limites.js`, `monde.js`, `mouv.js`, `nav.js`, `passage.js`, `salle.js`, `succes.js`, `survie.js`, `zombis.js`, `index.html`, la carte `mod/bac*` et ses grilles, `mod/morvan*`, `mod/leger*`, `mod/interieur.json`, `mod/zombis.json`, `tests/`.
- `PROTO` passe à 99 : tous les joueurs d'un groupe doivent recharger la page.

### Ce qui n'a pas changé

Salle de vote, couloir, porte battante, salle de l'anneau, histoire, chasses, survie, sauvegardes, réseau. Les fichiers des autres zombies sont identiques au bit près.

### Risques

- Se balancer déplace vite le regard : à essayer en premier par quelqu'un qui supporte bien la VR.
- Morvan pèse plus lourd qu'avant : 19 000 triangles de près, 6 500 au loin, et deux textures de plus (1,3 Mo).

### Vérifié ici

Navigateur sans carte graphique, casque simulé. Rien n'a été essayé sur un vrai Quest, et ces mesures ne disent pas sa vitesse réelle.

- Tous les essais du dépôt, dont quatre nouveaux : `balancer` (5 anneaux de suite au casque, 8 anneaux et 11 trapèzes au clavier, l'ami voit l'anneau s'écarter), `grimpe` (mur nu : aucune prise ; sur une prise : 0,58 m), `rapides` (1,4 / 2,9 / 4,2 m/s puis retour à 1,4), `morvan` (cinq pustules, deux bras, ventre, cœur, mort, pareil chez les deux joueurs).
- Anciens essais : histoire et sauvegardes, chasse, Survie, deux joueurs, réalité mixte et réalité virtuelle simulées, corps démembrés.
- Quatre joueurs et 16 zombies : 82 appels de dessin, 466 000 à 509 000 triangles ; avec Morvan en plus, 88 à 94 appels, 518 000 à 537 000 triangles ; 40 Ko/s envoyés par l'hôte.
- Morvan regardé dans la sandbox et dans la jungle du chapitre 6, aux quatre étapes du combat.

### À vérifier sur un vrai Quest

1. Images par seconde au poste de commande avec 16 zombies, puis avec Morvan.
2. Balancement : enchaîner trois anneaux, lâcher en fin d'élan, tomber.
3. Mur d'escalade : la main ne tient que sur les prises, sans vibration sur le mur nu.
4. Lisibilité des boutons du poste et des tableaux.

### Régressions connues

Aucune trouvée par les essais ci-dessus.

### Revenir en arrière

`git revert` du commit de la 9.10, puis `python3 outils/preparer.py 9.9.3 9.9.3b` et pousser.

## 9.9.3 : le fond du couloir se ferme tant que le chapitre 7 n'est pas fini (25 décembre 2026)

### Pourquoi

La salle de l'anneau ne sert qu'à l'histoire, après le chapitre 7. Avant, le bout du couloir n'était qu'un cul-de-sac devant un mur de briques.

### Ce qui change

- Tant que l'hôte n'a pas fini le chapitre 7, un mur de la même pierre ferme le couloir juste après le tournant : en sortant de la salle de vote, il ne mène plus qu'à la sandbox. Dès que le chapitre 7 est fini, le mur n'est plus là et tout se passe comme avant (Léa, mur de briques, pierre verte).
- Comme pour les chapitres ouverts, c'est l'avancée de l'hôte qui compte pour tout le groupe. Si l'hôte s'en va, chacun retrouve sa propre avancée ; celui qui se trouvait derrière le mur revient au mur de vote.
- Corrigé en passant : un joueur resté seul après le départ de l'hôte gardait la salle de l'anneau de cet hôte jusqu'à la partie suivante, et pouvait y poser la pierre sans avoir fini le chapitre 7.

### Fichiers

- Modifiés : `canopee/anneau.js`, `canopee/passage.js`, `tests/commun.py`, `tests/essais.py`, `index.html`, `version.js`.
- Nouveau : `canopee/mod/bout_l.webp` (la lumière de ce mur, 2 Ko). La carte n'est pas recalculée.
- `PROTO` reste à 98 : compatible avec la 9.9.2.

### Ce qui n'a pas changé

La salle de l'anneau elle-même, les sauvegardes, la sandbox, tous les modes.

### Risques

Aucun repéré. Le mur est propre à chaque joueur et suit l'état envoyé par l'hôte : à l'arrivée dans un groupe, il peut s'effacer une seconde après.

### Vérifié ici

Navigateur sans carte graphique, casque simulé. Rien n'a été essayé sur un vrai Quest.

- Nouvel essai `fond` à deux joueurs : hôte sans le chapitre 7, les deux sont arrêtés par le mur, même si l'ami l'a fini ; hôte avec le chapitre 7, les deux passent ; l'hôte s'en va, son ami revient devant le mur de vote.
- Salle de l'anneau après le chapitre 7 : mur cassé, pierre posée, Léa jusqu'à sa chaise.
- Dans le couloir fermé, 31 appels de dessin au lieu de 50.

### Régressions connues

Aucune trouvée par les essais ci-dessus.

### Revenir en arrière

`git revert` du commit de la 9.9.3, puis `python3 outils/preparer.py 9.9.2 9.9.2b` et pousser.

## 9.9.2 : la sandbox au bout du couloir, une seule carte continue (25 décembre 2026)

### Pourquoi

La sandbox était une carte à part : une porte au bout du couloir, un sas où l'on attendait, puis un déplacement. C'était un choix de conception, pas un blocage technique. Il est remplacé : on sort de la salle de vote, on suit le couloir, on pousse la porte battante et on y est, en marchant.

### Ce qui change

- **Un seul lieu.** Salle de vote, couloir, salle de l'anneau et sandbox partagent le même repère et la même grille de collisions. La sandbox se prépare en arrière-plan dès l'arrivée ; plus de sas, plus de vote pour y aller, plus de phase `bac`. Un rideau de fer reste baissé devant la porte tant qu'elle n'est pas prête, avec un message si l'on arrive trop tôt.
- **La porte sépare les règles, pas les cartes** (`passage.js`). Côté sandbox : dégâts, monstres, pièges, tir entre amis. Côté couloir et salle de vote : aucun dégât. Un coup, une balle ou un zombie ne passe pas la porte. Le côté basculé dépend de la position de la tête de chaque joueur.
- **L'ancien décor de la grande salle est dans la sandbox**, dans une salle d'entraînement ouverte sur le hall, à gauche en entrant : râtelier d'armes, quatre mannequins, stand de tir, parcours et cloche, trampoline, coin salon, tableau du groupe, succès.
- **La salle de l'anneau** est au bout du couloir, tout droit, derrière son mur de briques. Le chemin de Léa et ses phrases suivent.
- **16 zombies au plus** dans la sandbox (7 ou 9 avant). Les mannequins ne comptent pas, et disparaissent dès qu'il y a plus de 12 zombies.
- **Corps allégés de loin** (`mod/leger.bin`, écrit par `outils/alleger.mjs`) : mêmes sommets, moins de triangles. À plus de 8 m (5,5 m sur Quest), un zombie passe d'environ 10 000 à 3 200 triangles, son ombre de 10 000 à 900, son intérieur de 24 700 à 7 200 au-delà de 4 m (2,4 m sur Quest). De près, rien ne change.
- **Ce qu'on ne voit pas n'est pas dessiné** : la salle de vote n'est plus dessinée depuis la sandbox, ni la sandbox depuis la salle de vote, et les objets répétés hors du champ de vision sont écartés.
- **Quitter la sandbox** : à pied, ou « Retour à la planque » dans les options, qui ramène seulement celui qui le demande.
- Lancer une partie depuis le mur de vote emmène aussi ceux qui sont dans la sandbox ; ils voient le compte à rebours.

### Fichiers

- Nouveaux : `canopee/passage.js`, `canopee/mod/leger.bin`, `canopee/mod/leger.json`, `outils/alleger.mjs`.
- Modifiés : `bac.js`, `portes.js`, `salle.js`, `planque.js`, `anneau.js`, `jeu.js`, `niveau.js`, `monde.js`, `nav.js`, `limites.js`, `chair.js`, `charge.js`, `persos.js`, `zombis.js`, `corps.js`, `coups.js`, `chasse.js`, `survie.js`, `serveurs.js`, `succes.js`, `index.html`, `version.js`, `tests/commun.py`, `tests/essais.py`, `tests/gestes.js`, `tests/mains.js`.
- Cartes recalculées : `mod/planque.*`, `mod/bac.*`, et les grilles de chemins de la sandbox.
- Retirés : `mod/bacvue.webp`, `mod/planque_v.webp` (plus utilisés).
- `PROTO` passe de 97 à 98 : un joueur resté en 9.9.1 lit qu'il doit recharger la page.

### Ce qui n'a pas changé

Le mur de vote et ses modes, l'histoire et ses sauvegardes, les chasses, la survie, « Chez toi », les monstres, les armes et leurs dégâts, les pièges et les boutons de la sandbox. Le bouton SANDBOX du mur de vote a disparu : on y va à pied.

### Risques

- La sandbox est maintenant en mémoire pendant qu'on est au mur de vote. Le total mesuré après une visite de toutes les cartes baisse quand même (209 textures au lieu de 278).
- Les premières secondes dans la salle de vote chargent plus de choses qu'avant : de petites saccades sont possibles à ce moment-là sur un casque.
- Entre deux joueurs, celui qui est dans la sandbox peut voir l'autre derrière la porte sans pouvoir le toucher : c'est voulu.
- 16 zombies est une limite d'essai demandée, à baisser ou à monter dans `MAXZ` (`bac.js`) selon le vrai casque.

### Vérifié ici

Navigateur sans carte graphique, casque simulé, un à quatre joueurs simulés. Rien n'a été essayé sur un vrai Quest, et rien n'est dit des images par seconde.

- Essais du dépôt : les 15 passent sur l'état final. `portes` est réécrit (aller et retour à pied, plus grand pas 17 cm par image, dégâts 20 dedans et 0 dans le couloir, un coup ne passe pas entre deux amis de part et d'autre). Nouveaux : `foule` (16 zombies chez les deux, aucun ne sort, départ d'une partie et retour propres) et `retard` (un ami qui arrive voit le même monstre, les mêmes coupes, les mêmes zombies).
- Passage au casque simulé en se tirant avec les bras, dans les deux sens, et porte poussée de la main.
- Salle d'entraînement : armes, mannequins (ils n'attaquent pas), parcours complet jusqu'à la cloche, trampoline, tableau, succès.
- Histoire : rideau baissé, les zombies du chapitre 1 arrivent par le couloir plus long, chapitres repris et sauvegardes, scène de fin à deux. Salle de l'anneau : mur cassé, pierre posée, Léa jusqu'à sa chaise.
- Anciens essais des autres modes : chasse à trois, réanimation, trois monstres, survie, délai pour se libérer, corps démembré au casque, réalité mixte. Sans erreur.
- Coût de dessin mesuré : salle de vote 79 appels (127 avant), couloir 45 à 84, près de la porte 168, sandbox 117 à 176. Avec 16 zombies : 97 appels et 221 000 triangles depuis le poste de commande, 86 et 342 000 au milieu d'eux (environ 720 000 avant l'allègement). À quatre joueurs avec 16 zombies : 84 à 90 appels, 460 000 à 535 000 triangles ; avec DARKMONKEY en plus : 86 appels, 600 000 à 640 000. L'hôte envoie environ 40 Ko par seconde.
- La porte s'ouvre une dizaine de secondes après l'arrivée sur cette machine sans carte graphique.

### À vérifier sur un vrai Quest (5 minutes)

1. Entrer, marcher jusqu'à la porte, la pousser de la main, passer : aucune coupure, aucun écran noir.
2. Arrivé vite à la porte : combien de temps le rideau reste-t-il baissé ?
3. Panneau de mesures ouvert : images par seconde dans la salle de vote, puis dans la sandbox vide, avec 5, 10 et 16 zombies, puis avec un monstre.
4. À deux, l'un dans le couloir, l'autre dedans : celui du couloir ne prend aucun dégât.
5. À quatre avec 16 zombies : fluidité chez l'hôte et chez un invité.
6. Faire le parcours jusqu'à la cloche, prendre une arme au râtelier, frapper un mannequin.
7. Regarder un zombie en reculant de 3 à 10 m : le changement de détail se voit-il ?

### Régressions connues

Aucune trouvée par les essais ci-dessus.

### Revenir en arrière

`git revert` du commit de la 9.9.2, puis `python3 outils/preparer.py 9.9.1 9.9.1c` et pousser. Les sauvegardes des joueurs ne changent pas de format.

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
