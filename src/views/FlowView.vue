<script setup lang="ts">
import { ref, reactive, watch, provide } from 'vue'
import type { Node, Edge, Connection } from '@vue-flow/core'  
import { VueFlow, useVueFlow } from '@vue-flow/core'
import SpecialNode from '../components/SpecialNode.vue'
import SpecialEdge from '../components/SpecialEdge.vue'
import SelectShipNode from '../components/SelectShipNode.vue'
import ShipActionNode from '../components/ShipActionNode.vue'
import TriggerNode from '../components/TriggerNode.vue'
import SelectWaypointNode from '../components/SelectWaypointNode.vue'

const { addEdges, removeEdges } = useVueFlow()

// Reactive data store for each node
const nodeData = reactive<Record<string, any>>({})

// Connection tracking - maps target nodes to their source nodes
const nodeConnections = reactive<Record<string, string[]>>({})

// Provide the reactive data system to child nodes
provide('nodeData', nodeData)
provide('nodeConnections', nodeConnections)

// Function to get input data for a target node
const getNodeInputData = (nodeId: string) => {
  const sourceNodeIds = nodeConnections[nodeId] || []
  return sourceNodeIds.map(sourceId => nodeData[sourceId]).filter(Boolean)
}

provide('getNodeInputData', getNodeInputData)

// Define the nodes for the comprehensive SpaceTraders flow
const nodes = ref<Node[]>([
  // Trigger node - starts the flow
  {
    id: 'trigger',
    type: 'trigger',
    position: { x: 50, y: 100 },
    data: {},
  },
  
  // Select ship node
  {
    id: 'select-ship',
    type: 'select-ship',
    position: { x: 250, y: 50 },
    data: {},
  },
  
  // Select waypoint node
  {
    id: 'select-waypoint',
    type: 'select-waypoint',
    position: { x: 250, y: 200 },
    data: {},
  },
  
  // Ship action node
  {
    id: 'ship-action',
    type: 'ship-action',
    position: { x: 550, y: 100 },
    data: {},
  }
])

// Define the edges connecting the nodes
const edges = ref<Edge[]>([
  // Main SpaceTraders flow
  {
    id: 'trigger->select-ship',
    source: 'trigger',
    target: 'select-ship',
  },
  {
    id: 'select-ship->ship-action',
    source: 'select-ship',
    target: 'ship-action',
  },
  {
    id: 'select-waypoint->ship-action',
    source: 'select-waypoint',
    target: 'ship-action',
  },
])

// Initialize existing edge connections
const initializeConnections = () => {
  edges.value.forEach(edge => {
    if (!nodeConnections[edge.target]) {
      nodeConnections[edge.target] = []
    }
    if (!nodeConnections[edge.target].includes(edge.source)) {
      nodeConnections[edge.target].push(edge.source)
    }
  })
}

// Initialize connections after edges are defined
initializeConnections()

const onConnect = (connection: Connection) => {
  // Add the edge
  addEdges(connection)
  
  // Track the connection for data flow
  if (connection.target && connection.source) {
    if (!nodeConnections[connection.target]) {
      nodeConnections[connection.target] = []
    }
    if (!nodeConnections[connection.target].includes(connection.source)) {
      nodeConnections[connection.target].push(connection.source)
    }
  }
}

// Handle edge removal
const onEdgesChange = (changes: any[]) => {
  changes.forEach(change => {
    if (change.type === 'remove') {
      const edge = edges.value.find(e => e.id === change.id)
      if (edge) {
        // Remove the connection tracking
        if (nodeConnections[edge.target]) {
          nodeConnections[edge.target] = nodeConnections[edge.target].filter(
            sourceId => sourceId !== edge.source
          )
          if (nodeConnections[edge.target].length === 0) {
            delete nodeConnections[edge.target]
          }
        }
      }
    }
  })
}

</script>

<template>
  <div class="flow-container">
    <div class="flow-header">
      <h3>Space Navigation Flow</h3>
      <p>Interactive navigation system for SpaceTraders</p>
    </div>
    
    <div class="vue-flow-wrapper">
      <VueFlow :nodes="nodes" :edges="edges" @connect="onConnect" @edges-change="onEdgesChange" edgesUpdatable>
        <!-- Custom node slots -->
        <template #node-special="specialNodeProps">
          <SpecialNode v-bind="specialNodeProps" />
        </template>

        <template #node-select-ship="selectShipNodeProps">
          <SelectShipNode v-bind="selectShipNodeProps" />
        </template>

        <template #node-ship-action="shipActionNodeProps">
          <ShipActionNode v-bind="shipActionNodeProps" />
        </template>

        <template #node-trigger="triggerNodeProps">
          <TriggerNode v-bind="triggerNodeProps" />
        </template>

        <template #node-select-waypoint="selectWaypointNodeProps">
          <SelectWaypointNode v-bind="selectWaypointNodeProps" />
        </template>

        <!-- Custom edge slot -->
        <template #edge-special="specialEdgeProps">
          <SpecialEdge v-bind="specialEdgeProps" />
        </template>
      </VueFlow>
    </div>
  </div>
</template>

<style>
/* Import Vue Flow styles */
@import '@vue-flow/core/dist/style.css';
@import '@vue-flow/core/dist/theme-default.css';
</style>

<style scoped>
.flow-container {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: white;
}

.flow-header {
  padding: 20px;
  border-bottom: 2px solid #e5e7eb;
  background: #f8fafc;
}

.flow-header h3 {
  color: #1e3a8a;
  margin-bottom: 8px;
  font-size: 1.25rem;
}

.flow-header p {
  color: #6b7280;
  margin: 0;
}

.vue-flow-wrapper {
  flex: 1;
  position: relative;
}
</style>
