<script setup lang="ts">
import { ref, computed, inject, watch, type Ref } from 'vue'
import { Position, Handle, useVueFlow, useNodeConnections, useNodesData } from '@vue-flow/core'
import type { NodeProps } from '@vue-flow/core'
import { getSystemWaypoints } from '../client/sdk.gen'
import type { Waypoint, WaypointTraitSymbol } from '../client/types.gen'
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

// Use Vue Flow's built-in data management
const { updateNodeData } = useVueFlow()

// Get connected node data using Vue Flow patterns
const connections = useNodeConnections({
  handleType: 'target',
})

const connectedNodeData = useNodesData(() => connections.value[0]?.source)

// Real waypoint traits from the SpaceTraders API
const traitOptions = [
  { value: 'MARKETPLACE' as WaypointTraitSymbol, label: 'Marketplace' },
  { value: 'SHIPYARD' as WaypointTraitSymbol, label: 'Shipyard' },
  { value: 'OUTPOST' as WaypointTraitSymbol, label: 'Outpost' },
  { value: 'TRADING_HUB' as WaypointTraitSymbol, label: 'Trading Hub' },
  { value: 'INDUSTRIAL' as WaypointTraitSymbol, label: 'Industrial' },
  { value: 'RESEARCH_FACILITY' as WaypointTraitSymbol, label: 'Research Facility' },
  { value: 'MILITARY_BASE' as WaypointTraitSymbol, label: 'Military Base' },
  { value: 'MINERAL_DEPOSITS' as WaypointTraitSymbol, label: 'Mineral Deposits' },
  { value: 'COMMON_METAL_DEPOSITS' as WaypointTraitSymbol, label: 'Common Metal Deposits' },
  { value: 'PRECIOUS_METAL_DEPOSITS' as WaypointTraitSymbol, label: 'Precious Metal Deposits' }
]

const selectedTrait = ref<WaypointTraitSymbol>('MARKETPLACE')
const waypoints = ref<Waypoint[]>([])
const isLoading = ref(false)
const error = ref('')

// Get connected ship data using Vue Flow patterns
const connectedShipData = computed(() => {
  return connectedNodeData.value?.data || null
})

// Get the system symbol from the connected ship
const connectedShipSystem = computed(() => {
  const shipData = connectedShipData.value
  if (!shipData?.ship) {
    return null // No system available without ship connection
  }
  
  // Extract system symbol from ship's waypoint symbol (format: X1-ABC-123A -> X1-ABC)
  const waypointSymbol = shipData.ship.nav.waypointSymbol
  const systemSymbol = waypointSymbol.split('-').slice(0, 2).join('-')
  return systemSymbol
})

// Calculate distance between two waypoints (assuming same system)
const calculateDistance = (waypoint1: { x: number; y: number }, waypoint2: { x: number; y: number }): number => {
  const dx = waypoint2.x - waypoint1.x
  const dy = waypoint2.y - waypoint1.y
  return Math.round(Math.sqrt(dx * dx + dy * dy))
}

const fetchWaypoints = async () => {
  if (!apiClient || !activeAgent?.value || !connectedShipSystem.value) {
    waypoints.value = []
    return
  }

  isLoading.value = true
  error.value = ''

  try {
    const response = await getSystemWaypoints({
      client: apiClient,
      path: {
        systemSymbol: connectedShipSystem.value
      },
      query: {
        traits: selectedTrait.value
      }
    })
    
    if (response.data) {
      waypoints.value = response.data.data || []
    }
  } catch (err: any) {
    error.value = 'Failed to load waypoints'
    console.error('Failed to fetch waypoints:', err)
    waypoints.value = []
  } finally {
    isLoading.value = false
  }
}

// Watch for trait changes and refetch waypoints
watch(selectedTrait, () => {
  fetchWaypoints()
}, { immediate: true })

// Watch for active agent changes and refetch waypoints
if (activeAgent) {
  watch(activeAgent, async (newAgent) => {
    if (newAgent && apiClient) {
      await fetchWaypoints()
    } else {
      waypoints.value = []
    }
  })
}

// Watch for connected ship system changes and refetch waypoints
watch(connectedShipSystem, () => {
  fetchWaypoints()
}, { immediate: true })

