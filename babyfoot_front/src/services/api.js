import axios from 'axios'

export const http = axios.create({
  baseURL: 'http://localhost:3000/api',
})

// Tournois API
export const listTournaments = () => http.get('/tournaments').then(r => r.data)
export const createTournament = p => http.post('/tournaments', p).then(r => r.data)
export const getTournament = id => http.get(`/tournaments/${id}`).then(r => r.data)
export const deleteTournament = id => http.delete(`/tournaments/${id}`).then(r => r.data)

// Teams API
export const listTeams = tid => http.get(`/tournaments/${tid}/teams`).then(r => r.data)
export const addTeam = (tid, p) => http.post(`/tournaments/${tid}/teams`, p).then(r => r.data)
export const delTeam = (tid, teamId) => http.delete(`/tournaments/${tid}/teams/${teamId}`).then(r => r.data)

// Matches API
export const listMatches = tid => http.get(`/tournaments/${tid}/matches`).then(r => r.data)
export const generateMatches = tid => http.post(`/tournaments/${tid}/matches/generate`).then(r => r.data)
export const updateScore = (tid, mid, p) => http.put(`/tournaments/${tid}/matches/${mid}/score`, p).then(r => r.data)
export const getStandings = tid => http.get(`/tournaments/${tid}/matches/standings`).then(r => r.data)
