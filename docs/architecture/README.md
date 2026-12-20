# Architecture : Revue de code espacée

Les schémas sont dans `architecture.drawio` (4 pages, modifiable sur draw.io). Chaque page est aussi exportée en PNG ci-dessous.

### 1. Vue d'ensemble
Front et back, découpage hexagonal, ports et adaptateurs, lien HTTP entre les deux.

![Vue d'ensemble](1-vue-ensemble.png)

### 2. Modèle du domaine
Entités, value objects, services et ports du back ; modèle du front.

![Modèle du domaine](2-modele-domaine.png)

### 3. Séquence : revue d'une fiche
`PATCH /cards/{id}/review`, du clic jusqu'à la sauvegarde.

![Séquence de revue](3-sequence-revue.png)

### 4. Utilisateurs et notifications
Design seul : authentification et notification à l'heure choisie.

![Utilisateurs et notifications](4-utilisateurs-notifications.png)

Code couleur : rouge = adaptateur, bleu = port, jaune = cas d'usage, vert = domaine. En pointillés : design seul (hors périmètre du MVP).

## Pourquoi l'architecture hexagonale

Le sujet impose des règles métier précises (niveaux, délais 1-2-3-5-8-13, écart mineur ou majeur, dérogation, une session par jour). On veut pouvoir les tester sans serveur ni base de données. L'hexagonal le permet :

- **Le domaine ne dépend de rien.** `ReviewCard`, `ReviewSession`, `Level`, `Deviation`… sont du TypeScript pur. Ils n'importent ni Express, ni React, ni les types générés du Swagger.
- **Les dépendances vont vers le cœur.** Les contrôleurs appellent les cas d'usage, les cas d'usage appellent le domaine et les ports. Jamais l'inverse.
- **Les ports isolent l'extérieur.** Les cas d'usage parlent à `ReviewCardRepository` ou `ClockPort`, pas à une implémentation. On branche `InMemoryReviewCardRepository` pour le MVP, une vraie base ensuite, sans toucher au métier.

## Responsabilités par brique (back)

| Brique | Rôle |
|---|---|
| Contrôleurs Express | Lire la requête HTTP, appeler un cas d'usage, renvoyer la réponse. Aucune règle métier. |
| `CardMapper` | Traduire entre les DTO du Swagger et les objets du domaine. |
| `errorHandler` | Traduire les erreurs du domaine en codes HTTP (400, 404, 409). |
| Cas d'usage | Orchestrer une action : charger, appeler le domaine, sauvegarder. |
| Entités | `ReviewCard` porte le niveau et la revue ; `ReviewSession` porte les fiches proposées, revues et en attente. |
| Value objects | Immuables, validés à la création (`Threshold > 0`, `CalendarDate` au format `YYYY-MM-DD`). |
| `ReviewSchedulingPolicy` | Décider si une fiche est due à une date. |
| Ports | Contrats vers l'extérieur : persistance, date du jour, utilisateur courant, notifications. |
| Adaptateurs de sortie | Implémentations concrètes des ports (`InMemory*`, `SystemClock`). |

## Choix justifiés

- **`ReviewSchedulingPolicy` est une interface.** Le calendrier fixe (`FixedCalendarSchedulingPolicy`) en est l'implémentation actuelle. Le bonus « date de dernière revue » (`LastReviewSchedulingPolicy`, ticket #20) est prévu comme une seconde implémentation, non encore réalisée : on pourra l'ajouter sans modifier `ReviewSession` (principe ouvert/fermé).
- **`ClockPort` pour la date du jour.** Une règle qui dépend de « aujourd'hui » ne se teste pas avec la vraie horloge. En test on injecte une date fixe ; en production, `SystemClock`.
- **Value objects immuables.** `Level.promote()` renvoie un nouveau niveau, `ReviewSession.recordReview()` renvoie une nouvelle session. Pas d'état partagé modifié par erreur.
- **Le front ne calcule pas la conformité.** Il affiche ce que renvoie le back. La règle métier existe à un seul endroit.
- **Le front a aussi ses couches.** Les pages appellent un port `ReviewApiPort` ; `SwaggerApiClient` l'implémente avec `fetch`. On peut tester les pages avec un faux client.
- **Jour 1 du calendrier fixe = démarrage du serveur.** `FixedCalendarSchedulingPolicy` compte les jours depuis la date donnée par `ClockPort` au démarrage. Les données étant en mémoire, elles repartent aussi de zéro à chaque redémarrage : les deux restent cohérents.
- **Le contrat `docs/swagger.yaml` relie front et back.** Les types du front en sont générés : un changement d'API casse la compilation au lieu de casser en production.

## Utilisateurs et notifications (design seul)

- Chaque fiche reçoit l'`ownerId` de l'utilisateur courant, fourni par `CurrentUserPort`. Dans le MVP, sans authentification, l'adaptateur `DefaultCurrentUser` renvoie un utilisateur par défaut. Avec l'authentification, un adaptateur JWT le remplacera et les cas d'usage filtreront les fiches sur cet `ownerId`, sans changement dans le domaine.
- Un planificateur déclenche `NotifyDueReviews` à l'heure choisie par l'utilisateur. Ce cas d'usage réutilise `ReviewSchedulingPolicy` pour savoir si des fiches sont dues, puis passe par `NotificationPort`. L'adaptateur (email, push…) peut changer sans toucher au métier.