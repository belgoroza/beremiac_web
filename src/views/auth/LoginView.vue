<!-- beremiac_front/src/views/auth/LoginView.vue -->

<template>
  <AuthLayout>
    <div class="w-full">
      <!-- Encabezado -->
      <header class="mb-8 flex flex-col items-center text-center sm:flex-row sm:items-start sm:text-left sm:gap-4">
        <div
          class="mb-3 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-600/15 sm:mb-0"
        >
          <LockClosedIcon class="h-6 w-6" aria-hidden="true" />
        </div>

        <div>
          <h1 class="text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl">
            Bienvenido de nuevo
          </h1>
          <p class="mt-1.5 text-sm leading-relaxed text-ink-500">
            Ingresa tus credenciales institucionales para acceder a la plataforma.
          </p>
        </div>
      </header>

      <!-- Mensaje de error con transición suave -->
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="-translate-y-1 opacity-0"
        enter-to-class="translate-y-0 opacity-100"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div
          v-if="authStore.errorMsg"
          role="alert"
          aria-live="assertive"
          class="mb-6 flex items-start gap-3 rounded-xl border border-red-200/80 bg-red-50/90 p-4 shadow-sm"
        >
          <ExclamationCircleIcon
            class="mt-0.5 h-5 w-5 shrink-0 text-red-600"
            aria-hidden="true"
          />

          <div class="flex-1 text-sm">
            <p class="font-semibold text-red-900">
              No se pudo iniciar sesión
            </p>
            <p class="mt-0.5 leading-5 text-red-700">
              {{ authStore.errorMsg }}
            </p>
          </div>
        </div>
      </Transition>

      <!-- Formulario -->
      <form class="space-y-5" @submit.prevent="handleLogin">
        <!-- Correo -->
        <div>
          <label
            for="email"
            class="mb-1.5 block text-sm font-semibold text-ink-700"
          >
            Correo electrónico
          </label>

          <div class="group relative">
            <EnvelopeIcon
              class="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-400 transition-colors group-focus-within:text-brand-600"
              aria-hidden="true"
            />

            <input
              id="email"
              v-model.trim="form.email"
              type="email"
              name="email"
              required
              autofocus
              autocomplete="username"
              inputmode="email"
              placeholder="nombre@institucion.gob.ec"
              class="input-field h-12 w-full rounded-xl pl-11 pr-4 transition-shadow"
              :disabled="authStore.loading"
              :aria-invalid="!!authStore.errorMsg"
              @input="clearError"
            />
          </div>
        </div>

        <!-- Contraseña -->
        <div>
          <div class="mb-1.5 flex items-center justify-between gap-2">
            <label
              for="password"
              class="block text-sm font-semibold text-ink-700"
            >
              Contraseña
            </label>

            <RouterLink
              to="/forgot-password"
              class="text-xs font-semibold text-brand-600 transition-colors hover:text-brand-700 hover:underline focus:outline-none focus-visible:rounded focus-visible:ring-2 focus-visible:ring-brand-500"
            >
              ¿Olvidaste tu contraseña?
            </RouterLink>
          </div>

          <div class="group relative">
            <LockClosedIcon
              class="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-400 transition-colors group-focus-within:text-brand-600"
              aria-hidden="true"
            />

            <input
              id="password"
              v-model="form.password"
              :type="showPassword ? 'text' : 'password'"
              name="password"
              required
              autocomplete="current-password"
              placeholder="••••••••••••"
              class="input-field h-12 w-full rounded-xl pl-11 pr-12 transition-shadow"
              :disabled="authStore.loading"
              :aria-invalid="!!authStore.errorMsg"
              @input="clearError"
              @keyup="checkCapsLock"
            />

            <button
              type="button"
              class="absolute inset-y-0 right-0 flex items-center px-3.5 text-ink-400 transition-colors hover:text-ink-700 focus:outline-none focus-visible:text-brand-700"
              :aria-label="showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'"
              :aria-pressed="showPassword"
              :disabled="authStore.loading"
              @click="showPassword = !showPassword"
            >
              <EyeSlashIcon v-if="showPassword" class="h-5 w-5" />
              <EyeIcon v-else class="h-5 w-5" />
            </button>
          </div>

          <!-- Aviso de Bloq Mayús -->
          <p
            v-if="capsLockOn"
            class="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-amber-700"
          >
            <ExclamationTriangleIcon class="h-4 w-4 shrink-0 text-amber-600" />
            <span>Bloq Mayús está activado</span>
          </p>
        </div>

        <!-- Botón de acceso -->
        <div class="pt-1">
          <button
            type="submit"
            class="btn-primary flex h-12 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold shadow-md shadow-brand-600/15 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-brand-600/20 active:translate-y-0 disabled:pointer-events-none disabled:opacity-60 disabled:shadow-none"
            :disabled="isSubmitDisabled"
          >
            <ArrowPathIcon
              v-if="authStore.loading"
              class="h-5 w-5 animate-spin"
              aria-hidden="true"
            />
            <ArrowRightOnRectangleIcon
              v-else
              class="h-5 w-5"
              aria-hidden="true"
            />

            <span>
              {{ authStore.loading ? 'Verificando acceso...' : 'Iniciar sesión' }}
            </span>
          </button>
        </div>
      </form>

      <!-- Separador e información de seguridad -->
      <div class="mt-8 border-t border-ink-100 pt-6">
        <div class="flex items-start gap-3 rounded-xl border border-brand-100/80 bg-brand-50/60 p-3.5">
          <ShieldCheckIcon
            class="mt-0.5 h-5 w-5 shrink-0 text-brand-700"
            aria-hidden="true"
          />

          <div class="text-xs leading-5">
            <p class="font-semibold text-brand-900">
              Acceso institucional protegido
            </p>
            <p class="mt-0.5 text-brand-800/90">
              Tus credenciales son personales e intransferibles. Cierra sesión al terminar si usas un equipo compartido.
            </p>
          </div>
        </div>
      </div>
    </div>
  </AuthLayout>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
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
  ExclamationTriangleIcon,
  ShieldCheckIcon,
} from '@heroicons/vue/24/outline'

const router = useRouter()
const authStore = useAuthStore()

const form = reactive({
  email: '',
  password: '',
})

const showPassword = ref(false)
const capsLockOn = ref(false)

const isSubmitDisabled = computed(() => {
  return authStore.loading || !form.email.trim() || !form.password
})

const clearError = () => {
  if (authStore.errorMsg) {
    authStore.errorMsg = ''
  }
}

const checkCapsLock = (event) => {
  if (event.getModifierState) {
    capsLockOn.value = event.getModifierState('CapsLock')
  }
}

const handleLogin = async () => {
  if (isSubmitDisabled.value) return

  const success = await authStore.login(form.email, form.password)

  if (success) {
    router.push('/dashboard')
  }
}
</script>