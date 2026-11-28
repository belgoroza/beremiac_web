// beremiac_front/src/stores/auth.js
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '../services/api'
import { useRouter } from 'vue-router'

export const useAuthStore = defineStore('auth', () => {
  const router = useRouter()

  // Estado inicial desde localStorage
  const token = ref(localStorage.getItem('beremiac_token') || null)
  const user = ref(JSON.parse(localStorage.getItem('beremiac_user') || 'null'))
  const permissions = ref(JSON.parse(localStorage.getItem('beremiac_permissions') || '[]'))
  
  const loading = ref(false)
  const errorMsg = ref(null)

  // Getters
  const isAuthenticated = computed(() => !!token.value)
  const userRole = computed(() => user.value?.rol || null)
  const userName = computed(() => user.value?.nombre || '')
  const userInitials = computed(() => {
    if (!userName.value) return 'U'
    return userName.value.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
  })

  // Actions
  async function login(email, password) {
    loading.value = true
    errorMsg.value = null

    try {
      const response = await api.post('/auth/login', { email, password })
      const data = response.data.data

      // Guardar en estado
      token.value = data.token
      user.value = data.user
      permissions.value = data.permissions

      // Guardar en localStorage para persistencia
      localStorage.setItem('beremiac_token', data.token)
      localStorage.setItem('beremiac_user', JSON.stringify(data.user))
      localStorage.setItem('beremiac_permissions', JSON.stringify(data.permissions))

      return true
    } catch (error) {
      if (error.response && error.response.data) {
        errorMsg.value = error.response.data.message || 'Error al iniciar sesión'
      } else {
        errorMsg.value = 'Error de conexión con el servidor'
      }
      return false
    } finally {
      loading.value = false
    }
  }

  async function logout() {
    try {
      // Notificar al backend (opcional, pero buena práctica)
      await api.post('/auth/logout')
    } catch (e) {
      console.warn('Logout backend falló', e)
    } finally {
      // Limpiar estado y local storage
      token.value = null
      user.value = null
      permissions.value = []
      localStorage.removeItem('beremiac_token')
      localStorage.removeItem('beremiac_user')
      localStorage.removeItem('beremiac_permissions')
      
      router.push('/login')
    }
  }

  // Verificar si tiene un permiso específico
  function hasPermission(slug) {
    return permissions.value.includes(slug)
  }

  return {
    token, user, permissions, loading, errorMsg,
    isAuthenticated, userRole, userName, userInitials,
    login, logout, hasPermission
  }
})
