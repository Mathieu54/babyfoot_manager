import { Router } from 'express';
import { db } from '../db';
import { roundRobin } from '../roundRobin';
import { ScoreUpdate } from '../schemas';

const r = Router({ mergeParams: true });

// Get all matches for a tournament
r.get('/', (req, res) => {
    const rows = db
        .prepare('SELECT * FROM matches WHERE tournament_id = ? ORDER BY round, id')
        .all(Number(req.params.id));
    res.json(rows);
});

// Generate (round-robin) //TODO check the id for secure !!
r.post('/generate', (req, res) => {
    const tid = Number(req.params.id);
    const teamRows = db
        .prepare('SELECT id FROM teams WHERE tournament_id = ? ORDER BY id')
        .all(tid) as { id: number }[];
    if (teamRows.length < 2) return res.status(400).json({ message: 'Vous avez besoin d\'inscrire deux équipes pour générer des matches !' });

        //Rest le planning précédent si il y en a un
    db.prepare('DELETE FROM matches WHERE tournament_id = ?').run(tid);

    const ids = teamRows.map(t => t.id);
    const rounds = roundRobin(ids);
    const insert = db.prepare(
        'INSERT INTO matches (tournament_id, team_a_id, team_b_id, round) VALUES (?, ?, ?, ?)'
    );

    const tx = db.transaction(() => {
        for (const rr of rounds) {
            for (const [a, b] of rr.pairs) insert.run(tid, a, b, rr.round);
        }
    });
    tx();

    const all = db
        .prepare('SELECT * FROM matches WHERE tournament_id = ? ORDER BY round, id')
        .all(tid);
    res.status(201).json(all);
});

// Update the score for a matche //TODO check the matchid for secure !!
r.put('/:matchId/score', (req, res) => {
    const parse = ScoreUpdate.safeParse(req.body);
    if (!parse.success) return res.status(400).json(parse.error.format());
    const { scoreA, scoreB } = parse.data;

    const info = db
        .prepare('UPDATE matches SET score_a = ?, score_b = ? WHERE id = ? AND tournament_id = ?')
        .run(scoreA, scoreB, Number(req.params.matchId), Number(req.params.id));

    if (info.changes === 0) return res.status(404).json({ message: 'Aucun match trouvé !' });
    const row = db.prepare('SELECT * FROM matches WHERE id = ?').get(Number(req.params.matchId));
    res.json(row);
});

// Leadboard for the tournamentss
r.get('/standings', (req, res) => {
    const tid = Number(req.params.id);
    const teams = db
        .prepare('SELECT id, name FROM teams WHERE tournament_id = ?')
        .all(tid) as { id: number; name: string }[];
    const matches = db
        .prepare('SELECT * FROM matches WHERE tournament_id = ?')
        .all(tid) as any[];

    const table = new Map<
        number,
        { teamId: number; name: string; pts: number; played: number; diff: number; wins: number; draws: number; losses: number }
    >();
    for (const t of teams) {
        table.set(t.id, { teamId: t.id, name: t.name, pts: 0, played: 0, diff: 0, wins: 0, draws: 0, losses: 0 });
    }

    for (const m of matches) {
        if (m.score_a == null || m.score_b == null) continue;
        const A = table.get(m.team_a_id)!;
        const B = table.get(m.team_b_id)!;
        //Calculate points
        A.played++; B.played++;
        A.diff += (m.score_a - m.score_b);
        B.diff += (m.score_b - m.score_a);
        //Check the winner and update the points
        if (m.score_a > m.score_b) { A.pts += 3; A.wins++; B.losses++; }
        else if (m.score_a < m.score_b) { B.pts += 3; B.wins++; A.losses++; }
        else { A.pts += 1; B.pts += 1; A.draws++; B.draws++; }
    }

    const standings = [...table.values()].sort((x, y) => y.pts - x.pts || y.diff - x.diff || y.wins - x.wins || x.name.localeCompare(y.name));

    res.json(standings);
});

export default r;