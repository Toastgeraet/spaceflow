<script setup lang="ts">
import { ref, inject, watch, type Ref } from 'vue'
import { getMyShips } from '../client/sdk.gen'
import type { Ship } from '../client/types.gen'
import type { Client } from '../client/client'

interface Agent {
  symbol: string
  token: string
  faction: string
  credits: number
  startingSystem: string
}

const apiClient = inject<Client>('apiClient')
const activeAgent = inject<Ref<Agent | null>>('activeAgent')

const ships = ref<Ship[]>([])
const isExpanded = ref(false)
const isLoading = ref(false)
const error = ref('')

const fetchShips = async () => {
  if (!apiClient || !activeAgent?.value) {
    error.value = activeAgent?.value ? 'API client not available' : 'No active agent'
    ships.value = []
    return
  }

  isLoading.value = true
  error.value = ''

  try {
    const response = await getMyShips({
      client: apiClient
    })
    
    if (response.data) {
      ships.value = response.data.data || []
    }
  } catch (err: any) {
    error.value = 'Failed to load ships. Please check your connection.'
    console.error('Failed to fetch ships:', err)
    ships.value = []
  } finally {
    isLoading.value = false
  }
}

// Watch for active agent changes and refetch ships automatically
if (activeAgent) {
  watch(activeAgent, async (newAgent) => {
    if (newAgent && apiClient) {
      await fetchShips()
    } else {
      ships.value = []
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
</script>

<template>
  <div class="ships-list">
    <div class="ships-header" @click="isExpanded = !isExpanded">
      <h4>🚀 Fleet Overview ({{ ships.length }} ships)</h4>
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
          </tr>
        </thead>
        <tbody>
          <tr v-for="ship in ships" :key="ship.symbol" class="ship-row">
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
              <span 
                class="status-dot" 
                :style="{ backgroundColor: getStatusColor(ship.nav.status) }"
              ></span>
              {{ getStatusLabel(ship.nav.status) }}
            </td>
            <td class="ship-location">{{ ship.nav.waypointSymbol }}</td>
            <td class="ship-fuel">
              <div class="resource-bar">
                <div 
                  class="resource-fill fuel" 
                  :style="{ width: `${(ship.fuel.current / ship.fuel.capacity) * 100}%` }"
                ></div>
                <span class="resource-text">{{ ship.fuel.current }}/{{ ship.fuel.capacity }}</span>
              </div>
            </td>
            <td class="ship-cargo">
              <div class="resource-bar">
                <div 
                  class="resource-fill cargo" 
                  :style="{ width: `${(ship.cargo.units / ship.cargo.capacity) * 100}%` }"
                ></div>
                <span class="resource-text">{{ ship.cargo.units }}/{{ ship.cargo.capacity }}</span>
              </div>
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

.ship-status {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.ship-location {
  color: #6b7280;
  font-size: 11px;
  font-family: 'Courier New', monospace;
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
</style>
