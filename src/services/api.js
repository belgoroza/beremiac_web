// beremiac_front/src/services/api.js
// beremiac_front/src/services/api.js
import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://api.beremia.com/api/v1',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
})

const PUBLIC_ENDPOINTS = [
  '/auth/login',
  '/auth/forgot-password',
  '/auth/reset-password',
  '/health',
]

const isPublicEndpoint = (url = '') =>
  PUBLIC_ENDPOINTS.some(p => url.includes(p))

api.interceptors.request.use(
  (config) => {
    if (isPublicEndpoint(config.url)) return config          // ← NUEVO
    const token = localStorage.getItem('beremiac_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
      config.headers['X-Auth-Token'] = token
    }
    return config
  },
  (error) => Promise.reject(error)
)

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || ''
    const status = error.response?.status

    if (status === 401 && !isPublicEndpoint(url)) {          // ← NUEVO
      localStorage.removeItem('beremiac_token')
      localStorage.removeItem('beremiac_user')
      localStorage.removeItem('beremiac_permissions')
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

export default api