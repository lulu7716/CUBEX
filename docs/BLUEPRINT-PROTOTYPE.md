# CUBEX — Liste de contrôle Blueprint (prototype)

Ce document sert de guide dans Unreal Engine 5. Les noms de classes et menus peuvent légèrement varier selon la version du moteur.

## Étape A — Personnage
À partir du modèle First Person :
- conserver le contrôleur de caméra ;
- vérifier marche, saut et rotation ;
- régler les touches de base ;
- tester le déplacement sur un sol plat avant d'ajouter des obstacles.

Commandes clavier de départ :
- ZQSD ou WASD : déplacement (selon la configuration clavier) ;
- souris : regarder autour de soi ;
- Espace : sauter ;
- clic gauche : tirer ;
- E : interaction, à ajouter plus tard.

## Étape B — Blaster fictif
Créer un Blueprint d'acteur pour le projectile :
- forme sphérique ou capsule lumineuse ;
- collision simple ;
- vitesse de déplacement réglable ;
- durée de vie courte ;
- effet visuel doux à l'impact ;
- aucun effet réaliste ou graphique.

Créer ensuite l'action de tir dans le Blueprint du personnage :
1. détecter l'appui sur la commande de tir ;
2. créer le projectile devant la caméra ;
3. lui donner sa direction ;
4. limiter la cadence de tir ;
5. vérifier que le projectile ne traverse pas les murs.

## Étape C — Bonus
Créer un Blueprint parent de bonus avec :
- une représentation visuelle ;
- une zone de chevauchement ;
- un type de bonus ;
- une durée d'effet ;
- une disparition temporaire après collecte.

Commencer par un seul bonus de vitesse, puis dupliquer le système pour les autres.

## Étape D — Manche
Prévoir un gestionnaire de manche qui :
- lance un compte à rebours ;
- démarre la manche ;
- suit le score ;
- termine la manche lorsque le temps est écoulé ;
- affiche un écran de résultat.

## Validation
Ne passer à l'étape suivante que lorsque l'étape actuelle fonctionne dans une partie de test.
