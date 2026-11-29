<!-- beremiac_front/src/views/auth/ResetPasswordView.vue -->
<template>
  <AuthLayout>
    <div class="w-full max-w-md">
      <div class="text-center mb-8">
        <div class="inline-flex items-center justify-center w-16 h-16 rounded-full bg-brand-100 mb-4">
          <KeyIcon class="w-8 h-8 text-brand-600" />
        </div>
        <h2 class="text-2xl font-bold text-ink-900 mb-2">Nueva contraseña</h2>
        <p class="text-ink-500 text-sm">Crea una contraseña segura para tu cuenta</p>
      </div>

      <div v-if="errorMsg" class="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 flex items-start gap-3">
        <ExclamationCircleIcon class="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
        <p class="text-sm text-red-700">{{ errorMsg }}</p>
      </div>

      <div v-if="successMsg" class="mb-6 p-4 rounded-lg bg-brand-50 border border-brand-200">
        <p class="text-sm font-medium text-brand-800">{{ successMsg }}</p>
        <RouterLink to="/login" class="mt-2 inline-block text-sm text-brand-600 hover:text-brand-700 font-medium">
          Ir al login →
        </RouterLink>
      </div>

      <form v-if="!successMsg" @submit.prevent="handleSubmit" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-ink-700 mb-2">Nueva contraseña</label>
          <div class="relative">
            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <LockClosedIcon class="w-5 h-5 text-ink-400" />
            </div>
            <input v-model="password" :type="showPassword ? 'text' : 'password'" required minlength="8" class="input-field pl-10 pr-10" :disabled="loading" />
            <button type="button" @click="showPassword = !showPassword" class="absolute inset-y-0 right-0 pr-3 flex items-center text-ink-400 hover:text-ink-600">
              <EyeIcon v-if="!showPassword" class="w-5 h-5" />
              <EyeSlashIcon v-else class="w-5 h-5" />
            </button>
          </div>
          <p class="text-xs text-ink-500 mt-1">Mínimo 8 caracteres</p>
        </div>

        <div>
          <label class="block text-sm font-medium text-ink-700 mb-2">Confirmar contraseña</label>
          <div class="relative">
            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <LockClosedIcon class="w-5 h-5 text-ink-400" />
            </div>
            <input v-model="passwordConfirm" :type="showPassword ? 'text' : 'password'" required class="input-field pl-10" :disabled="loading" />
          </div>
        </div>

        <button type="submit" :disabled="loading" class="btn-primary w-full">
          <CheckIcon v-if="!loading" class="w-5 h-5" />
          <ArrowPathIcon v-else class="w-5 h-5 animate-spin" />
          {{ loading ? 'Guardando...' : 'Restablecer contraseña' }}
        </button>
      </form>
    </div>
  </AuthLayout>
</template>

<script setup>
    import { ref, onMounted } from 'vue'
    import { useRoute, useRouter } from 'vue-router'
    import AuthLayout from '../../layouts/AuthLayout.vue'
    import api from '../../services/api'
    import {
    KeyIcon, LockClosedIcon, EyeIcon, EyeSlashIcon,
    CheckIcon, ArrowPathIcon, ExclamationCircleIcon
    } from '@heroicons/vue/24/outline'

    const route  = useRoute()
    const router = useRouter()

    const token           = ref('')
    const password        = ref('')
    const passwordConfirm = ref('')
    const showPassword    = ref(false)
    const loading         = ref(false)
    const successMsg      = ref('')
    const errorMsg        = ref('')
    const tokenCaptured   = ref(false)

    onMounted(() => {
        // Si ya capturamos el token en esta instancia, no repetir
        if (tokenCaptured.value) return

        const raw = (route.query.token || '').toString().trim()

        // Limpiar URL de forma SEGURA (sin disparar re-mount)
        if (raw && window.history.replaceState) {
            const url = new URL(window.location.href)
            url.searchParams.delete('token')
            window.history.replaceState({}, '', url.toString())
        }

        if (!/^[a-f0-9]{64}$/i.test(raw)) {
            errorMsg.value = 'El enlace es inválido o ya fue usado. Solicita uno nuevo.'
            return
        }

        token.value = raw
        tokenCaptured.value = true
    })

    const handleSubmit = async () => {
    errorMsg.value = ''

    if (!token.value) {
        errorMsg.value = 'Enlace inválido. Solicita uno nuevo.'
        return
    }
    if (password.value.length < 8) {
        errorMsg.value = 'La contraseña debe tener al menos 8 caracteres.'
        return
    }
    if (password.value !== passwordConfirm.value) {
        errorMsg.value = 'Las contraseñas no coinciden.'
        return
    }

    loading.value = true
    try {
        const { data } = await api.post('/auth/reset-password', {
        token:    token.value,
        password: password.value,
        })
        successMsg.value = data.message || 'Contraseña actualizada.'
    } catch (e) {
        const status = e.response?.status
        if (status === 422) {
        errorMsg.value = 'El enlace expiró o ya fue usado. Solicita uno nuevo.'
        } else if (status === 429) {
        errorMsg.value = 'Demasiados intentos. Espera unos minutos.'
        } else {
        errorMsg.value = e.response?.data?.message || 'Error al restablecer contraseña.'
        }
    } finally {
        loading.value = false
    }
    }
</script>

