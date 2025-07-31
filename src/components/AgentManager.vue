<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { register, getFactions } from '../client/sdk.gen'
import type { Faction, FactionSymbol } from '../client/types.gen'

interface Agent {
  symbol: string
  token: string
  faction: string
  credits: number
  startingSystem: string
}

const props = defineProps<{
  accountToken: string
}>()

const emit = defineEmits<{
  agentSelected: [agent: Agent]
}>()

const agents = ref<Agent[]>([])
const activeAgent = ref<Agent | null>(null)
const factions = ref<Faction[]>([])
const showCreateForm = ref(false)
const isLoading = ref(false)
const error = ref('')

// Create agent form
const newAgentCallSign = ref('')
const selectedFaction = ref('')
const creatingAgent = ref(false)

const hasAgents = computed(() => agents.value.length > 0)

onMounted(async () => {
  loadAgents()
  await loadFactions()
})

const loadAgents = () => {
  const savedAgents = localStorage.getItem('spacetraders_agents')
  const savedActiveAgent = localStorage.getItem('spacetraders_active_agent')
  
  if (savedAgents) {
    agents.value = JSON.parse(savedAgents)
  }
  
  if (savedActiveAgent) {
    const activeAgentSymbol = JSON.parse(savedActiveAgent)
    activeAgent.value = agents.value.find(agent => agent.symbol === activeAgentSymbol) || null
    if (activeAgent.value) {
      emit('agentSelected', activeAgent.value)
    }
  }
}

const loadFactions = async () => {
  isLoading.value = true
  error.value = ''
  
  try {
    const response = await getFactions({
      headers: {
        Authorization: `Bearer ${props.accountToken}`
      }
    })
    
    if (response.data) {
      factions.value = response.data.data || []
      // Set default faction to COSMIC if available
      const cosmicFaction = factions.value.find(f => f.symbol === 'COSMIC')
      if (cosmicFaction) {
        selectedFaction.value = cosmicFaction.symbol
      }
    }
  } catch (err) {
    error.value = 'Failed to load factions. Please check your account token.'
    console.error('Failed to load factions:', err)
  } finally {
    isLoading.value = false
  }
}

const createAgent = async () => {
  if (!newAgentCallSign.value.trim() || !selectedFaction.value) {
    error.value = 'Please enter a call sign and select a faction'
    return
  }

  // Validate call sign (3-14 characters)
  if (newAgentCallSign.value.length < 3 || newAgentCallSign.value.length > 14) {
    error.value = 'Call sign must be between 3 and 14 characters'
    return
  }

  // Check if agent already exists
  if (agents.value.some(agent => agent.symbol.toUpperCase() === newAgentCallSign.value.toUpperCase())) {
    error.value = 'An agent with this call sign already exists'
    return
  }

  creatingAgent.value = true
  error.value = ''

  try {
    const response = await register({
      body: {
        symbol: newAgentCallSign.value,
        faction: selectedFaction.value as FactionSymbol
      },
      headers: {
        Authorization: `Bearer ${props.accountToken}`
      }
    })

    if (response.data) {
      const { agent, token } = response.data.data
      const newAgent: Agent = {
        symbol: agent.symbol,
        token: token,
        faction: selectedFaction.value,
        credits: agent.credits,
        startingSystem: agent.headquarters
      }

      agents.value.push(newAgent)
      saveAgents()
      
      // Reset form
      newAgentCallSign.value = ''
      selectedFaction.value = factions.value.find(f => f.symbol === 'COSMIC')?.symbol || ''
      showCreateForm.value = false

      // Automatically select the new agent
      selectAgent(newAgent)
    }
  } catch (err: any) {
    if (err.response?.data?.error?.message) {
      error.value = err.response.data.error.message
    } else {
      error.value = 'Failed to create agent. Please try again.'
    }
    console.error('Failed to create agent:', err)
  } finally {
    creatingAgent.value = false
  }
}

const selectAgent = (agent: Agent) => {
  activeAgent.value = agent
  localStorage.setItem('spacetraders_active_agent', JSON.stringify(agent.symbol))
  emit('agentSelected', agent)
}

const saveAgents = () => {
  localStorage.setItem('spacetraders_agents', JSON.stringify(agents.value))
}

const deleteAgent = (agent: Agent) => {
  if (confirm(`Are you sure you want to delete agent "${agent.symbol}"? This action cannot be undone.`)) {
    agents.value = agents.value.filter(a => a.symbol !== agent.symbol)
    saveAgents()
    
    if (activeAgent.value?.symbol === agent.symbol) {
      activeAgent.value = null
      localStorage.removeItem('spacetraders_active_agent')
    }
  }
}
</script>

