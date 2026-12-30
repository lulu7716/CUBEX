# Architecture multijoueur de CUBEX

Statut : conception validée, aucun serveur n'est encore déployé.

## Objectifs produit

- À l'ouverture, le joueur arrive dans le salon social.
- Le salon affiche une présence globale, mais les joueurs sont répartis dans des instances régionales pour garder une expérience fluide.
- Régions prévues : Europe (EU) et Asie (AS).
- Le bouton JOUER ouvre le choix de mode :
  - Solo — Survivants : 10 joueurs, chacun pour soi.
  - Équipes de 3 : 10 équipes de 3, soit 30 joueurs.
- Plusieurs parties peuvent fonctionner en parallèle.

## Architecture cible

1. **Client web** : rendu Three.js, commandes, interface et interpolation des autres joueurs.
2. **Passerelle temps réel** : WebSocket sécurisé (WSS), authentification de session et limitation de débit.
3. **Instances de salon régionales** : une instance/room gère un groupe de joueurs proches géographiquement. Un service de présence agrège uniquement les nombres par région pour l'indicateur global.
4. **Matchmaker** : recherche une place dans une partie selon le mode et la région ; crée des rooms de match distinctes du salon.
5. **Serveur autoritaire de partie** : valide les entrées, calcule l'état du match et diffuse les snapshots. Le client ne décide jamais seul d'un score, d'une élimination ou d'une récompense.
6. **Persistance minimale** : profils et progression uniquement après définition d'une politique de données adaptée. Aucun secret serveur dans le client.

Une technologie possible pour le prototype est Cloudflare Workers + Durable Objects + WebSockets. Le choix final dépendra des essais de charge, des quotas et des coûts. Aucun compte cloud, déploiement ou paiement n'est créé par cette étape.

## Contrat de messages v1

Tous les messages sont des objets JSON avec un champ `type` et une version de protocole `v: 1`.

| Sens | Type | Données |
| --- | --- | --- |
| Client → serveur | `hello` | `region` : `eu` ou `asia` |
| Serveur → client | `welcome` | `playerId`, `roomId`, `region`, `onlineApprox` |
| Client → serveur | `input` | `seq`, `moveX`, `moveZ`, `jump` |
| Serveur → client | `snapshot` | `tick`, liste des joueurs et positions validées |
| Client → serveur | `queue_join` | `mode` : `solo` ou `trio` |
| Serveur → client | `queue_status` | `queued`, `playersNeeded` |
| Serveur → client | `match_found` | `matchId`, `mode`, `teamId` éventuel |
| Client ↔ serveur | `ping` / `pong` | mesure de latence |

Le serveur doit rejeter les types inconnus, les champs hors limites, les messages trop volumineux et les cadences excessives. Les identifiants sont attribués côté serveur. Les positions reçues du client sont des intentions de déplacement, jamais des positions finales faisant autorité.

## Règles de matchmaking

- Solo : démarrer uniquement quand 10 places sont réunies.
- Trio : former 10 équipes complètes de 3 joueurs, soit 30 places.
- Priorité à la région choisie automatiquement selon la latence ; permettre un changement de région ultérieurement.
- Ne pas mélanger salon et parties : chaque partie possède son propre identifiant et son propre état.
- Prévoir un délai d'attente et une annulation de file côté serveur.

## Sécurité et protection des joueurs

- WSS uniquement en production ; validation serveur de chaque message.
- Limites de taille, de fréquence et de vitesse de déplacement.
- Ne jamais envoyer de jetons secrets ou de clés privées au navigateur.
- Pour le premier lancement, utiliser des messages prédéfinis et des émoticônes plutôt qu'un chat libre non modéré.
- Ajouter mute, signalement, filtrage et règles de conservation avant tout chat libre.
- Ne pas afficher d'adresse e-mail, de nom réel ou d'information personnelle dans le salon.
- La roue quotidienne et les récompenses restent virtuelles ; leur attribution devra être vérifiée côté serveur.

## Étapes de réalisation

1. Spécification et contrat de messages — **fait dans ce document**.
2. Créer le Worker et les rooms de salon, avec tests unitaires locaux.
3. Connecter deux navigateurs au même salon et synchroniser leurs avatars.
4. Ajouter présence régionale et reconnexion propre.
5. Construire le matchmaker Solo 10 / Trio 30.
6. Créer le serveur autoritaire de match et synchroniser les parties.
7. Tester latence, déconnexions, charge et modération avant tout déploiement public.

## Critères d'acceptation de la première version réseau

- Deux clients distincts apparaissent l'un chez l'autre dans le même salon.
- Une déconnexion retire proprement le joueur.
- Un client ne peut pas imposer son score ou téléporter son avatar.
- Les rooms sont isolées entre EU/AS et entre salon/match.
- Les tailles de message et la fréquence des entrées sont bornées.
- Les modes n'acceptent jamais une partie incomplète : 10 en Solo, 30 en Trio.
