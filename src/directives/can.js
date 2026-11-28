// beremiac_front/src/directives/can.js
import { useAuthStore } from '../stores/auth'

export const canDirective = {
  mounted(el, binding) {
    // Accedemos al store de Pinia
    const authStore = useAuthStore()
    const required = binding.value

    if (required && !authStore.hasPermission(required)) {
      // Si no tiene el permiso, removemos el elemento del DOM
      el.parentNode && el.parentNode.removeChild(el)
    }
  }
}
