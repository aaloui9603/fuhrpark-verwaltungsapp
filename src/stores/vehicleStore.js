import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { supabase } from '../services/supabase'
import { useToastStore } from './toastStore'
import { useBookingStore } from './bookingStore'
import { INSPECTION_WARNING_DAYS } from '../constants/inspection'

export const useVehicleStore = defineStore('vehicle', () => {
  const vehicles = ref([])
  const bookingStore = useBookingStore()

  async function fetchVehicles() {
    const { data, error } = await supabase
      .from('vehicles')
      .select('*')

    if (error) {
      console.error('Fahrzeuge konnten nicht geladen werden:', error.message)
      return
    }

    vehicles.value = data
  }

  const fleetUtilization = computed(() => {
    if (vehicles.value.length === 0) {
      return 0
    }

    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const weekEnd = new Date(today)
    weekEnd.setDate(weekEnd.getDate() + 6)
    weekEnd.setHours(23, 59, 59, 999)

    let bookedDaysTotal = 0

    bookingStore.bookings.forEach(booking => {
      const bookingStart = new Date(booking.start)
      const bookingEnd = new Date(booking.end_date)

      const overlapStart = bookingStart > today ? bookingStart : today
      const overlapEnd = bookingEnd < weekEnd ? bookingEnd : weekEnd

      if (overlapEnd < overlapStart) {
        return
      }

      const overlapDays = Math.ceil((overlapEnd - overlapStart) / (1000 * 60 * 60 * 24)) || 1
      bookedDaysTotal += overlapDays
    })

    const totalCapacity = vehicles.value.length * 7
    return Math.round((bookedDaysTotal / totalCapacity) * 100)
  })

  function checkInspectionDates() {
    const toastStore = useToastStore()
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    vehicles.value.forEach(vehicle => {
      if (!vehicle.inspection_date) {
        return
      }

      const inspection = new Date(vehicle.inspection_date)
      const diffMs = inspection - today
      const days = Math.floor(diffMs / (1000 * 60 * 60 * 24))

      if (days <= 0) {
        toastStore.showToast(`${vehicle.make_model} (${vehicle.licence_plate}): TÜV überfällig!`, 'danger')
      } else if (days <= INSPECTION_WARNING_DAYS) {
        toastStore.showToast(`${vehicle.make_model} (${vehicle.licence_plate}): TÜV in ${days} Tagen fällig`, 'warning')
      }
    })
  }

  async function addVehicle(vehicleData) {
    const { error } = await supabase
      .from('vehicles')
      .insert([vehicleData])

    if (error) {
      return { success: false, message: error.message }
    }

    await fetchVehicles()
    return { success: true }
  }

  async function updateVehicle(id, updates) {
    const { error } = await supabase
      .from('vehicles')
      .update(updates)
      .eq('id', id)

    if (error) {
      return { success: false, message: error.message }
    }

    await fetchVehicles()
    return { success: true }
  }

  async function deleteVehicle(id) {
    const { error } = await supabase
      .from('vehicles')
      .delete()
      .eq('id', id)

    if (error) {
      return { success: false, message: error.message }
    }

    await fetchVehicles()
    return { success: true }
  }

  const vehiclesWithStatus = computed(() => {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  return vehicles.value.map(vehicle => {
    if (!vehicle.inspection_date) {
      return { ...vehicle, daysUntilInspection: null, status: 'unknown' }
    }

    const inspection = new Date(vehicle.inspection_date)
    const diffMs = inspection - today
    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24))

    let status = 'ok'
    if (days <= 0) {
      status = 'overdue'
    } else if (days <= INSPECTION_WARNING_DAYS) {
      status = 'soon'
    }

    return { ...vehicle, daysUntilInspection: days, status }
  })
})

const inspectionWarningsCount = computed(() => {
  return vehiclesWithStatus.value.filter(v => v.status === 'soon' || v.status === 'overdue').length
})

  return { vehicles, fetchVehicles, checkInspectionDates, addVehicle, updateVehicle, deleteVehicle, fleetUtilization, inspectionWarningsCount, vehiclesWithStatus }
})