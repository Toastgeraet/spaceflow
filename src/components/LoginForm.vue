<script setup lang="ts">
import { ref, onMounted } from 'vue'

interface LoginFormProps {}

const emit = defineEmits<{
  login: [token: string]
}>()

const accountToken = ref('')
const rememberLogin = ref(true)
const isLoading = ref(false)
const error = ref('')

onMounted(() => {
  // Check if there's a saved account token
  const savedToken = localStorage.getItem('spacetraders_account_token')
  if (savedToken) {
    accountToken.value = savedToken
    emit('login', savedToken)
  }
})

const handleLogin = async () => {
  if (!accountToken.value.trim()) {
    error.value = 'Please enter your account token'
    return
  }

  isLoading.value = true
  error.value = ''

  try {
    // Store the token if remember login is checked
    if (rememberLogin.value) {
      localStorage.setItem('spacetraders_account_token', accountToken.value)
    } else {
      localStorage.removeItem('spacetraders_account_token')
    }

    emit('login', accountToken.value)
  } catch (err) {
    error.value = 'Failed to login. Please check your token.'
  } finally {
    isLoading.value = false
  }
}

const handleLogout = () => {
  localStorage.removeItem('spacetraders_account_token')
  localStorage.removeItem('spacetraders_agents')
  localStorage.removeItem('spacetraders_active_agent')
  accountToken.value = ''
  location.reload()
}
</script>

<template>
  <div class="login-form">
    <div class="login-card">
      <h1>SpaceTraders Login</h1>
      
      <form @submit.prevent="handleLogin">
        <div class="form-group">
          <label for="accountToken">Account Token:</label>
          <input
            id="accountToken"
            v-model="accountToken"
            type="password"
            placeholder="Enter your SpaceTraders account token"
            required
            :disabled="isLoading"
          />
        </div>

        <div class="form-group checkbox-group">
          <label>
            <input
              v-model="rememberLogin"
              type="checkbox"
              :disabled="isLoading"
            />
            Remember login
          </label>
        </div>

        <div v-if="error" class="error">
          {{ error }}
        </div>

        <div class="form-actions">
          <button type="submit" :disabled="isLoading || !accountToken.trim()">
            {{ isLoading ? 'Logging in...' : 'Login' }}
          </button>
          
          <button 
            v-if="accountToken" 
            type="button" 
            @click="handleLogout" 
            class="logout-btn"
            :disabled="isLoading"
          >
            Logout
          </button>
        </div>
      </form>

      <div class="help-text">
        <p>Need an account token? Visit <a href="https://api.spacetraders.io/v2/documentation/json" target="_blank">SpaceTraders API Documentation</a> to get started.</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.login-form {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%);
  padding: 20px;
}

.login-card {
  background: white;
  border-radius: 12px;
  padding: 40px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
  width: 100%;
  max-width: 500px;
}

h1 {
  text-align: center;
  color: #1e3a8a;
  margin-bottom: 30px;
  font-size: 2rem;
}

.form-group {
  margin-bottom: 20px;
}

label {
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
  color: #374151;
}

input[type="password"] {
  width: 100%;
  padding: 12px;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  font-size: 16px;
  transition: border-color 0.2s;
}

input[type="password"]:focus {
  outline: none;
  border-color: #3b82f6;
}

input[type="password"]:disabled {
  background-color: #f3f4f6;
  cursor: not-allowed;
}

.checkbox-group label {
  display: flex;
  align-items: center;
  cursor: pointer;
}

.checkbox-group input[type="checkbox"] {
  width: auto;
  margin-right: 8px;
  margin-bottom: 0;
}

.error {
  color: #dc2626;
  background-color: #fef2f2;
  padding: 12px;
  border-radius: 6px;
  border: 1px solid #fecaca;
  margin-bottom: 20px;
}

.form-actions {
  display: flex;
  gap: 12px;
}

button {
  flex: 1;
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

button[type="submit"] {
  background-color: #3b82f6;
  color: white;
}

button[type="submit"]:hover:not(:disabled) {
  background-color: #2563eb;
}

button[type="submit"]:disabled {
  background-color: #9ca3af;
  cursor: not-allowed;
}

.logout-btn {
  background-color: #6b7280;
  color: white;
}

.logout-btn:hover:not(:disabled) {
  background-color: #4b5563;
}

.help-text {
  margin-top: 30px;
  text-align: center;
  color: #6b7280;
  font-size: 14px;
}

.help-text a {
  color: #3b82f6;
  text-decoration: none;
}

.help-text a:hover {
  text-decoration: underline;
}
</style>
