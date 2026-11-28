<!-- beremiac_front/src/components/EspecialidadFormModal.vue -->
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
              <div class="flex items-center justify-between mb-6">
                <div>
                  <DialogTitle class="text-xl font-semibold text-ink-900">
                    {{ isEdit ? 'Editar especialidad' : 'Nueva especialidad' }}
                  </DialogTitle>
                  <p class="text-sm text-ink-500 mt-1">Catálogo de especialidades</p>
                </div>
                <button @click="$emit('close')" class="p-2 rounded-lg text-ink-400 hover:bg-ink-100">
                  <XMarkIcon class="w-5 h-5" />
                </button>
              </div>

              <form @submit.prevent="handleSubmit" class="space-y-4">
                <div>
                  <label class="block text-sm font-medium text-ink-700 mb-1">Nombre de la especialidad *</label>
                  <input v-model="form.nombre" type="text" required class="input-field" placeholder="Cardiología, Neurología, ..." />
                  <p v-if="errors.nombre" class="mt-1 text-xs text-red-600">{{ errors.nombre }}</p>
                </div>

                <div>
                  <label class="block text-sm font-medium text-ink-700 mb-1">Tipo *</label>
                  <div class="grid grid-cols-2 gap-3">
                    <label :class="[
                      'flex items-center gap-2 p-3 rounded-lg border-2 cursor-pointer transition',
                      form.tipo === 'propia' ? 'border-brand-500 bg-brand-50' : 'border-ink-200 hover:border-ink-300'
                    ]">
                      <input type="radio" v-model="form.tipo" value="propia" class="text-brand-600 focus:ring-brand-500" />
                      <div>
                        <p class="text-sm font-semibold text-ink-900">Propia</p>
                        <p class="text-xs text-ink-500">Del hospital</p>
                      </div>
                    </label>
                    <label :class="[
                      'flex items-center gap-2 p-3 rounded-lg border-2 cursor-pointer transition',
                      form.tipo === 'externa' ? 'border-brand-500 bg-brand-50' : 'border-ink-200 hover:border-ink-300'
                    ]">
                      <input type="radio" v-model="form.tipo" value="externa" class="text-brand-600 focus:ring-brand-500" />
                      <div>
                        <p class="text-sm font-semibold text-ink-900">Externa</p>
                        <p class="text-xs text-ink-500">Mayor complejidad</p>
                      </div>
                    </label>
                  </div>
                  <p v-if="errors.tipo" class="mt-1 text-xs text-red-600">{{ errors.tipo }}</p>
                </div>

                <div>
                  <label class="block text-sm font-medium text-ink-700 mb-1">Estado</label>
                  <select v-model.number="form.activo" class="input-field">
                    <option :value="1">Activa</option>
                    <option :value="0">Inactiva</option>
                  </select>
                </div>

                <div v-if="errorMsg" class="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
                  {{ errorMsg }}
                </div>

                <div class="flex justify-end gap-3 pt-4 border-t border-ink-200">
                  <button type="button" @click="$emit('close')" class="px-4 py-2 text-sm font-semibold text-ink-700 hover:bg-ink-100 rounded-lg">Cancelar</button>
                  <button type="submit" :disabled="loading" class="btn-primary">
                    <CheckIcon v-if="!loading" class="w-5 h-5" />
                    <ArrowPathIcon v-else class="w-5 h-5 animate-spin" />
                    {{ loading ? 'Guardando...' : (isEdit ? 'Actualizar' : 'Crear especialidad') }}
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
  especialidad: { type: Object, default: null },
  defaultTipo: { type: String, default: 'propia' }
})
const emit = defineEmits(['close', 'saved'])

const isEdit = computed(() => !!props.especialidad?.id)
const loading = ref(false)
const errorMsg = ref('')
const errors = ref({})
const form = reactive({ nombre: '', tipo: 'propia', activo: 1 })

watch(() => props.show, (val) => {
  if (val) {
    errorMsg.value = ''
    errors.value = {}
    if (props.especialidad) {
      Object.assign(form, {
        nombre: props.especialidad.nombre,
        tipo: props.especialidad.tipo,
        activo: props.especialidad.activo,
      })
    } else {
      Object.assign(form, { nombre: '', tipo: props.defaultTipo, activo: 1 })
    }
  }
})

const handleSubmit = async () => {
  loading.value = true
  errorMsg.value = ''
  errors.value = {}
  try {
    if (isEdit.value) await api.put(`/especialidades/${props.especialidad.id}`, form)
    else await api.post('/especialidades', form)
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
