<!-- beremiac_front/src/views/auth/LoginView.vue -->

<template>
  <AuthLayout>
    <div>
      <!-- Encabezado -->
      <div class="mb-9">
        <div
          class="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700"
        >
          <LockClosedIcon class="h-6 w-6" />
        </div>

        <h2 class="text-3xl font-bold tracking-tight text-ink-900">
          Bienvenido de nuevo
        </h2>

        <p class="mt-2 text-sm leading-6 text-ink-500">
          Ingresa tus credenciales para acceder a la plataforma.
        </p>
      </div>

      <!-- Mensaje de error -->
      <div
        v-if="authStore.errorMsg"
        role="alert"
        aria-live="polite"
        class="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4"
      >
        <ExclamationCircleIcon
          class="mt-0.5 h-5 w-5 shrink-0 text-red-600"
        />

        <div>
          <p class="text-sm font-semibold text-red-800">
            No se pudo iniciar sesión
          </p>
          <p class="mt-1 text-sm leading-5 text-red-700">
            {{ authStore.errorMsg }}
          </p>
        </div>
      </div>

      <!-- Formulario -->
      <form
        class="space-y-6"
        @submit.prevent="handleLogin"
      >
        <!-- Correo -->
        <div>
          <label
            for="email"
            class="mb-2 block text-sm font-semibold text-ink-700"
          >
            Correo electrónico
          </label>

          <div class="relative">
            <EnvelopeIcon
              class="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-400"
              aria-hidden="true"
            />

            <input
              id="email"
              v-model.trim="form.email"
              type="email"
              name="email"
              required
              autocomplete="username"
              inputmode="email"
              placeholder="nombre@institucion.gob.ec"
              class="input-field h-12 rounded-xl pl-11 pr-4"
              :disabled="authStore.loading"
              :aria-invalid="!!authStore.errorMsg"
            />
          </div>
        </div>

        <!-- Contraseña -->
        <div>
          <div class="mb-2 flex items-center justify-between gap-3">
            <label
              for="password"
              class="block text-sm font-semibold text-ink-700"
            >
              Contraseña
            </label>
          </div>

          <div class="relative">
            <LockClosedIcon
              class="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-400"
              aria-hidden="true"
            />

            <input
              id="password"
              v-model="form.password"
              :type="showPassword ? 'text' : 'password'"
              name="password"
              required
              autocomplete="current-password"
              placeholder="Ingresa tu contraseña"
              class="input-field h-12 rounded-xl pl-11 pr-12"
              :disabled="authStore.loading"
              :aria-invalid="!!authStore.errorMsg"
            />

            <button
              type="button"
              class="absolute inset-y-0 right-0 flex items-center px-3.5 text-ink-400 transition hover:text-brand-700 focus:outline-none focus-visible:text-brand-700"
              :aria-label="showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'"
              :aria-pressed="showPassword"
              :disabled="authStore.loading"
              @click="showPassword = !showPassword"
            >
              <EyeSlashIcon
                v-if="showPassword"
                class="h-5 w-5"
              />
              <EyeIcon
                v-else
                class="h-5 w-5"
              />
            </button>
          </div>
        </div>

        <!-- Botón de acceso -->
        <button
          type="submit"
          class="btn-primary h-12 w-full rounded-xl text-sm shadow-md shadow-brand-600/15 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-brand-600/20"
          :disabled="authStore.loading || !form.email || !form.password"
        >
          <ArrowPathIcon
            v-if="authStore.loading"
            class="h-5 w-5 animate-spin"
          />

          <ArrowRightOnRectangleIcon
            v-else
            class="h-5 w-5"
          />

          <span>
            {{ authStore.loading ? 'Verificando acceso...' : 'Iniciar sesión' }}
          </span>
        </button>
      </form>

      <!-- Información de seguridad -->
      <div class="mt-8 rounded-xl border border-brand-100 bg-brand-50/70 p-4">
        <div class="flex items-start gap-3">
          <ShieldCheckIcon
            class="mt-0.5 h-5 w-5 shrink-0 text-brand-700"
          />

          <div>
            <p class="text-sm font-semibold text-brand-900">
              Acceso protegido
            </p>
            <p class="mt-1 text-xs leading-5 text-brand-800">
              Tus credenciales son de uso personal. No las compartas con otras
              personas.
            </p>
          </div>
        </div>
      </div>

      <!-- Ayuda -->
      <p class="mt-8 text-center text-sm text-ink-500">
        ¿Problemas para ingresar?
        <span class="font-medium text-ink-700">
          Contacta al administrador del sistema.
        </span>
      </p>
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
  ShieldCheckIcon,
} from '@heroicons/vue/24/outline'

const router = useRouter()
const authStore = useAuthStore()

const form = reactive({
  email: '',
  password: '',
})

const showPassword = ref(false)

const handleLogin = async () => {
  const success = await authStore.login(
    form.email,
    form.password
  )

  if (success) {
    router.push('/dashboard')
  }
}
</script>

