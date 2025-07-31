import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Ship } from '../client/types.gen'

export const useShipsStore = defineStore('ships', () => {
  const ships = ref<Ship[]>([])
  const isLoading = ref(false)
  const error = ref('')

  const setShips = (newShips: Ship[]) => {
    ships.value = newShips
  }

  const updateShip = (updatedShip: Ship) => {
    const index = ships.value.findIndex(ship => ship.symbol === updatedShip.symbol)
    if (index !== -1) {
      ships.value[index] = updatedShip
    }
  }

  const updateShipStatus = (shipSymbol: string, status: Ship['nav']['status']) => {
    const ship = ships.value.find(s => s.symbol === shipSymbol)
    if (ship) {
      ship.nav.status = status
    }
  }

  const updateShipFuel = (shipSymbol: string, fuel: Ship['fuel']) => {
    const ship = ships.value.find(s => s.symbol === shipSymbol)
    if (ship) {
      ship.fuel = fuel
    }
  }

  const setLoading = (loading: boolean) => {
    isLoading.value = loading
  }

  const setError = (errorMessage: string) => {
    error.value = errorMessage
  }

  const clearError = () => {
    error.value = ''
  }

  // Getter for ships filtered by criteria
  const getShipsByStatusAndRole = (status: string, role: string) => {
    return ships.value.filter(ship => 
      ship.nav.status === status && 
      ship.registration.role === role
    )
  }

  const getFirstShipByStatusAndRole = (status: string, role: string) => {
    return ships.value.find(ship => 
      ship.nav.status === status && 
      ship.registration.role === role
    )
  }

  return {
    // State
    ships,
    isLoading,
    error,
    
    // Actions
    setShips,
    updateShip,
    updateShipStatus,
    updateShipFuel,
    setLoading,
    setError,
    clearError,
    
    // Getters
    getShipsByStatusAndRole,
    getFirstShipByStatusAndRole
  }
})
