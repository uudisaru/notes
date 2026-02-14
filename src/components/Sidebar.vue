<template>
  <aside class="sidebar">
    <div class="sidebar-header">
      <h1 class="app-title">Notes</h1>
      <button class="new-btn" @click="$emit('new')" title="New note">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <line x1="12" y1="5" x2="12" y2="19"/>
          <line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
      </button>
    </div>

    <div class="search-wrap">
      <svg class="search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
        <circle cx="11" cy="11" r="8"/>
        <line x1="21" y1="21" x2="16.65" y2="16.65"/>
      </svg>
      <input
        v-model="search"
        class="search-input"
        placeholder="Search notes..."
        spellcheck="false"
      />
    </div>

    <div class="notes-list">
      <button
        v-for="note in filtered"
        :key="note.id"
        class="note-card"
        :class="{ 'is-active': note.id === activeId }"
        @click="$emit('select', note.id)"
      >
        <div class="note-card-title">{{ note.title || 'Untitled' }}</div>
        <div class="note-card-preview">{{ stripHtml(note.content) }}</div>
        <div class="note-card-meta">
          <span>{{ formatDate(note.updatedAt) }}</span>
          <button
            class="delete-btn"
            @click.stop="$emit('delete', note.id)"
            title="Delete note"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <polyline points="3 6 5 6 21 6"/>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
            </svg>
          </button>
        </div>
      </button>

      <div v-if="filtered.length === 0" class="no-notes">
        <p v-if="search">No matches</p>
        <p v-else>No notes yet</p>
      </div>
    </div>
  </aside>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  notes: { type: Array, required: true },
  activeId: { type: String, default: null },
})

defineEmits(['new', 'select', 'delete'])

const search = ref('')

const filtered = computed(() => {
  if (!search.value) return props.notes
  const q = search.value.toLowerCase()
  return props.notes.filter(n =>
    n.title.toLowerCase().includes(q) ||
    stripHtml(n.content).toLowerCase().includes(q)
  )
})

function stripHtml(html) {
  if (!html) return ''
  return html.replace(/<[^>]*>/g, '').slice(0, 120)
}

function formatDate(ts) {
  if (!ts) return ''
  const d = new Date(ts)
  const now = new Date()
  const diff = now - d
  if (diff < 60000) return 'Just now'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}
</script>

<style scoped>
.sidebar {
  width: 280px;
  min-width: 280px;
  height: 100%;
  background: var(--bg-sidebar);
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 18px 8px;
}

.app-title {
  font-family: var(--font-display);
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.03em;
  color: var(--ink);
}

.new-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius);
  background: var(--accent);
  color: white;
  transition: all 0.15s;
}

.new-btn:hover {
  background: #9d3c22;
  transform: scale(1.05);
}

.search-wrap {
  position: relative;
  margin: 8px 14px 6px;
}

.search-icon {
  position: absolute;
  left: 10px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--ink-faint);
  pointer-events: none;
}

.search-input {
  width: 100%;
  padding: 8px 10px 8px 32px;
  border: 1px solid var(--border-light);
  border-radius: var(--radius);
  background: var(--bg);
  font-size: 13px;
  outline: none;
  transition: border-color 0.15s;
}

.search-input:focus {
  border-color: var(--accent-soft);
}

.search-input::placeholder {
  color: var(--ink-faint);
}

.notes-list {
  flex: 1;
  overflow-y: auto;
  padding: 6px 10px 16px;
}

.note-card {
  width: 100%;
  text-align: left;
  padding: 12px 12px 10px;
  border-radius: var(--radius);
  margin-bottom: 2px;
  transition: background 0.1s;
  display: block;
}

.note-card:hover {
  background: var(--bg-hover);
}

.note-card.is-active {
  background: var(--bg-active);
}

.note-card-title {
  font-weight: 600;
  font-size: 14px;
  color: var(--ink);
  margin-bottom: 3px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.note-card-preview {
  font-size: 12.5px;
  color: var(--ink-faint);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-bottom: 4px;
}

.note-card-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11px;
  color: var(--ink-faint);
}

.delete-btn {
  opacity: 0;
  width: 22px;
  height: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  color: var(--ink-faint);
  transition: all 0.12s;
}

.note-card:hover .delete-btn {
  opacity: 1;
}

.delete-btn:hover {
  background: rgba(180, 71, 42, 0.15);
  color: var(--accent);
}

.no-notes {
  text-align: center;
  padding: 40px 16px;
  color: var(--ink-faint);
  font-size: 13px;
}
</style>
