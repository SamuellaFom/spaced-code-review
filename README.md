# Revue de Code Espacée

Application web (React / TypeScript) et API REST (Express / TypeScript) de planification de revues de code ciblées selon le principe de répétition espacée (suite de Fibonacci sur 6 niveaux), conçue selon les principes **SOLID**, **DDD** et l'**Architecture Hexagonale**.

## Prérequis

* Node.js >= 20
* npm >= 10
* Docker & Docker Compose (optionnel)

## Installation

### Backend
```bash
cd backend
npm install
npm run generate:types
```

### Frontend
```bash
cd frontend
npm install
npm run generate:types
```

## Démarrage de l'application

### Backend (port 8080)
```bash
cd backend
npm run dev
```

### Frontend (port 5173)
```bash
cd frontend
npm run dev
```
*(Pour connecter le front à un autre serveur back, définir la variable d'environnement `VITE_API_URL`.)*

## Exécution des tests et couverture

### Backend
```bash
cd backend
npm test          # Lance les tests
npm run test:cov  # Lance les tests avec calcul de la couverture
```

### Frontend
```bash
cd frontend
npm test          # Lance les tests
npm run test:cov  # Lance les tests avec calcul de la couverture
```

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
cd frontend
npm run mock:api  # Faux back généré depuis le Swagger sur http://localhost:8080
npm run dev       # Dans un autre terminal
```
Prism répond avec les exemples du Swagger et renvoie un `400` si la requête ne respecte pas le contrat. Pour tester un cas d'erreur, il suffit d'ajouter l'en-tête `Prefer: code=404` (ou `409`, `400`) à la requête.
