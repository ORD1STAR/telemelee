# Les choix faits en chemin

Le GDD laisse des points ouverts. Voici ce qui a été décidé, et pourquoi.

## La soirée

- **Le traître n'existe qu'à partir de 3 joueurs.** À deux, on saurait tout de suite qui c'est.
- **Une soirée sur cinq n'a pas de traître.** Voter « Personne » rapporte alors un point.
- **Les missions que le jeu ne voit pas** (faire dire un mot, par exemple) sont déclarées par le traître après le procès. Le groupe peut dire « Objection ».
- **Le joker** se joue de l'entracte à la finale, et une même personne ne peut pas être volée plus de deux fois.
- **Passer un jeu rapporte un point.** S'absenter cinq minutes ne doit pas coûter la soirée.
- **Égalité parfaite** : deux points chacun, pour éviter que tout le monde en gagne cinq en ne faisant rien.
- **Le Monde à l'envers** échange les points du premier et du dernier, pas tout le classement.
- **Si quelqu'un oublie d'appuyer sur « Posé »**, le jeu part quand même au bout d'une minute.
- **Une coupure met le jeu en pause vingt secondes.** Ensuite il continue, et la personne reprend sa place dès qu'elle revient.

## Les écrans

- **Sans grand écran**, les jeux d'écran restent jouables si le maître du jeu l'active : l'image s'affiche en petit au-dessus de la manette.
- **Chaque capteur a son équivalent au doigt** : sans HTTPS, ou si la personne refuse, le navigateur ne donne rien.
- **Une septième manette**, « écrire », s'ajoute aux six du GDD pour Combien et Qui a dit ça.

## Les jeux

- **La Taupe** : la taupe dorée change de béret deux à trois fois par seconde, pour qu'on la dispute.
- **La Taupe, suite** : un téléphone ne sait pas à qui est le doigt. Toucher la taupe d'un autre lui donne le point, sans retirer le tien. Les durées (1,6 s puis 1 s) comptent la montée et la descente.
- **Puzzle éclaté** : six images dessinées, et jusqu'à deux photos du groupe par partie. Chacun prête la sienne dans Réglages. Elle est réduite sur le téléphone, reste en mémoire du serveur sans jamais toucher le disque, et disparaît à la fin de la soirée. Les points d'une partie sont la moyenne des trois images.
- **Portrait-robot** : chacun règle une partie du visage avec deux flèches, au lieu de déplacer les téléphones. Même discussion, moins de risques pour les écrans.
- **Patate chaude, Palet** : un lancer part vers le voisin le plus proche de la direction du doigt. En mode Précipice, un lancer trop mou tombe.
- **Le mur** : on garde le doigt 0,4 seconde pour prendre une brique. Une tape courte la fait tomber plus vite, c'est le coup tordu.
- **Le pacte** : à trois joueurs ou en nombre impair, un groupe de trois se forme. Une seule trahison y rafle tout.
- **Le coffre** : le porteur du faux chiffre voit un doublon. Sa vraie place est la place manquante.
- **Carambole** : deux étoiles pour gagner au lieu de trois, pour tenir dans les trois minutes. Le reste suit le GDD 2 : six secondes de visée, trous jumeaux qui tournent, pulsar tous les trois tours, bouclier qui rebondit une fois, ancre immobile, leurre en fausse planète, contrat qui donne un second pouvoir à la manche suivante, rival nommé entre les manches, basse et horloge pendant la visée. La dernière chute passe au ralenti. Laissés de côté : les 60 casse-têtes, la survie et les améliorations, qui sont un jeu solo à part entière.
- **Thé Noir** : comparé ligne à ligne au GDD 3 (points, poisons par service, pouvoirs, bulles, tics, tempo). Les pouvoirs arrivent à la deuxième partie du groupe. La table à l'écran remplace les gestes de glisser : échanger, flairer et garder sont trois boutons. L'énigme du jour et les douze tables en solo appartiennent au jeu Thé Noir seul, pas à Télémêlée.
- **Souffler** : le GDD en fait un geste possible, jamais obligatoire. Aucun des 45 jeux ne l'utilise, donc le micro n'est jamais demandé.
- **Chaque jeu a sa sortie** : un mot, un bruit et une image à lui pendant 1,7 seconde, avant le podium.
- **Chat Perché** : toute la course tient sur un écran, sur trois étages de toits, pour que personne ne sorte de l'image. Quatre manches au lieu de cinq, les onze pièges du GDD 1, quinze emplacements. Un robot court le parcours avant d'accepter un piège : si c'est infaisable, le piège glisse à un autre emplacement. Chaque quartier a sa mécanique : cordes qui font rebondir, caisses qui tanguent, lianes, vent. L'arête va à la tête de celui qui piège le plus. Chaque quartier a son horizon (ville, port, palmiers, orage), chaque couleur son miaulement et sa façon de tomber. La fumée cache les pièges pendant deux secondes et demie, jamais les chats. Laissés de côté : Nuit blanche et l'héritage, parce que le GDD 4 a son propre mode solo.
- **Enchères aveugles** : pour chaque boîte, une personne a vu le contenu. Elle peut le dire, ou mentir.
- **Sur le front** : à la fin de son tour, celui qui devinait cherche le menteur.
- **Cache-tél** : deux manches, et celui qui cache choisit quand son téléphone se tait.
- **Le réveil** : retourner le mauvais téléphone coûte un point, mais le réveil continue de sonner.
- **Dessin menteur** : l'intrus attrapé qui retrouve le mot sauve un point, comme dans le GDD.
- **Objection** : dans Chaises musicales, Le réveil, Bombe à mots et Cache-tél, le groupe peut contester le nom touché. La question est reposée.
- **Questions et mots** : le groupe garde en mémoire les 120 derniers de chaque jeu, pour ne pas retomber dessus d'une soirée à l'autre.
- **Le défi du jour** ramène chaque jeu à une note sur la même échelle, sinon la peinture écraserait les deux autres.

