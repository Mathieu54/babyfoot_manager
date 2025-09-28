<template>
  <v-container fluid>
    <v-row align="center" class="text-sm-left text-center">
      <v-col cols="12" sm="4">
        <v-btn
          class="text-indigo-darken-2 font-weight-bold"
          color="amber-darken-2"
          prepend-icon="mdi-plus"
          @click="open = true"
        >
          Nouveau tournoi
        </v-btn>
      </v-col>
    </v-row>

    <v-row>
      <v-col
        v-for="t in tournaments"
        :key="t.id"
        cols="12"
        md="4"
        sm="6"
      >
        <v-card class="d-flex flex-column" height="280px">
          <v-card-title class="text-black text-h5">
            <v-icon class="mr-5" color="orange" icon="mdi-trophy" />
            {{ t.name }}
          </v-card-title>

          <v-btn
            class="ma-2"
            color="red-darken-1"
            icon="mdi-delete"
            size="small"
            style="position: absolute; top: 0; right: 0;"
            @click="askDelete(t)"
          />

          <p class="ma-2 text-black" style="position: absolute; bottom: 0; right: 0;">
            #{{ t.id }}
          </p>

          <v-card-subtitle class="opacity-100 py-1">
            <v-chip color="blue-grey-darken-3" variant="elevated">Début le {{ t.dateStart }}</v-chip>
            <v-chip class="ml-2" color="blue-grey-darken-3" variant="elevated">Fin le {{ t.dateEnd }}</v-chip>
          </v-card-subtitle>

          <v-card-text class="text-truncate-2 text-black">
            {{ t.description }}
          </v-card-text>

          <div class="ma-4">
            <v-btn
              class="text-indigo-darken-2 font-weight-bold"
              color="amber-darken-2"
              prepend-icon="mdi-eye"
              :to="{ name: 'tournament-details', params: { id: t.id } }"
            >
              Voir détails
            </v-btn>
          </div>
        </v-card>
      </v-col>

      <v-col v-if="!loading && tournaments.length === 0" cols="12">
        <v-alert type="info" variant="tonal">Aucun tournoi pour le moment.</v-alert>
      </v-col>
    </v-row>

    <!-- Dialog for the creation tournamentsd -->
    <v-dialog v-model="open" max-width="520">
      <v-card>
        <v-card-title>Nouveau tournoi</v-card-title>
        <v-card-text>
          <v-form ref="formRef" validate-on="submit" @submit.prevent="submit">
            <v-text-field
              v-model="form.name"
              label="Nom"
              required
              :rules="[rules.required, rules.maxName]"
            />
            <v-text-field
              v-model="form.dateStart"
              label="Date de début"
              required
              :rules="[rules.required, rules.isoDate]"
              type="date"
            />
            <v-text-field
              v-model="form.dateEnd"
              label="Date de fin"
              required
              :rules="[rules.required, rules.isoDate, rules.dateOrder]"
              type="date"
            />
            <v-textarea
              v-model="form.description"
              label="Description"
              rows="2"
              :rules="[rules.maxDescription]"
            />
          </v-form>
        </v-card-text>
        <div class="d-flex mb-4 mr-6">
          <v-spacer />
          <v-btn color="red" @click="open = false">Annuler</v-btn>
          <v-btn
            class="ml-2 text-indigo-darken-2 font-weight-bold"
            color="amber-darken-2"
            :loading="saving"
            @click="submit"
          >Créer
          </v-btn>
        </div>
      </v-card>
    </v-dialog>

    <!-- Dialog to ask the delete ?-->
    <v-dialog v-model="openDelete" max-width="420">
      <v-card>
        <v-card-title class="text-h6">Supprimer le tournoi ?</v-card-title>
        <v-card-text>
          <div>“{{ deleting?.name }}” sera définitivement supprimé.</div>
        </v-card-text>
        <div class="d-flex mb-4 mr-6">
          <v-spacer />
          <v-btn variant="text" @click="openDelete = false">Annuler</v-btn>
          <v-btn class="ml-2" color="red" :loading="deletingLoading" @click="confirmDelete">Supprimer</v-btn>
        </div>
      </v-card>
    </v-dialog>

    <!-- Loading for overlay -->
    <v-overlay class="align-center justify-center" :model-value="loading" persistent>
      <v-progress-circular indeterminate />
    </v-overlay>

    <!-- Snackbar for the infos -->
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
  import { deleteTournament as apiDelete, createTournament, listTournaments } from '@/services/api'

  const tournaments = ref([])
  const loading = ref(false)
  const open = ref(false)
  const saving = ref(false)

  const openDelete = ref(false)
  const deleting = ref(null)
  const deletingLoading = ref(false)

  const formRef = ref(null)
  const form = ref({ name: '', dateStart: '', dateEnd: '', description: '' })

  // Snackbar for state
  const snack = ref({ show: false, text: '', color: 'success' })

  // show the toast (error, info, success....)
  function toast (text, color = 'success') {
    snack.value = { show: true, text, color }
  }

  // Vuetify rules
  const rules = {
    required: v => (!!v && String(v).trim().length > 0) || 'Le champs est requis',
    isoDate: v => (/^\d{4}-\d{2}-\d{2}$/.test(v)) || 'Le format date attendu est le suivant: YYYY-MM-DD',
    dateOrder: () => {
      if (!form.value.dateStart || !form.value.dateEnd) return true
      return form.value.dateEnd >= form.value.dateStart || 'La date de fin doit être supérieure a la date de début'
    },
    maxName: v => (!v || v.length <= 200) || 'Le nom est trop long (≤ 200)',
    maxDescription: v => (!v || v.length <= 1000) || 'La description est trop longue (≤ 1000)',
  }

  async function fetchTournaments () {
    loading.value = true
    try {
      tournaments.value = await listTournaments()
    } catch (error) {
      toast('Erreur lors du chargement des tournois', 'error')
      console.error(error)
    } finally {
      loading.value = false
    }
  }

  function askDelete (t) {
    deleting.value = t
    openDelete.value = true
  }

  async function confirmDelete () {
    if (!deleting.value) return
    deletingLoading.value = true
    try {
      await apiDelete(deleting.value.id)
      openDelete.value = false
      toast('Tournoi supprimé', 'success')
      deleting.value = null
      await fetchTournaments()
    } catch (error) {
      toast('Suppression impossible', 'error')
      console.error(error)
    } finally {
      deletingLoading.value = false
    }
  }

  async function submit () {
    const result = await formRef.value?.validate?.()
    if (!result?.valid) {
      toast('Merci de corriger le formulaire', 'error')
      return
    }

    saving.value = true
    try {
      await createTournament(form.value)
      open.value = false
      toast('Tournoi créé', 'success')
      form.value = { name: '', dateStart: '', dateEnd: '', description: '' }
      await fetchTournaments()
    } catch (error) {
      // if api send a message (zod) show it !!! // rework here
      const apiMsg = error?.response?.data?.message || 'Création impossible'
      toast(apiMsg, 'error')
      console.error(error) // delete when is done for production
    } finally {
      saving.value = false
    }
  }

  onMounted(fetchTournaments)
</script>

<style scoped>
.text-truncate-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
