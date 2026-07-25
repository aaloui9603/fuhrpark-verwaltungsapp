<script setup>
import { useAuthStore } from '../stores/authStore'

const authStore = useAuthStore()
</script>

<template>
    <nav class="flex flex-col gap-1 p-4 bg-glacier-glass dark:bg-cockpit-glass text-telematic-text dark:text-hud-text min-h-screen w-56 shrink-0">
        <RouterLink to="/" class="nav-Link">Startseite</RouterLink>
        <RouterLink to="/home" class="nav-Link">Dashboard</RouterLink>
        <RouterLink to="/booking" class="nav-Link">Buchung Firmenwagen</RouterLink>
        <RouterLink to="/mileage" class="nav-Link">Kilometer-Erfassung</RouterLink>
        <RouterLink to="/inspection" class="nav-Link">TÜV-Überwachung</RouterLink>
    </nav>
</template>

<style scoped>
.nav-Link {
    padding: 0.5rem 0.75rem;
    border-radius: 0.375rem;
}

.router-link-active {
    background-color: var(--color-telematic-accent);
    color: white;
    font-weight: 600;
}
</style>