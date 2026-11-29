<!-- beremiac_front/src/components/GestionDetail.vue -->
<template>
  <TransitionRoot :show="show" as="template">
    <Dialog as="div" class="relative z-40" @close="onDetailClose">
      <TransitionChild as="template" enter="ease-out duration-300" enter-from="opacity-0" enter-to="opacity-100" leave="ease-in duration-200" leave-from="opacity-100" leave-to="opacity-0">
        <div class="fixed inset-0 bg-ink-900/50 backdrop-blur-sm" />
      </TransitionChild>

      <div class="fixed inset-0 overflow-y-auto">
        <div class="flex min-h-full items-center justify-center p-4">
          <TransitionChild as="template" enter="ease-out duration-300" enter-from="opacity-0 scale-95" enter-to="opacity-100 scale-100" leave="ease-in duration-200" leave-from="opacity-100 scale-100" leave-to="opacity-0 scale-95">
            <DialogPanel class="w-full max-w-5xl transform overflow-hidden rounded-2xl bg-white shadow-xl flex flex-col max-h-[95vh]">
              <!-- Header -->
              <div class="px-6 py-4 border-b border-ink-200 flex items-center justify-between">
                <div>
                  <DialogTitle class="text-lg font-semibold text-ink-900">
                    Gestión <span class="font-mono text-brand-600">#{{ gestion?.id }}</span>
                  </DialogTitle>
                  <p class="text-sm text-ink-500">{{ gestion?.documento_nombre }}</p>
                </div>
                <div class="flex items-center gap-2">
                  <span v-if="gestion" :class="estadoBadge(gestion.estado)" class="inline-flex items-center px-3 py-1 rounded-md text-xs font-medium">
                    {{ estadoLabel(gestion.estado) }}
                  </span>
                  <button @click="$emit('close')" class="p-2 rounded-lg text-ink-400 hover:bg-ink-100">
                    <XMarkIcon class="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div v-if="loading" class="p-12 text-center">
                <ArrowPathIcon class="w-8 h-8 mx-auto animate-spin text-brand-600 mb-2" />
                <p class="text-ink-500">Cargando...</p>
              </div>

              <div v-else-if="gestion" class="flex flex-col flex-1 min-h-0">
                <!-- Tabs -->
                <div class="border-b border-ink-200 px-6">
                  <nav class="flex gap-1 -mb-px">
                    <button
                      v-for="tab in tabs"
                      :key="tab.value"
                      @click="activeTab = tab.value"
                      :class="[
                        'px-4 py-3 text-sm font-medium border-b-2 transition flex items-center gap-2',
                        activeTab === tab.value
                          ? 'border-brand-600 text-brand-700'
                          : 'border-transparent text-ink-500 hover:text-ink-700'
                      ]"
                    >
                      <component :is="tab.icon" class="w-4 h-4" />
                      {{ tab.label }}
                    </button>
                  </nav>
                </div>

                <!-- Body -->
                <div class="flex-1 overflow-y-auto p-6">
                  <!-- TAB: DATOS GENERALES -->
                  <div v-show="activeTab === 'general'" class="space-y-4">

                    <div v-if="estadosDisponibles.length === 0" class="p-4 rounded-lg bg-brand-50 border border-brand-200 text-center">
                      <CheckCircleIcon class="w-8 h-8 mx-auto text-brand-600 mb-2" />
                      <p class="text-sm font-medium text-brand-700">Esta gestión está en estado final</p>
                      <!-- <p class="text-xs text-brand-600 mt-1">
                        No se puede modificar el estado una vez {{ estadoLabel(gestion.estado).toLowerCase() }}
                      </p> -->

                      <p v-if="gestion" class="text-xs text-brand-600 mt-1">
                        No se puede modificar el estado una vez {{ estadoLabel(gestion?.estado || '').toLowerCase() }}
                      </p>


                    </div>

                    <Section title="Paciente" :icon="UserIcon">
                      <Field label="Documento" :value="gestion.documento_pcte" mono />
                      <Field label="Nombre completo" :value="`${gestion.apellidos_pcte} ${gestion.nombres_pcte}`" />
                      <Field label="Género" :value="gestion.genero_pcte" />
                      <Field label="Edad" :value="`${gestion.edad1_pcte} ${gestion.edad2_pcte}`" />
                      <Field label="Nacionalidad" :value="gestion.nacionalidad_pct" />
                    </Section>

                    <Section title="Clínico" :icon="BeakerIcon">
                      <Field label="Diagnóstico" :value="gestion.diagnostico" full />
                      <Field label="CIE-10" :value="gestion.cie10" mono />
                      <Field label="Grupo" :value="gestion.grupo_enfermedades" full />
                      <Field label="Estudio solicitado" :value="gestion.estudio_solicitado || '—'" full />
                    </Section>

                    <Section title="Origen (HGDZ)" :icon="BuildingOfficeIcon">
                      <Field label="Especialidad" :value="gestion.especialidad_origen_nombre || gestion.especialidad_origen" />
                      <Field label="Servicio" :value="gestion.servicio_origen" />
                    </Section>

                    <Section title="Destino" :icon="ArrowRightIcon">
                      <Field label="Prestador" :value="gestion.prestador_destino_nombre || 'Sin asignar'" />
                      <Field label="Especialidad" :value="gestion.especialidad_destino_nombre || gestion.especialidad_destino || '—'" />
                      <Field label="RUC" :value="gestion.prestador_destino_ruc || '—'" mono />
                      <Field label="Zona/Provincia" :value="[gestion.zona_destino, gestion.provincia_destino].filter(Boolean).join(' · ') || '—'" />
                    </Section>

                    <Section title="Requerimiento" :icon="ClipboardDocumentListIcon">
                      <Field label="Tipo servicio" :value="gestion.tipo_servicio" />
                      <Field label="Especificación" :value="gestion.especificacion_servicio" />
                      <Field label="Motivo" :value="gestion.motivo_referencia" />
                      <Field label="Observaciones" :value="gestion.observaciones_generales || '—'" />
                      <Field label="Transporte" :value="gestion.transporte" />
                    </Section>

                    <Section title="Fechas" :icon="CalendarIcon">
                      <Field label="Solicitud" :value="formatDate(gestion.fecha_solicitud)" />
                      <Field label="Aprobación" :value="formatDate(gestion.fecha_aprobacion) || '—'" />
                      <Field label="Creado por" :value="`${gestion.creador_por} · ${formatDate(gestion.created_at)}`" />
                      <Field label="Actualizado por" :value="gestion.updated_por ? `${gestion.updated_por} · ${formatDate(gestion.updated_at)}` : '—'" />
                    </Section>
                  </div>

                  <!-- TAB: BITÁCORA -->
                  <div v-show="activeTab === 'bitacora'">
                    <BitacoraTimeline
                      :gestion-id="gestion.id"
                      @updated="loadBitacora"
                    />
                  </div>

                  <!-- TAB: ACCIONES (cambiar estado) -->
                  <div v-show="activeTab === 'acciones'" class="space-y-4">
                    <div class="p-4 rounded-lg border-2 border-dashed border-ink-200">
                      <h3 class="text-sm font-semibold text-ink-900 mb-3">Cambiar estado de la gestión</h3>
                      <div class="space-y-3">
                        <div class="grid grid-cols-2 sm:grid-cols-5 gap-2">
                          <button
                            v-for="e in estadosDisponibles"
                            :key="e.value"
                            @click="cambiarEstado(e.value)"
                            :disabled="gestion.estado === e.value || changing"
                            :class="[
                              'px-3 py-2 rounded-lg text-xs font-medium border-2 transition',
                              gestion.estado === e.value
                                ? 'bg-ink-100 text-ink-400 border-ink-200 cursor-not-allowed'
                                : 'border-ink-200 hover:border-brand-500 hover:bg-brand-50'
                            ]"
                          >
                            {{ e.label }}
                          </button>
                        </div>
                        <div>
                          <label class="block text-xs font-medium text-ink-600 mb-1">Observaciones (opcional)</label>
                          <textarea v-model="cambioObservaciones" rows="2" class="input-field" placeholder="Motivo del cambio..."></textarea>
                        </div>
                      </div>
                    </div>

                    <div v-if="canEdit" class="p-4 rounded-lg border-2 border-ink-200">
                      <h3 class="text-sm font-semibold text-ink-900 mb-3">Acciones</h3>
                      <div class="flex gap-2">
                        <button @click="openWizardEdit" class="btn-primary">
                          <PencilSquareIcon class="w-4 h-4" />
                          Editar gestión
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </DialogPanel>
          </TransitionChild>
        </div>
      </div>
    </Dialog>
  </TransitionRoot>

  <!-- Wizard edit -->
  <GestionWizard :show="showEdit" :gestion-id="gestion?.id" @close="showEdit = false" @saved="onEdited" />
