import { Router } from 'express';
import { db } from '../db';
import { TournamentCreate } from '../schemas';

const r = Router();

function parseId(idStr: string) {
    const id = Number(idStr);
    if (!Number.isInteger(id) || id <= 0) return null;
    return id;
}

// Liste
r.get('/', (_req, res) => {
    const rows = db.prepare('SELECT * FROM tournaments ORDER BY dateStart DESC').all();
    res.json(rows);
});

// Créer
r.post('/', (req, res) => {
    const parse = TournamentCreate.safeParse(req.body);
    if (!parse.success) return res.status(400).json(parse.error.format());

    const { name, dateStart, dateEnd, description } = parse.data;
    const info = db
        .prepare('INSERT INTO tournaments (name, dateStart, dateEnd, description) VALUES (?, ?, ?, ?)')
        .run(name, dateStart, dateEnd, description ?? '');
    const row = db.prepare('SELECT * FROM tournaments WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json(row);
});

// Détail
r.get('/:id', (req, res) => {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ message: 'Id invalide !' });

    const row = db.prepare('SELECT * FROM tournaments WHERE id = ?').get(id);
    if (!row) return res.status(404).json({ message: 'Tournoi non trouvé !' });
    res.json(row);
});

// Supprimer
r.delete('/:id', (req, res) => {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ message: 'Id invalide !' });

    const info = db.prepare('DELETE FROM tournaments WHERE id = ?').run(id);
    if (info.changes === 0) return res.status(404).json({ message: 'Tournoi non trouvé !' });
    res.status(204).send();
});

export default r;