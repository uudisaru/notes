import { ref, watch } from 'vue'
import { getAll, putAll } from './db.js'

const notes = ref([])
const activeNoteId = ref(null)

let debounceTimer = null

watch(notes, (val) => {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    putAll('notes', JSON.parse(JSON.stringify(val)))
  }, 300)
}, { deep: true })

async function initNotes() {
  const stored = await getAll('notes')
  notes.value = stored
  activeNoteId.value = stored[0]?.id ?? null
}

export function useNotes() {
  function createNote() {
    const note = {
      id: crypto.randomUUID(),
      title: 'Untitled',
      content: '',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }
    notes.value.unshift(note)
    activeNoteId.value = note.id
    return note
  }

  function deleteNote(id) {
    const idx = notes.value.findIndex(n => n.id === id)
    if (idx === -1) return
    notes.value.splice(idx, 1)
    if (activeNoteId.value === id) {
      activeNoteId.value = notes.value[0]?.id ?? null
    }
  }

  function updateNote(id, patch) {
    const note = notes.value.find(n => n.id === id)
    if (!note) return
    Object.assign(note, patch, { updatedAt: Date.now() })
  }

  function getActiveNote() {
    return notes.value.find(n => n.id === activeNoteId.value) ?? null
  }

  return {
    notes,
    activeNoteId,
    createNote,
    deleteNote,
    updateNote,
    getActiveNote,
    initNotes,
  }
}
