<script setup>
import { onMounted } from 'vue'
import { useBookingStore } from '../stores/bookingStore.js'
import { useVehicleStore } from '../stores/vehicleStore.js'
import { useTripStore } from '../stores/tripStore.js'

const bookingStore = useBookingStore()
const vehicleStore = useVehicleStore()
const tripStore = useTripStore()

onMounted(async () => {
  await vehicleStore.fetchVehicles()
  await bookingStore.fetchBookings()
  await tripStore.fetchAllTrips()
})

function vehicleLabel(vehicleId) {
  const vehicle = vehicleStore.vehicles.find(v => v.id === vehicleId)
  return vehicle ? `${vehicle.make_model} — ${vehicle.color}` : 'Unbekanntes Fahrzeug'
}
</script>

<template>
  <div class="p-8 bg-glacier-base dark:bg-telematic-text min-h-screen text-telematic-text dark:text-hud-text">
    <h1 class="text-3xl font-bold mb-1">Dashboard-Übersicht</h1>
    <p class="text-telematic-text/70 dark:text-hud-text/70 mb-6">Gesamtflotte</p>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      <div class="dashboard-glass-panel p-4">
        <p class="text-xs uppercase text-telematic-text/60 dark:text-hud-text/60 mb-2">Aktive Buchungen</p>
        <p class="text-3xl font-bold">{{ bookingStore.activeBookingsThisWeek }}</p>
        <p class="text-sm text-telematic-text/60 dark:text-hud-text/60">diese Woche</p>
      </div>

      <div class="dashboard-glass-panel p-4">
        <p class="text-xs uppercase text-telematic-text/60 dark:text-hud-text/60 mb-2">Fuhrpark-Auslastung</p>
        <p class="text-3xl font-bold">{{ vehicleStore.fleetUtilization }}%</p>
        <p class="text-sm text-telematic-text/60 dark:text-hud-text/60">{{ vehicleStore.vehicles.length }} Fahrzeuge gesamt</p>
      </div>

      <div class="dashboard-glass-panel p-4">
        <p class="text-xs uppercase text-telematic-text/60 dark:text-hud-text/60 mb-2">Gefahrene KM</p>
        <p class="text-3xl font-bold">{{ tripStore.drivenKmThisWeek }}</p>
        <p class="text-sm text-telematic-text/60 dark:text-hud-text/60">diese Woche, gesamte Flotte</p>
      </div>

      <div class="dashboard-glass-panel p-4">
        <p class="text-xs uppercase text-telematic-text/60 dark:text-hud-text/60 mb-2">TÜV-Warnungen</p>
        <p class="text-3xl font-bold">{{ vehicleStore.inspectionWarningsCount }}</p>
        <p class="text-sm text-telematic-text/60 dark:text-hud-text/60">gelb oder rot</p>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div class="dashboard-glass-panel p-4">
        <h2 class="font-bold mb-3">Aktuelle Buchungen</h2>
        <ul class="flex flex-col gap-2">
          <li v-for="booking in bookingStore.bookings" :key="booking.id" class="flex justify-between bg-glacier-glass dark:bg-cockpit-glass rounded p-2">
            <span>{{ vehicleLabel(booking.vehicle_id) }}</span>
            <span class="text-sm">
              {{ booking.status === 'confirmed' ? 'Bestätigt' : booking.status === 'cancelled' ? 'Storniert' : 'Ausstehend' }}
            </span>
          </li>
        </ul>
      </div>

      <div class="dashboard-glass-panel p-4">
        <h2 class="font-bold mb-3">TÜV-Ampel</h2>
        <ul class="flex flex-col gap-2">
          <li v-for="v in vehicleStore.vehiclesWithStatus" :key="v.id" class="flex items-center justify-between">
            <span class="flex items-center gap-2">
              <span
                class="w-2 h-2 rounded-full"
                :class="{
                  'bg-status-ok': v.status === 'ok',
                  'bg-status-soon': v.status === 'soon',
                  'bg-status-overdue': v.status === 'overdue',
                  'bg-gray-400': v.status === 'unknown'
                }"
              ></span>
              {{ v.make_model }}
            </span>
            <span class="text-sm">
              {{ v.status === 'unknown' ? 'Kein Termin' : v.status === 'overdue' ? `${Math.abs(v.daysUntilInspection)} Tage überfällig` : `noch ${v.daysUntilInspection} Tage` }}
            </span>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>