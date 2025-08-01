<script setup lang="ts">
import { ref, inject, watch, computed, onMounted, onUnmounted, type Ref } from 'vue'
import { getMyShips, orbitShip, dockShip, refuelShip } from '../client/sdk.gen'
import type { Ship } from '../client/types.gen'
import type { Client } from '../client/client'
import { useShipsStore } from '../stores/ships'

interface Agent {
  symbol: string
  token: string
  faction: string
  credits: number
  startingSystem: string
}

const apiClient = inject<Client>('apiClient')
const activeAgent = inject<Ref<Agent | null>>('activeAgent')
const shipsStore = useShipsStore()

const isExpanded = ref(true)

const fetchShips = async () => {
  if (!apiClient || !activeAgent?.value) {
    shipsStore.setError(activeAgent?.value ? 'API client not available' : 'No active agent')
    shipsStore.setShips([])
    return
  }

  shipsStore.setLoading(true)
  shipsStore.clearError()

  try {
    const response = await getMyShips({
      client: apiClient
    })

    if (response.data) {
      shipsStore.setShips(response.data.data || [])
    }
  } catch (err: any) {
    shipsStore.setError('Failed to load ships. Please check your connection.')
    console.error('Failed to fetch ships:', err)
    shipsStore.setShips([])
  } finally {
    shipsStore.setLoading(false)
  }
}

// Watch for active agent changes and refetch ships automatically
if (activeAgent) {
  watch(activeAgent, async (newAgent) => {
    if (newAgent && apiClient) {
      await fetchShips()
    } else {
      shipsStore.setShips([])
    }
  }, { immediate: true })
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'DOCKED': return '#6b7280'
    case 'IN_ORBIT': return '#10b981'
    case 'IN_TRANSIT': return '#f59e0b'
    default: return '#6b7280'
  }
}

const getStatusLabel = (status: string) => {
  switch (status) {
    case 'DOCKED': return 'Docked'
    case 'IN_ORBIT': return 'Orbit'
    case 'IN_TRANSIT': return 'Travel'
    default: return status
  }
}

const getRoleLabel = (role: string) => {
  switch (role) {
    case 'HARVESTER': return 'Miner'
    case 'HAULER': return 'Hauler'
    case 'SURVEYOR': return 'Probe'
    case 'EXPLORER': return 'Explorer'
    case 'FABRICATOR': return 'Siphon'
    case 'INTERCEPTOR': return 'Fighter'
    case 'TRANSPORT': return 'Transport'
    default: return role
  }
}

// Track loading states for individual ship actions
const shipActionLoading = ref<Record<string, boolean>>({})

// Quick action functions
const executeOrbit = async (ship: Ship) => {
  if (!apiClient || ship.nav.status !== 'DOCKED') return

  shipActionLoading.value[ship.symbol] = true

  try {
    await orbitShip({
      client: apiClient,
      path: { shipSymbol: ship.symbol }
    })

    // Update ship status in store
    shipsStore.updateShipStatus(ship.symbol, 'IN_ORBIT')
  } catch (err: any) {
    console.error('Failed to orbit ship:', err)
    shipsStore.setError('Failed to orbit ship')
  } finally {
    shipActionLoading.value[ship.symbol] = false
  }
}

const executeDock = async (ship: Ship) => {
  if (!apiClient || ship.nav.status !== 'IN_ORBIT') return

  shipActionLoading.value[ship.symbol] = true

  try {
    await dockShip({
      client: apiClient,
      path: { shipSymbol: ship.symbol }
    })

    // Update ship status in store
    shipsStore.updateShipStatus(ship.symbol, 'DOCKED')
  } catch (err: any) {
    console.error('Failed to dock ship:', err)
    shipsStore.setError('Failed to dock ship')
  } finally {
    shipActionLoading.value[ship.symbol] = false
  }
}

const executeRefuel = async (ship: Ship) => {
  if (!apiClient || ship.nav.status !== 'DOCKED' || !canRefuelAtLocation(ship)) return

  shipActionLoading.value[ship.symbol] = true

  try {
    const response = await refuelShip({
      client: apiClient,
      path: { shipSymbol: ship.symbol }
    })

    // Update ship fuel in store
    if (response.data?.data?.fuel) {
      shipsStore.updateShipFuel(ship.symbol, response.data.data.fuel)
    }
  } catch (err: any) {
    console.error('Failed to refuel ship:', err)
    shipsStore.setError('Failed to refuel ship')
  } finally {
    shipActionLoading.value[ship.symbol] = false
  }
}

