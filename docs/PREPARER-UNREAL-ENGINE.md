# Préparer son PC pour CUBEX

## 1. Installer Unreal Engine
1. Demander l'aide d'un parent si une autorisation d'installation est nécessaire.
2. Installer Epic Games Launcher depuis le site officiel d'Epic Games.
3. Dans Unreal Engine, installer une version stable récente d'Unreal Engine 5.
4. Prévoir plusieurs dizaines de Go d'espace libre : le moteur et les composants peuvent être volumineux.

## 2. Créer le projet
Dans Unreal Engine :
1. Choisir Games.
2. Choisir le modèle First Person.
3. Choisir Blueprint pour commencer sans devoir programmer en C++.
4. Choisir Desktop, qualité adaptée au PC, puis créer le projet nommé CUBEX.
5. Lancer le projet et vérifier que le personnage peut se déplacer et regarder autour de lui.

## 3. Sauvegarder le projet
Le dépôt GitHub contient la documentation du projet, pas encore le projet Unreal complet.
Quand le projet local sera créé :
- conserver le dossier Config ;
- conserver Content ;
- conserver Source si le projet en possède un ;
- conserver les fichiers .uproject ;
- ne pas envoyer les dossiers temporaires Binaries, DerivedDataCache, Intermediate ou Saved.

Le fichier .gitignore du dépôt ignore déjà ces dossiers temporaires.

## 4. Première étape à valider
Avant de construire l'arène, vérifier que le projet First Person s'ouvre et fonctionne sur le PC.
