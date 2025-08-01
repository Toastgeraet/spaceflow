<script setup lang="ts">
import { ref, computed, inject, watch, type Ref } from 'vue'
import { Position, Handle, useVueFlow, useNodeConnections, useNodesData } from '@vue-flow/core'
import type { NodeProps } from '@vue-flow/core'
import { navigateShip } from '../client/sdk.gen'
import type { Client } from '../client/client'
import { useShipsStore } from '../stores/ships'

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
const shipsStore = useShipsStore()

// Use Vue Flow's built-in data management
const { updateNodeData } = useVueFlow()

// Get connected node data using Vue Flow patterns
const connections = useNodeConnections({
  handleType: 'target',
})

const connectedNodesData = useNodesData(() => connections.value.map(conn => conn.source))

// Ship actions available in the API
const actionOptions = [
  { value: 'navigate', label: 'Navigate' },
  { value: 'extract', label: 'Extract Resources' },
  { value: 'dock', label: 'Dock Ship' },
  { value: 'orbit', label: 'Orbit Ship' },
  { value: 'refuel', label: 'Refuel Ship' },
  { value: 'scan', label: 'Scan Systems' },
  { value: 'survey', label: 'Create Survey' },
  { value: 'chart', label: 'Chart Waypoint' }
]

const selectedAction = ref('navigate')
const isExecuting = ref(false)
const executionResult = ref('')

// Get connected ship and waypoint data using Vue Flow patterns
const connectedShips = computed(() => {
  return connectedNodesData.value
    .filter(nodeData => nodeData?.data?.type === 'ship')
    .map(nodeData => nodeData.data)
})

const connectedWaypoints = computed(() => {
  return connectedNodesData.value
    .filter(nodeData => nodeData?.data?.type === 'waypoint')
    .map(nodeData => nodeData.data)
})

const connectedShip = computed(() => {
  if (connectedShips.value.length === 0) {
    return {
      callsign: 'No Ship Connected',
      name: 'Connect a Select Ship node'
    }
  }
  
  const shipData = connectedShips.value[0]
  if (!shipData || !shipData.ship) {
    return {
      callsign: 'No Ship Found',
      name: 'No matching ship available'
    }
  }
  
  return {
    callsign: shipData.ship.symbol,
    name: shipData.ship.registration.name
  }
})

const executeAction = async () => {
  if (selectedAction.value === 'navigate') {
    await executeNavigate()
  } else {
    console.log(`Action ${selectedAction.value} not yet implemented`)
    executionResult.value = 'Action not yet implemented'
  }
}

const executeNavigate = async () => {
  if (!apiClient || !activeAgent?.value) {
    executionResult.value = 'No API client or agent available'
    return
  }

  if (connectedShips.value.length === 0) {
    executionResult.value = 'No ships connected'
    return
  }

  if (connectedWaypoints.value.length === 0) {
    executionResult.value = 'No waypoint connected'
    return
  }

  isExecuting.value = true
  executionResult.value = 'Executing...'

  try {
    const results = []
    
    // Execute navigate for all connected ships
    for (const shipData of connectedShips.value) {
      if (!shipData || !shipData.ship) {
        console.warn('Skipping ship with no data')
        continue
      }
      
      const waypoint = connectedWaypoints.value[0] // Use first connected waypoint
      if (!waypoint || !waypoint.symbol) {
        console.warn('Skipping waypoint with no symbol')
        continue
      }
      
      const response = await navigateShip({
        client: apiClient,
        path: {
          shipSymbol: shipData.ship.symbol
        },
        body: {
          waypointSymbol: waypoint.symbol
        }
      })
      
      if (response.data && response.data.data) {
        // Find the existing ship in the store and update it with navigation data
        const existingShip = shipsStore.ships.find(s => s.symbol === shipData.ship.symbol)
        if (existingShip) {
          // Update the ship with the new navigation data from the API response
          const updatedShip = {
            ...existingShip,
            nav: response.data.data.nav,
            fuel: response.data.data.fuel
          }
          
          // Add events if they exist in the response
          if (response.data.data.events) {
            (updatedShip as any).events = response.data.data.events
          }
          
          shipsStore.updateShip(updatedShip)
        }
        results.push(`${shipData.ship.symbol} navigating to ${waypoint.symbol}`)
      }
    }
    
    executionResult.value = results.join(', ') || 'Navigation commands sent'
    
    // Update node data with execution result
    updateNodeData(props.id, {
      type: 'action_result',
      action: selectedAction.value,
      result: executionResult.value,
      timestamp: new Date().toISOString()
    })
    
  } catch (error: any) {
    console.error('Navigation failed:', error)
    executionResult.value = `Navigation failed: ${error.message || 'Unknown error'}`
  } finally {
    isExecuting.value = false
  }
}
</script>

