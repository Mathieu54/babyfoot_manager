import express from 'express';
import cors from 'cors';
import helmet from "helmet"; //Little protection for http
import rateLimit from 'express-rate-limit';
import tournaments from './routes/tournaments';
import teams from './routes/teams';
import matches from './routes/matches';

const app = express();
app.use(cors());

app.use(helmet());

app.use(express.json({ limit: '100kb' })); //Max bodies size 100kb

app.use(rateLimit({
    windowMs: 15 * 60 * 1000, // 15 min au totql
    max: 300,                  // 300 req par ip
    standardHeaders: true,
    legacyHeaders: false,
}));

// routes
app.use('/api/tournaments', tournaments);
app.use('/api/tournaments/:id/teams', teams);
app.use('/api/tournaments/:id/matches', matches);

// status api to check if the server is up
app.get('/api/status', (_req, res) => res.json({ status: true }));

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Well done ! Api running on port: ${port}`));