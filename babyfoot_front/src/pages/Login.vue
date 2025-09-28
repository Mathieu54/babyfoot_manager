<template>
  <v-container class="h-screen d-flex align-center justify-center pa-0 banner-background" fluid>
    <v-row align="center" class="w-100 h-100 ma-0" justify="center">
      <v-col class="d-flex align-center justify-center flex-column pa-8" cols="12" md="6">
        <h1 class="text-amber-darken-1 my-5 text-uppercase wave"><span class="mr-5">Babyfoot</span><span>Manager</span></h1>
        <v-card class="w-100" color="white" elevation="3" max-width="500">
          <v-card-title class="text-h5 text-center">Connexion</v-card-title>
          <v-card-text>
            <v-form ref="formRef" @submit.prevent="onSubmit">
              <v-text-field
                v-model="email"
                autocomplete="email"
                label="E-mail"
                prepend-inner-icon="mdi-email"
                required
                type="email"
              />
              <v-text-field
                v-model="password"
                autocomplete="current-password"
                label="Mot de passe"
                prepend-inner-icon="mdi-lock"
                required
                type="password"
              />
              <div class="d-flex align-center justify-space-between mb-2">
                <v-checkbox v-model="remember" density="compact" hide-details label="Se souvenir de moi" />
                <v-btn size="small" variant="text">Mot de passe oublié ?</v-btn>
              </div>
              <v-btn
                block
                class="mt-2 text-indigo-darken-2 font-weight-bold"
                color="amber-darken-2"
                :loading="loading"
                type="submit"
              >
                Se connecter
              </v-btn>
            </v-form>
            <v-alert
              class="mt-5"
              closable
              color="orange-darken-1"
              icon="mdi-alert"
              prominent
              text="Aucun compte est nécéssaire vous n'avez qu'a appuyer sur Se connecter pour continuer."
              title="Démo"
            />
          </v-card-text>
        </v-card>
      </v-col>
      <v-col class="d-flex align-center justify-center pa-8" cols="12" md="6" />
    </v-row>
  </v-container>
</template>

<script setup>
  import { ref } from 'vue'
  import { useRouter } from 'vue-router'

  const email = ref('')
  const password = ref('')
  const remember = ref(true)
  const loading = ref(false)
  const formRef = ref(null)
  const router = useRouter()

  async function onSubmit () {
    loading.value = true
    await new Promise(resolve => setTimeout(resolve, 2000))
    router.push('/tournaments')
    loading.value = false
  }
</script>

<style scoped>
.banner-background {
  background-image: url('/banner.png') !important;
  background-position: center;
  background-size: cover;
}
.wave span {
  display: inline-block;
  animation: wave 5s ease-in-out infinite;
}

.wave span:nth-child(1) { animation-delay: 0s; }
.wave span:nth-child(2) { animation-delay: 0.1s; }
.wave span:nth-child(3) { animation-delay: 0.2s; }
/* etc. */

@keyframes wave {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-8px); }
}
</style>
