<template>
  <v-app>
    <v-app-bar v-if="!isLoginPage" color="#1A237E" :elevation="2">
      <template #prepend>
        <v-app-bar-nav-icon />
      </template>
      <v-app-bar-title>{{ pageTitle }}</v-app-bar-title>
      <v-spacer />
      <v-menu transition="slide-y-transition">
        <template #activator="{ props }">
          <v-btn icon="mdi-account" v-bind="props" />
        </template>
        <v-list class="pa-0 rounded-0">
          <v-list-item
            class="bg-red"
            prepend-icon="mdi-logout"
            title="Déconnexion"
            @click="logout"
          />
        </v-list>
      </v-menu>
    </v-app-bar>
    <v-main class="background-website">
      <div v-if="loading" class="d-flex justify-center align-center" style="height: 100vh;">
        <v-progress-circular color="white" indeterminate size="64" />
      </div>
      <router-view v-else />
    </v-main>
  </v-app>
</template>

<script setup>
  import { computed, ref } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  const route = useRoute()
  const router = useRouter()

  const loading = ref(false)

  const isLoginPage = computed(() => route.path === '/')

  const pageTitle = computed(() => {
    return route.meta.title || route.name || 'Babyfoot Manager'
  })

  function logout () {
    loading.value = true
    setTimeout(() => {
      loading.value = false
      router.push('/')
    }, 1500) // 1.5s fake logout loading :)
  }
</script>

<style>
.background-website {
  background-color: #1A237E;
}
</style>
