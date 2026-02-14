<template>
  <div class="editor-wrap" v-if="note">
    <div class="editor-header">
      <input
        class="title-input"
        :value="note.title"
        @input="$emit('update:title', ($event.target).value)"
        placeholder="Note title..."
        spellcheck="false"
      />
      <span class="editor-date">{{ formatDate(note.updatedAt) }}</span>
    </div>

    <div class="toolbar" v-if="editor">
      <button
        v-for="btn in toolbarButtons"
        :key="btn.action"
        class="toolbar-btn"
        :class="{ 'is-active': btn.isActive?.() }"
        :title="btn.title"
        @click="btn.run()"
      >
        <span v-html="btn.icon"></span>
      </button>
    </div>

    <editor-content class="editor-body" :editor="editor" />
  </div>

  <div class="editor-empty" v-else>
    <div class="empty-state">
      <div class="empty-icon">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <polyline points="14 2 14 8 20 8"/>
          <line x1="16" y1="13" x2="8" y2="13"/>
          <line x1="16" y1="17" x2="8" y2="17"/>
          <polyline points="10 9 9 9 8 9"/>
        </svg>
      </div>
      <p>Select a note or create a new one</p>
    </div>
  </div>
</template>

<script setup>
import { watch, onBeforeUnmount, computed } from 'vue'
import { useEditor, EditorContent } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import Link from '@tiptap/extension-link'
import Underline from '@tiptap/extension-underline'
import Placeholder from '@tiptap/extension-placeholder'
import Mention from '@tiptap/extension-mention'
import suggestion from './suggestion.js'
import companySuggestion from './companySuggestion.js'

const props = defineProps({
  note: { type: Object, default: null },
})

const emit = defineEmits(['update:title', 'update:content'])

const CustomMention = Mention.extend({
  addAttributes() {
    return {
      id: { default: null },
      label: { default: null },
      url: { default: null },
    }
  },
  renderHTML({ HTMLAttributes }) {
    const url = HTMLAttributes.url || `/people/${HTMLAttributes.label?.toLowerCase().replace(/\s+/g, '-')}`
    return [
      'a',
      {
        class: 'mention',
        href: url,
        'data-mention-id': HTMLAttributes.id,
      },
      `@${HTMLAttributes.label ?? HTMLAttributes.id}`,
    ]
  },
  parseHTML() {
    return [{ tag: 'a.mention[data-mention-id]' }]
  },
})

const MentionConfigured = CustomMention.configure({
  suggestion,
})

const CompanyMention = Mention.extend({
  name: 'companyMention',

  addAttributes() {
    return {
      id: { default: null },
      label: { default: null },
      url: { default: null },
    }
  },
  renderHTML({ HTMLAttributes }) {
    const url = HTMLAttributes.url || `/companies/${HTMLAttributes.label?.toLowerCase().replace(/\s+/g, '-')}`
    return [
      'a',
      {
        class: 'company-mention',
        href: url,
        'data-company-id': HTMLAttributes.id,
      },
      `#${HTMLAttributes.label ?? HTMLAttributes.id}`,
    ]
  },
  parseHTML() {
    return [{ tag: 'a.company-mention[data-company-id]' }]
  },
}).configure({
  suggestion: companySuggestion,
})

const editor = useEditor({
  content: props.note?.content ?? '',
  extensions: [
    StarterKit.configure({
      heading: { levels: [1, 2, 3] },
    }),
    Link.configure({
      openOnClick: false,
      HTMLAttributes: { class: 'editor-link' },
    }),
    Underline,
    Placeholder.configure({
      placeholder: 'Start writing... Use @ to mention someone, # to mention a company.',
    }),
    MentionConfigured,
    CompanyMention,
  ],
  onUpdate: ({ editor }) => {
    emit('update:content', editor.getHTML())
  },
  editorProps: {
    attributes: {
      class: 'prose-editor',
    },
  },
})

watch(() => props.note?.id, (newId, oldId) => {
  if (newId !== oldId && editor.value) {
    editor.value.commands.setContent(props.note?.content ?? '', false)
  }
})

onBeforeUnmount(() => {
  editor.value?.destroy()
})

const toolbarButtons = computed(() => {
  if (!editor.value) return []
  const e = editor.value
  return [
    {
      action: 'bold',
      title: 'Bold',
      icon: '<strong>B</strong>',
      isActive: () => e.isActive('bold'),
      run: () => e.chain().focus().toggleBold().run(),
    },
    {
      action: 'italic',
      title: 'Italic',
      icon: '<em>I</em>',
      isActive: () => e.isActive('italic'),
      run: () => e.chain().focus().toggleItalic().run(),
    },
    {
      action: 'underline',
      title: 'Underline',
      icon: '<u>U</u>',
      isActive: () => e.isActive('underline'),
      run: () => e.chain().focus().toggleUnderline().run(),
    },
    {
      action: 'strike',
      title: 'Strikethrough',
      icon: '<s>S</s>',
      isActive: () => e.isActive('strike'),
      run: () => e.chain().focus().toggleStrike().run(),
    },
    {
      action: 'h1',
      title: 'Heading 1',
      icon: 'H<small>1</small>',
      isActive: () => e.isActive('heading', { level: 1 }),
      run: () => e.chain().focus().toggleHeading({ level: 1 }).run(),
    },
    {
      action: 'h2',
      title: 'Heading 2',
      icon: 'H<small>2</small>',
      isActive: () => e.isActive('heading', { level: 2 }),
      run: () => e.chain().focus().toggleHeading({ level: 2 }).run(),
    },
    {
      action: 'bullet',
      title: 'Bullet list',
      icon: '&bull;&equiv;',
      isActive: () => e.isActive('bulletList'),
      run: () => e.chain().focus().toggleBulletList().run(),
    },
    {
      action: 'ordered',
      title: 'Numbered list',
      icon: '1.',
      isActive: () => e.isActive('orderedList'),
      run: () => e.chain().focus().toggleOrderedList().run(),
    },
    {
      action: 'blockquote',
      title: 'Blockquote',
      icon: '&ldquo;',
      isActive: () => e.isActive('blockquote'),
      run: () => e.chain().focus().toggleBlockquote().run(),
    },
    {
      action: 'code',
      title: 'Code',
      icon: '&lt;/&gt;',
      isActive: () => e.isActive('codeBlock'),
      run: () => e.chain().focus().toggleCodeBlock().run(),
    },
  ]
})

