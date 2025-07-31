<script setup lang="ts">
import { ref, provide, watch } from 'vue'
import { RouterView } from 'vue-router'
import LoginForm from './components/LoginForm.vue'
import AgentManager from './components/AgentManager.vue'
import ShipsList from './components/ShipsList.vue'
import { client } from './client/client.gen'

interface Agent {
  symbol: string
  token: string
  faction: string
  credits: number
  startingSystem: string
}

const accountToken = ref('')
const activeAgent = ref<Agent | null>(null)
const isLoggedIn = ref(false)

const handleLogin = (token: string) => {
  accountToken.value = token
  isLoggedIn.value = true
}

const handleAgentSelected = (agent: Agent) => {
  activeAgent.value = agent
}

// Configure the API client with the active agent's token
const configureApiClient = (token: string) => {
  client.setConfig({
    baseUrl: 'https://api.spacetraders.io/v2',
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
}

// Provide the configured client and reactive agent state to child components
provide('apiClient', client)
provide('activeAgent', activeAgent)

// Watch for active agent changes and configure client accordingly
watch(activeAgent, (newAgent) => {
  if (newAgent) {
    configureApiClient(newAgent.token)
  }
}, { immediate: true })
</script>

<template>
  <div class="app">
    <!-- Login Form -->
    <LoginForm 
      v-if="!isLoggedIn" 
      @login="handleLogin" 
    />

    <!-- Agent Management -->
    <div v-else class="main-content">
      <AgentManager 
        :account-token="accountToken"
        @agent-selected="handleAgentSelected"
      />

      <!-- Game Interface (placeholder for future development) -->
      <div v-if="activeAgent" class="game-interface">
        <div class="game-header">
          <h2>Welcome, {{ activeAgent.symbol }}!</h2>
          <div class="agent-status">
            <p><strong>Credits:</strong> {{ activeAgent.credits.toLocaleString() }}</p>
            <p><strong>Faction:</strong> {{ activeAgent.faction }}</p>
            <p><strong>System:</strong> {{ activeAgent.startingSystem }}</p>
          </div>
        </div>
        
        <div class="game-content">
          <ShipsList />
        </div>
      </div>

      <!-- Router Outlet - Bottom Half -->
      <div class="router-outlet">
        <RouterView />
      </div>
    </div>
  </div>
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  background-color: #f3f4f6;
}

.app {
  min-height: 100vh;
}

.main-content {
  min-height: 100vh;
  background: #f3f4f6;
  display: flex;
  flex-direction: column;
}

.game-interface {
  background: white;
  border-radius: 12px;
  margin: 20px;
  padding: 30px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  flex: 0 0 auto;
}

.router-outlet {
  height: 1px;
  min-height: 50vh;
  margin: 20px;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.game-header {
  border-bottom: 2px solid #e5e7eb;
  padding-bottom: 20px;
  margin-bottom: 30px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 20px;
}

.game-header h2 {
  color: #1e3a8a;
  font-size: 1.75rem;
}

.agent-status {
  display: flex;
  gap: 30px;
  flex-wrap: wrap;
}

.agent-status p {
  color: #4b5563;
  font-size: 0.95rem;
}

.game-content {
  display: flex;
  justify-content: center;
  min-height: 300px;
}

.placeholder-message {
  text-align: center;
  color: #6b7280;
  max-width: 600px;
}

.placeholder-message h3 {
  color: #1e3a8a;
  margin-bottom: 16px;
  font-size: 1.5rem;
}

.placeholder-message p {
  margin-bottom: 12px;
  line-height: 1.6;
}

@media (max-width: 768px) {
  .game-header {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .agent-status {
    flex-direction: column;
    gap: 8px;
  }
  
  .game-interface {
    margin: 10px;
    padding: 20px;
  }
}
</style>