// Check if refueling is possible at current location
const canRefuelAtLocation = (ship: Ship) => {
  // In a real implementation, this would check if the waypoint has fuel station trait
  // For now, assume all docked ships can refuel
  return ship.nav.status === 'DOCKED'
}

// Current time for countdown calculations
const currentTime = ref(new Date())
let timeInterval: number | null = null

// Update current time every second
onMounted(() => {
  timeInterval = setInterval(() => {
    currentTime.value = new Date()
  }, 1000)
})

onUnmounted(() => {
  if (timeInterval) {
    clearInterval(timeInterval)
  }
})

// Calculate remaining travel time for a ship
const getTravelTimeRemaining = (ship: Ship) => {
  if (ship.nav.status !== 'IN_TRANSIT') return null

  const arrivalTime = new Date(ship.nav.route.arrival)
  const now = currentTime.value
  const remaining = arrivalTime.getTime() - now.getTime()

  if (remaining <= 0) {
    // Ship has arrived, but status hasn't updated yet
    return 'Arriving...'
  }

  const seconds = Math.floor(remaining / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)

  if (hours > 0) {
    const remainingMinutes = minutes % 60
    return `${hours}h ${remainingMinutes}m`
  } else if (minutes > 0) {
    const remainingSeconds = seconds % 60
    return `${minutes}m ${remainingSeconds}s`
  } else {
    return `${seconds}s`
  }
}
</script>

<template>
  <div class="ships-list">
    <div class="ships-header" @click="isExpanded = !isExpanded">
      <h4>🚀 Fleet Overview ({{ shipsStore.ships.length }} ships)</h4>
      <button class="toggle-btn" :class="{ expanded: isExpanded }">
        {{ isExpanded ? '▼' : '▶' }}
      </button>
    </div>

    <div v-if="isExpanded" class="ships-table-container">
      <table class="ships-table">
        <thead>
          <tr>
            <th>Ship</th>
            <th>Type</th>
            <th>Status</th>
            <th>Location</th>
            <th>Fuel</th>
            <th>Cargo</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="ship in shipsStore.ships" :key="ship.symbol" class="ship-row">
            <td class="ship-name">
              <div class="ship-info">
                <strong>{{ ship.registration.name }}</strong>
                <small>{{ ship.symbol }}</small>
              </div>
            </td>
            <td class="ship-type">
              <span class="type-badge">{{ getRoleLabel(ship.registration.role) }}</span>
            </td>
            <td class="ship-status">
              <div>
                <span class="status-dot" :style="{ backgroundColor: getStatusColor(ship.nav.status) }"></span>
                <div class="status-info">
                  <div>{{ getStatusLabel(ship.nav.status) }}</div>
                  <div v-if="getTravelTimeRemaining(ship)" class="travel-time">
                    {{ getTravelTimeRemaining(ship) }}
                  </div>
                </div>
              </div>
            </td>
            <td class="ship-location">
              <div>{{ ship.nav.waypointSymbol }}</div>
              <div v-if="ship.nav.status === 'IN_TRANSIT'" class="destination">
                → {{ ship.nav.route.destination.symbol }}
              </div>
            </td>
            <td class="ship-fuel">
              <div class="resource-bar">
                <div class="resource-fill fuel"
                  :style="{ width: `${(ship.fuel.current / ship.fuel.capacity) * 100}%` }"></div>
                <span class="resource-text">{{ ship.fuel.current }}/{{ ship.fuel.capacity }}</span>
              </div>
            </td>
            <td class="ship-cargo">
              <div class="resource-bar">
                <div class="resource-fill cargo"
                  :style="{ width: `${(ship.cargo.units / ship.cargo.capacity) * 100}%` }"></div>
                <span class="resource-text">{{ ship.cargo.units }}/{{ ship.cargo.capacity }}</span>
              </div>
            </td>
            <td class="ship-actions">
              <button @click="executeOrbit(ship)"
                :disabled="ship.nav.status === 'IN_ORBIT' || shipActionLoading[ship.symbol]"
                class="action-btn orbit-btn" title="Move to orbit">
                🚀
              </button>

              <button @click="executeDock(ship)"
                :disabled="ship.nav.status === 'DOCKED' || shipActionLoading[ship.symbol]" class="action-btn dock-btn"
                title="Dock at waypoint">
                🏗️
              </button>

              <!-- Refuel button - only show if docked and can refuel -->
              <button @click="executeRefuel(ship)"
                :disabled="shipActionLoading[ship.symbol] || ship.fuel.current >= ship.fuel.capacity || !canRefuelAtLocation(ship)"
                class="action-btn refuel-btn" title="Refuel ship">
                ⛽
              </button>

              <!-- Loading indicator -->
              <span v-if="shipActionLoading[ship.symbol]" class="loading-spinner">⟳</span>

              <!-- Status indicator when in transit -->
              <span v-if="ship.nav.status === 'IN_TRANSIT'" class="transit-indicator" title="Ship in transit">
                ✈️
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.ships-list {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
  width: 100%;
}

