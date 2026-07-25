<script setup>
import { ref, computed, watch } from 'vue'
import { useAuthStore } from '../stores/authStore'
import { useVehicleStore } from '../stores/vehicleStore'
import { useBookingStore } from '../stores/bookingStore'
import { useTripStore } from '../stores/tripStore.js'

const emit = defineEmits(['trip-created'])

const authStore = useAuthStore()
const vehicleStore = useVehicleStore()
const bookingStore = useBookingStore()
const tripStore = useTripStore()

const selectedVehicleId = ref('')
const selectedBookingId = ref('')
const kmStart = ref(null)
const kmEnd = ref(null)
const date = ref('')
const feedback = ref('')

const ownConfirmedBookings = computed(() => {
  const isAdminOrCoordinator = authStore.role === 'admin' || authStore.role === 'coordinator'

  return bookingStore.bookings.filter(b => {
    const belongsToUser = isAdminOrCoordinator || b.employee_id === authStore.employeeId
    return belongsToUser && b.status === 'confirmed'
  })
})

const vehiclesWithOwnBooking = computed(() => {
  const vehicleIds = [...new Set(ownConfirmedBookings.value.map(b => b.vehicle_id))]
  return vehicleStore.vehicles.filter(v => vehicleIds.includes(v.id))
})

const bookingsForSelectedVehicle = computed(() => {
  return ownConfirmedBookings.value.filter(b => b.vehicle_id === selectedVehicleId.value)
})

watch(selectedVehicleId, () => {
  if (bookingsForSelectedVehicle.value.length === 1) {
    selectedBookingId.value = bookingsForSelectedVehicle.value[0].id
  } else {
    selectedBookingId.value = ''
  }
})

const distance = computed(() => {
  return kmEnd.value - kmStart.value
})

async function handleSubmit() {
  if (kmEnd.value < kmStart.value) {
    feedback.value = 'km Ende darf nicht kleiner als km Start sein.'
    return
  }

  const result = await tripStore.createTrip(selectedBookingId.value, kmStart.value, kmEnd.value, date.value)
  feedback.value = result.message

  if (result.success) {
    emit('trip-created')
  }
}
</script>

<template>
  <form @submit.prevent="handleSubmit" class="flex flex-col gap-3">
    <div>
      <label>Fahrzeug</label>
      <select v-model="selectedVehicleId" class="w-full">
        <option value="" disabled>Bitte wählen</option>
        <option v-for="v in vehiclesWithOwnBooking" :key="v.id" :value="v.id">
          {{ v.make_model }} — {{ v.licence_plate }}
        </option>
      </select>
    </div>

    <div v-if="bookingsForSelectedVehicle.length > 1">
      <label>Buchung</label>
      <select v-model="selectedBookingId" class="w-full">
        <option value="" disabled>Bitte wählen</option>
        <option v-for="b in bookingsForSelectedVehicle" :key="b.id" :value="b.id">
          {{ new Date(b.start).toLocaleString('de-DE') }} – {{ new Date(b.end_date).toLocaleString('de-DE') }}
        </option>
      </select>
    </div>

    <div>
      <label>km Start</label>
      <input v-model="kmStart" type="number" placeholder="km Start" class="w-full" />
    </div>

    <div>
      <label>km Ende</label>
      <input v-model="kmEnd" type="number" placeholder="km Ende" class="w-full" />
    </div>

    <div>
      <label>Datum</label>
      <input v-model="date" type="date" class="w-full" />
    </div>

    <button type="submit" class="border p-2 rounded bg-telematic-accent text-white">Trip erfassen</button>
    <p v-if="feedback">{{ feedback }}</p>
    <p>Gefahrene Strecke: {{ distance }} km</p>
  </form>
</template>