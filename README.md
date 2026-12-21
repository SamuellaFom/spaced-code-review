# Revue de code espacée

Application web full-stack de planification de revues de code par **répétition espacée** (suite de Fibonacci), conçue selon les principes **SOLID**, le **DDD** et l'**Architecture Hexagonale**.

Équipe : **Samuella**, **Linerol**, **Johan**.

---

## Règles métier

- **6 niveaux** de suivi suivant la suite de Fibonacci : **1, 2, 3, 5, 8, 13 jours**.
- **5 métriques qualité** (seuils strictement positifs `> 0`) : `TEST_COVERAGE`, `CYCLOMATIC_COMPLEXITY`, `FUNCTION_LENGTH`, `PARAMETER_COUNT`, `DUPLICATION_RATE`.
- **Écart** : `|mesure - seuil| / seuil` — mineur (`<= 20 %` : -1 niveau), majeur (`> 20 %` : retour au niveau 1), dérogation (`forceConformity`).
- **Stabilisation** : une fiche conforme au niveau 6 sort du système.
- **Sessions** : une session par jour ; les fiches non évaluées sont reproposées à la suivante.
- **Calendrier fixe** : le jour 1 est la date de démarrage du serveur. Une fiche est proposée les jours multiples du délai de son niveau. **3 fiches de démo** sont chargées au démarrage.
- **Tags** : ajout et filtrage des fiches par tags personnalisés.

---

## Architecture

Le projet suit une **Architecture Hexagonale** : le domaine (`ReviewCard`, `ReviewSession`, `Level`, `Deviation`…) est en TypeScript pur sans dépendance externe, isolé de l'infrastructure par des ports et adaptateurs.

