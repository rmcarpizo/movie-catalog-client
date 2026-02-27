import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

// Decode a JWT payload without a library (safe, no verification needed on client)
function decodeToken(token) {
  try {
    const payload = token.split('.')[1]
    return JSON.parse(atob(payload))
  } catch {
    return null
  }
}

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('token') || null)

  const user = computed(() => (token.value ? decodeToken(token.value) : null))
  const isLoggedIn = computed(() => !!token.value)
  const isAdmin = computed(() => user.value?.isAdmin === true)

  function setToken(newToken) {
    token.value = newToken
    localStorage.setItem('token', newToken)
  }

  function logout() {
    token.value = null
    localStorage.removeItem('token')
  }

  return { token, user, isLoggedIn, isAdmin, setToken, logout }
})
