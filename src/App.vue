<template>
  <div class="app-layout">
    <Sidebar
      :notes="notes"
      :active-id="activeNoteId"
      @new="createNote"
      @select="activeNoteId = $event"
      @delete="deleteNote"
    />
    <main class="main-pane">
      <NoteEditor
        :note="activeNote"
        @update:title="onTitleChange"
        @update:content="onContentChange"
      />
    </main>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import Sidebar from './components/Sidebar.vue'
import NoteEditor from './components/NoteEditor.vue'
import { useNotes } from './composables/useNotes.js'

const { notes, activeNoteId, createNote, deleteNote, updateNote, getActiveNote, initNotes } = useNotes()

await initNotes()

const activeNote = computed(() => getActiveNote())

function onTitleChange(title) {
  if (activeNoteId.value) {
    updateNote(activeNoteId.value, { title })
  }
}

function onContentChange(content) {
  if (activeNoteId.value) {
    updateNote(activeNoteId.value, { content })
  }
}
</script>

<style scoped>
.app-layout {
  display: flex;
  height: 100vh;
  width: 100vw;
  overflow: hidden;
}

.main-pane {
  flex: 1;
  background: var(--surface);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
}
</style>
