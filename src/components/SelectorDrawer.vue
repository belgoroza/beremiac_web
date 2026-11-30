<!-- beremiac_front/src/components/SelectorDrawer.vue -->
<template>
  <TransitionRoot :show="show" as="template">
      <Dialog 
        as="div" 
        class="relative z-50" 
        @close="$emit('close')"
        @after-enter="focusInput"
      >
      <TransitionChild
        as="template"
        enter="ease-out duration-300" enter-from="opacity-0" enter-to="opacity-100"
        leave="ease-in duration-200" leave-from="opacity-100" leave-to="opacity-0"
      >
        <div class="fixed inset-0 bg-ink-900/50 backdrop-blur-sm" />
      </TransitionChild>

      <div class="fixed inset-0 overflow-hidden">
        <div class="absolute inset-0 overflow-hidden">
          <div class="fixed inset-y-0 right-0 flex max-w-full pl-10">
            <TransitionChild
              as="template"
              enter="transform transition ease-in-out duration-300"
              enter-from="translate-x-full" enter-to="translate-x-0"
              leave="transform transition ease-in-out duration-300"
              leave-from="translate-x-0" leave-to="translate-x-full"
            >
              <DialogPanel class="w-screen max-w-lg">
                <div class="flex h-full flex-col bg-white shadow-xl">
                  <!-- Header -->
                  <div class="px-6 py-5 border-b border-ink-200 bg-white">
                    <div class="flex items-center justify-between">
                      <div>
                        <DialogTitle class="text-lg font-semibold text-ink-900">
                          {{ config.title }}
                        </DialogTitle>
                        <p class="text-sm text-ink-500 mt-0.5">
                          {{ config.hint || 'Escribe para buscar' }}
                        </p>
                      </div>
                      <button @click="$emit('close')" class="p-2 rounded-lg text-ink-400 hover:bg-ink-100">
                        <XMarkIcon class="w-5 h-5" />
                      </button>
                    </div>

                    <!-- Search input (SIEMPRE VISIBLE) -->
                    <div class="mt-4 relative">
                      <MagnifyingGlassIcon class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-400" />
                      <input
                        ref="searchInput"
                        v-model="search"
                        type="text"
                        :placeholder="config.placeholder"
                        class="input-field pl-10"
                        @input="debouncedSearch"
                      />
                      <ArrowPathIcon v-if="loading" class="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-600 animate-spin" />
                    </div>
                  </div>

                  <!-- Body -->
                  <div class="flex-1 overflow-y-auto p-4">
                    <!-- Estado inicial -->
                    <div v-if="!search" class="text-center py-12">
                      <MagnifyingGlassIcon class="w-12 h-12 mx-auto text-ink-300 mb-3" />
                      <p class="text-sm text-ink-500">{{ config.emptyHint || 'Escribe para buscar' }}</p>
                    </div>

                    <!-- Sin resultados -->
                    <div v-else-if="!loading && results.length === 0" class="text-center py-12">
                      <XCircleIcon class="w-12 h-12 mx-auto text-ink-300 mb-3" />
                      <p class="text-sm text-ink-500">No se encontraron resultados para "{{ search }}"</p>
                    </div>

                    <!-- Resultados -->
                    <div v-else class="space-y-1">
                      <button
                        v-for="item in results"
                        :key="item.id"
                        @click="selectItem(item)"
                        class="w-full text-left p-3 rounded-lg hover:bg-brand-50 hover:border-brand-200 border border-transparent transition group"
                      >
                        <div class="flex items-start justify-between gap-3">
                          <div class="flex-1 min-w-0">
                            <template v-if="mode === 'cie10'">
                              <p class="text-sm font-semibold text-ink-900 leading-snug">{{ item.codigo_descripcion }}</p>
                              <p class="text-xs text-ink-500 mt-1">Grupo: {{ item.grupo }}</p>
                            </template>
                            <template v-else-if="mode === 'prestador'">
                              <p class="text-sm font-semibold text-ink-900">{{ item.nombre }}</p>
                              <p class="text-xs text-ink-500 mt-0.5 font-mono">RUC: {{ item.ruc }}</p>
                              <p v-if="item.zona || item.provincia" class="text-xs text-ink-500 mt-0.5">
                                {{ item.zona }} · {{ item.provincia }}
                              </p>
                            </template>
                            <template v-else-if="mode === 'especialidad'">
                              <p class="text-sm font-semibold text-ink-900">{{ item.nombre }}</p>
                              <p class="text-xs mt-0.5">
                                <span :class="item.tipo === 'propia' ? 'text-brand-600' : 'text-ink-500'">
                                  {{ item.tipo === 'propia' ? '● Propia' : '● Externa' }}
                                </span>
                              </p>
                            </template>
                            <template v-else-if="mode === 'nacionalidad'">
                              <p class="text-sm font-semibold text-ink-900">{{ item.gentilicio_nac }}</p>
                              <p class="text-xs text-ink-500">{{ item.pais_nac }} · {{ item.iso_nac }}</p>
                            </template>
                          </div>
                          <ChevronRightIcon class="w-5 h-5 text-ink-400 group-hover:text-brand-600 shrink-0" />
                        </div>
                      </button>
                    </div>
                  </div>
                </div>
              </DialogPanel>
            </TransitionChild>
          </div>
        </div>
      </div>
    </Dialog>
  </TransitionRoot>