</template>

<script setup>
import { ref, computed, watch, h } from 'vue'
import { Dialog, DialogPanel, DialogTitle, TransitionChild, TransitionRoot } from '@headlessui/vue'
import { XMarkIcon, ArrowPathIcon, UserIcon, BeakerIcon, BuildingOfficeIcon, ArrowRightIcon, ClipboardDocumentListIcon, CalendarIcon, PencilSquareIcon, PencilIcon, DocumentTextIcon, BoltIcon, CheckCircleIcon } from '@heroicons/vue/24/outline'
import api from '../services/api'
import BitacoraTimeline from './BitacoraTimeline.vue'
import GestionWizard from './GestionWizard.vue'

const props = defineProps({
  show: { type: Boolean, default: false },
  gestionId: { type: Number, default: null },
})
const emit = defineEmits(['close', 'updated'])

const gestion = ref(null)
const loading = ref(false)
const activeTab = ref('general')
const showEdit = ref(false)
const changing = ref(false)
const cambioObservaciones = ref('')

const tabs = [
  { value: 'general', label: 'Datos', icon: DocumentTextIcon },
  { value: 'bitacora', label: 'Bitácora', icon: ClipboardDocumentListIcon },
  { value: 'acciones', label: 'Acciones', icon: BoltIcon },
]