## Les animateurs

- **377 répliques**, dont une avant chaque jeu et une après la plupart. Une réplique propre à un jeu ne sert qu'une fois, et les 150 dernières entendues ne reviennent pas.

## La technique

- **Le serveur calcule tout, vingt fois par seconde**, et n'envoie que ce qui a changé.
- **L'heure du geste compte, pas son heure d'arrivée**, avec 300 millisecondes de tolérance.
- **Phaser tient la boucle et la toile, le dessin se fait en canvas 2D.** C'est plus léger sur les vieux téléphones, et les mêmes fonctions servent dans les tests.
- **La finesse du dessin s'adapte** : si un téléphone peine, il dessine avec moins de points, jamais moins vite.
- **HTTPS à la maison** : `npm run capteurs` fabrique un certificat, sinon les navigateurs refusent l'inclinaison.
- **Les dix idées pour la suite** (Mode Classe, Mode Café, saisons…) ne sont pas commencées. Le GDD demande d'attendre que les premiers jeux fassent rire une vraie table.
- **Sans PostgreSQL, l'album va dans un fichier.** Pratique à la maison.

## Ce qui n'a pas pu être vérifié ici

Les tests font tourner le vrai client et le vrai serveur, mais dans une page simulée. Aucun navigateur réel n'était disponible. La pile Docker complète (jeu, PostgreSQL, Caddy en HTTPS) a été lancée et jouée à cinq, redémarrage compris. Il reste à essayer sur de vrais téléphones : la fluidité, les capteurs, le volume des sons, et l'alignement des écrans sur une vraie table.

## Lisibilité

