// beremiac_front/src/main.js

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import { canDirective } from './directives/can'
import './assets/main.css'
import api from './services/api'
import { useSpinnerStore } from './stores/spinner'

const app = createApp(App)
app.use(createPinia())
app.use(router)
app.directive('can', canDirective)

// Interceptor global para mostrar spinner en cada petición
const spinner = useSpinnerStore()
api.interceptors.request.use(
  (config) => {
    if (!config.metadata?.silent) spinner.show()
    return config
  },
  (error) => { spinner.hide(); return Promise.reject(error) }
)
api.interceptors.response.use(
  (response) => { spinner.hide(); return response },
  (error) => { spinner.hide(); return Promise.reject(error) }
)

app.mount('#app')