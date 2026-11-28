<!-- beremiac_front/src/components/RoleFormModal.vue -->
<template>
  <TransitionRoot :show="show" as="template">
    <Dialog as="div" class="relative z-50" @close="$emit('close')">
      <TransitionChild as="template" enter="ease-out duration-300" enter-from="opacity-0" enter-to="opacity-100" leave="ease-in duration-200" leave-from="opacity-100" leave-to="opacity-0">
        <div class="fixed inset-0 bg-ink-900/50 backdrop-blur-sm" />
      </TransitionChild>
      <div class="fixed inset-0 overflow-y-auto">
        <div class="flex min-h-full items-center justify-center p-4">
          <TransitionChild as="template" enter="ease-out duration-300" enter-from="opacity-0 scale-95" enter-to="opacity-100 scale-100" leave="ease-in duration-200" leave-from="opacity-100 scale-100" leave-to="opacity-0 scale-95">
            <DialogPanel class="w-full max-w-md transform overflow-hidden rounded-2xl bg-white p-6 shadow-xl">
              <DialogTitle class="text-xl font-semibold text-ink-900 mb-1">
                {{ isEdit ? 'Editar rol' : 'Nuevo rol' }}
              </DialogTitle>
              <p class="text-sm text-ink-500 mb-6">
                {{ isEdit ? (role.es_sistema ? 'Los roles del sistema solo permiten editar la descripción.' : 'Actualiza los datos del rol.') : 'Crea un rol personalizado para tu institución.' }}
              </p>

              <form @submit.prevent="handleSubmit" class="space-y-4">
                <div>
                  <label class="block text-sm font-medium text-ink-700 mb-1">Nombre del rol</label>
                  <input v-model="form.nombre" type="text" required :disabled="role?.es_sistema" class="input-field disabled:bg-ink-100 disabled:cursor-not-allowed" placeholder="supervisor" />
                  <p v-if="errors.nombre" class="mt-1 text-xs text-red-600">{{ errors.nombre }}</p>
                </div>
                <div>
                  <label class="block text-sm font-medium text-ink-700 mb-1">Descripción</label>
                  <textarea v-model="form.descripcion" rows="3" class="input-field" placeholder="Describe el propósito de este rol..."></textarea>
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
                    {{ loading ? 'Guardando...' : (isEdit ? 'Actualizar' : 'Crear rol') }}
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
import { CheckIcon, ArrowPathIcon } from '@heroicons/vue/24/outline'
import api from '../services/api'

const props = defineProps({
  show: { type: Boolean, default: false },
  role: { type: Object, default: null }
})
const emit = defineEmits(['close', 'saved'])

const isEdit = computed(() => !!props.role?.id)
const loading = ref(false)
const errorMsg = ref('')
const errors = ref({})
const form = reactive({ nombre: '', descripcion: '' })

watch(() => props.show, (val) => {
  if (val) {
    errorMsg.value = ''
    errors.value = {}
    if (props.role) {
      Object.assign(form, { nombre: props.role.nombre, descripcion: props.role.descripcion || '' })
    } else {
      Object.assign(form, { nombre: '', descripcion: '' })
    }
  }
})

const handleSubmit = async () => {
  loading.value = true
  errorMsg.value = ''
  errors.value = {}
  try {
    if (isEdit.value) {
      await api.put(`/roles/${props.role.id}`, form)
    } else {
      await api.post('/roles', form)
    }
    emit('saved')
    emit('close')
  } catch (error) {
    if (error.response?.data?.errors) errors.value = error.response.data.errors
    else errorMsg.value = error.response?.data?.message || 'Error al guardar'
  } finally {
    loading.value = false
  }
}
</script>

