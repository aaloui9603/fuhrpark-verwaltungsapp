<script setup>
import { onMounted } from 'vue'
import { useTripStore } from '../stores/tripStore.js'
import { useVehicleStore } from '../stores/vehicleStore.js'
import { useBookingStore } from '../stores/bookingStore.js'
import TripForm from '../components/TripForm.vue'

const tripStore = useTripStore()
const vehicleStore = useVehicleStore()
const bookingStore = useBookingStore()

onMounted(async () => {
  await vehicleStore.fetchVehicles()
  await bookingStore.fetchBookings()
  await tripStore.fetchAllTrips()
})

function vehicleLabelForBooking(bookingId) {
  const booking = bookingStore.bookings.find(b => b.id === bookingId)
  if (!booking) {
    return 'Unbekannt'
  }
  const vehicle = vehicleStore.vehicles.find(v => v.id === booking.vehicle_id)
  return vehicle ? `${vehicle.make_model} — ${vehicle.licence_plate}` : 'Unbekanntes Fahrzeug'
}

async function handleTripCreated() {
  await tripStore.fetchAllTrips()
}
</script>

<template>
  <div class="p-8 bg-glacier-base dark:bg-telematic-text min-h-screen text-telematic-text dark:text-hud-text">
    <h1 class="text-3xl font-bold mb-1">Kilometer-Erfassung</h1>
    <p class="text-telematic-text/70 dark:text-hud-text/70 mb-6">
      Hin- und Rückfahrt erfassen — Strecke wird automatisch berechnet.
    </p>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div class="dashboard-glass-panel p-4">
        <h2 class="font-bold mb-3">Neue Fahrt</h2>
        <TripForm @trip-created="handleTripCreated" />
      </div>

      <div class="dashboard-glass-panel p-4">
        <h2 class="font-bold mb-3">Fahrten-Historie</h2>
        <ul class="flex flex-col gap-2">
          <li v-for="trip in tripStore.trips" :key="trip.id" class="flex justify-between bg-glacier-glass dark:bg-cockpit-glass rounded p-2">
            <span>{{ vehicleLabelForBooking(trip.booking_id) }}</span>
            <span class="text-sm">{{ new Date(trip.date).toLocaleDateString('de-DE') }} · {{ trip.km_end - trip.km_start }} km</span>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>