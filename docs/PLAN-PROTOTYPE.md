# CUBEX — Plan du premier prototype

## Objectif
Obtenir une petite arène jouable en solo pour valider les déplacements, les tirs fictifs, les bonus et le rythme d'une manche. Le multijoueur viendra après validation du cœur du jeu.

## Direction artistique
- Univers 3D coloré, lisible et dynamique.
- Aucun sang ni détail graphique.
- Lorsqu'un joueur est éliminé, son avatar se transforme en petits cubes lumineux qui sont ramassés par un robot.
- Effets sonores légers et amusants, sans sons réalistes de blessure.

## Prototype 0.1 — ordre de réalisation
1. Créer le projet Unreal Engine 5 en First Person, avec Blueprint.
2. Construire une seule petite arène grise (sol, murs, plateformes et couvertures).
3. Ajouter le déplacement, le saut et la caméra.
4. Ajouter un blaster fictif avec projectile lumineux et impacts non graphiques.
5. Ajouter les points de vie, l'élimination en cubes et le robot ramasseur.
6. Ajouter trois bonus simples : vitesse, bouclier et recharge.
7. Ajouter une manche chronométrée, un score et un écran de fin.
8. Tester et corriger avant d'ajouter du contenu.

## Hors périmètre du premier prototype
- Matchmaking public et serveurs en ligne.
- Boutique avec paiements.
- Classement mondial.
- Plusieurs dizaines de cartes ou d'armes.

Ces éléments ne seront envisagés qu'après un prototype stable.

## Critères de réussite
- Le jeu démarre sans erreur.
- Les commandes sont compréhensibles.
- Une manche complète peut être jouée et terminée.
- Les bonus fonctionnent et sont clairement visibles.
- Les éliminations restent non graphiques.
- Le jeu est testable sans compte ni paiement.

## Sécurité et qualité
- Ne jamais intégrer de clés API, mots de passe ou secrets dans Git.
- Ne pas télécharger d'exécutables ou de ressources inconnues.
- Tester les changements dans une copie locale avant publication.
- Ne pas activer de paiements ni collecter de données personnelles dans le prototype.
