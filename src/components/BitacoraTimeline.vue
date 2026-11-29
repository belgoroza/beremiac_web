<!-- beremiac_front/src/components/BitacoraTimeline.vue -->
<template>
  <div class="space-y-6">
    <!-- Form nuevo comentario -->
    <form @submit.prevent="agregarComentario" class="card p-4">
      <label class="block text-sm font-medium text-ink-700 mb-2">Agregar comentario a la bitácora</label>
      <textarea
        v-model="nuevoComentario"
        rows="3"
        class="input-field"
        placeholder="Ej: Se llamó al paciente pero no responde..."
        required
      ></textarea>
      <div class="flex justify-end mt-2">
        <button type="submit" :disabled="saving" class="btn-primary">
          <PaperAirplaneIcon v-if="!saving" class="w-4 h-4" />
          <ArrowPathIcon v-else class="w-4 h-4 animate-spin" />
          {{ saving ? 'Enviando...' : 'Agregar comentario' }}
        </button>
      </div>
    </form>

    <!-- Timeline -->
    <div v-if="loading" class="text-center py-6 text-ink-500">
      <ArrowPathIcon class="w-6 h-6 mx-auto animate-spin text-brand-600 mb-2" />
      Cargando bitácora...
    </div>

    <div v-else-if="bitacora.length === 0" class="card p-8 text-center">
      <ChatBubbleLeftRightIcon class="w-10 h-10 mx-auto text-ink-300 mb-2" />
      <p class="text-sm text-ink-500">No hay registros en la bitácora</p>
    </div>

    <div v-else class="space-y-3">
      <div
        v-for="(item, idx) in bitacora"
        :key="item.id"
        class="flex gap-3"
      >
        <div class="flex flex-col items-center shrink-0">
          <div class="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center">
            <span class="text-xs font-semibold text-brand-700">{{ initials(item.created_by) }}</span>
          </div>
          <div v-if="idx < bitacora.length - 1" class="flex-1 w-0.5 bg-ink-200 my-1"></div>
        </div>
        <div class="flex-1 pb-4">
          <div class="card p-3">
            <div class="flex items-center justify-between mb-1">
              <p class="text-sm font-medium text-ink-900">{{ item.created_by }}</p>
              <p class="text-xs text-ink-500">{{ formatDate(item.created_at) }}</p>
            </div>
            <p class="text-sm text-ink-700 whitespace-pre-wrap">{{ item.comentario }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { PaperAirplaneIcon, ArrowPathIcon, ChatBubbleLeftRightIcon } from '@heroicons/vue/24/outline'
import api from '../services/api'

const props = defineProps({
  gestionId: { type: Number, required: true },
})
const emit = defineEmits(['updated'])

const bitacora = ref([])
const loading = ref(false)
const saving = ref(false)
const nuevoComentario = ref('')

const loadBitacora = async () => {
  if (!props.gestionId) return
  loading.value = true
  try {
    const { data } = await api.get(`/gestion/${props.gestionId}/bitacora`)
    bitacora.value = data.data
  } catch (e) { console.error(e) }
  finally { loading.value = false }
}

const agregarComentario = async () => {
  if (!nuevoComentario.value.trim()) return
  saving.value = true
  try {
    await api.post(`/gestion/${props.gestionId}/bitacora`, { comentario: nuevoComentario.value })
    nuevoComentario.value = ''
    await loadBitacora()
    emit('updated')
  } catch (e) {
    alert(e.response?.data?.message || 'Error')
  } finally {
    saving.value = false
  }
}

const initials = (name) => name?.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase() || '?'
const formatDate = (d) => new Date(d).toLocaleString('es-EC', { dateStyle: 'short', timeStyle: 'short' })

watch(() => props.gestionId, loadBitacora, { immediate: true })
</script>

