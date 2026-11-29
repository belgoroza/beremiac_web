<!-- beremiac_front/src/components/GestionWizard.vue -->
<template>
  <TransitionRoot :show="show" as="template">
    <Dialog as="div" class="relative z-40" @close="onWizardClose">
      <TransitionChild as="template" enter="ease-out duration-300" enter-from="opacity-0" enter-to="opacity-100" leave="ease-in duration-200" leave-from="opacity-100" leave-to="opacity-0">
        <div class="fixed inset-0 bg-ink-900/50 backdrop-blur-sm" />
      </TransitionChild>

      <div class="fixed inset-0 overflow-y-auto">
        <div class="flex min-h-full items-center justify-center p-4">
          <TransitionChild as="template" enter="ease-out duration-300" enter-from="opacity-0 scale-95" enter-to="opacity-100 scale-100" leave="ease-in duration-200" leave-from="opacity-100 scale-100" leave-to="opacity-0 scale-95">
            <DialogPanel class="relative w-full max-w-4xl transform overflow-hidden rounded-2xl bg-white shadow-xl flex flex-col max-h-[95vh]">
              <!-- Overlay de carga (DENTRO del panel) -->
              <div v-if="loading" class="absolute inset-0 bg-white/80 flex items-center justify-center z-50 rounded-2xl">
                <ArrowPathIcon class="w-8 h-8 animate-spin text-brand-600" />
              </div>

              <!-- Header -->
              <div class="px-6 py-4 border-b border-ink-200 flex items-center justify-between bg-white">
                <div>
                  <DialogTitle class="text-lg font-semibold text-ink-900">
                    {{ isEdit ? 'Editar gestión' : 'Nueva gestión' }}
                  </DialogTitle>
                  <p class="text-sm text-ink-500">Paso {{ currentStep }} de 5 · {{ stepTitles[currentStep - 1] }}</p>
                </div>
                <button @click="onWizardClose" class="p-2 rounded-lg text-ink-400 hover:bg-ink-100">
                  <XMarkIcon class="w-5 h-5" />
                </button>
              </div>

              <!-- Progress bar -->
              <div class="px-6 py-3 bg-ink-50 border-b border-ink-200">
                <div class="flex items-center justify-between">
                  <div v-for="(title, i) in stepTitles" :key="i" class="flex-1 flex items-center">
                    <div :class="[
                      'w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0',
                      currentStep > i + 1 ? 'bg-brand-600 text-white' :
                      currentStep === i + 1 ? 'bg-brand-600 text-white ring-4 ring-brand-100' :
                      'bg-ink-200 text-ink-500'
                    ]">
                      <CheckIcon v-if="currentStep > i + 1" class="w-4 h-4" />
                      <span v-else>{{ i + 1 }}</span>
                    </div>
                    <div v-if="i < stepTitles.length - 1" :class="[
                      'flex-1 h-0.5 mx-2',
                      currentStep > i + 1 ? 'bg-brand-600' : 'bg-ink-200'
                    ]" />
                  </div>
                </div>
              </div>

              <!-- Body (igual que antes, sin cambios) -->
              <div class="flex-1 overflow-y-auto p-6">
                <!-- PASO 1: PACIENTE -->
                <div v-show="currentStep === 1" class="space-y-4">
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label class="block text-sm font-medium text-ink-700 mb-1">Documento / Cédula *</label>
                      <input v-model="form.documento_pcte" type="text" maxlength="15" class="input-field font-mono" placeholder="0851829531" />
                      <p v-if="errors.documento_pcte" class="mt-1 text-xs text-red-600">{{ errors.documento_pcte }}</p>
                    </div>
                    <div>
                      <label class="block text-sm font-medium text-ink-700 mb-1">Nacionalidad *</label>
                      <button @click="drawer.nacionalidad = true" type="button" class="input-field text-left flex items-center justify-between">
                        <span :class="form.nacionalidad_pct ? 'text-ink-900' : 'text-ink-400'">
                          {{ form.nacionalidad_pct || 'Seleccionar...' }}
                        </span>
                        <MagnifyingGlassIcon class="w-4 h-4 text-ink-400" />
                      </button>
                    </div>
                  </div>
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label class="block text-sm font-medium text-ink-700 mb-1">Apellidos *</label>
                      <input v-model="form.apellidos_pcte" type="text" class="input-field" placeholder="QUINTANA NARVAEZ" />
                      <p v-if="errors.apellidos_pcte" class="mt-1 text-xs text-red-600">{{ errors.apellidos_pcte }}</p>
                    </div>
                    <div>
                      <label class="block text-sm font-medium text-ink-700 mb-1">Nombres *</label>
                      <input v-model="form.nombres_pcte" type="text" class="input-field" placeholder="DANIELA SAMANTHA" />
                      <p v-if="errors.nombres_pcte" class="mt-1 text-xs text-red-600">{{ errors.nombres_pcte }}</p>
                    </div>
                  </div>
                  <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label class="block text-sm font-medium text-ink-700 mb-1">Género *</label>
                      <select v-model="form.genero_pcte" class="input-field">
                        <option value="">Seleccionar</option>
                        <option value="HOMBRE">Hombre</option>
                        <option value="MUJER">Mujer</option>
                      </select>
                      <p v-if="errors.genero_pcte" class="mt-1 text-xs text-red-600">{{ errors.genero_pcte }}</p>
                    </div>
                    <div>
                      <label class="block text-sm font-medium text-ink-700 mb-1">Edad *</label>
                      <input v-model.number="form.edad1_pcte" type="number" min="0" class="input-field" />
                      <p v-if="errors.edad1_pcte" class="mt-1 text-xs text-red-600">{{ errors.edad1_pcte }}</p>
                    </div>
                    <div>
                      <label class="block text-sm font-medium text-ink-700 mb-1">Unidad</label>
                      <select v-model="form.edad2_pcte" class="input-field">
                        <option value="AÑOS">Años</option>
                        <option value="MESES">Meses</option>
                        <option value="DIAS">Días</option>
                        <option value="HORAS">Horas</option>
                      </select>
                    </div>
                  </div>
                </div>

                <!-- PASO 2: CLÍNICO -->
                <div v-show="currentStep === 2" class="space-y-4">
                  <div>
                    <label class="block text-sm font-medium text-ink-700 mb-1">Diagnóstico CIE-10 *</label>
                    <button @click="drawer.cie10 = true" type="button" class="input-field text-left flex items-center justify-between min-h-[44px]">
                      <span :class="form.cie10 ? 'text-ink-900' : 'text-ink-400'">
                        {{ form.diagnostico || 'Buscar diagnóstico...' }}
                      </span>
                      <MagnifyingGlassIcon class="w-4 h-4 text-ink-400" />
                    </button>
                    <p v-if="errors.cie10" class="mt-1 text-xs text-red-600">{{ errors.cie10 }}</p>
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-ink-700 mb-1">Grupo de enfermedades</label>
                    <input v-model="form.grupo_enfermedades" type="text" readonly class="input-field bg-ink-50" />
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-ink-700 mb-1">Estudio solicitado</label>
                    <textarea v-model="form.estudio_solicitado" rows="3" class="input-field" placeholder="Detalles del estudio..."></textarea>
                  </div>
                </div>

                <!-- PASO 3: REQUERIMIENTO -->
                <div v-show="currentStep === 3" class="space-y-4">
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label class="block text-sm font-medium text-ink-700 mb-1">Especialidad de origen (HGDZ) *</label>
                      <button @click="drawer.especialidadOrigen = true" type="button" class="input-field text-left flex items-center justify-between">
                        <span :class="form.especialidad_origen_id ? 'text-ink-900' : 'text-ink-400'">
                          {{ form.especialidad_origen || 'Seleccionar...' }}
                        </span>
                        <MagnifyingGlassIcon class="w-4 h-4 text-ink-400" />
                      </button>
                      <p v-if="errors.especialidad_origen_id" class="mt-1 text-xs text-red-600">{{ errors.especialidad_origen_id }}</p>
                    </div>
                    <div>
                      <label class="block text-sm font-medium text-ink-700 mb-1">Servicio de origen *</label>
                      <select v-model="form.servicio_origen" class="input-field">
                        <option value="">Seleccionar</option>
                        <option value="CONSULTA EXTERNA">Consulta Externa</option>
                        <option value="EMERGENCIA">Emergencia</option>
                        <option value="HOSPITALIZACION">Hospitalización</option>
                      </select>
                      <p v-if="errors.servicio_origen" class="mt-1 text-xs text-red-600">{{ errors.servicio_origen }}</p>
                    </div>
                  </div>
                  <div class="border-t border-ink-200 pt-4">
                    <h3 class="text-sm font-semibold text-ink-900 mb-3">Requerimiento</h3>
                    <div>
                      <label class="block text-sm font-medium text-ink-700 mb-1">Tipo de servicio *</label>
                      <select v-model="form.tipo_servicio" @change="onTipoServicioChange" class="input-field">
                        <option value="">Seleccionar</option>
                        <option v-for="t in tiposServicio" :key="t" :value="t">{{ t }}</option>
                      </select>
                      <p v-if="errors.tipo_servicio" class="mt-1 text-xs text-red-600">{{ errors.tipo_servicio }}</p>
                    </div>
                    <div v-if="form.tipo_servicio" class="mt-3 space-y-3">
                      <div v-if="especificacionesDisponibles.length > 0">
                        <label class="block text-sm font-medium text-ink-700 mb-1">Especificación del servicio *</label>
                        <select v-model="form.especificacion_servicio" @change="onEspecificacionChange" class="input-field">
                          <option value="">Seleccionar</option>
                          <option v-for="e in especificacionesDisponibles" :key="e" :value="e">{{ e }}</option>
                        </select>
                        <p v-if="errors.especificacion_servicio" class="mt-1 text-xs text-red-600">{{ errors.especificacion_servicio }}</p>
                      </div>
                      <div v-else-if="form.especificacion_servicio">
                        <label class="block text-sm font-medium text-ink-700 mb-1">Especificación del servicio</label>
                        <input v-model="form.especificacion_servicio" type="text" readonly class="input-field bg-ink-50" />
                      </div>
                      <div v-if="especialidadDestinoFija">
                        <label class="block text-sm font-medium text-ink-700 mb-1">Especialidad destino</label>
                        <input :value="especialidadDestinoFija" type="text" readonly class="input-field bg-ink-50" />
                      </div>
                      <div v-else-if="form.especificacion_servicio || form.tipo_servicio">
                        <label class="block text-sm font-medium text-ink-700 mb-1">Especialidad destino</label>
                        <button @click="drawer.especialidadDestino = true" type="button" class="input-field text-left flex items-center justify-between">
                          <span :class="form.especialidad_destino ? 'text-ink-900' : 'text-ink-400'">
                            {{ form.especialidad_destino || 'Seleccionar especialidad externa...' }}
                          </span>
                          <MagnifyingGlassIcon class="w-4 h-4 text-ink-400" />
                        </button>
                      </div>
                      <div v-if="form.motivo_referencia">
                        <label class="block text-sm font-medium text-ink-700 mb-1">Motivo de referencia</label>
                        <input v-model="form.motivo_referencia" type="text" class="input-field" />
                      </div>
                      <div v-if="form.observaciones_generales">
                        <label class="block text-sm font-medium text-ink-700 mb-1">Observaciones generales</label>
                        <input v-model="form.observaciones_generales" type="text" class="input-field" />
                      </div>
                    </div>
                  </div>
                </div>

                <!-- PASO 4: DESTINO -->
                <div v-show="currentStep === 4" class="space-y-4">
                  <div>
                    <label class="block text-sm font-medium text-ink-700 mb-1">Prestador destino (institución externa)</label>
                    <button @click="drawer.prestador = true" type="button" class="input-field text-left flex items-center justify-between">
                      <span :class="form.unidad_destino ? 'text-ink-900' : 'text-ink-400'">
                        {{ form.unidad_destino || 'Buscar institución externa...' }}
                      </span>
                      <MagnifyingGlassIcon class="w-4 h-4 text-ink-400" />
                    </button>
                    <p class="text-xs text-ink-500 mt-1">Puede dejar vacío si aún no se asigna el destino</p>
                  </div>
                  <div v-if="form.ruc_destino" class="grid grid-cols-1 sm:grid-cols-3 gap-4 p-3 rounded-lg bg-ink-50 border border-ink-200">
                    <div>
                      <label class="text-xs font-medium text-ink-500">RUC</label>
                      <p class="text-sm font-mono text-ink-900">{{ form.ruc_destino }}</p>
                    </div>
                    <div>
                      <label class="text-xs font-medium text-ink-500">Zona</label>
                      <p class="text-sm text-ink-900">{{ form.zona_destino || '—' }}</p>
                    </div>
                    <div>
                      <label class="text-xs font-medium text-ink-500">Provincia</label>
                      <p class="text-sm text-ink-900">{{ form.provincia_destino || '—' }}</p>
                    </div>
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-ink-700 mb-1">Transporte</label>
                    <select v-model="form.transporte" class="input-field">
                      <option value="NO">No requiere</option>
                      <option value="SI">Sí (ambulancia)</option>
                      <option value="ECU911">ECU-911</option>
                    </select>
                  </div>
                </div>

                <!-- PASO 5: FECHAS Y ESTADO -->
                <div v-show="currentStep === 5" class="space-y-4">
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label class="block text-sm font-medium text-ink-700 mb-1">Fecha de solicitud *</label>
                      <input v-model="form.fecha_solicitud" type="date" class="input-field" />
                      <p v-if="errors.fecha_solicitud" class="mt-1 text-xs text-red-600">{{ errors.fecha_solicitud }}</p>
                    </div>
                    <div>
                      <label class="block text-sm font-medium text-ink-700 mb-1">Fecha de aprobación</label>
                      <input v-model="form.fecha_aprobacion" type="date" class="input-field" />
                    </div>
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-ink-700 mb-1">Estado</label>
                    <select v-model="form.estado" class="input-field">
                      <option value="PENDIENTE">Pendiente</option>
                      <option value="EN_TRAMITE">En trámite</option>
                      <option v-if="isEdit" value="APROBADO">Aprobado</option>
                      <option v-if="isEdit" value="RECHAZADO">Rechazado</option>
                      <option v-if="isEdit" value="ANULADO">Anulado</option>
                    </select>
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-ink-700 mb-1">Observaciones / comentarios</label>
                    <textarea v-model="form.observaciones" rows="3" class="input-field" placeholder="Notas adicionales..."></textarea>
                  </div>
                </div>

                <div v-if="errorMsg" class="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
                  {{ errorMsg }}
                </div>
              </div>

              <!-- Footer -->
              <div class="px-6 py-4 border-t border-ink-200 flex items-center justify-between bg-ink-50">
                <button type="button" @click="onWizardClose" class="px-4 py-2 text-sm font-medium text-ink-600 hover:bg-ink-100 rounded-lg">
                  Cancelar
                </button>
                <div class="flex gap-3">
                  <button v-if="currentStep > 1" type="button" @click="currentStep--" class="px-4 py-2 text-sm font-medium text-ink-700 border border-ink-200 rounded-lg hover:bg-white">
                    Anterior
                  </button>
                  <button v-if="currentStep < 5" type="button" @click="nextStep" class="btn-primary">
                    Siguiente
                    <ChevronRightIcon class="w-4 h-4" />
                  </button>
                  <button v-else type="button" @click="handleSubmit" :disabled="saving" class="btn-primary">
                    <CheckIcon v-if="!saving" class="w-5 h-5" />
                    <ArrowPathIcon v-else class="w-5 h-5 animate-spin" />
                    {{ saving ? 'Guardando...' : (isEdit ? 'Actualizar' : 'Crear gestión') }}
                  </button>
                </div>
              </div>
            </DialogPanel>
          </TransitionChild>
        </div>
      </div>
    </Dialog>
  </TransitionRoot>

  <SelectorDrawer :show="drawer.cie10" mode="cie10" @close="drawer.cie10 = false" @select="onCie10Select" />
  <SelectorDrawer :show="drawer.prestador" mode="prestador" @close="drawer.prestador = false" @select="onPrestadorSelect" />
  <SelectorDrawer :show="drawer.especialidadOrigen" mode="especialidad" tipo="propia" @close="drawer.especialidadOrigen = false" @select="onEspOrigenSelect" />
  <SelectorDrawer :show="drawer.especialidadDestino" mode="especialidad" tipo="externa" @close="drawer.especialidadDestino = false" @select="onEspDestinoSelect" />
  <SelectorDrawer :show="drawer.nacionalidad" mode="nacionalidad" @close="drawer.nacionalidad = false" @select="onNacionalidadSelect" />
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { Dialog, DialogPanel, DialogTitle, TransitionChild, TransitionRoot } from '@headlessui/vue'
import { XMarkIcon, CheckIcon, ChevronRightIcon, ArrowPathIcon, MagnifyingGlassIcon } from '@heroicons/vue/24/outline'
import SelectorDrawer from './SelectorDrawer.vue'
import api from '../services/api'

