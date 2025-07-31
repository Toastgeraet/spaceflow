<script setup lang="ts">
import { ref } from 'vue'
import type { Node, Edge } from '@vue-flow/core'  
import { VueFlow } from '@vue-flow/core'
import SpecialNode from '../components/SpecialNode.vue'
import SpecialEdge from '../components/SpecialEdge.vue'
import SelectShipNode from '../components/SelectShipNode.vue'

// Define the nodes for the flow
const nodes = ref<Node[]>([
  {
    id: '1',
    type: 'input',
    position: { x: 250, y: 5 },
    data: { label: 'Start Navigation' },
  },
  {
    id: '2',
    position: { x: 100, y: 100 },
    data: { label: 'System Scanner' },
  },
  {
    id: '3',
    type: 'output',
    position: { x: 400, y: 200 },
    data: { label: 'Target Destination' },
  },
  {
    id: '4',
    type: 'special',
    position: { x: 250, y: 150 },
    data: {
      label: 'Space Station',
      hello: 'docking bay',
    },
  },
  {
    id: '5',
    type: 'select-ship',
    position: { x: 50, y: 250 },
    data: {},
  },
])

// Define the edges connecting the nodes
const edges = ref<Edge[]>([
  {
    id: 'e1->2',
    source: '1',
    target: '2',
  },
  {
    id: 'e2->4',
    source: '2',
    target: '4',
    animated: true,
  },
  {
    id: 'e4->3',
    type: 'special',
    source: '4',
    target: '3',
    data: {
      hello: 'navigation route',
    }
  },
])
</script>

<template>
  <div class="flow-container">
    <div class="flow-header">
      <h3>Space Navigation Flow</h3>
      <p>Interactive navigation system for SpaceTraders</p>
    </div>
    
    <div class="vue-flow-wrapper">
      <VueFlow :nodes="nodes" :edges="edges">
        <!-- Custom node slot -->
        <template #node-special="specialNodeProps">
          <SpecialNode v-bind="specialNodeProps" />
        </template>

        <!-- Select Ship node slot -->
        <template #node-select-ship="selectShipNodeProps">
          <SelectShipNode v-bind="selectShipNodeProps" />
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
