# CUBEX — Plan du premier prototype Unity Web

## Objectif
Obtenir une petite arène jouable dans un navigateur pour valider les déplacements, la collecte d'objets, les zones à activer, les obstacles mobiles et le rythme d'une manche. Le multijoueur en ligne viendra seulement après validation du cœur du jeu et d'un test technique réseau.

## Direction artistique
- Univers 3D coloré, lisible et dynamique.
- Aucun sang, aucune arme et aucun détail graphique.
- Les joueurs se disputent des cubes lumineux, activent des zones et évitent des obstacles.
- Un petit robot décoratif ramasse les cubes collectés.
- Effets sonores légers et amusants.

## Prototype 0.1 — ordre de réalisation
1. Installer Unity 6 avec le module Web Build Support.
2. Créer un projet Universal 3D (URP) nommé CUBEX.
3. Créer une scène simple : sol, murs, plateformes, rampes et couvertures.
4. Ajouter les déplacements, le saut et la caméra.
5. Ajouter des cubes à collecter, un compteur et des zones à activer.
6. Ajouter des obstacles mobiles et des règles de retour au point de départ sans élimination graphique.
7. Ajouter trois bonus simples : vitesse, bouclier temporaire et aimant à cubes.
8. Ajouter une manche chronométrée, un score et un écran de fin.
9. Construire une version Web et tester dans plusieurs navigateurs.
10. Corriger les problèmes de commandes, de chargement et de performances.

## Hors périmètre du premier prototype
- Matchmaking public et serveurs en ligne.
- Boutique avec paiements.
- Classement mondial.
- Plusieurs dizaines de cartes ou d'équipements.

Ces éléments ne seront envisagés qu'après un prototype stable.

## Critères de réussite
- Le jeu démarre sans erreur dans un navigateur pris en charge.
- Les commandes clavier/souris sont compréhensibles.
- Une manche complète peut être jouée et terminée.
- Les bonus fonctionnent et sont clairement visibles.
- Les mécaniques sont non violentes et adaptées à un jeu familial.
- Le jeu est testable sans compte ni paiement.

## Sécurité et qualité
- Ne jamais intégrer de clés API, mots de passe ou secrets dans Git.
- Ne pas télécharger d'exécutables ou de ressources inconnues.
- Tester les changements dans une copie locale avant publication.
- Ne pas activer de paiements ni collecter de données personnelles dans le prototype.