const props = defineProps({
  show: { type: Boolean, default: false },
  gestionId: { type: Number, default: null },
})
const emit = defineEmits(['close', 'saved'])

const stepTitles = ['Paciente', 'Clínico', 'Requerimiento', 'Destino', 'Fechas y estado']
const currentStep = ref(1)
const saving = ref(false)
const loading = ref(false)  // ← AGREGADO
const errorMsg = ref('')
const errors = ref({})

const tiposServicio = ['LABORATORIO', 'IMAGEN', 'CONSULTA EXTERNA', 'INTERVENCIONISMO', 'DIALISIS', 'HOSPITALIZACION', 'UCI', 'TRANSPORTE SECUNDARIO', 'TRANSPLANTE']

const catalogoEspecificaciones = {
  'IMAGEN': ['CAMPIMETRIA','DENSITOMETRIA OSEA','ECOCARDIOGRAMA','ECOGRAFIA','ELASTOGRAFIA','ELECTROENCEFALOGRAMA','ELECTROMIOGRAFIA','ESOFAGOGRAMA','FIBROLARINGOSCOPIA','FISTULOGRAMA','GAMMAGRAFIA','MAMOGRAFIA','POTENCIALES EVOCADOS AUDITIVOS','POTENCIALES EVOCADOS VISUALES','RADIOGRAFIA','RESONANCIA','RETINOGRAFIA','TOMOGRAFIA','UROGRAMA EXCRETOR'],
  'CONSULTA EXTERNA': ['CITA MÉDICA', 'INTERCONSULTA'],
  'INTERVENCIONISMO': ['ALCOHOLIZACION PERCUTANEA','BLOQUEO DEL PLEXO NERVIOSO','ANGIOGRAFIA','ARTERIOGRAFIA','ASPIRADO MEDULAR','BIOPSIA','BRONCOSCOPIA','CATETER DOBLE J','CIRUGIA OCULAR','COLONOSCOPIA','CORONARIOGRAFIA','CPRE','DRENAJE PERCUTANEO','ENDOSCOPIA','FLEBOGRAFIA','LITOTRIPSIA EXTRACORPOREA','LITOTRIPSIA INTRACORPOREA','MANOMETRIA','MARCAPASOS','PHMETRIA','RECTOSIGMOIDOSCOPIA','RETINA','URETEROCISTOGRAFIA','URODINAMIA','NEFROLITOTOMIA PERCUTANEA','ECOCARDIOGRAMA TRANSESOFAGICO'],
  'DIALISIS': ['HEMODIALISIS', 'DIALISIS PERITONEAL'],
  'HOSPITALIZACION': ['HOSPITALIZACION CLINICA', 'HOSPITALIZACION QUIRURGICA'],
  'UCI': ['HOSPITALIZACION CLINICA', 'HOSPITALIZACION QUIRURGICA'],
}

