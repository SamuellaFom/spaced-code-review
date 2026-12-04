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