<template>
  <div class="ship-action-node">
    <!-- Input Handle - Left side -->
    <Handle 
      type="target" 
      :position="Position.Left" 
      id="input"
      class="input-handle"
    />

    <div class="node-content">
      <div class="node-header">
        <h4>⚡ Ship Action</h4>
        <div class="ship-callsign">
          {{ connectedShip.callsign }}
        </div>
      </div>
      
      <div class="node-body">
        <div class="form-group">
          <label for="action">Action:</label>
          <select 
            id="action" 
            v-model="selectedAction"
            class="action-select"
          >
            <option 
              v-for="option in actionOptions" 
              :key="option.value" 
              :value="option.value"
            >
              {{ option.label }}
            </option>
          </select>
        </div>

        <button 
          @click="executeAction"
          class="execute-btn"
          :disabled="isExecuting"
        >
          {{ isExecuting ? 'Executing...' : 'Execute' }}
        </button>

        <div v-if="executionResult" class="execution-result">
          {{ executionResult }}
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
.ship-action-node {
  background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%);
  border: 2px solid #991b1b;
  border-radius: 12px;
  min-width: 200px;
  padding: 16px;
  box-shadow: 0 4px 12px rgba(220, 38, 38, 0.3);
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
  color: #fef2f2;
  text-align: center;
}

.ship-callsign {
  font-size: 11px;
  color: #fecaca;
  text-align: center;
  margin-top: 4px;
  font-weight: 500;
  font-family: 'Courier New', monospace;
  background: rgba(255, 255, 255, 0.1);
  padding: 2px 6px;
  border-radius: 4px;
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
  color: #fecaca;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.action-select {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 6px;
  padding: 6px 8px;
  font-size: 13px;
  color: white;
  cursor: pointer;
  transition: all 0.2s;
}

.action-select:hover {
  background: rgba(255, 255, 255, 0.15);
  border-color: rgba(255, 255, 255, 0.3);
}

.action-select:focus {
  outline: none;
  background: rgba(255, 255, 255, 0.2);
  border-color: #fca5a5;
  box-shadow: 0 0 0 2px rgba(252, 165, 165, 0.3);
}

.action-select option {
  background: #991b1b;
  color: white;
}

.execute-btn {
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 6px;
  padding: 8px 12px;
  font-size: 13px;
  font-weight: 600;
  color: white;
  cursor: pointer;
  transition: all 0.2s;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.execute-btn:hover {
  background: rgba(255, 255, 255, 0.3);
  border-color: rgba(255, 255, 255, 0.4);
  transform: translateY(-1px);
}

.execute-btn:active {
  transform: translateY(0);
}

.execute-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.execute-btn:disabled:hover {
  background: rgba(255, 255, 255, 0.2);
  border-color: rgba(255, 255, 255, 0.3);
  transform: none;
}

.execution-result {
  font-size: 11px;
  color: #fecaca;
  background: rgba(0, 0, 0, 0.2);
  padding: 6px 8px;
  border-radius: 4px;
  border-left: 3px solid #34d399;
  font-family: 'Courier New', monospace;
  line-height: 1.3;
  word-break: break-word;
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
