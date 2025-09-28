import { z } from 'zod';

export const TournamentCreate = z.object({
    name: z.string().min(1).max(200),
    description: z.string().max(1000).optional().default(''),
    dateStart: z.string().regex(/^\d{4}-\d{2}-\d{2}/, 'format YYYY-MM-DD'),
    dateEnd:   z.string().regex(/^\d{4}-\d{2}-\d{2}/, 'format YYYY-MM-DD'),
}).refine(d => d.dateEnd >= d.dateStart, {
    path: ['dateEnd'],
    message: 'La date de fin doit être supérieur à la date de début !',
});

export const TeamCreate = z.object({
    name: z.string().min(1).max(100),
});

export const ScoreUpdate = z.object({
    scoreA: z.number().int().min(0).max(1000),
    scoreB: z.number().int().min(0).max(1000),
});