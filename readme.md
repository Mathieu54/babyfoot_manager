# Babyfoot Manager 🎱⚽

Application complète pour gérer des **tournois de babyfoot** :
- **Frontend** (Vue 3 + Vuetify) pour l’interface utilisateur
- **Backend API** (Node.js + Express + SQLite) pour la gestion des données

---

## 📂 Structure
```
/babyfoot_front   → Vue 3 + Vite + Vuetify
/babyfoot_api    → Node.js + Express + SQLite
```

---

## 🧰 Stack

### Frontend
- **Vue 3** + **Vite**
- **Vuetify 3** (UI)
- **Vue Router 4**
- **Axios** (HTTP)
- (Optionnel) **Pinia**

### Backend
- **Node.js** 18+ (recommandé v20)
- **Express** 4/5
- **SQLite** via `better-sqlite3`
- **Zod** (validation)
- **TypeScript** (ts-node-dev en dev)
- **CommonJS**

---

## 🚀 Démarrage

### 1) Cloner le repo
```bash
git clone <repo>
```

### 2) Backend
```bash
cd babyfoot_api
npm install
npm run dev      # démarre sur http://localhost:3000
```
- Base de données SQLite créée automatiquement (`babyfoot.db` à la racine)

#### Build & prod backend
```bash
npm run build
npm start
```

### 3) Frontend
```bash
cd ../babyfoot_front
npm install
npm run dev      # démarre sur http://localhost:8000
```
#### Build & preview frontend
```bash
npm run build
npm run preview
```

---

## 📘 Endpoints Backend

Base URL : `http://localhost:3000/api`

### Status
- `GET /status` → `{ status: true }`

### Tournois
- `GET /tournaments`
- `POST /tournaments`
- `GET /tournaments/:id`
- `DELETE /tournaments/:id`

### Équipes
- `GET /tournaments/:id/teams`
- `POST /tournaments/:id/teams`
- `DELETE /tournaments/:id/teams/:teamId`

### Matchs
- `GET /tournaments/:id/matches`
- `POST /tournaments/:id/matches/generate`
- `PUT /tournaments/:id/matches/:matchId/score`
- `GET /tournaments/:id/matches/standings`

---

## 🧱 Roadmap
- Tests unitaires (Vitest) sur `roundRobin` et routes
- Pagination / recherche
- Rate limiting / CORS whitelist

---

**Auteur** : Mathieu HARMANT
