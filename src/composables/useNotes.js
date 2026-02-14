import { ref, watch } from 'vue'

const STORAGE_KEY = 'notes-app-data'

function loadNotes() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch { /* ignore */ }
  return []
}

function saveNotes(notes) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes))
}

const notes = ref(loadNotes())
const activeNoteId = ref(notes.value[0]?.id ?? null)

watch(notes, (val) => saveNotes(val), { deep: true })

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
  }
}
