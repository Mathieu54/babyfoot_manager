import Database from 'better-sqlite3';
import path from 'node:path';
import fs from 'node:fs';

const DB_PATH = process.env.DB_PATH || path.join(process.cwd(), 'babyfoot.db');
const firstTime = !fs.existsSync(DB_PATH);
export const db = new Database(DB_PATH);
db.pragma('foreign_keys = ON');

if (firstTime) {
    db.exec(`
    CREATE TABLE tournaments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      dateStart DATETIME NOT NULL,
      dateEnd DATETIME NOT NULL,
      description TEXT DEFAULT ''
    );

    CREATE TABLE teams (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      tournament_id INTEGER NOT NULL,
      UNIQUE(name, tournament_id),
      FOREIGN KEY (tournament_id) REFERENCES tournaments(id) ON DELETE CASCADE
    );

    CREATE TABLE matches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tournament_id INTEGER NOT NULL,
      team_a_id INTEGER NOT NULL,
      team_b_id INTEGER NOT NULL,
      round INTEGER NOT NULL,
      score_a INTEGER DEFAULT NULL,
      score_b INTEGER DEFAULT NULL,
      UNIQUE(tournament_id, team_a_id, team_b_id),
      FOREIGN KEY (tournament_id) REFERENCES tournaments(id) ON DELETE CASCADE,
      FOREIGN KEY (team_a_id) REFERENCES teams(id) ON DELETE CASCADE,
      FOREIGN KEY (team_b_id) REFERENCES teams(id) ON DELETE CASCADE
    );
  `);
}