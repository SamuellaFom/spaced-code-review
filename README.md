# Revue de code espacée

Application web full-stack de planification de revues de code par **répétition espacée** (suite de Fibonacci), conçue selon les principes **SOLID**, le **DDD** et l'**Architecture Hexagonale**.

Équipe : **Samuella**, **Linerol**, **Yohan**.

---

## Règles métier

- **6 niveaux** de suivi suivant la suite de Fibonacci : **1, 2, 3, 5, 8, 13 jours**.
- **5 métriques qualité** (seuils strictement positifs `> 0`) : `TEST_COVERAGE`, `CYCLOMATIC_COMPLEXITY`, `FUNCTION_LENGTH`, `PARAMETER_COUNT`, `DUPLICATION_RATE`.
- **Écart** : `|mesure - seuil| / seuil` — mineur (`<= 20 %` : -1 niveau), majeur (`> 20 %` : retour au niveau 1), dérogation (`forceConformity`).
- **Stabilisation** : une fiche conforme au niveau 6 sort du système.
- **Sessions** : une session par jour ; les fiches non évaluées sont reproposées à la suivante.
- **Tags** : ajout et filtrage des fiches par tags personnalisés.

---

## Architecture

Le projet suit une **Architecture Hexagonale** : le domaine (`ReviewCard`, `ReviewSession`, `Level`, `Deviation`…) est en TypeScript pur sans dépendance externe, isolé de l'infrastructure par des ports et adaptateurs.

![Vue d'ensemble](docs/architecture/1-vue-ensemble.png)

Pour le détail complet (modèle du domaine, séquence de revue, design utilisateurs/notifications, responsabilités par brique et justifications des choix), consultez le **[README d'architecture](docs/architecture/README.md)** (et le fichier source `docs/architecture/architecture.drawio`).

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
