# Maybe Tomorrow

## Projet

`maybe2morrow` est le nouveau dépôt du jeu de survie **Maybe Tomorrow**. L’objectif est de porter le jeu en React en conservant ses mécaniques et son identité visuelle. Le nouveau dépôt utilise React, Vite et ESLint. Le point d’entrée est `src/main.jsx` et le composant racine est `src/App.jsx`. Le portage part du projet de démarrage Vite en JavaScript et JSX.

L’ancien dépôt est le dossier voisin `../maybetomorrow`. Il sert de référence pour le portage. Le travail sur la version React se fait dans `maybe2morrow`.

| Référence dans l’ancien dépôt | Contenu |
| --- | --- |
| `index.html` | Écran d’accueil, chargement des styles et du script |
| `js/app.js` | Écrans, règles du jeu, gestion du DOM et audio |
| `css/maybetomorrow.css` | Mise en page, styles et animations d’origine |
| `utils/texts.json` | Cinq libellés d’interface. La majorité des textes est encore dans `js/app.js`. |

## Partie d’origine

- Le parcours va de l’accueil à la sélection, puis à la partie. Le joueur choisit exactement quatre personnages parmi Adrien, Clément, Estelle, Islem, Rudy et Zély. Quitter la partie vers la sélection demande une confirmation.
- Chaque personnage démarre avec 5 points de nourriture et 5 points d’eau. Le groupe commence avec 10 unités de chacune des trois provisions (nourriture, eau et soins). Nourrir ou hydrater rend 1 point, jusqu’à 5, et consomme 1 unité du stock correspondant. Un soin consomme 1 unité et guérit un personnage malade.
- À chaque résolution de journée, le jeu tire un événement. Les seuils du tirage donnent 25 % pour une perte d’eau, 25 % pour une perte de nourriture, 20 % pour une maladie et 30 % pour aucun événement. Si des personnages sont éligibles, l’événement touche l’un d’eux au hasard. Une perte vaut de 1 à 3 points. La maladie cible un personnage encore sain.
- Une jauge d’eau ou de nourriture à zéro entraîne la mort du personnage. Une maladie non soignée devient mortelle au troisième décompte, jour de contamination inclus. Les personnages morts et ceux en expédition sont exclus des événements quotidiens. La maladie ne progresse pas pendant une expédition.
- Jusqu’à trois personnages peuvent partir en expédition. Après 6 à 10 jours, chacun revient avec 1 à 3 unités de nourriture, 1 à 3 unités d’eau ou 1 unité de soins. Les trois types de récompense ont la même probabilité.
- La partie est locale et son état vit en mémoire. Le projet d’origine fonctionne dans le navigateur sans service distant ni compte.

## Conception du jeu

