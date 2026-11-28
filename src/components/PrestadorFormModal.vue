<!-- beremiac_front/src/components/PrestadorFormModal.vue -->
<template>
  <TransitionRoot :show="show" as="template">
    <Dialog as="div" class="relative z-50" @close="$emit('close')">
      <TransitionChild as="template" enter="ease-out duration-300" enter-from="opacity-0" enter-to="opacity-100" leave="ease-in duration-200" leave-from="opacity-100" leave-to="opacity-0">
        <div class="fixed inset-0 bg-ink-900/50 backdrop-blur-sm" />
      </TransitionChild>
      <div class="fixed inset-0 overflow-y-auto">
        <div class="flex min-h-full items-center justify-center p-4">
          <TransitionChild as="template" enter="ease-out duration-300" enter-from="opacity-0 scale-95" enter-to="opacity-100 scale-100" leave="ease-in duration-200" leave-from="opacity-100 scale-100" leave-to="opacity-0 scale-95">
            <DialogPanel class="w-full max-w-2xl transform overflow-hidden rounded-2xl bg-white p-6 shadow-xl">
              <div class="flex items-center justify-between mb-6">
                <div>
                  <DialogTitle class="text-xl font-semibold text-ink-900">
                    {{ isEdit ? 'Editar prestador' : 'Nuevo prestador' }}
                  </DialogTitle>
                  <p class="text-sm text-ink-500 mt-1">Institución de salud</p>
                </div>
                <button @click="$emit('close')" class="p-2 rounded-lg text-ink-400 hover:bg-ink-100">
                  <XMarkIcon class="w-5 h-5" />
                </button>
              </div>

              <form @submit.prevent="handleSubmit" class="space-y-4">
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div class="sm:col-span-2">
                    <label class="block text-sm font-medium text-ink-700 mb-1">Nombre de la institución *</label>
                    <input v-model="form.nombre" type="text" required class="input-field" placeholder="Hospital General..." />
                    <p v-if="errors.nombre" class="mt-1 text-xs text-red-600">{{ errors.nombre }}</p>
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-ink-700 mb-1">RUC *</label>
                    <input v-model="form.ruc" type="text" required maxlength="15" class="input-field font-mono" placeholder="1768034950001" />
                    <p v-if="errors.ruc" class="mt-1 text-xs text-red-600">{{ errors.ruc }}</p>
                  </div>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label class="block text-sm font-medium text-ink-700 mb-1">Zona</label>
                    <input v-model="form.zona" type="text" class="input-field" placeholder="ZONA 9" />
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-ink-700 mb-1">Provincia</label>
                    <input v-model="form.provincia" type="text" class="input-field" placeholder="PICHINCHA" />
                  </div>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label class="block text-sm font-medium text-ink-700 mb-1">Nivel de complejidad</label>
                    <select v-model="form.nivel_complejidad" class="input-field">
                      <option value="">Sin definir</option>
                      <option value="I">I - Baja</option>
                      <option value="II">II - Media</option>
                      <option value="III">III - Alta</option>
                      <option value="IV">IV - Muy alta</option>
                    </select>
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-ink-700 mb-1">Tipo</label>
                    <select v-model.number="form.es_propio" class="input-field">
                      <option :value="0">Externo</option>
                      <option :value="1">Propio</option>
                    </select>
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-ink-700 mb-1">Estado</label>
                    <select v-model.number="form.activo" class="input-field">
                      <option :value="1">Activo</option>
                      <option :value="0">Inactivo</option>
                    </select>
                  </div>
                </div>

                <div v-if="errorMsg" class="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
                  {{ errorMsg }}
                </div>

                <div class="flex justify-end gap-3 pt-4 border-t border-ink-200">
                  <button type="button" @click="$emit('close')" class="px-4 py-2 text-sm font-semibold text-ink-700 hover:bg-ink-100 rounded-lg">Cancelar</button>
                  <button type="submit" :disabled="loading" class="btn-primary">
                    <CheckIcon v-if="!loading" class="w-5 h-5" />
                    <ArrowPathIcon v-else class="w-5 h-5 animate-spin" />
                    {{ loading ? 'Guardando...' : (isEdit ? 'Actualizar' : 'Crear prestador') }}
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
  prestador: { type: Object, default: null }
})
const emit = defineEmits(['close', 'saved'])

const isEdit = computed(() => !!props.prestador?.id)
const loading = ref(false)
const errorMsg = ref('')
const errors = ref({})

const form = reactive({ nombre: '', ruc: '', zona: '', provincia: '', nivel_complejidad: '', es_propio: 0, activo: 1 })

watch(() => props.show, (val) => {
  if (val) {
    errorMsg.value = ''
    errors.value = {}
    if (props.prestador) {
      Object.assign(form, {
        nombre: props.prestador.nombre, ruc: props.prestador.ruc,
        zona: props.prestador.zona || '', provincia: props.prestador.provincia || '',
        nivel_complejidad: props.prestador.nivel_complejidad || '',
        es_propio: props.prestador.es_propio, activo: props.prestador.activo,
      })
    } else {
      Object.assign(form, { nombre: '', ruc: '', zona: '', provincia: '', nivel_complejidad: '', es_propio: 0, activo: 1 })
    }
  }
})

const handleSubmit = async () => {
  loading.value = true
  errorMsg.value = ''
  errors.value = {}
  try {
    if (isEdit.value) await api.put(`/prestadores/${props.prestador.id}`, form)
    else await api.post('/prestadores', form)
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

