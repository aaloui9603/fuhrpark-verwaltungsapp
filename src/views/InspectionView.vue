<script setup>
import { onMounted } from 'vue'
import { useAuthStore } from '../stores/authStore.js'
import { useVehicleStore } from '../stores/vehicleStore.js'
import VehicleCard from '../components/VehicleCard.vue'
import AddVehicleForm from '../components/AddVehicleForm.vue'

const authStore = useAuthStore()
const vehicleStore = useVehicleStore()

onMounted(async () => {
  await vehicleStore.fetchVehicles()
})

function statusLabel(status) {
  if (status === 'ok') return 'In Ordnung'
  if (status === 'soon') return 'Bald fällig'
  if (status === 'overdue') return 'Überfällig'
  return 'Kein Termin'
}
</script>

<template>
  <div class="p-8 bg-glacier-base dark:bg-telematic-text min-h-screen text-telematic-text dark:text-hud-text">
    <h1 class="text-3xl font-bold mb-1">TÜV-Terminüberwachung</h1>
    <p class="text-telematic-text/70 dark:text-hud-text/70 mb-6">
      Status-Ampel je Fahrzeug.
    </p>

    <div class="dashboard-glass-panel overflow-hidden mb-8">
      <table class="w-full text-left">
        <thead class="bg-glacier-glass dark:bg-cockpit-glass text-xs uppercase">
          <tr>
            <th class="p-3">Fahrzeug</th>
            <th class="p-3">Kennzeichen</th>
            <th class="p-3">Nächster TÜV</th>
            <th class="p-3">Verbleibend</th>
            <th class="p-3">Status</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="v in vehicleStore.vehiclesWithStatus" :key="v.id" class="border-t">
            <td class="p-3 font-bold">{{ v.make_model }}</td>
            <td class="p-3">{{ v.licence_plate }}</td>
            <td class="p-3">{{ v.inspection_date ? new Date(v.inspection_date).toLocaleDateString('de-DE') : '—' }}</td>
            <td class="p-3">
              {{ v.status === 'unknown' ? '—' : v.status === 'overdue' ? `${Math.abs(v.daysUntilInspection)} Tage überfällig` : `noch ${v.daysUntilInspection} Tage` }}
            </td>
            <td class="p-3 flex items-center gap-2">
              <span
                class="w-2 h-2 rounded-full"
                :class="{
                  'bg-status-ok': v.status === 'ok',
                  'bg-status-soon': v.status === 'soon',
                  'bg-status-overdue': v.status === 'overdue',
                  'bg-gray-400': v.status === 'unknown'
                }"
              ></span>
              {{ statusLabel(v.status) }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <AddVehicleForm v-if="authStore.role === 'admin' || authStore.role === 'coordinator'" />

    <h2 class="text-xl font-bold mt-6 mb-3">Fahrzeuge verwalten</h2>
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <VehicleCard
        v-for="v in vehicleStore.vehicles"
        :key="v.id"
        :vehicle="v"
        @delete="vehicleStore.deleteVehicle($event)"
      />
    </div>
  </div>
</template>