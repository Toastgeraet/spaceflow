<script setup lang="ts">
import { ref, computed, inject, watch } from 'vue'
import { Position, Handle } from '@vue-flow/core'
import type { NodeProps } from '@vue-flow/core'

const props = defineProps<NodeProps>()

// Inject the reactive data system
const getNodeInputData = inject<(nodeId: string) => any[]>('getNodeInputData')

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

// Get connected ship data from input nodes
const connectedShipData = computed(() => {
  if (!getNodeInputData || !props.id) return null
  
  const inputData = getNodeInputData(props.id)
  // Find the first ship data from connected nodes
  return inputData.find(data => data?.type === 'ship') || null
})

const connectedShip = computed(() => {
  const shipData = connectedShipData.value
  if (!shipData?.ship) {
    return {
      callsign: 'No Ship Connected',
      name: 'Connect a Select Ship node'
    }
  }
  
  return {
    callsign: shipData.ship.symbol,
    name: shipData.ship.registration.name
  }
})

const executeAction = () => {
  console.log(`Executing ${selectedAction.value} on ship ${connectedShip.value.callsign}`)
  // In real implementation, this would trigger the API call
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
        >
          Execute
        </button>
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