const form = reactive({
  documento_pcte: '',
  apellidos_pcte: '',
  nombres_pcte: '',
  genero_pcte: '',
  edad1_pcte: null,
  edad2_pcte: 'AÑOS',
  nacionalidad_pct: '',
  diagnostico: '',
  cie10: '',
  grupo_enfermedades: '',
  estudio_solicitado: '',
  tipo_servicio: '',
  especificacion_servicio: '',
  especialidad_origen_id: null,
  especialidad_origen: '',
  especialidad_destino_id: null,
  especialidad_destino: '',
  motivo_referencia: '',
  observaciones_generales: '',
  servicio_origen: '',
  prestador_destino_id: null,
  unidad_destino: '',
  ruc_destino: '',
  zona_destino: '',
  provincia_destino: '',
  transporte: 'NO',
  fecha_solicitud: new Date().toISOString().split('T')[0],
  fecha_aprobacion: '',
  estado: 'PENDIENTE',
  observaciones: '',
})

const drawer = reactive({
  cie10: false,
  prestador: false,
  especialidadOrigen: false,
  especialidadDestino: false,
  nacionalidad: false,
})

const isEdit = computed(() => !!props.gestionId)

const especificacionesDisponibles = computed(() => catalogoEspecificaciones[form.tipo_servicio] || [])