function formatDate(ts) {
  if (!ts) return ''
  const d = new Date(ts)
  return d.toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}
</script>

<style scoped>
.editor-wrap {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.editor-header {
  padding: 32px 40px 0;
  display: flex;
  align-items: baseline;
  gap: 16px;
}

.title-input {
  flex: 1;
  border: none;
  outline: none;
  background: none;
  font-family: var(--font-display);
  font-size: 28px;
  font-weight: 600;
  color: var(--ink);
  letter-spacing: -0.02em;
}

.title-input::placeholder {
  color: var(--ink-faint);
}

.editor-date {
  font-size: 12px;
  color: var(--ink-faint);
  white-space: nowrap;
  flex-shrink: 0;
}

.toolbar {
  display: flex;
  gap: 2px;
  padding: 12px 40px;
  border-bottom: 1px solid var(--border-light);
  flex-wrap: wrap;
}

.toolbar-btn {
  width: 34px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius);
  font-size: 14px;
  font-weight: 600;
  color: var(--ink-soft);
  transition: all 0.12s;
}

.toolbar-btn:hover {
  background: var(--bg-hover);
  color: var(--ink);
}

.toolbar-btn.is-active {
  background: var(--accent-bg);
  color: var(--accent);
}

.editor-body {
  flex: 1;
  overflow-y: auto;
  padding: 20px 40px 60px;
}

.editor-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
}

.empty-state {
  text-align: center;
  color: var(--ink-faint);
}

.empty-icon {
  margin-bottom: 16px;
  opacity: 0.4;
}

.empty-state p {
  font-size: 15px;
}
</style>

<style>
/* Tiptap editor global styles */
.prose-editor {
  outline: none;
  min-height: 300px;
  font-size: 15px;
  line-height: 1.75;
  color: var(--ink);
}

.prose-editor > * + * {
  margin-top: 0.6em;
}

.prose-editor h1 {
  font-family: var(--font-display);
  font-size: 1.8em;
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1.3;
  margin-top: 1.2em;
}

.prose-editor h2 {
  font-family: var(--font-display);
  font-size: 1.4em;
  font-weight: 600;
  letter-spacing: -0.01em;
  line-height: 1.35;
  margin-top: 1em;
}

.prose-editor h3 {
  font-family: var(--font-display);
  font-size: 1.15em;
  font-weight: 600;
  line-height: 1.4;
  margin-top: 0.8em;
}

.prose-editor p.is-editor-empty:first-child::before {
  color: var(--ink-faint);
  content: attr(data-placeholder);
  float: left;
  height: 0;
  pointer-events: none;
}

.prose-editor ul,
.prose-editor ol {
  padding-left: 1.4em;
}

.prose-editor li {
  margin-top: 0.2em;
}

.prose-editor blockquote {
  border-left: 3px solid var(--accent);
  padding-left: 1em;
  color: var(--ink-soft);
  font-style: italic;
}

.prose-editor pre {
  background: var(--ink);
  color: var(--bg);
  border-radius: var(--radius);
  padding: 12px 16px;
  font-family: 'SF Mono', 'Fira Code', monospace;
  font-size: 13px;
  overflow-x: auto;
}

.prose-editor code {
  background: var(--bg-hover);
  border-radius: 3px;
  padding: 2px 5px;
  font-family: 'SF Mono', 'Fira Code', monospace;
  font-size: 0.88em;
}

.prose-editor pre code {
  background: none;
  padding: 0;
  border-radius: 0;
}

.prose-editor .editor-link {
  color: var(--accent);
  text-decoration: underline;
  text-decoration-color: var(--accent-soft);
  text-underline-offset: 2px;
}

.prose-editor a.mention {
  background: var(--mention-bg);
  color: var(--mention-color);
  border-radius: 4px;
  padding: 1px 4px;
  font-weight: 500;
  text-decoration: none;
  cursor: pointer;
  transition: background 0.15s;
}

.prose-editor a.mention:hover {
  background: rgba(180, 71, 42, 0.18);
}

.prose-editor a.company-mention {
  background: var(--company-mention-bg);
  color: var(--company-mention-color);
  border-radius: 4px;
  padding: 1px 4px;
  font-weight: 500;
  text-decoration: none;
  cursor: pointer;
  transition: background 0.15s;
}

.prose-editor a.company-mention:hover {
  background: rgba(42, 120, 180, 0.18);
}

.prose-editor hr {
  border: none;
  border-top: 1px solid var(--border-light);
  margin: 1.5em 0;
}

.prose-editor strong {
  font-weight: 700;
}

/* Tippy tooltip overrides */
.tippy-box {
  background: transparent !important;
  border: none !important;
  box-shadow: none !important;
}
.tippy-content {
  padding: 0 !important;
}
.tippy-arrow {
  display: none !important;
}
</style>
