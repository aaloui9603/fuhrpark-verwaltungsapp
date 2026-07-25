<script setup>
import { onMounted } from 'vue'
import { useBookingStore } from '../stores/bookingStore.js'
import { useVehicleStore } from '../stores/vehicleStore.js'
import { useAuthStore } from '../stores/authStore.js'
import BookingForm from '../components/BookingForm.vue'
import AvailabilityCheck from '../components/AvailabilityCheck.vue'
import BookingCalendar from '../components/BookingCalendar.vue'

const bookingStore = useBookingStore()
const vehicleStore = useVehicleStore()
const authStore = useAuthStore()

onMounted(async () => {
  await vehicleStore.fetchVehicles()
  await bookingStore.fetchBookings()
})
</script>

<template>
  <div class="p-8 bg-glacier-base dark:bg-telematic-text min-h-screen text-telematic-text dark:text-hud-text">
    <h1 class="text-3xl font-bold mb-1">Buchung Firmenwagen</h1>
    <p class="text-telematic-text/70 dark:text-hud-text/70 mb-6">
      Kalenderansicht der Woche, automatische Konflikterkennung bei Doppelbuchung.
    </p>

    <div class="dashboard-glass-panel p-4 mb-8">
      <BookingCalendar />
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div class="dashboard-glass-panel p-4">
        <h2 class="font-bold mb-3">Neue Buchung</h2>
        <BookingForm />
      </div>
      <div class="dashboard-glass-panel p-4">
        <h2 class="font-bold mb-3">Verfügbarkeit prüfen</h2>
        <AvailabilityCheck />
      </div>
    </div>

    <div class="dashboard-glass-panel p-4 mt-4">
      <h2 class="font-bold mb-3">Alle Buchungen</h2>
      <ul class="flex flex-col gap-2">
        <li v-for="booking in bookingStore.bookings" :key="booking.id" class="flex justify-between items-center bg-glacier-glass dark:bg-cockpit-glass rounded p-2">
          <span>{{ new Date(booking.start).toLocaleDateString('de-DE') }} – {{ new Date(booking.end_date).toLocaleDateString('de-DE') }}</span>
          <button
            v-if="authStore.role === 'admin'"
            @click="bookingStore.deleteBooking(booking.id)"
            class="text-sm text-red-500"
          >
            Löschen
          </button>
        </li>
      </ul>
    </div>
  </div>
</template>