<!-- beremiac_front/src/views/auth/LoginView.vue -->
<template>
  <AuthLayout>
    <div>
      <!-- Header -->
      <div class="mb-8">
        <h2 class="text-3xl font-bold text-ink-900 mb-2">Bienvenido de nuevo</h2>
        <p class="text-ink-500 text-sm">Ingresa tus credenciales para acceder al sistema</p>
      </div>

      <!-- Alert de error -->
      <div v-if="authStore.errorMsg" class="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 flex items-start gap-3">
        <ExclamationCircleIcon class="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
        <p class="text-sm text-red-700">{{ authStore.errorMsg }}</p>
      </div>

      <!-- Formulario -->
      <form @submit.prevent="handleLogin" class="space-y-5">
        <!-- Email -->
        <div>
          <label for="email" class="block text-sm font-medium text-ink-700 mb-2">
            Correo electrónico
          </label>
          <div class="relative">
            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <EnvelopeIcon class="w-5 h-5 text-ink-400" />
            </div>
            <input
              id="email"
              v-model="form.email"
              type="email"
              required
              autocomplete="email"
              placeholder="tu@correo.com"
              class="input-field pl-10"
              :disabled="authStore.loading"
            />
          </div>
        </div>

        <!-- Password -->
        <div>
          <div class="flex items-center justify-between mb-2">
            <label for="password" class="block text-sm font-medium text-ink-700">
              Contraseña
            </label>
            <a href="#" class="text-sm font-medium text-brand-600 hover:text-brand-700">
              ¿Olvidaste tu contraseña?
            </a>
          </div>
          <div class="relative">
            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <LockClosedIcon class="w-5 h-5 text-ink-400" />
            </div>
            <input
              id="password"
              v-model="form.password"
              :type="showPassword ? 'text' : 'password'"
              required
              autocomplete="current-password"
              placeholder="••••••••"
              class="input-field pl-10 pr-10"
              :disabled="authStore.loading"
            />
            <button
              type="button"
              @click="showPassword = !showPassword"
              class="absolute inset-y-0 right-0 pr-3 flex items-center text-ink-400 hover:text-ink-600"
            >
              <EyeIcon v-if="!showPassword" class="w-5 h-5" />
              <EyeSlashIcon v-else class="w-5 h-5" />
            </button>
          </div>
        </div>

        <!-- Submit -->
        <button
          type="submit"
          :disabled="authStore.loading"
          class="btn-primary w-full"
        >
          <ArrowRightOnRectangleIcon v-if="!authStore.loading" class="w-5 h-5" />
          <ArrowPathIcon v-else class="w-5 h-5 animate-spin" />
          <span>{{ authStore.loading ? 'Iniciando sesión...' : 'Iniciar sesión' }}</span>
        </button>
      </form>

      <!-- Info de demo (solo dev) -->
      <div class="mt-8 p-4 rounded-lg bg-ink-50 border border-ink-200">
        <p class="text-xs font-medium text-ink-600 mb-1">🔑 Credenciales demo:</p>
        <p class="text-xs text-ink-500 font-mono">reencuache.gte@gmail.com</p>
        <p class="text-xs text-ink-500 font-mono">AGadmin.123</p>
      </div>
    </div>
  </AuthLayout>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'
import AuthLayout from '../../layouts/AuthLayout.vue'
import {
  EnvelopeIcon,
  LockClosedIcon,
  EyeIcon,
  EyeSlashIcon,
  ArrowRightOnRectangleIcon,
  ArrowPathIcon,
  ExclamationCircleIcon,
} from '@heroicons/vue/24/outline'

const router = useRouter()
const authStore = useAuthStore()

const form = reactive({
  email: '',
  password: ''
})
const showPassword = ref(false)

const handleLogin = async () => {
  const success = await authStore.login(form.email, form.password)
  if (success) {
    router.push('/dashboard')
  }
}
</script>

