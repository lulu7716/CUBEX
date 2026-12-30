# CUBEX

CUBEX est un jeu d'arène 3D coloré conçu pour fonctionner directement dans un navigateur, sans Unity ni installation.

## Jouer au prototype
- Ouvre le projet via un hébergement web statique compatible ou un serveur web local.
- Le jeu charge Three.js depuis jsDelivr : une connexion Internet est nécessaire.
- Clique sur **JOUER**, puis utilise ZQSD ou WASD pour te déplacer, Espace pour sauter et la souris pour orienter la caméra.
- Clique pour tirer ; utilise les touches 1, 2 et 3 ou les boutons à l'écran pour changer de blaster.
- Utilise B pour construire un bloc et V pour construire une rampe. Les boutons de construction sont également disponibles à l'écran.
- Sur mobile, utilise le pad de déplacement, la zone droite pour regarder et les boutons d'action tactiles.
- Le bouton pause ou Échap suspend la partie.

## Fonctionnalités du prototype actuel
- Arène 3D avec éclairage, ombres, plateformes, piliers et rampes praticables.\n- Robot joueur stylisé avec armure, détails lumineux et animation de marche.
- Collecte de 15 cubes lumineux avec chronomètre.
- Six drones d'entraînement à viser avec trois blasters aux cadences et effets différents.
- Construction limitée de blocs et de rampes, avec surfaces de rampes praticables et plateforme surélevée accessible.
- Drones avec deux points de résistance : le blaster Pulse les neutralise en un tir, les autres demandent plusieurs impacts.
- Commandes clavier, souris et tactiles.
- Meilleur score local conservé dans le navigateur.

## Ce qui reste à développer
- Affiner les collisions entre le joueur, les blocs construits et les obstacles.
- Ajouter des cartes, des modes de jeu, une progression et des effets sonores.
- Tester sur plusieurs navigateurs et appareils.
- Étudier le multijoueur et les exigences Poki avant toute soumission.

## Technologie et publication
- HTML, CSS, JavaScript et Three.js.
- GitHub conserve le code source.
- Vercel peut héberger une version de test accessible par lien.
- Une version adaptée pourra ensuite être proposée à Poki, sous réserve de leurs tests et de leur validation.

Le multijoueur, les comptes et les classements en ligne ne sont pas encore implémentés. Une publication sur Poki et d'éventuels revenus ne sont jamais garantis.

## Vérifications automatiques
À chaque modification envoyée sur la branche principale, GitHub Actions vérifie la syntaxe JavaScript et contrôle que les principaux éléments de l'interface sont présents. Ces vérifications détectent certaines erreurs de code, mais ne remplacent pas un vrai essai dans un navigateur.

## Préparer une prévisualisation Vercel
1. Dans Vercel, importe le dépôt GitHub `lulu7716/CUBEX`.
2. Choisis le préréglage **Other** si Vercel le demande.
3. Laisse la commande de build vide : le jeu est servi directement depuis les fichiers HTML, CSS et JavaScript.
4. Déploie, puis ouvre l'adresse fournie par Vercel pour vérifier le chargement du jeu.

La prévisualisation Vercel sert à tester le jeu. Elle ne constitue pas une publication sur Poki.
- Le robot dispose maintenant d'une animation de marche et de détails d'armure lumineux.
