<script setup>
import { computed } from 'vue'
import { useBookingStore } from '../stores/bookingStore.js'
import { useVehicleStore } from '../stores/vehicleStore.js'

const bookingStore = useBookingStore()
const vehicleStore = useVehicleStore()

const nextSevenDays = computed(() => {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() + i)
    return d
  })
})

const windowStart = computed(() => {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d
})

const windowEnd = computed(() => {
  const d = new Date(windowStart.value)
  d.setDate(d.getDate() + 7)
  return d
})

const windowDurationMs = computed(() => windowEnd.value - windowStart.value)

function bookingBars(vehicleId) {
  return bookingStore.bookings
    .filter(booking => booking.vehicle_id === vehicleId)
    .map(booking => {
      const bookingStart = new Date(booking.start)
      const bookingEnd = new Date(booking.end_date)

      const clampedStart = bookingStart < windowStart.value ? windowStart.value : bookingStart
      const clampedEnd = bookingEnd > windowEnd.value ? windowEnd.value : bookingEnd

      if (clampedEnd <= clampedStart) {
        return null
      }

      const left = ((clampedStart - windowStart.value) / windowDurationMs.value) * 100
      const width = Math.max(((clampedEnd - clampedStart) / windowDurationMs.value) * 100, 2)

      return { id: booking.id, left, width, status: booking.status }
    })
    .filter(bar => bar !== null)
}
</script>

<template>
  <div class="flex flex-col gap-3 text-telematic-text dark:text-hud-text">
    <div v-for="v in vehicleStore.vehicles" :key="v.id" class="flex items-center gap-2">
      <div class="w-32 md:w-40 shrink-0 text-sm">{{ v.make_model }} — {{ v.color }}</div>

      <div class="relative flex-1 h-8 bg-glacier-glass dark:bg-cockpit-glass rounded overflow-hidden">
        <div class="absolute inset-0 grid grid-cols-7">
          <div v-for="n in 7" :key="n" class="border-r border-telematic-accent/10 last:border-r-0"></div>
        </div>

        <div
          v-for="bar in bookingBars(v.id)"
          :key="bar.id"
          class="absolute top-0.5 bottom-0.5 rounded"
          :class="bar.status === 'confirmed' ? 'bg-telematic-accent' : 'bg-telematic-accent/40'"
          :style="{ left: bar.left + '%', width: bar.width + '%' }"
        ></div>
      </div>
    </div>

    <div class="flex gap-2 pl-32 md:pl-40 text-xs text-telematic-text/60 dark:text-hud-text/60">
      <span v-for="day in nextSevenDays" :key="day.toISOString()" class="flex-1 text-center">
        {{ day.toLocaleDateString('de-DE', { weekday: 'short' }) }}
      </span>
    </div>
  </div>
</template>