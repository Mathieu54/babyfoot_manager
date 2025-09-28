<template>
  <v-container fluid>
    <v-row align="center" class="mb-2">
      <v-col cols="12" sm="6">
        <v-btn
          class="text-indigo-darken-2 font-weight-bold"
          color="amber-darken-2"
          prepend-icon="mdi-arrow-left"
          :to="{ name: 'tournaments' }"
        >
          Retour
        </v-btn>
      </v-col>
    </v-row>

    <v-sheet class="pa-4 mb-4 rounded-lg elevation-1">
      <div class="d-flex align-center justify-space-between flex-wrap">
        <div>
          <h2 class="text-h5 mb-1">{{ tournament?.name || 'Tournoi' }}</h2>
          <div class="text-medium-emphasis">
            <v-chip color="blue-grey-darken-3" variant="elevated">Début le {{ tournament?.dateStart }}</v-chip>
            <v-chip class="ml-2" color="blue-grey-darken-3" variant="elevated">Fin le {{ tournament?.dateEnd }}</v-chip> - {{ tournament?.description }}
          </div>
        </div>
        <div class="d-flex ga-2 mt-3 mt-sm-0">
          <v-btn color="primary" :disabled="teams.length < 2" prepend-icon="mdi-robot" @click="onGenerate">
            Générer les matchs
          </v-btn>
          <v-btn prepend-icon="mdi-refresh" variant="tonal" @click="refreshAll">Rafraîchir</v-btn>
        </div>
      </div>
    </v-sheet>

    <div class="rounded mb-4" style="border: 3px solid white">
      <v-tabs v-model="tab" class="ma-0 font-weight-bold text-indigo-darken-2 bg-amber-darken-2" color="deep-purple-accent-4">
        <v-tab prepend-icon="mdi-account-group" value="teams">Équipes</v-tab>
        <v-tab prepend-icon="mdi-soccer-field" value="matches">Matchs</v-tab>
        <v-tab prepend-icon="mdi-trophy" value="standings">Classement</v-tab>
      </v-tabs>
    </div>

    <v-window v-model="tab">
      <!-- ÉQUIPES -->
      <v-window-item value="teams">
        <v-row>
          <v-col cols="12" md="6">
            <v-card>
              <v-card-title>Inscrivez le nom de votre équipe :</v-card-title>
              <v-card-text>
                <v-form ref="teamFormRef" validate-on="submit" @submit.prevent="onAddTeam">
                  <v-text-field
                    v-model="teamName"
                    label="Nom de l'équipe"
                    required
                    :rules="[rules.required, rules.maxTeam]"
                  />
                  <v-btn class="text-indigo-darken-2 font-weight-bold" color="amber-darken-2" :loading="savingTeam" type="submit">Ajouter</v-btn>
                </v-form>
              </v-card-text>
            </v-card>
          </v-col>

          <v-col cols="12" md="6">
            <v-card>
              <v-card-title>Équipes ({{ teams.length }})</v-card-title>
              <v-list lines="one">
                <v-list-item v-for="t in teams" :key="t.id">
                  <v-list-item-title>{{ t.name }}</v-list-item-title>
                  <template #append>
                    <v-btn color="red" icon="mdi-delete" @click="askDeleteTeam(t)" />
                  </template>
                </v-list-item>
                <v-list-item v-if="teams.length === 0">
                  <v-list-item-title class="text-medium-emphasis">Aucune équipe.</v-list-item-title>
                </v-list-item>
              </v-list>
            </v-card>
          </v-col>
        </v-row>
      </v-window-item>

      <!-- MATCHS -->
      <v-window-item value="matches">
        <v-card>
          <v-card-title>Matchs</v-card-title>
          <v-data-table :headers="matchHeaders" item-key="id" :items="matches" :loading="loadingMatches">
            <template #item.teams="{ item }">
              {{ teamNameById(item.team_a_id) }} — {{ teamNameById(item.team_b_id) }}
            </template>
            <template #item.score="{ item }">
              <div class="d-flex align-center ga-2">
                <v-text-field
                  v-model.number="item.score_a"
                  density="comfortable"
                  :error="!isScoreValid(item.score_a)"
                  hide-details
                  min="0"
                  step="1"
                  style="max-width:150px; min-width:100px"
                  type="number"
                />
                <span>-</span>
                <v-text-field
                  v-model.number="item.score_b"
                  density="compact"
                  :error="!isScoreValid(item.score_b)"
                  hide-details
                  min="0"
                  step="1"
                  style="max-width:150px; min-width:100px"
                  type="number"
                />
                <v-btn
                  class="text-indigo-darken-2 font-weight-bold"
                  color="amber-darken-2"
                  :disabled="!isScoreValid(item.score_a) || !isScoreValid(item.score_b)"
                  size="small"
                  @click="saveScore(item)"
                >Valider</v-btn>
              </div>
            </template>
            <template #no-data>
              <v-empty-state
                icon="mdi-emoticon-sad-outline"
                text="Ajoutez des équipes puis cliquez sur 'Générer les matchs'"
                title="Wooops aucun match pour le moment !"
              />
            </template>
          </v-data-table>
        </v-card>
      </v-window-item>

      <!-- CLASSEMENT -->
      <v-window-item value="standings">
        <v-card>
          <v-card-title>Classement</v-card-title>
          <v-data-table :headers="standHeaders" item-key="teamId" :items="standings" :loading="loadingStandings">
            <template #no-data>
              <v-empty-state
                icon="mdi-emoticon-sad-outline"
                text="Générer les matchs puis renseigner les scores !"
                title="Wooops aucun classement pour le moment !"
              />
            </template>
          </v-data-table>
        </v-card>
      </v-window-item>
    </v-window>

    <!--Dialog confirm delete team //refactor to add components-->
    <v-dialog v-model="openDeleteTeam" max-width="420">
      <v-card>
        <v-card-title class="text-h6">Supprimer l’équipe ?</v-card-title>
        <v-card-text>
          <div>
            “{{ teamToDelete?.name }}” sera définitivement retirée du tournoi.
          </div>
        </v-card-text>
        <div class="d-flex mb-4 mr-6">
          <v-spacer />
          <v-btn variant="text" @click="openDeleteTeam = false">Annuler</v-btn>
          <v-btn class="ml-2" color="red" :loading="deletingTeamLoading" @click="confirmDeleteTeam">
            Supprimer
          </v-btn>
        </div>
      </v-card>
    </v-dialog>

    <!-- Snackbar global -->
    <v-snackbar v-model="snack.show" :color="snack.color" :timeout="3000">
      {{ snack.text }}
      <template #actions>
        <v-btn variant="text" @click="snack.show = false">Fermer</v-btn>
      </template>
    </v-snackbar>
  </v-container>
