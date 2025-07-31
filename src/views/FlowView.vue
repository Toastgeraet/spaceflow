<script setup lang="ts">
import { ref } from 'vue'
import type { Node, Edge, Connection } from '@vue-flow/core'  
import { VueFlow, useVueFlow } from '@vue-flow/core'
import SpecialNode from '../components/SpecialNode.vue'
import SpecialEdge from '../components/SpecialEdge.vue'
import SelectShipNode from '../components/SelectShipNode.vue'
import ShipActionNode from '../components/ShipActionNode.vue'
import TriggerNode from '../components/TriggerNode.vue'
import SelectWaypointNode from '../components/SelectWaypointNode.vue'

const { addEdges } = useVueFlow()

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
  },
  
  // Original example nodes
  {
    id: 'input-node',
    type: 'input',
    position: { x: 50, y: 350 },
    data: { label: 'Input Node' },
  },
  
  {
    id: 'default-node',
    position: { x: 250, y: 350 },
    data: { label: 'Default Node' },
  },
  
  {
    id: 'special-node',
    type: 'special',
    position: { x: 450, y: 350 },
    data: {
      label: 'Special Node',
      hello: 'world',
    },
  },
  
  {
    id: 'output-node',
    type: 'output',
    position: { x: 650, y: 350 },
    data: { label: 'Output Node' },
  },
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
  
  // Example flow
  {
    id: 'input->default',
    source: 'input-node',
    target: 'default-node',
  },
  {
    id: 'default->special',
    source: 'default-node',
    target: 'special-node',
    animated: true,
  },
  {
    id: 'special->output',
    type: 'special',
    source: 'special-node',
    target: 'output-node',
    data: {
      hello: 'edge data',
    }
  },
])

const onConnect = (connection: Connection) => {
  addEdges(connection)
}

</script>

<template>
  <div class="flow-container">
    <div class="flow-header">
      <h3>Space Navigation Flow</h3>
      <p>Interactive navigation system for SpaceTraders</p>
    </div>
    
    <div class="vue-flow-wrapper">
      <VueFlow :nodes="nodes" :edges="edges" @connect="onConnect">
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
