# Babyfoot API (Node.js + Express + SQLite)

API REST pour gérer des **tournois de baby-foot** : tournois, équipes, génération automatique des matchs (round-robin), saisie des scores et classement.

## ⚙️ Stack
- **Node.js** 18+ (Je recommande la version 20)
- **Express** 4/5
- **SQLite** via `better-sqlite3` (pour la bdd pour la rapidité de la mise en place)
- **Zod** (validation pour les schemas)
- TypeScript (compilé ou via ts-node-dev)
- **CommonJS** (pas ESM) pour éviter les soucis d’import :)

## 🚀 Lancement

### 1) Installer
```bash
npm install
```

### 2) Développement (hot reload)
```bash
npm run dev
```
- Démarre sur `http://localhost:3000`
- DBSQLite créée automatiquement : `babyfoot.db` à la racine mais ici j'ai laissé sur le github des données de test.

### 3) Build & prod
```bash
npm run build
npm start
```

## 📘 Endpoints

Base URL : `http://localhost:3000/api`

### Status
- `GET /status` → `{ status: true }`

### Tournois
- `GET /tournaments` — Liste des tournois
- `POST /tournaments` — Créer un tournoi
  ```json
  { "name": "Open du vendredi", "dateStart": "2025-09-23", "dateEnd": "2025-09-30", "description": "Babyfoot !" }
  ```
- `GET /tournaments/:id` — Détail d'un tournoi
- `DELETE /tournaments/:id` — Supprimer un tournoi

### Équipes (par tournoi)
- `GET /tournaments/:id/teams` — Liste des équipes d'un tournoi
- `POST /tournaments/:id/teams` — Ajouter une équipe dans un tournoi
  ```json
  { "name": "Les Bleus !" }
  ```
- `DELETE /tournaments/:id/teams/:teamId` — Supprimer une équipe d'un tournoi

### Matchs (par tournoi)
- `GET /tournaments/:id/matches` — Liste des matchs d'un tournoi
- `POST /tournaments/:id/matches/generate` — Permet de générer les matchs automatiquement ! (Reset les matchs existants)
- `PUT /tournaments/:id/matches/:matchId/score` — Saisir le score d’un match
  ```json
  { "scoreA": 5, "scoreB": 3 }
  ```
- `GET /tournaments/:id/matches/standings` — Classement d'un tournoi (pts, diff, etc...)

## 🔒 Auth / Admin
Non requis par le sujet. Pour de futurs besoins :
- Ajouter un middleware basique (ex: `Authorization: Bearer <secret>`) si besoin pour autoriser seulement des routes à l'admin.

## 🧱 Roadmap (bonus possibles)
- Tests unitaires (Vitest) sur la fonction `roundRobin` et aussi les routes
- Pagination / recherche sur les tournois ?
- Rate limiting / CORS whitelist à mettre en place pour éviter les attaques DDOS

---

**Auteur** : Mathieu HARMANT
