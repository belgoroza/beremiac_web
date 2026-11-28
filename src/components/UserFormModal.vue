<!-- beremiac_front/src/components/UserFormModal.vue -->
<template>
  <TransitionRoot :show="show" as="template">
    <Dialog as="div" class="relative z-50" @close="$emit('close')">
      <TransitionChild
        as="template"
        enter="ease-out duration-300" enter-from="opacity-0" enter-to="opacity-100"
        leave="ease-in duration-200" leave-from="opacity-100" leave-to="opacity-0"
      >
        <div class="fixed inset-0 bg-ink-900/50 backdrop-blur-sm" />
      </TransitionChild>

      <div class="fixed inset-0 overflow-y-auto">
        <div class="flex min-h-full items-center justify-center p-4">
          <TransitionChild
            as="template"
            enter="ease-out duration-300" enter-from="opacity-0 scale-95" enter-to="opacity-100 scale-100"
            leave="ease-in duration-200" leave-from="opacity-100 scale-100" leave-to="opacity-0 scale-95"
          >
            <DialogPanel class="w-full max-w-lg transform overflow-hidden rounded-2xl bg-white p-6 shadow-xl transition-all">
              <!-- Header -->
              <div class="flex items-center justify-between mb-6">
                <div>
                  <DialogTitle class="text-xl font-semibold text-ink-900">
                    {{ isEdit ? 'Editar usuario' : 'Nuevo usuario' }}
                  </DialogTitle>
                  <p class="text-sm text-ink-500 mt-1">
                    {{ isEdit ? 'Actualiza los datos del usuario' : 'Completa los datos para crear un usuario' }}
                  </p>
                </div>
                <button @click="$emit('close')" class="p-2 rounded-lg text-ink-400 hover:bg-ink-100">
                  <XMarkIcon class="w-5 h-5" />
                </button>
              </div>

              <!-- Form -->
              <form @submit.prevent="handleSubmit" class="space-y-4">
                <div>
                  <label class="block text-sm font-medium text-ink-700 mb-1">Nombre completo</label>
                  <input v-model="form.nombre" type="text" required class="input-field" placeholder="Juan Pérez" />
                  <p v-if="errors.nombre" class="mt-1 text-xs text-red-600">{{ errors.nombre }}</p>
                </div>

                <div>
                  <label class="block text-sm font-medium text-ink-700 mb-1">Correo electrónico</label>
                  <input v-model="form.email" type="email" required class="input-field" placeholder="juan@correo.com" />
                  <p v-if="errors.email" class="mt-1 text-xs text-red-600">{{ errors.email }}</p>
                </div>

                <div>
                  <label class="block text-sm font-medium text-ink-700 mb-1">
                    Contraseña {{ isEdit ? '(dejar en blanco para no cambiar)' : '' }}
                  </label>
                  <input v-model="form.password" type="password" :required="!isEdit" class="input-field" placeholder="Mínimo 8 caracteres" />
                  <p v-if="errors.password" class="mt-1 text-xs text-red-600">{{ errors.password }}</p>
                </div>

                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label class="block text-sm font-medium text-ink-700 mb-1">Rol</label>
                    <select v-model="form.rol_id" required class="input-field">
                      <option value="" disabled>Seleccionar rol</option>
                      <option v-for="rol in roles" :key="rol.id" :value="rol.id">{{ rol.nombre }}</option>
                    </select>
                    <p v-if="errors.rol_id" class="mt-1 text-xs text-red-600">{{ errors.rol_id }}</p>
                  </div>

                  <div>
                    <label class="block text-sm font-medium text-ink-700 mb-1">Estado</label>
                    <select v-model="form.activo" class="input-field">
                      <option :value="1">Activo</option>
                      <option :value="0">Inactivo</option>
                    </select>
                  </div>
                </div>

                <div v-if="errorMsg" class="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
                  {{ errorMsg }}
                </div>

                <div class="flex justify-end gap-3 pt-4 border-t border-ink-200">
                  <button type="button" @click="$emit('close')" class="px-4 py-2 text-sm font-semibold text-ink-700 hover:bg-ink-100 rounded-lg">
                    Cancelar
                  </button>
                  <button type="submit" :disabled="loading" class="btn-primary">
                    <CheckIcon v-if="!loading" class="w-5 h-5" />
                    <ArrowPathIcon v-else class="w-5 h-5 animate-spin" />
                    {{ loading ? 'Guardando...' : (isEdit ? 'Actualizar' : 'Crear usuario') }}
                  </button>
                </div>
              </form>
            </DialogPanel>
          </TransitionChild>
        </div>
      </div>
    </Dialog>
  </TransitionRoot>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { Dialog, DialogPanel, DialogTitle, TransitionChild, TransitionRoot } from '@headlessui/vue'
import { XMarkIcon, CheckIcon, ArrowPathIcon } from '@heroicons/vue/24/outline'
import api from '../services/api'

const props = defineProps({
  show: { type: Boolean, default: false },
  user: { type: Object, default: null },
  roles: { type: Array, default: () => [] }
})

const emit = defineEmits(['close', 'saved'])

const isEdit = computed(() => !!props.user?.id)
const loading = ref(false)
const errorMsg = ref('')
const errors = ref({})

const form = reactive({
  nombre: '',
  email: '',
  password: '',
  rol_id: '',
  activo: 1,
})

watch(() => props.show, (val) => {
  if (val) {
    errorMsg.value = ''
    errors.value = {}
    if (props.user) {
      Object.assign(form, {
        nombre: props.user.nombre,
        email: props.user.email,
        password: '',
        rol_id: props.user.rol_id,
        activo: props.user.activo,
      })
    } else {
      Object.assign(form, { nombre: '', email: '', password: '', rol_id: '', activo: 1 })
    }
  }
})

const handleSubmit = async () => {
  loading.value = true
  errorMsg.value = ''
  errors.value = {}

  try {
    if (isEdit.value) {
      await api.put(`/users/${props.user.id}`, form)
    } else {
      await api.post('/users', form)
    }
    emit('saved')
    emit('close')
  } catch (error) {
    if (error.response?.data?.errors) {
      errors.value = error.response.data.errors
    } else if (error.response?.data?.message) {
      errorMsg.value = error.response.data.message
    } else {
      errorMsg.value = 'Error al guardar el usuario'
    }
  } finally {
    loading.value = false
  }
}
</script>

