# Télémêlée

45 mini-jeux pour 2 à 8 joueurs, avec vos téléphones pour seules manettes. On les pose sur la table comme des dominos, on les garde en main, ou on regarde un grand écran. Rien à installer, aucun compte : on ouvre un salon, on scanne le code, on joue.

![Le salon sur grand écran et sur trois téléphones](docs/images/salon.png)

![La Taupe, quatre téléphones posés sur la table](docs/images/taupe.png)

![Thé Noir, la table à l'écran et les tasses sur les téléphones](docs/images/the-noir.png)

![Le procès : l'Inspecteur Fax révèle le traître](docs/images/revelation.png)

![La fin de soirée, le podium à trois marches](docs/images/podium.png)

Le document de conception est dans [docs/Telemelee-GDD.pdf](docs/Telemelee-GDD.pdf). Les choix faits pendant la fabrication sont dans [docs/DECISIONS.md](docs/DECISIONS.md).

## Jouer chez soi

Il faut [Node.js](https://nodejs.org) 20 ou plus récent, et un PC sur le même Wi-Fi que les téléphones.

```bash
npm install
npm run build
npm start
```

Le terminal affiche deux adresses :

- sur le PC, ouvrez `http://localhost:2567`, puis **Ouvrir un salon** pour en faire le grand écran ;
- sur les téléphones, scannez le QR code affiché, ou tapez l'adresse du Wi-Fi et les quatre lettres.

Sans PC allumé devant tout le monde, un téléphone peut ouvrir le salon et les autres scannent son écran.

Si les téléphones n'arrivent pas à ouvrir la page, le pare-feu du PC bloque sans doute le port 2567.

### Les capteurs demandent HTTPS

L'ordinateur, la télé ou la tablette couchée qui ouvre le salon en devient l'écran et ne joue pas. Un téléphone qui ouvre le salon reste un joueur. Le premier joueur arrivé est le **maître du jeu** : il règle la soirée et la lance. Celui qui a ouvert le salon peut toucher **Choisir l'écran** pour être l'écran lui-même ou désigner l'appareil d'un joueur.

Avec des enfants, le maître du jeu allume le **Mode Famille** dans les réglages, et chaque enfant coche « Je suis un enfant ».

Les navigateurs ne donnent l'inclinaison et les secousses qu'aux sites en HTTPS. Sur le Wi-Fi de la maison, en simple `http://`, le jeu s'en passe : chaque geste a un équivalent au doigt. Si un téléphone s'endort pendant la partie, allongez sa mise en veille dans ses réglages. 

Pour essayer les capteurs à la maison, lancez `npm run capteurs` à la place de `npm start`. Le jeu s'ouvre alors en `https://` avec un certificat fait maison. Chaque téléphone affiche un avertissement la première fois : touchez **Avancé**, puis **Continuer**. Chrome sur Android l'accepte. Un iPhone peut refuser la connexion au salon : revenez alors à `npm start`, ou passez par un serveur avec un nom de domaine.

## Mettre en ligne

Un petit serveur suffit (1 Go de mémoire), avec Docker et un nom de domaine qui pointe dessus.

```bash
git clone https://github.com/ORD1STAR/telemelee.git
cd telemelee
cp .env.example .env      # y mettre le domaine et un mot de passe pour la base
docker compose up -d --build
```

Trois services démarrent : le jeu, PostgreSQL pour les albums, et Caddy qui obtient le certificat HTTPS tout seul. Les ports 80 et 443 doivent être ouverts.

Pour mettre à jour : `git pull && docker compose up -d --build`.

Sans Docker, derrière un serveur web déjà en place : `npm ci && npm run build && npm start`, puis renvoyez le domaine vers le port 2567 en laissant passer les WebSockets.

| Variable | Rôle | Sans elle |
|---|---|---|
| `PORT` | port du jeu | 2567 |
| `DATABASE_URL` | PostgreSQL, pour garder albums et défis | un fichier `data/telemelee.json` |
| `DATA_FILE` | emplacement de ce fichier | `data/telemelee.json` |

## Les façons de jouer

- **La soirée** : 3, 5 ou 7 mini-jeux, vote, entracte, carte piment, joker, finale qui compte double, procès du traître, revanche.
- **Sans écran** : les jeux de table et de main en main. Dans les réglages, le maître du jeu peut ajouter les jeux d'écran, affichés en petit sur chaque téléphone.
- **Seul** : neuf jeux à record, le défi du jour, et des robots pour Carambole, Chat Perché, Thé Noir et le Quiz.
- **Un seul téléphone pour tout le monde** : Bombe à mots et Sur le front.
- **Vos photos** : dans Réglages, chacun peut prêter une photo. Elle entre dans Puzzle éclaté, reste en mémoire du serveur sans être écrite sur le disque, et disparaît à la fin de la soirée.

En français, en anglais et en arabe. Chaque téléphone garde sa langue, même dans un salon mélangé.

## Le code

TypeScript partout. Phaser 4 pour l'affichage, Colyseus 0.18 pour le temps réel, Express, PostgreSQL.

```
src/shared     ce que le serveur et les téléphones partagent : catalogue, types, plan de table, cartes
src/server     le salon (toute la soirée), la base des mini-jeux, l'album
src/client     les écrans, les six manettes, la musique et les bruitages
src/content    questions, mots, répliques des animateurs
src/games/…    un dossier par mini-jeu : jeu.ts (règles, serveur) et vue.ts (dessin, téléphone)
tests          parties simulées
```

Le serveur décide de tout. Chaque téléphone ne reçoit que ce que son joueur a le droit de voir.

Les sprites sont dans `src/client/public/sprites`. La musique et tous les sons sont fabriqués par le code, sans aucun fichier audio.

### Ajouter un mini-jeu

1. Ajoutez sa fiche dans `src/shared/catalog.ts` (nom, règle, mode, nombre de joueurs, durée).
2. Créez `src/games/monjeu/jeu.ts`, une classe qui hérite de `Jeu`, et `src/games/monjeu/vue.ts`, qui exporte `dessine` (téléphones) ou `ecran` (grand écran).
3. Lancez `node scripts/registre.mjs`, puis `npx tsx tests/sim.ts monjeu`.

### Développer et tester

```bash
npm run dev               # reconstruit et relance à chaque changement
npm test                  # les 45 jeux à tous les nombres de joueurs, les secrets, les coupures
npm run test:ecrans       # chaque jeu dans le vrai client, plus les modes solo
npm run test:soiree 4     # une soirée entière à 4, des doigts touchent au hasard
npm run test:phaser       # le paquet final démarre et rejoint le vrai serveur
npm run test:photos       # les photos prêtées : refus, retrait, effacement en fin de soirée
npm run test:son          # écrit chaque musique et chaque bruit en WAV dans tests/out/son
npx tsx tests/son.ts petit         # volume de chaque son sur un petit haut-parleur de téléphone
npx tsx tests/equilibre.ts 30      # des dizaines de parties entre robots : durée, avantage d'un siège
npx tsx tests/plateau.ts x.png 6   # podium, entracte, procès et révélation en images
npx tsx tests/fins.ts x.png        # la sortie de scène de chacun des 45 jeux
```

Les captures arrivent dans `tests/out`.
