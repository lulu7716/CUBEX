# CUBEX — Lancer le premier prototype Unity

Ce dépôt contient maintenant les scripts du prototype et un générateur de scène. Le prototype est local/solo : ce n'est pas encore le jeu multijoueur ni la version Poki.

## 1. Créer le projet Unity

1. Installer Unity Hub et une version stable de Unity 6.
2. Créer un projet **3D (Built-In Render Pipeline)** nommé `CUBEX`.
3. Dans le projet, créer les dossiers `Assets/Scripts` et `Assets/Editor`.
4. Depuis GitHub, copier les cinq fichiers C# du dossier `Assets/Scripts` dans le même dossier de ton projet Unity.
5. Copier `Assets/Editor/CubexSceneBuilder.cs` dans le dossier `Assets/Editor` du projet.

## 2. Régler les commandes

Les scripts de déplacement utilisent l'ancien Input Manager de Unity. Dans **Edit > Project Settings > Player > Active Input Handling**, choisir **Both** ou **Input Manager (Old)**. Redémarrer Unity si demandé.

## 3. Générer l'arène automatiquement

1. Attendre la fin de l'importation des scripts dans Unity.
2. Dans la barre de menus, ouvrir **CUBEX > Build Prototype Scene**.
3. Confirmer la création de la scène.
4. Ouvrir `Assets/Scenes/CUBEX_Prototype.unity` si elle ne s'ouvre pas automatiquement.
5. Appuyer sur **Play**.

Le générateur construit une arène grise/bleue avec murs, obstacles, plateforme centrale, joueur, caméra, cibles cubiques, bonus, lumière et HUD.

## 4. Commandes du prototype

- ZQSD ou WASD : se déplacer (selon la configuration clavier).
- Souris : regarder autour.
- Espace : sauter.
- Clic gauche : lancer une impulsion lumineuse sur les cibles.
- Échap : libérer ou reprendre le curseur.

## 5. Vérifications

- Le joueur apparaît à l'intérieur de l'arène.
- Le joueur se déplace sans traverser le sol.
- Le réticule reste au centre de l'écran.
- Les cibles disparaissent et augmentent le score une seule fois.
- Les bonus disparaissent lorsqu'ils sont ramassés.
- Le chronomètre termine la manche.

## Limites connues

- Prototype solo local, sans réseau ni matchmaking.
- Les effets visuels sont volontairement simples et peuvent être améliorés.
- Le bonus bouclier est actuellement un état de jeu simple, sans mécanique défensive complète.
- Les scripts utilisent l'ancien Input Manager ; le projet doit être configuré comme indiqué.
- Il faut ouvrir le projet et tester dans Unity : un commit GitHub ne compile pas le jeu à lui seul.
- Le multijoueur, les commandes tactiles, les sauvegardes, l'optimisation Web et l'intégration Poki restent à développer.
