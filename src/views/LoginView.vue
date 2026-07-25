<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/authStore'

const router = useRouter()
const authStore = useAuthStore()

const email = ref('')
const password = ref('')
const errorMessage = ref('')
const selectedRole = ref('admin')

const roles = [
  { key: 'admin', label: 'Admin', description: 'Vollzugriff, Nutzerverwaltung' },
  { key: 'coordinator', label: 'Koordinator', description: 'Flotte, Buchungen, TÜV' },
  { key: 'employee', label: 'Mitarbeiter', description: 'Eigene Buchungen & Fahrten' }
]

async function handleSubmit() {
  errorMessage.value = ''

  if (!email.value || !password.value) {
    errorMessage.value = 'Bitte E-Mail und Passwort eingeben.'
    return
  }

  const result = await authStore.loginWithCredentials(email.value, password.value)

  if (!result.success) {
    errorMessage.value = result.message
    return
  }

  router.push('/home')
}
</script>

<template>
  <div class="min-h-screen bg-gradient-to-b from-cockpit-base to-cockpit-glass text-hud-text flex flex-col items-center justify-center px-4 py-12">
    <p class="text-hud-glow font-bold tracking-widest text-sm mb-2">FUHRPARK COCKPIT</p>
    <h1 class="text-4xl font-bold mb-3 text-center">Fuhrpark-Verwaltung-Dashboard</h1>
    <p class="text-hud-text/70 text-center mb-8 max-w-md">
      Buchung, Kilometer-Erfassung und TÜV-Überwachung für den Fuhrpark der Einmahl WebSolution GmbH.
    </p>

    <div class="w-full max-w-2xl hero-glass-card p-4 mb-8">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          v-for="role in roles"
          :key="role.key"
          @click="selectedRole = role.key"
          class="border rounded-lg p-4 text-left"
          :class="selectedRole === role.key ? 'border-hud-glow bg-cockpit-glass' : 'border-hud-glow/20'"
        >
          <span class="block w-2 h-2 rounded-full bg-hud-glow mb-2"></span>
          <span class="block font-bold">{{ role.label }}</span>
          <span class="block text-sm text-hud-text/60">{{ role.description }}</span>
        </button>
      </div>
    </div>

    <form @submit.prevent="handleSubmit" class="flex flex-col gap-3 w-full max-w-xs">
      <label for="email">E-Mail</label>
      <input id="email" v-model="email" type="email" autocomplete="username" class="border p-2 rounded text-cockpit-base" />

      <label for="password">Passwort</label>
      <input id="password" v-model="password" type="password" autocomplete="current-password" class="border p-2 rounded text-cockpit-base" />

      <p v-if="errorMessage" class="error text-red-400">{{ errorMessage }}</p>

      <button type="submit" class="border border-hud-glow p-2 rounded bg-hud-glow text-cockpit-base font-bold">Einloggen</button>
    </form>
  </div>
</template>