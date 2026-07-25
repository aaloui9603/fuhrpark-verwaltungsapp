<script setup>
import ToastContainer from './components/ToastContainer.vue'
import NavSidebar from './components/NavSidebar.vue'
import { useThemeStore } from './stores/themeStore.js'
import { useRoute } from 'vue-router'

const route = useRoute()
const themeStore = useThemeStore()
</script>

<template>
  <button @click="themeStore.toggleTheme()" class="fixed top-4 right-4 z-50 px-3 py-1 rounded bg-telematic-accent text-white dark:bg-hud-glow-soft dark:text-cockpit-base">
    {{ themeStore.isDark ? '☀️ Light' : '🌓 Dark' }}
  </button>
  <div class="flex">
    <NavSidebar v-if="route.name !== 'login'" />
    <div class="flex-1">
      <router-view />
    </div>
  </div>
  <toast-container />
</template>