</template>

<script setup>
  import { onMounted, ref } from 'vue'
  import { useRoute } from 'vue-router'
  import {
    addTeam, delTeam, generateMatches, getStandings,
    getTournament, listMatches, listTeams, updateScore,
  } from '@/services/api'

  const route = useRoute()
  const tid = Number(route.params.id)

  const tab = ref('teams')
  const tournament = ref(null)
  const teams = ref([])
  const matches = ref([])
  const standings = ref([])

  const teamName = ref('')
  const savingTeam = ref(false)
  const loadingMatches = ref(false)
  const loadingStandings = ref(false)
  const teamFormRef = ref(null)

  const openDeleteTeam = ref(false)
  const teamToDelete = ref(null)
  const deletingTeamLoading = ref(false)

  // Snackbar
  const snack = ref({ show: false, text: '', color: 'success' })
  function toast (text, color = 'success') {
    snack.value = { show: true, text, color }
  }

  // Rules (front)
  const rules = {
    required: v => (!!v && String(v).trim().length > 0) || 'Champ requis',
    maxTeam: v => (!v || v.length <= 100) || 'Nom trop long (≤ 100)',
  }
  const isScoreValid = v => Number.isInteger(Number(v)) && Number(v) >= 0

  const matchHeaders = [
    { title: 'Round', key: 'round', width: 80 },
    { title: 'Match', key: 'teams', sortable: false },
    { title: 'Score', key: 'score', sortable: false, width: 250 },
  ]
  const standHeaders = [
    { title: 'Équipe', key: 'name' },
    { title: 'Pts', key: 'pts', width: 80 },
    { title: 'J', key: 'played', width: 80 },
    { title: 'Diff', key: 'diff', width: 80 },
    { title: 'V', key: 'wins', width: 80 },
    { title: 'N', key: 'draws', width: 80 },
    { title: 'D', key: 'losses', width: 80 },
  ]

  function teamNameById (id) {
    return teams.value.find(t => t.id === id)?.name || `#${id}`
  }

  async function refreshTournament () {
    try {
      tournament.value = await getTournament(tid)
    } catch (error) {
      toast('Une erreur à eu lieu pendant le chargement du tournoi', 'error')
      console.error(error)
    }
  }
  async function refreshTeams () {
    try {
      teams.value = await listTeams(tid)
    } catch (error) {
      toast('Une erreur à eu lieu pendant le chargement des équipes', 'error')
      console.error(error)
    }
  }
  async function refreshMatches () {
    loadingMatches.value = true
    try {
      matches.value = await listMatches(tid)
    } catch (error) {
      toast('Une erreur à eu lieu pendant le chargement du match', 'error')
      console.error(error)
    } finally {
      loadingMatches.value = false
    }
  }
  async function refreshStandings () {
    loadingStandings.value = true
    try {
      standings.value = await getStandings(tid)
    } catch (error) {
      toast('Une erreur à eu lieu pendant le chargement du classement', 'error')
      console.error(error)
    } finally {
      loadingStandings.value = false
    }
  }
  async function refreshAll () {
    await Promise.all([refreshTournament(), refreshTeams(), refreshMatches(), refreshStandings()])
  }

  async function onAddTeam () {
    const result = await teamFormRef.value?.validate?.()
    if (!result?.valid) return toast('Merci de bien vouloir corriger les erreurs dans le formulaire !', 'error')

    savingTeam.value = true
    try {
      await addTeam(tid, { name: teamName.value })
      teamName.value = ''
      toast('Équipe ajoutée', 'success')
      await Promise.all([refreshTeams(), refreshMatches(), refreshStandings()])
    } catch (error) {
      const msg = error?.response?.data?.message || 'Doublon impossible d\'ajouter l\'équipe !'
      toast(msg, 'error')
      console.error(error)
    } finally {
      savingTeam.value = false
    }
  }

  function askDeleteTeam (team) {
    teamToDelete.value = team
    openDeleteTeam.value = true
  }

  async function confirmDeleteTeam () {
    if (!teamToDelete.value) return
    deletingTeamLoading.value = true
    try {
      await delTeam(tid, teamToDelete.value.id)
      toast('Équipe supprimée', 'success')
      openDeleteTeam.value = false
      teamToDelete.value = null
      await Promise.all([refreshTeams(), refreshMatches(), refreshStandings()])
    } catch (error) {
      toast('Suppression impossible', 'error')
      console.error(error)
    } finally {
      deletingTeamLoading.value = false
    }
  }

  async function onGenerate () {
    try {
      await generateMatches(tid)
      toast('Matchs générés', 'success')
      await Promise.all([refreshMatches(), refreshStandings()])
    } catch (error) {
      toast('Génération impossible :(', 'error')
      console.error(error)
    }
  }

  async function saveScore (m) {
    const a = Number(m.score_a ?? 0)
    const b = Number(m.score_b ?? 0)
    if (!isScoreValid(a) || !isScoreValid(b)) return toast('Score invalide', 'error')

    try {
      await updateScore(tid, m.id, { scoreA: a, scoreB: b })
      toast('Score enregistré', 'success')
      await refreshStandings()
    } catch (error) {
      toast('Mise a jour du score impossible', 'error')
      console.error(error)
    }
  }

  onMounted(refreshAll)
</script>
