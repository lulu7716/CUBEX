# Préparer Unity pour CUBEX

## Avant de commencer
CUBEX vise d'abord une version jouable dans un navigateur. Le projet utilise Unity 6 et le pipeline Universal Render Pipeline (URP), avec un style 3D coloré et des effets légers pour préserver les performances Web.

## Installation
1. Installer Unity Hub depuis le site officiel de Unity.
2. Dans Unity Hub, installer une version stable de Unity 6.
3. Ajouter le module **Web Build Support** à cette installation.
4. Ajouter le support Windows Build Support si une version PC de test est souhaitée.
5. Créer un projet **Universal 3D** (URP) nommé CUBEX.

## Première vérification
1. Ouvrir le projet.
2. Créer ou ouvrir une scène vide.
3. Dans File > Build Profiles, sélectionner Web.
4. Basculer la plateforme sur Web.
5. Construire et lancer un build de test.
6. Vérifier le chargement dans un navigateur de bureau pris en charge.

## Organisation GitHub
Conserver les fichiers du projet Unity nécessaires à sa reconstruction, notamment :
- `Assets/`
- `Packages/`
- `ProjectSettings/`
- le fichier `.sln` peut être régénéré et n'est pas obligatoire.

Ne pas versionner les dossiers générés :
- `Library/`
- `Temp/`
- `Obj/`
- `Build/`
- `Builds/`
- `Logs/`
- `UserSettings/`

Le dépôt contient déjà un fichier .gitignore à vérifier avant le premier envoi du projet complet. Ne jamais envoyer de mots de passe, clés privées, jetons ou données personnelles.

## Attention au Web
Un build Web Unity n'est pas identique à une application Windows. Le navigateur impose des limites de mémoire, de performances, de fichiers et de threads. Il faut donc tester tôt le build Web, et non attendre la fin du projet.

## Liens officiels
- Unity Hub : https://unity.com/download
- Guide Unity Web : https://learn.unity.com/tutorial/getting-started-with-unity-web?version=6.0
- Guide Poki SDK Unity : https://developers.poki.com/guide/sdk-unity
- Poki Inspector : https://developers.poki.com/guide/inspector