![Vue d'ensemble](docs/architecture/1-vue-ensemble.png)

Pour le détail complet (modèle du domaine, séquence de revue, design utilisateurs/notifications, responsabilités par brique et justifications des choix), consultez le **[README d'architecture](docs/architecture/README.md)** (et le fichier source `docs/architecture/architecture.drawio`).

### Architecture du frontend

Le frontend découple également la logique applicative de l'API HTTP afin de faciliter les tests et la connexion à un autre backend :

- **Port `ReviewApiPort`** : interface utilisée par les pages et composants React (`TagFilter`, `CardForm`, `CardTable`, `CardsPage`, `ReviewSessionPage`, `CardReviewItem`) — aucun appel `fetch` direct dans l'UI.
- **Adaptateur `SwaggerApiClient`** : implémentation HTTP de `ReviewApiPort` basée sur le contrat `docs/swagger.yaml`.
- **Test de contrat des modèles** : les modèles du frontend sont alignés sur le contrat Swagger et vérifiés par les tests afin de garantir qu'un changement d'API ou un autre backend conforme au contrat fonctionne sans erreur.

---

## Prérequis

- **Node.js 22**
- **npm 10 ou plus**
- **Docker et Docker Compose** (optionnel)

---

## Structure du dépôt

```text
.
├── backend/                  # API REST Express + TypeScript (port 8080)
│   ├── src/
│   │   ├── domain/
│   │   ├── application/
│   │   └── infrastructure/
│   └── tests/                # Tests unitaires, cas d'usage et intégration (Supertest)
├── frontend/                 # Application React + TypeScript + Vite (port 5173)
│   ├── src/
│   │   ├── domain/
│   │   ├── application/
│   │   └── infrastructure/
│   └── tests/                # Tests unitaires, composants (RTL) et intégration
├── e2e/                      # Test end-to-end Playwright + Gherkin (playwright-bdd)
├── docs/                     # Schémas d'architecture (draw.io, PNG), README d'archi et swagger.yaml
└── docker-compose.yml        # Orchestration Docker (back + front)
```

---

## Lancement avec Docker

Depuis la racine du dépôt :

```bash
docker compose up --build
```

- **Frontend** : [http://localhost:5173](http://localhost:5173)
- **Backend** : [http://localhost:8080](http://localhost:8080)

Arrêter et supprimer les conteneurs :

```bash
docker compose down
```

---

## Lancement en local

### 1. Installation

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Démarrage

Ouvrir deux terminaux depuis la racine du dépôt :

**Terminal 1 — Backend (`http://localhost:8080`)**
```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend (`http://localhost:5173`)**
```bash
cd frontend
npm run dev
```

---

## Configuration pour les tests croisés

L'API respecte strictement le contrat Swagger (`docs/swagger.yaml`).

### Connecter le frontend à un autre backend

```bash
cd frontend
VITE_API_URL=http://localhost:4010 npm run dev
```

Ou via un fichier `frontend/.env.local` (redémarrer `npm run dev` après modification) :

```env
VITE_API_URL=http://localhost:4010
```

### Changer le port du backend

Le backend écoute par défaut sur le port `8080` :

```bash
cd backend
PORT=3000 npm run dev
```

> **Important :** pensez à lancer aussi le frontend avec `VITE_API_URL=http://localhost:3000`, sinon il continuera d'appeler le port `8080`.

```bash
cd frontend
VITE_API_URL=http://localhost:3000 npm run dev
```

---

## Exécution des tests et calcul de la couverture

### Backend

```bash
cd backend
npm test
npm run test:cov
```

### Frontend

```bash
cd frontend
npm test
npm run test:cov
npm run build
```

### Test end-to-end (Playwright + Gherkin)

Le scénario `e2e/features/promotion-fiche-conforme.feature` est écrit en Gherkin (français) et exécuté par Playwright via [playwright-bdd](https://vitalets.github.io/playwright-bdd/). Il pilote le vrai frontend branché sur le vrai backend : création d'une fiche, démarrage de la session du jour, saisie de la mesure, validation de la revue, puis vérification du niveau dans le tableau des fiches. Les étapes sont implémentées dans `e2e/steps/` et sélectionnent les éléments par leur libellé visible (aucun enregistrement de clics).

**Installation** (une seule fois, après l'installation du backend et du frontend) :

```bash
cd e2e
npm install
npx playwright install chromium
```

**Lancement** :

```bash
cd e2e
npm test
```

Par défaut, Playwright démarre lui-même un backend neuf sur le port `8180` et un frontend sur le port `5273` (branché sur ce backend), puis les arrête à la fin. Le test ne touche donc pas à l'application que vous faites tourner sur `8080` / `5173` et peut être relancé autant de fois que nécessaire.

Pour exécuter le test contre une application déjà démarrée en local (`npm run dev` dans `backend/` et `frontend/`) :

```bash
cd e2e
E2E_BASE_URL=http://localhost:5173 npm test
```

> **Important :** le backend garde ses données en mémoire et n'accepte qu'une session par jour. Redémarrez-le avant chaque lancement dans ce mode, sinon le démarrage de la session échoue (`409`).

Autres commandes : `npm run test:headed` (navigateur visible), `npm run report` (rapport HTML, avec la trace en cas d'échec).

---

## Conformité au contrat Swagger

Le front et le back doivent respecter `docs/swagger.yaml` à la lettre : le front sera branché sur le back de l'examinateur, et inversement.

### Backend : valider les réponses dans les tests
Le helper `expectToMatchSwagger` (`backend/tests/support/swaggerContract.ts`) vérifie qu'une réponse Supertest respecte le Swagger. Il contrôle que la route existe, que le code HTTP est documenté, que la réponse est en JSON quand le contrat l'attend, et que le corps correspond au schéma (champs obligatoires, enums, `uuid`, `date`…).

```ts
import { expectToMatchSwagger } from '../support/swaggerContract';

const response = await request(app).post('/cards').send(card);

expect(response.status).toBe(201);
expectToMatchSwagger(response);
```

### Frontend : développer contre un faux back (Prism)
```bash
# Terminal 1 : faux back Prism sur http://localhost:8080 (arrêter le vrai back avant, même port)
cd frontend
npm run mock:api

# Terminal 2 : le front, qui appelle déjà le 8080 par défaut
cd frontend
npm run dev
```
Prism répond avec les exemples du Swagger et renvoie un `400` si la requête ne respecte pas le contrat. Pour tester un cas d'erreur, il suffit d'ajouter l'en-tête `Prefer: code=404` (ou `409`, `400`) à la requête.

---

## Bonus

- **Bonus 1** : planification depuis la date de dernière revue (2, 3, 5, 8, 13 jours réels entre deux revues), sur la branche [`bonus-1`](../../tree/bonus-1). Voir la section « Bonus 1 » du README de cette branche.
- **Bonus 2** : test end-to-end Playwright + Gherkin « une fiche conforme passe au niveau supérieur », dans `e2e/`. Voir [Test end-to-end](#test-end-to-end-playwright--gherkin).