Le [document de conception](https://docs.google.com/presentation/d/1dfeAqXzvgGe4sItxO8QvncgVhgg-vzBK/edit?slide=id.p3#slide=id.p3) fixe l’objectif de garder en vie un maximum de personnages jusqu’à la sortie du confinement. Sa date est inconnue du joueur et se situe entre les jours 15 et 55. La perte de toute l’équipe met fin à la partie. Le document prévoit aussi des événements quotidiens, des expéditions risquées, le moral des personnages et Nala en option, en plus des quatre amis.

Le [document d’histoire](https://docs.google.com/document/d/1eydoc4IQ29eDfVErHlYa2cCJmmwg7OXwBNcS4wT8LVc/edit?tab=t.0) décrit une introduction vidéo passable au jour 1, des scénarios quotidiens et des textes de fin selon le nombre de survivants. Ses fréquences d’événements et délais d’expédition diffèrent du prototype.

## Règles validées

`output/pdf/equilibrage-maybe-tomorrow.pdf` est la référence de gameplay validée. Ses chiffres sont centralisés dans `src/game/balance.js`. En cas d’écart entre le texte et un tableau du PDF, suivre le tableau. En Facile, les anecdotes et les journées calmes représentent 42 % des tirages.

Décisions prises en complément du PDF :

- Les jauges des personnages baissent uniquement avec les événements. Le stock commun baisse seulement quand le joueur l’utilise, sauf la nourriture volée par une souris et le coût de départ d’une expédition.
- Un ami exposé est déjà condamné à tomber malade le lendemain. Le tirage de maladie directe vise un autre ami sain.
- L’ennui ne vise jamais un ami à 0 de moral.
- Les dames ont un délai de 4 jours pour tout le groupe : une partie au jour 5 permet la suivante au jour 9. Le câlin de Nala n’a pas ce délai, mais le groupe ne fait qu’une action de moral par jour.
- Nala a une jauge de nourriture sur 5. Elle perd 1 point par souris capturée, car la chasse la fatigue. L’événement « perte de nourriture » peut aussi la viser, comme un ami présent. Une ration du stock lui rend 1 point et relance sa chasse. À 0, elle meurt, ne chasse plus et ne fait plus de câlins. Elle ne compte jamais parmi les survivants.
- Une expédition refusée attend la prochaine occasion prévue (J4, J10, J16…).

## Portage React

- Commencer par un parcours jouable complet avec les illustrations et l’équilibrage d’origine. Utiliser les styles historiques comme référence et adapter les écrans aux petites largeurs.
- `src/game/survival.js` contient la simulation pure, sans dépendance au DOM ni à l’audio. `createGame(team, { difficulty, adoptNala }, rolls)` initialise le jour 1 : jauges pleines, moral à 2/2, stock de 10 nourritures (8 avec Nala), 10 eaux et 4 soins, et date de fin secrète. La difficulté vaut `medium` par défaut. `gameReducer` traite les actions `use-provision`, `play-checkers`, `cuddle-nala`, `feed-nala`, `start-expedition` et `next-day`. Les fonctions `canUseProvision`, `canPlayCheckers`, `canCuddleNala` et `canFeedNala` disent à l’interface si une action est possible. Chaque jour suit l’ordre retours → santé → événement → bilan, avec un seul tirage d’événement. Les tirages sont un tableau de nombres fourni par l’interface avec `createRolls()`. Le moteur les consomme dans l’ordre, ce qui permet de rejouer un scénario. L’état prévoit déjà `nala`, `expedition`, `lastCheckersDay` et `moraleActionDay` pour les lots suivants. Un personnage a un statut (`healthy`, `sick`, `dead`) et un indicateur `exposed`. `isPresent` exclut les morts et le voyageur.
- `App.jsx` initialise la partie à la validation de l’équipe et gère la navigation accueil → sélection → appartement → crédits. `ApartmentScreen.jsx` conserve l’état avec le reducer et affiche, dans l’ordre de sélection, les quatre portraits gérés par `ApartmentCharacter.jsx`. L’équipe est verrouillée dès **Commencer**. Le pictogramme de sortie demande confirmation et ramène à l’accueil.
- Les écrans utilisent des CSS Modules. `src/game/characters.js` contient le catalogue et donne le chemin du portrait sain, malade ou mort. Le composant `MenuDialog` sert aux règles du jeu, aux réglages audio et aux actions sur un personnage.
- Le jeu est accessible en paysage. La vue portrait affiche l’invitation à pivoter et conserve l’écran, la sélection ou l’équipe déjà en cours. Dans l’appartement, l’illustration reste entière et garde ses proportions. Ses bords se fondent dans un décor flouté sur les fenêtres de proportions différentes. Les réglages (roue dentée) et les règles (« ? ») sont regroupés en haut à droite sur deux petits boutons à texture bois. Les réglages audio restent communs à toute l’application. Les quatre portraits sont resserrés sur le parquet, à droite de la table. Leur placement est lié aux dimensions du décor visible. Les noms apparaissent au survol ou au focus clavier. Chacun a une ombre de contact et une ombre projetée dérivée de son PNG.
- Les décors WebP de l’accueil, de la sélection et de l’appartement existent en 960 et en 1920 pixels de large. À chaque navigation, `screenAssets.js` choisit la variante selon la largeur et la densité de l’écran. Le décor net et son prolongement flouté partagent la même URL. Les illustrations d’origine servent de sources pour les exports.
- L’écran de chargement masque la destination jusqu’à ce que son code, ses polices et ses images soient prêts. La sélection charge les six portraits et l’appartement prépare les trois états de chacun des quatre membres de l’équipe. Les portraits et la texture des boutons utilisent des WebP sans perte. La vidéo d’introduction se charge pendant la lecture et reste passable.
- L’accueil affiche son décor WebP en entier, avec le bouton Jouer superposé à la grande planche et les pictogrammes de réglages et de règles en haut à droite. Le décor ne contient plus de pictogrammes dessinés. L’accueil, la sélection et l’appartement affichent les mêmes boutons ⚙ et « ? » avec `MenuControls.jsx`. Leur texture bois vient de la classe globale `icon-button` de `index.css`. Les règles sont partagées dans `GameRules.jsx`. La sélection affiche aussi son décor en entier. Le titre est posé sur la planche du haut et les six portraits sur le grand panneau. Quatre clous s’allument à mesure que l’équipe se remplit, et un jeton indique l’ordre de sélection. Sous les portraits, le joueur choisit la difficulté (Moyen par défaut) et peut adopter Nala, ce qui coûte 2 nourritures. **Commencer** est placé sur le parquet et le pictogramme maison ramène à l’accueil. Les positions sont exprimées en proportion du décor. La police d’icônes Font Awesome est déclarée une seule fois dans `index.css` sous le nom `Game Icons`. Respecter les dimensions des portraits pour réserver leur espace dès l’affichage.
- L’appartement affiche le jour, les provisions communes et les jauges individuelles. Le clic sur un portrait permet de nourrir, d’hydrater ou de soigner si l’action est possible. Le premier clic sur **Jour suivant** résout les événements du jour 2. Le journal garde les événements et les actions du jour affiché. La partie s’arrête si toute l’équipe meurt ou si le confinement prend fin. Le journal indique alors le résultat.
- Chaque portrait de l’appartement affiche les jauges de nourriture, d’eau et de moral, ainsi que la mention « Exposé » après le contact avec une souris. La fiche d’un personnage propose les provisions, une partie de dames et le câlin de Nala, et explique pourquoi une activité n’est pas disponible. Si elle a été adoptée, Nala est assise sur le parquet à droite de l’équipe. Elle a sa jauge de nourriture et un indicateur de repos, et sa fiche permet de la nourrir. Morte, elle devient grise et translucide sous une auréole. Son portrait `public/assets/normal/nala.webp` est détouré du chat du panneau de l’accueil. Les jauges d’un personnage mort sont masquées. Les 18 anecdotes de `src/game/anecdotes.js` reprennent le document « Histoire Jeu ». Cinq phrases sont reformulées sans marque de genre pour convenir à chaque ami. Une scène est tirée parmi celles qui n’ont pas encore été racontées avant de recommencer un cycle. Un jour de décès ou de fin de partie, l’anecdote est retirée et le bilan passe en premier. Quand la partie se termine, `EndingPanel.jsx` s’ouvre sur l’appartement après un court délai. Il affiche le jour, la difficulté, le titre et le texte de la fin selon le nombre de survivants, le sort de chaque ami et de Nala, ainsi que les boutons **Rejouer**, **Crédits**, **Accueil** et **Revoir l’appartement**. **Jour suivant** devient **Voir le bilan**. Les textes de `src/game/endings.js` sont des brouillons tirés des cinq résumés du PDF, à remplacer par ceux du document « Histoire Jeu ». Les jours de souris, `MouseRun.jsx` anime la souris détourée du panneau de l’accueil (`public/assets/set/mouse.webp`) sur le parquet. Si elle s’échappe, elle arrive par l’escalier, s’arrête puis repart avec une conserve. Si Nala chasse, elle court vers Nala, qui bondit, et disparaît dans un nuage. Le moteur renseigne `game.today` (`{ event, mouse }`) pour cette animation. `ApartmentScreen` garde l’état précédent dans son reducer et `gameChanges.js` en déduit les indicateurs flottants de `ChangePops.jsx` (par exemple « −2 💧 ») au-dessus des personnages, de Nala et des provisions. Les amis vivants respirent doucement et le numéro du jour s’affiche comme un tampon. Toutes ces animations respectent `prefers-reduced-motion`. L’écran `CreditsScreen.jsx` affiche `end.png` (exports `end-web.webp` et `end-web-960.webp`) avec **Rejouer** et le pictogramme maison.
- Les expéditions sont ouvertes à J4, puis tous les six jours. Sous les provisions, une plaque indique la prochaine sortie, le voyageur et son jour de retour. Elle devient dorée les jours de départ. La fenêtre `ExpeditionPanel.jsx` liste les amis avec la raison qui empêche un départ, propose eau, nourriture ou soins, puis affiche le coût, le jour de retour et les chances du niveau. **Partir** reste dans le pied de la fenêtre. L’issue et le butin sont tirés au départ et gardés secrets. Le retour est résolu en premier le jour prévu. Pendant l’absence, le portrait est estompé et l’étiquette « Retour jour N » remplace les jauges, qui restent figées et consultables dans la fiche. La plaque disparaît quand la partie est terminée. Sur les écrans peu hauts, elle se place sur la ligne des provisions. Un ami disparu passe au statut `missing`, avec un portrait très pâle et la mention « Sans nouvelles ». Si le confinement se termine pendant la mission, l’issue est révélée avant le décompte. `backTrip.mp3` accompagne un retour et `dead.mp3` une disparition. Sur les écrans peu hauts, `MenuDialog` s’élargit et place ses boutons à côté du titre.
- Une vidéo d’introduction précède l’accueil à l’ouverture. Le son est activé par défaut. Si le navigateur bloque la lecture automatique, le bouton central permet de lancer la vidéo. Des pictogrammes permettent de couper le son et de passer l’introduction. Le passage en portrait la met en pause. `public/assets/intro-web.mp4` est la version web H.264/AAC de la vidéo originale, conservée dans `public/assets/`.
- Les écrans partagent le mixeur Web Audio dans `src/audio/createAudioMixer.js` et la fenêtre Paramètres. L’ambiance démarre à la première interaction autorisée et reste en boucle pendant la navigation. Les volumes de l’ambiance, des sons des menus et des effets du jeu ainsi que la sourdine globale sont enregistrés localement. Les réglages audio existants reçoivent une valeur par défaut pour les effets du jeu.
- Les menus utilisent `click.mp3` et la sélection joue `wrong.mp3` si le joueur tente d’ajouter un cinquième personnage. Dans l’appartement, `getGameSoundCues.js` déduit les sons des transitions de partie. `day.mp3` annonce le nouveau jour, `sick.mp3` et `dead.mp3` signalent les changements d’état, et `eat.mp3`, `water.mp3` et `Health.mp3` accompagnent les provisions utilisées. Le mixeur charge et garde en cache les effets à la demande. Le son `expeditionReturn` (`backTrip.mp3`) est enregistré dans le mixeur pour le retour des futures expéditions.

## Ressources du jeu

| Emplacement dans ce dépôt | Contenu |
| --- | --- |
| `public/assets/normal/`, `public/assets/sick/`, `public/assets/death/` | Six portraits dans chacun des trois états |
| `public/assets/set/` | Décors, éléments d’interface et illustration de fin |
| `public/assets/font/` | Rubik pour le texte et Londrina Solid Black pour les titres et les boutons principaux |
| `public/audio/` | Musique d’ambiance et effets sonores |
| `public/webfonts/` | Police Cutive et polices d’icônes Font Awesome |
| `public/css/all.min.css` | Styles Font Awesome et chemins relatifs vers `../webfonts/` |

Préserver la casse et les accents des noms de fichiers, notamment `clément.png`, `zély.png`, `Health.mp3` et `Speech-bubble.png`. La musique d’ambiance est `ambient-sound.mp3`. `bg.mp3` est une référence obsolète du script d’origine. Vite sert les fichiers de `public/` à la racine de l’application et les copie dans le build.

## Commandes

- `npm install` installe les dépendances.
- `npm run dev` lance le serveur local.
- `npm run lint` vérifie le JavaScript et le JSX.
- `npm run format` applique le formatage Prettier aux fichiers de l’application. `npm run format:check` vérifie le formatage.
- `npm run build` compile l’application pour la production.

Après une modification, vérifier le parcours accueil → sélection de quatre personnages → appartement, l’ordre des portraits, le verrouillage de l’équipe et le passage portrait → paysage sans perte de progression. Vérifier aussi la fenêtre des règles, la navigation au clavier et l’ouverture des paramètres audio depuis l’appartement. Quand une mécanique de survie est intégrée, vérifier ses effets sur les provisions, les jours et l’état des personnages.
