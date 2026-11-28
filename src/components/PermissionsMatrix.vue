<!-- beremiac_front/src/components/PermissionsMatrix.vue -->
<template>
  <TransitionRoot :show="show" as="template">
    <Dialog as="div" class="relative z-50" @close="$emit('close')">
      <TransitionChild as="template" enter="ease-out duration-300" enter-from="opacity-0" enter-to="opacity-100" leave="ease-in duration-200" leave-from="opacity-100" leave-to="opacity-0">
        <div class="fixed inset-0 bg-ink-900/50 backdrop-blur-sm" />
      </TransitionChild>
      <div class="fixed inset-0 overflow-y-auto">
        <div class="flex min-h-full items-center justify-center p-4">
          <TransitionChild as="template" enter="ease-out duration-300" enter-from="opacity-0 scale-95" enter-to="opacity-100 scale-100" leave="ease-in duration-200" leave-from="opacity-100 scale-100" leave-to="opacity-0 scale-95">
            <DialogPanel class="w-full max-w-4xl transform overflow-hidden rounded-2xl bg-white shadow-xl flex flex-col max-h-[90vh]">
              <!-- Header -->
              <div class="px-6 py-5 border-b border-ink-200 flex items-start justify-between">
                <div>
                  <DialogTitle class="text-xl font-semibold text-ink-900">Permisos del rol</DialogTitle>
                  <p class="text-sm text-ink-500 mt-1">
                    Configurando: <span class="font-semibold text-brand-600 capitalize">{{ role?.nombre }}</span>
                  </p>
                </div>
                <button @click="$emit('close')" class="p-2 rounded-lg text-ink-400 hover:bg-ink-100">
                  <XMarkIcon class="w-5 h-5" />
                </button>
              </div>

              <!-- Body -->
              <div class="flex-1 overflow-y-auto px-6 py-4">
                <div v-if="loading" class="text-center py-12 text-ink-500">
                  <ArrowPathIcon class="w-8 h-8 mx-auto animate-spin text-brand-600 mb-2" />
                  Cargando permisos...
                </div>

                <div v-else class="space-y-4">
                  <div v-for="(perms, modulo) in groupedPermissions" :key="modulo" class="border border-ink-200 rounded-xl overflow-hidden">
                    <!-- Header del módulo -->
                    <div class="flex items-center justify-between px-4 py-3 bg-ink-50 border-b border-ink-200">
                      <div class="flex items-center gap-3">
                        <component :is="getModuleIcon(modulo)" class="w-5 h-5 text-brand-600" />
                        <h3 class="text-sm font-semibold text-ink-900 uppercase tracking-wide">{{ modulo }}</h3>
                        <span class="text-xs text-ink-500 bg-white px-2 py-0.5 rounded-full border border-ink-200">
                          {{ countChecked(modulo) }}/{{ perms.length }}
                        </span>
                      </div>
                      <button @click="toggleModule(modulo)" class="text-xs font-medium text-brand-600 hover:text-brand-700">
                        {{ countChecked(modulo) === perms.length ? 'Quitar todo' : 'Seleccionar todo' }}
                      </button>
                    </div>

                    <!-- Permisos -->
                    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 p-4">
                      <label v-for="perm in perms" :key="perm.id" class="flex items-start gap-2 p-2 rounded-lg hover:bg-ink-50 cursor-pointer">
                        <input type="checkbox" :value="perm.slug" v-model="selected" class="mt-0.5 rounded border-ink-300 text-brand-600 focus:ring-brand-500" />
                        <div class="flex-1 min-w-0">
                          <p class="text-sm font-medium text-ink-900">{{ perm.accion }}</p>
                          <p class="text-xs text-ink-500 font-mono truncate">{{ perm.slug }}</p>
                        </div>
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Footer -->
              <div class="px-6 py-4 border-t border-ink-200 flex items-center justify-between bg-ink-50">
                <p class="text-sm text-ink-600">
                  <span class="font-semibold text-brand-600">{{ selected.length }}</span> permisos seleccionados
                </p>
                <div class="flex gap-3">
                  <button @click="$emit('close')" class="px-4 py-2 text-sm font-semibold text-ink-700 hover:bg-ink-100 rounded-lg">
                    Cancelar
                  </button>
                  <button @click="handleSave" :disabled="saving" class="btn-primary">
                    <CheckIcon v-if="!saving" class="w-5 h-5" />
                    <ArrowPathIcon v-else class="w-5 h-5 animate-spin" />
                    {{ saving ? 'Guardando...' : 'Guardar permisos' }}
                  </button>
                </div>
              </div>
            </DialogPanel>
          </TransitionChild>
        </div>
      </div>
    </Dialog>
  </TransitionRoot>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { Dialog, DialogPanel, DialogTitle, TransitionChild, TransitionRoot } from '@headlessui/vue'
import { XMarkIcon, CheckIcon, ArrowPathIcon, UsersIcon, LockClosedIcon, BuildingOfficeIcon, BeakerIcon, ClipboardDocumentListIcon, DocumentChartBarIcon, ShieldCheckIcon } from '@heroicons/vue/24/outline'
import api from '../services/api'

const props = defineProps({
  show: { type: Boolean, default: false },
  role: { type: Object, default: null }
})
const emit = defineEmits(['close', 'saved'])

const loading = ref(false)
const saving = ref(false)
const groupedPermissions = ref({})
const selected = ref([])

const moduleIcons = {
  users: UsersIcon,
  roles: LockClosedIcon,
  permissions: ShieldCheckIcon,
  prestadores: BuildingOfficeIcon,
  especialidades: BeakerIcon,
  gestion: ClipboardDocumentListIcon,
  audit: ShieldCheckIcon,
  reports: DocumentChartBarIcon,
}

const getModuleIcon = (mod) => moduleIcons[mod] || ShieldCheckIcon

const countChecked = (modulo) => {
  return groupedPermissions.value[modulo].filter(p => selected.value.includes(p.slug)).length
}

const toggleModule = (modulo) => {
  const slugs = groupedPermissions.value[modulo].map(p => p.slug)
  const allChecked = slugs.every(s => selected.value.includes(s))
  if (allChecked) {
    selected.value = selected.value.filter(s => !slugs.includes(s))
  } else {
    const toAdd = slugs.filter(s => !selected.value.includes(s))
    selected.value = [...selected.value, ...toAdd]
  }
}

watch(() => props.show, async (val) => {
  if (!val) return
  loading.value = true
  selected.value = []
  groupedPermissions.value = {}
  try {
    // Cargar todos los permisos agrupados
    const permsRes = await api.get('/permissions')
    groupedPermissions.value = permsRes.data.data

    // Cargar permisos del rol
    if (props.role?.id) {
      const roleRes = await api.get(`/roles/${props.role.id}`)
      selected.value = roleRes.data.data.permissions || []
    }
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
})

const handleSave = async () => {
  saving.value = true
  try {
    await api.post(`/roles/${props.role.id}/permissions`, { permissions: selected.value })
    emit('saved')
    emit('close')
  } catch (e) {
    alert(e.response?.data?.message || 'Error al guardar permisos')
  } finally {
    saving.value = false
  }
}
</script>