const estadosDisponibles = computed(() => {
  if (!gestion.value) return []
  const finales = ['APROBADO', 'RECHAZADO', 'ANULADO']
  if (finales.includes(gestion.value.estado)) return []
  
  return [
    { value: 'PENDIENTE', label: 'Pendiente' },
    { value: 'EN_TRAMITE', label: 'En trámite' },
    { value: 'APROBADO', label: 'Aprobado' },
    { value: 'RECHAZADO', label: 'Rechazado' },
    { value: 'ANULADO', label: 'Anulado' },
  ].filter(e => e.value !== gestion.value.estado)
})

const canEdit = computed(() => true) // TODO: validar con permisos del store

const loadGestion = async () => {
  if (!props.gestionId) return
  loading.value = true
  try {
    const { data } = await api.get(`/gestion/${props.gestionId}`)
    gestion.value = data.data
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

const onDetailClose = () => {
  if (showEdit.value) return  // No cerrar si está abierto el wizard de edición
  emit('close')
}


const loadBitacora = () => {} // manejado por BitacoraTimeline

const cambiarEstado = async (estado) => {
  if (!confirm(`¿Cambiar estado a "${estado}"?`)) return
  changing.value = true
  try {
    await api.post(`/gestion/${gestion.value.id}/estado`, {
      estado,
      observaciones: cambioObservaciones.value || null,
    })
    cambioObservaciones.value = ''
    await loadGestion()
    emit('updated')
  } catch (e) {
    alert(e.response?.data?.message || 'Error')
  } finally {
    changing.value = false
  }
}

const openWizardEdit = () => { showEdit.value = true }
const onEdited = () => { showEdit.value = false; loadGestion(); emit('updated') }

const formatDate = (d) => d ? new Date(d).toLocaleDateString('es-EC', { dateStyle: 'medium' }) : null

const estadoBadge = (estado) => ({
  'PENDIENTE': 'bg-amber-50 text-amber-700 border border-amber-200',
  'EN_TRAMITE': 'bg-blue-50 text-blue-700 border border-blue-200',
  'APROBADO': 'bg-brand-50 text-brand-700 border border-brand-200',
  'RECHAZADO': 'bg-red-50 text-red-700 border border-red-200',
  'ANULADO': 'bg-ink-100 text-ink-600 border border-ink-200',
  'ELIMINADO': 'bg-ink-100 text-ink-600 border border-ink-200',
}[estado] || 'bg-ink-100 text-ink-600')

const estadoLabel = (estado) => ({
  'PENDIENTE': 'Pendiente',
  'EN_TRAMITE': 'En trámite',
  'APROBADO': 'Aprobado',
  'RECHAZADO': 'Rechazado',
  'ANULADO': 'Anulado',
  'ELIMINADO': 'Eliminado',
}[estado] || estado)

// Componentes auxiliares inline
const Section = (props, { slots }) => h('div', { class: 'pb-4 border-b border-ink-100 last:border-0' }, [
  h('h3', { class: 'flex items-center gap-2 text-sm font-semibold text-ink-900 mb-3' }, [
    props.icon ? h(props.icon, { class: 'w-4 h-4 text-brand-600' }) : null,
    props.title,
  ]),
  h('div', { class: 'grid grid-cols-1 sm:grid-cols-2 gap-3' }, slots.default?.()),
])
Section.props = ['title', 'icon']

const Field = (props) => h('div', { class: props.full ? 'sm:col-span-2' : '' }, [
  h('p', { class: 'text-xs font-medium text-ink-500 uppercase tracking-wide' }, props.label),
  h('p', { class: `text-sm text-ink-900 mt-0.5 ${props.mono ? 'font-mono' : ''}` }, props.value || '—'),
])
Field.props = ['label', 'value', 'full', 'mono']

watch(() => props.show, (val) => {
  if (val) {
    activeTab.value = 'general'
    loadGestion()
  }
})
</script>