const especialidadDestinoFija = computed(() => {
  if (form.tipo_servicio === 'LABORATORIO') return 'LABORATORIO CLÍNICO'
  if (form.tipo_servicio === 'DIALISIS') return 'NEFROLOGÍA'
  if (form.tipo_servicio === 'TRANSPORTE SECUNDARIO') return 'AMBULANCIA'
  return null
})

const onWizardClose = () => {
  if (Object.values(drawer).some(v => v === true)) return
  emit('close')
}

const onTipoServicioChange = () => {
  form.especificacion_servicio = ''
  form.especialidad_destino = ''
  form.especialidad_destino_id = null
  form.motivo_referencia = ''
  form.observaciones_generales = ''
  if (form.tipo_servicio === 'LABORATORIO') {
    form.especificacion_servicio = 'LABORATORIO CLÍNICO'
    form.motivo_referencia = 'FALTA DE ABASTECIMIENTO'
    form.observaciones_generales = 'SIN REACTIVOS'
  } else if (form.tipo_servicio === 'TRANSPORTE SECUNDARIO') {
    form.especificacion_servicio = 'TRANSPORTE SANITARIO'
    form.motivo_referencia = 'FALTA DE EQUIPAMIENTO'
    form.observaciones_generales = 'HOSPITAL, ECU-911, Y RPIS SIN UNIDADES'
  }
}

