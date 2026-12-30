# CUBEX — Installer le premier prototype Unity

Ce guide transforme les scripts du dépôt en une première scène testable. Il ne s'agit pas encore d'un jeu complet ni d'un multijoueur.

## 1. Créer le projet

1. Installer Unity Hub puis une version stable de Unity 6 avec le module de création Windows.
2. Créer un projet **3D (Built-In Render Pipeline)** nommé `CUBEX`.
3. Dans le projet Unity, créer les dossiers `Assets/Scripts`, `Assets/Scenes`, `Assets/Materials` et `Assets/Prefabs`.
4. Copier les fichiers C# du dépôt dans `Assets/Scripts`.

## 2. Régler les entrées clavier

Les scripts de déplacement utilisent l'ancien Input Manager de Unity : Horizontal, Vertical, Mouse X, Mouse Y et Jump.

Dans **Edit > Project Settings > Player > Active Input Handling**, choisir **Both** ou **Input Manager (Old)**, puis redémarrer l'éditeur si Unity le demande.

Commandes de base :
- ZQSD ou WASD : se déplacer (selon la configuration clavier).
- Souris : regarder autour.
- Espace : sauter.
- Clic gauche : lancer une impulsion lumineuse.
- Échap : libérer ou reprendre le curseur.

## 3. Construire une scène de test

1. Créer un sol avec un Cube aplati, par exemple position (0, -0.5, 0), échelle (24, 1, 24).
2. Ajouter quelques cubes comme obstacles et plateformes basses.
3. Créer un objet Player avec un **CharacterController**.
4. Ajouter une Camera en enfant du Player, à environ (0, 1.6, 0). Assigner cette caméra au champ Camera Pivot du contrôleur.
5. Ajouter `CubexPlayerController` au Player.
6. Ajouter `CubexToyBlaster` à la Camera et assigner le champ Aim Camera.
7. Créer un objet vide `GameManager`, ajouter `CubexRoundManager`, et éventuellement connecter deux éléments UI Text aux champs Score Text et Timer Text.
8. Créer quelques cibles en cubes colorés avec un Collider et `CubexCubeTarget`.
9. Créer un objet `Canvas` avec un petit réticule au centre de l'écran.

## 4. Ajouter les bonus

Pour chaque bonus :
1. Créer un objet visuel coloré.
2. Ajouter un Collider et cocher **Is Trigger**.
3. Ajouter `CubexBonusPickup`.
4. Choisir Speed, Shield ou Score dans l'inspecteur.
5. Vérifier que le joueur possède un CharacterController et que le bonus est placé dans son chemin.

## 5. Contrôles de qualité avant de continuer

- Le joueur ne traverse pas le sol et ne reste pas bloqué dans les obstacles.
- La caméra ne tourne pas à l'envers et le curseur se libère avec Échap.
- Une cible ne rapporte des points qu'une seule fois.
- Les bonus disparaissent après collecte.
- Le compte à rebours arrête la manche à zéro.
- La scène fonctionne sans connexion Internet.

## Limites connues de cette étape

- Cette étape est un prototype local solo.
- Le bouclier est un état de jeu simple : il ne protège pas encore d'attaques réseau.
- Les effets visuels et sons doivent être créés/importés dans Unity et assignés dans l'inspecteur.
- Le multijoueur, le matchmaking, les sauvegardes, l'interface tactile et l'export navigateur ne sont pas encore implémentés.
- Pour une version Poki, il faudra ensuite optimiser les performances et intégrer les exigences techniques et publicitaires de la plateforme.
