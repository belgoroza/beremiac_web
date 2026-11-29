// beremiac_front/src/stores/spinner.js
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useSpinnerStore = defineStore('spinner', () => {
  const count = ref(0)
  const message = ref('Procesando...')

  const show = (msg = 'Procesando...') => {
    count.value++
    message.value = msg
  }
  const hide = () => {
    count.value = Math.max(0, count.value - 1)
  }
  const reset = () => {
    count.value = 0
  }

  return { count, message, show, hide, reset }
})