const onEspecificacionChange = () => {
  if (form.tipo_servicio === 'DIALISIS') {
    form.motivo_referencia = 'FALTA DE EQUIPAMIENTO'
    form.observaciones_generales = 'SIN MÁQUINA'
  }
}

const onCie10Select = (item) => {
  form.cie10 = item.codigo
  form.diagnostico = `[${item.codigo}] ${item.descripcion}`
  form.grupo_enfermedades = item.grupo
}
const onPrestadorSelect = (p) => {
  form.prestador_destino_id = p.id
  form.unidad_destino = p.nombre
  form.ruc_destino = p.ruc
  form.zona_destino = p.zona
  form.provincia_destino = p.provincia
}
const onEspOrigenSelect = (e) => { form.especialidad_origen_id = e.id; form.especialidad_origen = e.nombre }
const onEspDestinoSelect = (e) => { form.especialidad_destino_id = e.id; form.especialidad_destino = e.nombre }
const onNacionalidadSelect = (n) => { form.nacionalidad_pct = n.gentilicio_nac }

const validateStep = (step) => {
  errors.value = {}
  if (step === 1) {
    if (!form.documento_pcte) errors.value.documento_pcte = 'Requerido'
    if (!form.apellidos_pcte) errors.value.apellidos_pcte = 'Requerido'
    if (!form.nombres_pcte) errors.value.nombres_pcte = 'Requerido'
    if (!form.genero_pcte) errors.value.genero_pcte = 'Requerido'
    if (!form.edad1_pcte && form.edad1_pcte !== 0) errors.value.edad1_pcte = 'Requerido'
    if (!form.nacionalidad_pct) errors.value.nacionalidad_pct = 'Requerido'
  }
  if (step === 2) {
    if (!form.cie10) errors.value.cie10 = 'Selecciona un CIE-10'
  }
  if (step === 3) {
    if (!form.especialidad_origen_id) errors.value.especialidad_origen_id = 'Requerido'
    if (!form.servicio_origen) errors.value.servicio_origen = 'Requerido'
    if (!form.tipo_servicio) errors.value.tipo_servicio = 'Requerido'
    if (!form.especificacion_servicio) errors.value.especificacion_servicio = 'Requerido'
  }
  if (step === 5) {
    if (!form.fecha_solicitud) errors.value.fecha_solicitud = 'Requerido'
  }
  return Object.keys(errors.value).length === 0
}

