import { defineStore } from 'pinia'
import { supabase } from '../services/supabase'
import { useBookingStore } from './bookingStore'
import { ref, computed } from 'vue'

export const useTripStore = defineStore('trip', () => {
  const bookingStore = useBookingStore()
  const trips = ref([])

  async function createTrip(bookingId, kmStart, kmEnd, date) {
    const confirmed = bookingStore.isBookingConfirmed(bookingId)

    if (!confirmed) {
      return { success: false, message: 'Der Trip konnte nicht erfasst werden.' }
    }

    const { error } = await supabase.from('trips').insert({
      booking_id: bookingId,
      km_start: kmStart,
      km_end: kmEnd,
      date: date
    })

    if (error) {
      return { success: false, message: error.message }
    }

    return { success: true, message: 'Trip erfolgreich erfasst.' }
  }

  async function fetchAllTrips() {
    const { data, error } = await supabase
      .from('trips')
      .select('*')

    if (error) {
      console.error('Trips konnten nicht geladen werden:', error.message)
      return
    }

    trips.value = data
  }

  const drivenKmThisWeek = computed(() => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const weekEnd = new Date(today)
    weekEnd.setDate(weekEnd.getDate() + 6)
    weekEnd.setHours(23, 59, 59, 999)

    return trips.value
      .filter(trip => {
        const tripDate = new Date(trip.date)
        return tripDate >= today && tripDate <= weekEnd
      })
      .reduce((sum, trip) => sum + (trip.km_end - trip.km_start), 0)
  })

  async function fetchTripsForVehicle(vehicleId) {
    const { data, error } = await supabase
      .from('trips')
      .select('*, bookings(vehicle_id)')
      .eq('bookings.vehicle_id', vehicleId)
      .order('date', { ascending: false })

    if (error) {
      console.error('Historie konnte nicht geladen werden:', error.message)
      return
    }

    trips.value = data
  }

  return { createTrip, trips, fetchTripsForVehicle, fetchAllTrips, drivenKmThisWeek }
})