</template>

<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import {
  Dialog, DialogPanel, DialogTitle,
  TransitionChild, TransitionRoot
} from '@headlessui/vue'
import {
  XMarkIcon, MagnifyingGlassIcon, ArrowPathIcon,
  XCircleIcon, ChevronRightIcon
} from '@heroicons/vue/24/outline'
import api from '../services/api'

const props = defineProps({
  show: { type: Boolean, default: false },
  mode: { type: String, required: true }, // 'cie10' | 'prestador' | 'especialidad' | 'nacionalidad'
  tipo: { type: String, default: null }, // para especialidad: 'propia' | 'externa' | null (todas)
})

const emit = defineEmits(['close', 'select'])

const search = ref('')
const results = ref([])
const loading = ref(false)
const searchInput = ref(null)

let searchRequestId = 0

const configs = {
  cie10: {
    title: 'Buscar diagnóstico CIE-10',
    placeholder: 'Ej: diabetes, hipertensión, F801...',
    hint: 'Busca por código o descripción',
    endpoint: '/buscar/cie10',
  },
  prestador: {
    title: 'Buscar prestador (institución destino)',
    placeholder: 'Ej: hospital, clínica, RUC...',
    hint: 'Solo se muestran instituciones externas activas',
    endpoint: '/buscar/prestadores',
  },
  especialidad: {
    title: 'Buscar especialidad',
    placeholder: 'Ej: cardiología, pediatría...',
    hint: 'Escribe al menos 2 caracteres',
    endpoint: '/buscar/especialidades',
  },
  nacionalidad: {
    title: 'Buscar nacionalidad',
    placeholder: 'Ej: ecuatoriana, peruana...',
    hint: 'Gentilicio del país',
    endpoint: '/buscar/nacionalidades',
  },
}

const focusInput = async () => {
  await nextTick()

  if (!props.show || !searchInput.value) return

  searchInput.value.focus()
  searchInput.value.select()
}

const config = computed(() => configs[props.mode] || configs.cie10)

let debounceTimer
const debouncedSearch = () => {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(doSearch, 300)
}

const doSearch = async () => {
  const term = search.value.trim()
  const minChars = props.mode === 'especialidad' ? 2 : 1

  const requestId = ++searchRequestId

  if (term.length < minChars) {
    results.value = []
    loading.value = false
    return
  }

  loading.value = true

  try {
    const params = { q: term }

    if (props.mode === 'especialidad' && props.tipo) {
      params.tipo = props.tipo
    }

    const { data } = await api.get(config.value.endpoint, { params })

    // Ignorar respuestas de búsquedas anteriores
    if (requestId !== searchRequestId) return

    results.value = data.data || []

  } catch (e) {
    if (requestId !== searchRequestId) return

    console.error('Search error:', e)
    results.value = []

  } finally {
    if (requestId === searchRequestId) {
      loading.value = false
    }
  }
}

const selectItem = (item) => {
  emit('select', item)
  emit('close')
}

watch(() => props.show, async (val) => {
  if (!val) {
    clearTimeout(debounceTimer)
    loading.value = false
    return
  }

  search.value = ''
  results.value = []

  // Cargar nacionalidades al abrir
  if (props.mode === 'nacionalidad') {
    loading.value = true

    try {
      const { data } = await api.get(config.value.endpoint)
      results.value = data.data || []
    } catch (e) {
      console.error('Error al cargar nacionalidades:', e)
    } finally {
      loading.value = false
    }
  }
})

</script>