const nextStep = () => { if (validateStep(currentStep.value)) currentStep.value++ }

const handleSubmit = async () => {
  if (!validateStep(5)) return
  saving.value = true
  errorMsg.value = ''
  try {
    const payload = { ...form }
    if (!payload.prestador_destino_id) {
      delete payload.unidad_destino
      delete payload.ruc_destino
      delete payload.zona_destino
      delete payload.provincia_destino
    }
    if (!payload.fecha_aprobacion) delete payload.fecha_aprobacion
    if (isEdit.value) await api.put(`/gestion/${props.gestionId}`, payload)
    else await api.post('/gestion', payload)
    emit('saved')
    emit('close')
  } catch (e) {
    if (e.response?.data?.errors) errors.value = e.response.data.errors
    else errorMsg.value = e.response?.data?.message || 'Error al guardar'
  } finally {
    saving.value = false
  }
}

watch([() => props.show, () => props.gestionId], async ([showVal, id]) => {
  if (!showVal) return
  currentStep.value = 1
  errorMsg.value = ''
  errors.value = {}
  if (id) {
    loading.value = true
    try {
      const { data } = await api.get(`/gestion/${id}`)
      Object.assign(form, data.data)
    } catch (e) { console.error(e) }
    finally { loading.value = false }
  } else {
    Object.keys(form).forEach(k => {
      if (k === 'edad2_pcte') form[k] = 'AÑOS'
      else if (k === 'transporte') form[k] = 'NO'
      else if (k === 'estado') form[k] = 'PENDIENTE'
      else if (k === 'fecha_solicitud') form[k] = new Date().toISOString().split('T')[0]
      else if (typeof form[k] === 'number') form[k] = null
      else form[k] = ''
    })
  }
}, { immediate: false })
</script>