- En mode Table, l'écran entier prend la couleur de son propriétaire : le décor est repeint dans ses tons, le bord porte son motif. Trois jeux font exception exprès : Bonneteau (tous les écrans doivent se ressembler), Puzzle éclaté (l'image) et Bataille de peinture (la toile).
- Aucun texte sous 14 unités sur un téléphone ni sous 18 sur le grand écran, sauf un nom trop long pour sa case. `npx tsx tests/textes.ts` passe les 45 jeux et la soirée dans les trois langues et liste les textes trop petits, superposés ou coupés.
- Les ronds, les traits et les flèches se dessinent en escaliers de deux unités : plus de bords flous.

## Ouvert à des inconnus

- Par adresse et par minute : 90 entrées ou ouvertures de salon, 120 appels d'API. 120 salons au plus (un cœur en tient environ 200), 24 connexions par salon, 120 messages par seconde, 4 Ko par message.
- Les photos sont de vrais JPEG, 200 Ko et 1024 points de côté au plus, gardés en mémoire et effacés à la fin.
- Les dessins de l'atelier s'écrivent au plus une fois par seconde et demie.
- Le verdict du procès part cinq secondes avant que le nom s'affiche. Un curieux qui lit le réseau le saurait donc un peu avant tout le monde, une fois les votes clos.

## Mode Famille

Une des dix idées de la page 25, la moins chère et la plus utile. Le maître du jeu l'allume dans les réglages : les jeux tournent à 70 % de leur vitesse, les chronos durent moitié plus, un doigt qui tombe à côté d'un bouton le touche quand même, et les douze jeux qui demandent de lire, d'écrire ou de bluffer sortent du vote. Le traître s'éteint. Chaque enfant coche « Je suis un enfant » et reçoit deux points de plus par jeu, quatre en finale, sauf dans les jeux coopératifs. Les neuf autres idées attendent, comme le demande le GDD. Les photos du Mode Fête existent déjà dans Puzzle éclaté.

## Qui est l'écran, qui est le maître du jeu

Demandé par l'auteur du GDD le 1er janvier 2027. Le GDD ne parlait que d'un « hôte ».

- **Ouvrir un salon** sur un ordinateur, une télé ou une tablette couchée en fait l'écran, même dans une fenêtre étroite. Sur un téléphone, on reste joueur, parce que les jeux de table se jouent avec des téléphones seuls.
- **Le maître du jeu** est le premier joueur arrivé. Il règle et lance. S'il se déconnecte, le joueur suivant tient le rôle et le lui rend à son retour. Il peut aussi passer la main : toucher un joueur, puis la couronne.
- **Le créateur du salon** garde un droit à part : choisir l'écran. Lui-même, ou l'appareil d'un joueur. L'appareil désigné cesse de jouer. L'ancien écran se met à jouer, avec son nom et sa couleur d'avant s'il en avait. Si le créateur est parti, le maître du jeu choisit.
- Si l'écran s'en va en pleine soirée, les jeux d'écran s'affichent en petit sur les téléphones. À huit joueurs, un écran ne peut redevenir joueur que par échange. Sous deux joueurs, on ne peut pas lancer.
- Le choix se fait au salon, jamais pendant une soirée. `npx tsx tests/roles.ts` vérifie tous ces cas.

## Un salon ne reste jamais bloqué

- Moins de deux joueurs présents : la soirée attend, avec le QR code à l'écran, et reprend dès que quelqu'un revient. Le maître du jeu peut finir la soirée avec les points acquis. Après trois minutes, elle se termine seule.
- Si les réglages, la carte piment et les jeux déjà vus ne laissent aucun jeu, on lève ces filtres un par un, en commençant par les jeux déjà vus.
- Un jeu choisi qui n'a plus assez de joueurs est remplacé par un nouveau vote. Une coupure de moins de vingt secondes ne l'annule pas.
- En dernier recours, si une phase plante en boucle deux secondes, tout le monde revient au salon.
- Après une mise à jour du serveur, les téléphones restés ouverts reviennent dans le même salon et rechargent la page une fois, pour ne pas chercher d'anciens fichiers.
