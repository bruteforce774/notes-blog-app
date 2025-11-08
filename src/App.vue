<script setup lang="ts">
import { useNotes } from './composables/useNotes';
import NoteList from './components/NoteList.vue';
import NoteEditor from './components/NoteEditor.vue';

// COMPOSABLES: Same pattern as React hooks!
// React: const { notes, currentNote, loading } = useNotes()
// Vue: Exactly the same!
const { notes, currentNote, loading, error, update, remove, selectNote, createNew } = useNotes();

// EVENT HANDLERS: Regular functions in Vue
// No need for useCallback - Vue doesn't have the same re-render concerns
const handleUpdate = (id: number, title: string, body: string) => {
  update({ id, title, body });
};

const handleDelete = async (id: number) => {
  await remove(id);
};

const handleClose = () => {
  selectNote(null);
};

const reloadPage = () => {
  window.location.reload();
};
</script>

<template>
  <!-- LOADING STATE: v-if for conditional rendering -->
  <!-- React: {loading && <div>Loading...</div>} -->
  <!-- Vue: <div v-if="loading">Loading...</div> -->
  <div v-if="loading" class="app-loading">
    <div class="spinner"></div>
    <p>Loading notes...</p>
  </div>

  <!-- ERROR STATE: v-else-if chains conditionals -->
  <!-- React: {error && <div>Error...</div>} -->
  <!-- Vue: <div v-else-if="error">Error...</div> -->
  <div v-else-if="error" class="app-error">
    <h2>Error</h2>
    <p>{{ error }}</p>
    <button @click="reloadPage">Reload App</button>
  </div>

  <!-- MAIN APP: v-else is the final condition -->
  <div v-else class="app">
    <div class="app-sidebar">
      <!-- COMPONENT PROPS: :propName for binding -->
      <!-- React: <NoteList notes={notes} currentNoteId={currentNote?.id || null} /> -->
      <!-- Vue: <NoteList :notes="notes" :current-note-id="currentNote?.id || null" /> -->
      <!--
        Note the prop name difference:
        - In script: currentNoteId (camelCase)
        - In template: :current-note-id (kebab-case)
        Vue auto-converts between them!
      -->
      <NoteList
        :notes="notes"
        :current-note-id="currentNote?.id || null"
        :on-select-note="selectNote"
        :on-create-new="createNew"
      />
    </div>
    <div class="app-main">
      <NoteEditor
        :note="currentNote"
        :on-update="handleUpdate"
        :on-create-new="createNew"
        :on-delete="handleDelete"
        :on-close="handleClose"
      />
    </div>
  </div>
</template>

<style>
/*
  Global styles (no "scoped" attribute)
  The index.css is imported in main.ts, so we don't need to repeat styles here
*/
</style>