.ships-header {
  background: #f8fafc;
  padding: 12px 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
  border-bottom: 1px solid #e5e7eb;
  transition: background-color 0.2s;
}

.ships-header:hover {
  background: #f1f5f9;
}

.ships-header h4 {
  margin: 0;
  color: #1e3a8a;
  font-size: 1rem;
}

.toggle-btn {
  background: none;
  border: none;
  color: #6b7280;
  font-size: 12px;
  cursor: pointer;
  transition: transform 0.2s;
}

.toggle-btn.expanded {
  transform: rotate(0deg);
}

.ships-table-container {
  max-height: 300px;
  overflow-y: auto;
}

.ships-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
}

.ships-table th {
  background: #f8fafc;
  padding: 8px 6px;
  text-align: left;
  font-weight: 600;
  color: #374151;
  border-bottom: 1px solid #e5e7eb;
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.3px;
}

.ships-table td {
  padding: 6px;
  border-bottom: 1px solid #f3f4f6;
  vertical-align: middle;
}

.ship-row:hover {
  background: #f9fafb;
}

.ship-name {
  min-width: 120px;
}

.ship-info strong {
  display: block;
  color: #1f2937;
  font-size: 13px;
}

.ship-info small {
  color: #6b7280;
  font-size: 10px;
}

.type-badge {
  background: #ddd6fe;
  color: #5b21b6;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 10px;
  font-weight: 500;
}

.ship-status div {
  display: flex;
  align-items: start;
  gap: 6px;
  font-size: 11px;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-top: auto;
  margin-bottom: auto;
}

.status-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.travel-time {
  font-size: 9px;
  color: #f59e0b;
  font-weight: 600;
  font-family: 'Courier New', monospace;
}

.ship-location {
  color: #6b7280;
  font-size: 11px;
  font-family: 'Courier New', monospace;
}

.destination {
  font-size: 9px;
  color: #f59e0b;
  font-style: italic;
  margin-top: 2px;
}

.resource-bar {
  position: relative;
  background: #f3f4f6;
  border-radius: 4px;
  height: 16px;
  min-width: 60px;
  overflow: hidden;
}

.resource-fill {
  height: 100%;
  border-radius: 4px;
  transition: width 0.3s ease;
}

.resource-fill.fuel {
  background: linear-gradient(90deg, #10b981, #059669);
}

.resource-fill.cargo {
  background: linear-gradient(90deg, #3b82f6, #2563eb);
}

.resource-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 9px;
  color: #374151;
  font-weight: 500;
  text-shadow: 0 0 2px rgba(255, 255, 255, 0.8);
}

.ship-actions {
  min-width: 80px;
  text-align: left;
}

.action-btn {
  background: none;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  width: 20px;
  height: 20px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin: 0 1px;
  cursor: pointer;
  font-size: 10px;
  transition: all 0.2s;
  padding: 0;
}

.action-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.action-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.orbit-btn {
  background: #dbeafe;
  border-color: #93c5fd;
  color: #1e40af;
}

.orbit-btn:hover:not(:disabled) {
  background: #bfdbfe;
  border-color: #60a5fa;
}

.dock-btn {
  background: #fef3c7;
  border-color: #fbbf24;
  color: #92400e;
}

.dock-btn:hover:not(:disabled) {
  background: #fde68a;
  border-color: #f59e0b;
}

.refuel-btn {
  background: #d1fae5;
  border-color: #34d399;
  color: #065f46;
}

.refuel-btn:hover:not(:disabled) {
  background: #a7f3d0;
  border-color: #10b981;
}

.loading-spinner {
  font-size: 12px;
  animation: spin 1s linear infinite;
  color: #6b7280;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}

.transit-indicator {
  font-size: 12px;
  color: #6b7280;
}
</style>
