import { Router } from 'express'
import { db } from '../db'
import { TeamCreate } from '../schemas'

const r = Router({ mergeParams: true })

const MAX_TEAMS_PER_TOURNAMENT = 32

function parseId(s: string) {
    const n = Number(s)
    return Number.isInteger(n) && n > 0 ? n : null
}

function tournamentExists(tournamentId: number): boolean {
    const row = db.prepare('SELECT 1 AS ok FROM tournaments WHERE id = ?').get(tournamentId) as any
    return !!row
}

// Liste des équipes d'un tournoi
r.get('/', (req, res) => {
    const tid = parseId(req.params.id)
    if (!tid) return res.status(400).json({ message: 'Invalid tournament id' })
    if (!tournamentExists(tid)) return res.status(404).json({ message: 'Tournament not found' })

    const rows = db
        .prepare('SELECT * FROM teams WHERE tournament_id = ? ORDER BY id')
        .all(tid)
    res.json(rows)
})

// Ajouter une équipe
r.post('/', (req, res) => {
    const tid = parseId(req.params.id)
    if (!tid) return res.status(400).json({ message: 'Id tournois invalide' })
    if (!tournamentExists(tid)) return res.status(404).json({ message: 'Impossible de trouver ce tournoi !' })

    // Validation payload (zod)
    const parsed = TeamCreate.safeParse(req.body)
    if (!parsed.success) return res.status(400).json(parsed.error.format())

    // Normalisation simple côté serveur
    let name = parsed.data.name.trim().replace(/\s+/g, ' ')
    if (!name) return res.status(400).json({ message: 'Le nom de la team est obligatoire' })

    // Limite max N équipes par tournoi (c'est optionnel mais pratique pour éviter les abus en attendant)
    const { c: count } = db.prepare('SELECT COUNT(*) AS c FROM teams WHERE tournament_id = ?').get(tid) as any
    if (count >= MAX_TEAMS_PER_TOURNAMENT) {
        return res.status(400).json({ message: `Maximum ${MAX_TEAMS_PER_TOURNAMENT} équipes autorisées pour ce tournoi !!` })
    }

    try {
        const info = db
            .prepare('INSERT INTO teams (name, tournament_id) VALUES (?, ?)')
            .run(name, tid)
        const row = db.prepare('SELECT * FROM teams WHERE id = ?').get(info.lastInsertRowid)
        res.status(201).json(row)
    } catch (e: any) {
        // better-sqlite3 lève un SqliteError avec .code = 'SQLITE_CONSTRAINT_UNIQUE' sur violation d'unicité
        if (e?.code === 'SQLITE_CONSTRAINT_UNIQUE' || String(e?.message || '').includes('UNIQUE')) {
            return res.status(409).json({ message: 'Le nom de cette équipe existe déjà pour ce tournoi.' })
        }
        // Laisser remonter à ton error handler global
        throw e
    }
})

// Supprimer une équipe
r.delete('/:teamId', (req, res) => {
    const tid = parseId(req.params.id)
    const teamId = parseId(req.params.teamId)
    if (!tid || !teamId) return res.status(400).json({ message: 'Id team invalide' })
    if (!tournamentExists(tid)) return res.status(404).json({ message: 'Impossible de trouver ce tournoi !' })

    const info = db
        .prepare('DELETE FROM teams WHERE id = ? AND tournament_id = ?')
        .run(teamId, tid)

    if (info.changes === 0) {
        return res.status(404).json({ message: 'Impossible de trouver cette équipe dans ce tournoi' })
    }
    res.status(204).send()
})

export default r