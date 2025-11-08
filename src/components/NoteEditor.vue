<script setup lang="ts">
import { ref, watch } from 'vue';
import type { Note } from '../types/note';
import { useAutoSave } from '../composables/useAutoSave';

interface Props {
  note: Note | null;
  onUpdate: (id: number, title: string, body: string) => void;
  onCreateNew: () => void;
  onDelete?: (id: number) => void;
  onClose?: () => void;
}

const props = defineProps<Props>();

// LOCAL STATE: ref() creates reactive state
const title = ref('');
const body = ref('');

// SYNCING PROPS TO STATE: watch() is like useEffect with dependencies
// React: useEffect(() => { setTitle(note.title) }, [note])
// Vue: watch(() => props.note, (newNote) => { title.value = newNote.title })
//
// watch takes:
// 1. A function that returns what to watch (or a ref directly)
// 2. A callback that runs when it changes
// 3. Optional config (like { immediate: true })
watch(
  () => props.note,
  (newNote) => {
    if (newNote) {
      title.value = newNote.title;
      body.value = newNote.body;
    } else {
      title.value = '';
      body.value = '';
    }
  },
  { immediate: true } // Run immediately on mount (like useEffect)
);

// COMPOSABLES: Same pattern as React hooks!
const { scheduleSave, saveStatus } = useAutoSave({
  onSave: (input) => {
    if (props.note) {
      props.onUpdate(input.id, input.title || '', input.body || '');
    }
  },
  debounceMs: 500,
});

// EVENT HANDLERS: Regular functions, no useCallback needed
const handleTitleChange = (value: string) => {
  title.value = value;
  if (props.note) {
    scheduleSave({ id: props.note.id, title: value, body: body.value });
  }
};

const handleBodyChange = (value: string) => {
  body.value = value;
  if (props.note) {
    scheduleSave({ id: props.note.id, title: title.value, body: value });
  }
};

const handleDelete = () => {
  if (!props.note || !props.onDelete) return;

  if (confirm(`Are you sure you want to delete "${props.note.title}"?`)) {
    props.onDelete(props.note.id);
  }
};
</script>

<template>
  <!-- CONDITIONAL: v-if for the empty state -->
  <div v-if="!note" class="note-editor-empty">
    <div class="empty-state">
      <h2>No note selected</h2>
      <p>Select a note from the list or click "New" to create one.</p>
    </div>
  </div>

  <!-- v-else pairs with v-if above -->
  <div v-else class="note-editor">
    <div class="editor-header">
      <!-- CONDITIONAL RENDERING: v-if for optional elements -->
      <!-- React: {onClose && <button onClick={onClose}>} -->
      <!-- Vue: <button v-if="onClose" @click="onClose"> -->
      <button
        v-if="onClose"
        @click="onClose"
        class="btn-close"
        title="Close note"
      >
        ✕
      </button>

      <!-- TWO-WAY BINDING: v-model is Vue's superpower! -->
      <!-- React: value={title} onChange={e => setTitle(e.target.value)} -->
      <!-- Vue: v-model="title" (that's it!) -->
      <!--
        v-model is syntactic sugar for:
        :value="title" @input="title = $event.target.value"

        But we need the full handler for auto-save, so we use the long form
      -->
      <input
        type="text"
        class="note-title-input"
        placeholder="Note title..."
        :value="title"
        @input="(e) => handleTitleChange((e.target as HTMLInputElement).value)"
        autofocus
      />

      <div class="editor-actions">
        <div class="save-status">
          <!-- CONDITIONAL RENDERING: Multiple v-if conditions -->
          <span v-if="saveStatus === 'saving'" class="status-saving">Saving...</span>
          <span v-if="saveStatus === 'saved'" class="status-saved">✓ Saved</span>
          <span v-if="saveStatus === 'pending'" class="status-pending">•</span>
          <span v-if="saveStatus === 'error'" class="status-error">✗ Error</span>
        </div>
        <button
          v-if="onDelete"
          @click="handleDelete"
          class="btn-delete"
          title="Delete note"
        >
          🗑️ Delete
        </button>
      </div>
    </div>

    <textarea
      class="note-body-input"
      placeholder="Start writing..."
      :value="body"
      @input="(e) => handleBodyChange((e.target as HTMLTextAreaElement).value)"
    />

    <div class="editor-footer">
      <!-- COMPUTED VALUES: Can be inline in templates -->
      <!-- React: {body.split(/\s+/).filter(Boolean).length} -->
      <!-- Vue: {{ body.split(/\s+/).filter(Boolean).length }} -->
      <!-- Vue templates can run any JavaScript expression -->
      <span class="word-count">{{ body.split(/\s+/).filter(Boolean).length }} words</span>
      <span class="char-count">{{ body.length }} characters</span>
    </div>
  </div>
</template>

<style scoped>
/* Component-specific styles can go here */
</style>
