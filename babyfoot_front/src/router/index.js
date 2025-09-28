import { createRouter, createWebHistory } from 'vue-router'
import Login from '@/pages/Login.vue'
import Tournaments from '@/pages/Tournaments.vue'
import TournamentsDetails from '@/pages/TournamentsDetails.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'login', component: Login, meta: { requiresAuth: false, title: 'Connexion' } },
    { path: '/tournaments', name: 'tournaments', component: Tournaments, props: true, meta: { requiresAuth: true, title: 'Listes des tournois' } },
    { path: '/tournament/:id', name: 'tournament-details', component: TournamentsDetails, props: true, meta: { requiresAuth: true, title: 'Détailles du tournoi' } },
  ],
})

router.onError((err, to) => {
  if (err?.message?.includes?.('Failed to fetch dynamically imported module')) {
    if (localStorage.getItem('vuetify:dynamic-reload')) {
      console.error('Dynamic import error, reloading page did not fix it', err)
    } else {
      console.log('Reloading page to fix dynamic import error')
      localStorage.setItem('vuetify:dynamic-reload', 'true')
      location.assign(to.fullPath)
    }
  } else {
    console.error(err)
  }
})

router.isReady().then(() => {
  localStorage.removeItem('vuetify:dynamic-reload')
})

export default router