<template>
  <div class="agent-manager">
    <div class="manager-header">
      <h2>Agent Management</h2>
      <button 
        @click="showCreateForm = !showCreateForm" 
        class="create-btn"
        :disabled="isLoading"
      >
        {{ showCreateForm ? 'Cancel' : 'Create New Agent' }}
      </button>
    </div>

    <div v-if="error" class="error">
      {{ error }}
    </div>

    <!-- Create Agent Form -->
    <div v-if="showCreateForm" class="create-form">
      <h3>Create New Agent</h3>
      
      <div class="form-group">
        <label for="callSign">Call Sign (3-14 characters):</label>
        <input
          id="callSign"
          v-model="newAgentCallSign"
          type="text"
          placeholder="Enter agent call sign"
          maxlength="14"
          :disabled="creatingAgent"
          @input="newAgentCallSign = newAgentCallSign.toUpperCase()"
        />
      </div>

      <div class="form-group">
        <label for="faction">Starting Faction:</label>
        <select 
          id="faction" 
          v-model="selectedFaction" 
          :disabled="creatingAgent || isLoading"
        >
          <option value="">Select a faction</option>
          <option 
            v-for="faction in factions" 
            :key="faction.symbol" 
            :value="faction.symbol"
          >
            {{ faction.name }} ({{ faction.symbol }})
          </option>
        </select>
      </div>

      <div v-if="selectedFaction" class="faction-info">
        <h4>{{ factions.find(f => f.symbol === selectedFaction)?.name }}</h4>
        <p>{{ factions.find(f => f.symbol === selectedFaction)?.description }}</p>
        <p><strong>Headquarters:</strong> {{ factions.find(f => f.symbol === selectedFaction)?.headquarters || 'Unknown' }}</p>
      </div>

      <div class="form-actions">
        <button 
          @click="createAgent" 
          :disabled="creatingAgent || !newAgentCallSign.trim() || !selectedFaction"
          class="create-agent-btn"
        >
          {{ creatingAgent ? 'Creating Agent...' : 'Create Agent' }}
        </button>
      </div>
    </div>

    <!-- Agent List -->
    <div v-if="hasAgents" class="agents-list">
      <h3>Your Agents</h3>
      
      <div class="agents-grid">
        <div 
          v-for="agent in agents" 
          :key="agent.symbol" 
          class="agent-card"
          :class="{ active: activeAgent?.symbol === agent.symbol }"
        >
          <div class="agent-info">
            <h4>{{ agent.symbol }}</h4>
            <p><strong>Faction:</strong> {{ agent.faction }}</p>
            <p><strong>Credits:</strong> {{ agent.credits.toLocaleString() }}</p>
            <p><strong>System:</strong> {{ agent.startingSystem }}</p>
          </div>
          
          <div class="agent-actions">
            <button 
              v-if="activeAgent?.symbol !== agent.symbol"
              @click="selectAgent(agent)"
              class="select-btn"
            >
              Select Agent
            </button>
            
            <span v-else class="active-label">Active Agent</span>
            
            <button 
              @click="deleteAgent(agent)"
              class="delete-btn"
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>

    <div v-else-if="!showCreateForm" class="no-agents">
      <h3>No Agents Found</h3>
      <p>Create your first agent to start playing SpaceTraders!</p>
    </div>
  </div>
</template>

<style scoped>
.agent-manager {
  max-width: 1200px;
  padding: 20px;
}

.manager-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
}

.manager-header h2 {
  color: #1e3a8a;
  margin: 0;
}

.create-btn {
  background-color: #10b981;
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s;
}

.create-btn:hover:not(:disabled) {
  background-color: #059669;
}

.create-btn:disabled {
  background-color: #9ca3af;
  cursor: not-allowed;
}

.error {
  color: #dc2626;
  background-color: #fef2f2;
  padding: 12px;
  border-radius: 6px;
  border: 1px solid #fecaca;
  margin-bottom: 20px;
}

.create-form {
  background: white;
  padding: 30px;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  margin-bottom: 30px;
}

.create-form h3 {
  color: #1e3a8a;
  margin-bottom: 20px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
  color: #374151;
}

.form-group input,
.form-group select {
  width: 100%;
  padding: 12px;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  font-size: 16px;
  transition: border-color 0.2s;
}

.form-group input:focus,
.form-group select:focus {
  outline: none;
  border-color: #3b82f6;
}

.faction-info {
  background-color: #f8fafc;
  padding: 16px;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  margin-bottom: 20px;
}

.faction-info h4 {
  color: #1e3a8a;
  margin: 0 0 8px 0;
}

.faction-info p {
  margin: 4px 0;
  color: #4b5563;
}

.create-agent-btn {
  background-color: #3b82f6;
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s;
}

.create-agent-btn:hover:not(:disabled) {
  background-color: #2563eb;
}

.create-agent-btn:disabled {
  background-color: #9ca3af;
  cursor: not-allowed;
}

.agents-list h3 {
  color: #1e3a8a;
  margin-bottom: 20px;
}

.agents-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.agent-card {
  background: white;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  border: 2px solid transparent;
  transition: all 0.2s;
}

.agent-card.active {
  border-color: #10b981;
  background-color: #f0fdf4;
}

.agent-info h4 {
  color: #1e3a8a;
  margin: 0 0 12px 0;
  font-size: 1.25rem;
}

.agent-info p {
  margin: 4px 0;
  color: #4b5563;
}

.agent-actions {
  margin-top: 16px;
  display: flex;
  gap: 8px;
  align-items: center;
}

.select-btn {
  background-color: #3b82f6;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s;
  flex: 1;
}

.select-btn:hover {
  background-color: #2563eb;
}

.active-label {
  color: #10b981;
  font-weight: 600;
  flex: 1;
  text-align: center;
}

.delete-btn {
  background-color: #dc2626;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s;
}

.delete-btn:hover {
  background-color: #b91c1c;
}

.no-agents {
  text-align: center;
  background: white;
  padding: 40px;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.no-agents h3 {
  color: #1e3a8a;
  margin-bottom: 12px;
}

.no-agents p {
  color: #6b7280;
}
</style>
