<script setup lang="ts">
import { ref } from 'vue'
import { Position, Handle } from '@vue-flow/core'
import type { NodeProps } from '@vue-flow/core'

const props = defineProps<NodeProps>()

const isTriggered = ref(false)

const trigger = () => {
  isTriggered.value = true
  console.log('Flow triggered!')
  // Reset after animation
  setTimeout(() => {
    isTriggered.value = false
  }, 1000)
}
</script>

<template>
  <div class="trigger-node" :class="{ triggered: isTriggered }">
    <div class="node-content">
      <div class="node-header">
        <h4>🚀 Start Flow</h4>
      </div>
      
      <div class="node-body">
        <button 
          @click="trigger"
          class="trigger-btn"
          :class="{ active: isTriggered }"
        >
          {{ isTriggered ? 'TRIGGERED!' : 'TRIGGER' }}
        </button>
      </div>
    </div>

    <!-- Output Handle - Right side only -->
    <Handle 
      type="source" 
      :position="Position.Right" 
      id="output"
      class="output-handle"
    />
  </div>
</template>

<style scoped>
.trigger-node {
  background: linear-gradient(135deg, #16a34a 0%, #15803d 100%);
  border: 2px solid #166534;
  border-radius: 12px;
  min-width: 140px;
  padding: 16px;
  box-shadow: 0 4px 12px rgba(22, 163, 74, 0.3);
  position: relative;
  color: white;
  transition: all 0.3s ease;
}

.trigger-node.triggered {
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
  border-color: #b45309;
  box-shadow: 0 4px 20px rgba(245, 158, 11, 0.5);
  transform: scale(1.05);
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
  color: #f0fdf4;
  text-align: center;
}

.node-body {
  display: flex;
  justify-content: center;
}

.trigger-btn {
  background: rgba(255, 255, 255, 0.2);
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 8px;
  padding: 10px 16px;
  font-size: 12px;
  font-weight: 700;
  color: white;
  cursor: pointer;
  transition: all 0.2s;
  text-transform: uppercase;
  letter-spacing: 0.8px;
  position: relative;
  overflow: hidden;
}

.trigger-btn:hover {
  background: rgba(255, 255, 255, 0.3);
  border-color: rgba(255, 255, 255, 0.5);
  transform: translateY(-2px);
}

.trigger-btn.active {
  background: rgba(255, 255, 255, 0.4);
  border-color: rgba(255, 255, 255, 0.6);
  animation: pulse 0.5s ease-in-out;
}

.trigger-btn:active {
  transform: translateY(0);
}

@keyframes pulse {
  0% { transform: scale(1); }
  50% { transform: scale(1.1); }
  100% { transform: scale(1); }
}

/* Handle Styles */
.output-handle {
  background: #f472b6;
  border: 2px solid #ec4899;
  width: 12px;
  height: 12px;
  right: -6px;
  transition: all 0.2s;
}

.trigger-node.triggered .output-handle {
  background: #fbbf24;
  border-color: #f59e0b;
  box-shadow: 0 0 10px rgba(251, 191, 36, 0.8);
}

.output-handle:hover {
  transform: scale(1.2);
  transition: transform 0.2s;
}

/* Position handles */
:deep(.vue-flow__handle) {
  border-radius: 50%;
}
</style>
