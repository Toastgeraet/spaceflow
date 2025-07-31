<script setup lang="ts">
import { ref, computed, inject, watch, type Ref } from 'vue'
import { Position, Handle } from '@vue-flow/core'
import type { NodeProps } from '@vue-flow/core'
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

const props = defineProps<NodeProps>()

const apiClient = inject<Client>('apiClient')
const activeAgent = inject<Ref<Agent | null>>('activeAgent')
const ships = ref<Ship[]>([])
const isLoading = ref(false)

const fetchShips = async () => {
  if (!apiClient || !activeAgent?.value) {
    ships.value = []
    return
  }

  isLoading.value = true

  try {
    const response = await getMyShips({
      client: apiClient
    })
    
    if (response.data) {
      ships.value = response.data.data || []
    }
  } catch (err) {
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

// Ship status options from API
const statusOptions = [
  { value: 'IN_TRANSIT', label: 'Traveling' },
  { value: 'IN_ORBIT', label: 'In Orbit' },
  { value: 'DOCKED', label: 'Docked' }
]

// Ship role/type options from API (selected relevant ones)
const typeOptions = [
  { value: 'HARVESTER', label: 'Miner' },
  { value: 'HAULER', label: 'Hauler' },
  { value: 'SURVEYOR', label: 'Probe' },
  { value: 'FABRICATOR', label: 'Siphon' },
  { value: 'EXPLORER', label: 'Explorer' },
  { value: 'INTERCEPTOR', label: 'Fighter' },
  { value: 'TRANSPORT', label: 'Transport' }
]

const selectedStatus = ref('IN_ORBIT')
const selectedType = ref('HARVESTER')

// Find the first matching ship based on selected criteria
const matchingShip = computed(() => {
  return ships.value.find(ship => 
    ship.nav.status === selectedStatus.value && 
    ship.registration.role === selectedType.value
  )
})
</script>

<template>
  <div class="select-ship-node">
    <!-- Input Handle - Left side -->
    <Handle 
      type="target" 
      :position="Position.Left" 
      id="input"
      class="input-handle"
    />

    <div class="node-content">
      <div class="node-header">
        <h4>🚀 Select Ship</h4>
        <div class="ship-subtitle">
          {{ isLoading ? 'Loading...' : (matchingShip ? matchingShip.registration.name : 'No match found') }}
        </div>
      </div>
      
      <div class="node-body">
        <div class="form-group">
          <label for="status">Status:</label>
          <select 
            id="status" 
            v-model="selectedStatus"
            class="ship-select"
          >
            <option 
              v-for="option in statusOptions" 
              :key="option.value" 
              :value="option.value"
            >
              {{ option.label }}
            </option>
          </select>
        </div>

        <div class="form-group">
          <label for="type">Type:</label>
          <select 
            id="type" 
            v-model="selectedType"
            class="ship-select"
          >
            <option 
              v-for="option in typeOptions" 
              :key="option.value" 
              :value="option.value"
            >
              {{ option.label }}
            </option>
          </select>
        </div>

        <div class="ship-info">
          <span class="status-indicator" :class="selectedStatus.toLowerCase()">
            {{ statusOptions.find(s => s.value === selectedStatus)?.label }}
          </span>
          <span class="type-badge">
            {{ typeOptions.find(t => t.value === selectedType)?.label }}
          </span>
        </div>
      </div>
    </div>

    <!-- Output Handle - Right side -->
    <Handle 
      type="source" 
      :position="Position.Right" 
      id="output"
      class="output-handle"
    />
  </div>
</template>

<style scoped>
.select-ship-node {
  background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
  border: 2px solid #1e40af;
  border-radius: 12px;
  min-width: 220px;
  padding: 16px;
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
  position: relative;
  color: white;
}

.node-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.node-header h4 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #f1f5f9;
  text-align: center;
}

.ship-subtitle {
  font-size: 12px;
  color: #cbd5e1;
  text-align: center;
  margin-top: 4px;
  font-weight: 500;
  min-height: 14px;
}

.node-body {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.form-group label {
  font-size: 12px;
  font-weight: 500;
  color: #e2e8f0;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.ship-select {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 6px;
  padding: 6px 8px;
  font-size: 13px;
  color: white;
  cursor: pointer;
  transition: all 0.2s;
}

.ship-select:hover {
  background: rgba(255, 255, 255, 0.15);
  border-color: rgba(255, 255, 255, 0.3);
}

.ship-select:focus {
  outline: none;
  background: rgba(255, 255, 255, 0.2);
  border-color: #60a5fa;
  box-shadow: 0 0 0 2px rgba(96, 165, 250, 0.3);
}

.ship-select option {
  background: #1e40af;
  color: white;
}

.ship-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 4px;
  gap: 8px;
}

.status-indicator {
  padding: 3px 8px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.3px;
}

.status-indicator.in_transit {
  background: #f59e0b;
  color: #451a03;
}

.status-indicator.in_orbit {
  background: #10b981;
  color: #064e3b;
}

.status-indicator.docked {
  background: #6b7280;
  color: #111827;
}

.type-badge {
  padding: 3px 8px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  font-size: 11px;
  font-weight: 500;
  color: #f1f5f9;
}

/* Handle Styles */
.input-handle {
  background: #34d399;
  border: 2px solid #10b981;
  width: 12px;
  height: 12px;
  left: -6px;
}

.output-handle {
  background: #f472b6;
  border: 2px solid #ec4899;
  width: 12px;
  height: 12px;
  right: -6px;
}

.input-handle:hover,
.output-handle:hover {
  transform: scale(1.2);
  transition: transform 0.2s;
}

/* Position handles */
:deep(.vue-flow__handle) {
  border-radius: 50%;
}
</style>