// Find the closest waypoint with the selected trait and calculate distance
const matchingWaypoint = computed(() => {
  if (waypoints.value.length === 0 || !connectedShipData.value?.ship) return null
  
  const ship = connectedShipData.value.ship
  const shipPosition = { x: ship.nav.route.origin.x, y: ship.nav.route.origin.y }
  
  // Find the closest waypoint by calculating distance to each one
  let closestWaypoint = waypoints.value[0]
  let closestDistance = calculateDistance(shipPosition, { x: closestWaypoint.x, y: closestWaypoint.y })
  
  for (const waypoint of waypoints.value) {
    const distance = calculateDistance(shipPosition, { x: waypoint.x, y: waypoint.y })
    if (distance < closestDistance) {
      closestDistance = distance
      closestWaypoint = waypoint
    }
  }
  
  return {
    waypoint: closestWaypoint,
    symbol: closestWaypoint.symbol,
    distance: `${closestDistance} SU`
  }
})

// Watch for changes and update the node data using Vue Flow
watch(matchingWaypoint, (newWaypoint) => {
  updateNodeData(props.id, {
    type: 'waypoint',
    waypoint: newWaypoint?.waypoint || null,
    symbol: newWaypoint?.symbol || null,
    trait: selectedTrait.value,
    distance: newWaypoint?.distance || null
  })
}, { immediate: true })

// Also watch for trait changes
watch(selectedTrait, () => {
  updateNodeData(props.id, {
    type: 'waypoint',
    waypoint: matchingWaypoint.value?.waypoint || null,
    symbol: matchingWaypoint.value?.symbol || null,
    trait: selectedTrait.value,
    distance: matchingWaypoint.value?.distance || null
  })
})
</script>

<template>
  <div class="select-waypoint-node">
    <!-- Input Handle - Left side -->
    <Handle 
      type="target" 
      :position="Position.Left" 
      id="input"
      class="input-handle"
    />

    <div class="node-content">
      <div class="node-header">
        <h4>📍 Select Waypoint</h4>
        <div class="system-info">
          System: {{ connectedShipSystem }}
        </div>
        <div class="waypoint-info">
          <div class="waypoint-symbol">
            {{ isLoading ? 'Loading...' : (matchingWaypoint ? matchingWaypoint.symbol : 'No waypoint found') }}
          </div>
          <div class="waypoint-distance" v-if="matchingWaypoint && !isLoading">
            {{ matchingWaypoint.distance }} units away
          </div>
          <div class="error-message" v-if="error">
            {{ error }}
          </div>
        </div>
      </div>
      
      <div class="node-body">
        <div class="form-group">
          <label for="trait">Trait:</label>
          <select 
            id="trait" 
            v-model="selectedTrait"
            class="trait-select"
          >
            <option 
              v-for="option in traitOptions" 
              :key="option.value" 
              :value="option.value"
            >
              {{ option.label }}
            </option>
          </select>
        </div>

        <div class="trait-badge">
          {{ traitOptions.find(t => t.value === selectedTrait)?.label }}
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
.select-waypoint-node {
  background: linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%);
  border: 2px solid #5b21b6;
  border-radius: 12px;
  min-width: 240px;
  padding: 16px;
  box-shadow: 0 4px 12px rgba(124, 58, 237, 0.3);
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
  color: #f3e8ff;
  text-align: center;
}

.system-info {
  font-size: 10px;
  color: #c4b5fd;
  text-align: center;
  margin-top: 4px;
  font-family: 'Courier New', monospace;
}

.waypoint-info {
  margin-top: 8px;
  text-align: center;
}

.waypoint-symbol {
  font-size: 12px;
  color: #e9d5ff;
  font-weight: 600;
  font-family: 'Courier New', monospace;
  background: rgba(255, 255, 255, 0.1);
  padding: 4px 8px;
  border-radius: 4px;
  margin-bottom: 4px;
}

.waypoint-distance {
  font-size: 10px;
  color: #c4b5fd;
  font-weight: 500;
}

.error-message {
  font-size: 10px;
  color: #fca5a5;
  font-weight: 500;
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
  color: #e9d5ff;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.trait-select {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 6px;
  padding: 6px 8px;
  font-size: 13px;
  color: white;
  cursor: pointer;
  transition: all 0.2s;
}

.trait-select:hover {
  background: rgba(255, 255, 255, 0.15);
  border-color: rgba(255, 255, 255, 0.3);
}

.trait-select:focus {
  outline: none;
  background: rgba(255, 255, 255, 0.2);
  border-color: #a78bfa;
  box-shadow: 0 0 0 2px rgba(167, 139, 250, 0.3);
}

.trait-select option {
  background: #5b21b6;
  color: white;
}

.trait-badge {
  padding: 6px 12px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  font-size: 11px;
  font-weight: 600;
  color: #f3e8ff;
  text-align: center;
  text-transform: uppercase;
  letter-spacing: 0.3px;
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
