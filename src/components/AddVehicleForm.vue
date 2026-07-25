<script setup>
import { ref } from 'vue'
import { useVehicleStore } from '../stores/vehicleStore'

const vehicleStore = useVehicleStore()
const makeModel = ref('')
const color = ref('')
const licencePlate = ref('')

async function handleSubmit() {
  const result = await vehicleStore.addVehicle({
    make_model: makeModel.value,
    color: color.value,
    licence_plate: licencePlate.value
  })

  if (result.success) {
    makeModel.value = ''
    color.value = ''
    licencePlate.value = ''
  }
}
</script>

<template>
  <form @submit.prevent="handleSubmit" class="border border-telematic-text dark:border-hud-text rounded-xl p-4 flex flex-col gap-3">
    <div>
      <label for="makeModel">Marke/Modell</label>
      <input id="makeModel" v-model="makeModel" type="text" class="w-full border border-telematic-text/40 dark:border-hud-text/40 rounded p-2 bg-white dark:bg-cockpit-base text-telematic-text dark:text-hud-text" />
    </div>

    <div>
      <label for="color">Farbe</label>
      <input id="color" v-model="color" type="text" class="w-full border border-telematic-text/40 dark:border-hud-text/40 rounded p-2 bg-white dark:bg-cockpit-base text-telematic-text dark:text-hud-text" />
    </div>

    <div>
      <label for="licencePlate">Kennzeichen</label>
      <input id="licencePlate" v-model="licencePlate" type="text" class="w-full border border-telematic-text/40 dark:border-hud-text/40 rounded p-2 bg-white dark:bg-cockpit-base text-telematic-text dark:text-hud-text" />
    </div>

    <button type="submit" class="border p-2 rounded bg-telematic-text dark:bg-hud-text text-white dark:text-cockpit-base font-bold">
      Fahrzeug anlegen
    </button>
  </form>
</template>