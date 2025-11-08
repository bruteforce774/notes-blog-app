<script setup lang="ts">
import type { Note } from '../types/note';

// PROPS: defineProps is a Vue compiler macro
// React: function NoteList({ notes, currentNoteId }: Props)
// Vue: defineProps<Props>()
// It's compile-time magic - no import needed!
interface Props {
  notes: Note[];
  currentNoteId: number | null;
  onSelectNote: (id: number) => void;
  onCreateNew: () => void;
}

defineProps<Props>();

// HELPER FUNCTIONS: Same as React, just regular functions
const formatDate = (date: Date): string => {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString();
};

const getPreview = (body: string): string => {
  return body.substring(0, 100) + (body.length > 100 ? '...' : '');
};
</script>

<template>
  <!-- CONDITIONAL RENDERING: v-if instead of { condition && <Component /> } -->
  <!-- React: {notes.length === 0 && <div>...</div>} -->
  <!-- Vue: <div v-if="notes.length === 0">...</div> -->
  <div v-if="notes.length === 0" class="note-list-empty">
    <div class="empty-state">
      <h3>No notes yet</h3>
      <p>Create your first note to get started!</p>
      <!-- EVENT HANDLERS: @click instead of onClick -->
      <!-- React: onClick={onCreateNew} -->
      <!-- Vue: @click="onCreateNew" -->
      <button @click="onCreateNew" class="btn-primary">
        Create First Note
      </button>
    </div>
  </div>

  <!-- v-else automatically pairs with v-if above -->
  <div v-else class="note-list">
    <div class="list-header">
      <!-- INTERPOLATION: {{ }} instead of { } -->
      <!-- React: <h2>Notes ({notes.length})</h2> -->
      <!-- Vue: <h2>Notes ({{ notes.length }})</h2> -->
      <h2>Notes ({{ notes.length }})</h2>
      <button @click="onCreateNew" class="btn-new" title="Create new note">
        + New
      </button>
    </div>

    <div class="list-items">
      <!-- LISTS: v-for instead of .map() -->
      <!-- React: {notes.map(note => <div key={note.id}>)} -->
      <!-- Vue: <div v-for="note in notes" :key="note.id"> -->
      <!-- :key is shorthand for v-bind:key -->
      <div
        v-for="note in notes"
        :key="note.id"
        :class="['note-item', { active: currentNoteId === note.id }]"
        @click="() => onSelectNote(note.id)"
      >
        <div class="note-item-header">
          <h3 class="note-item-title">{{ note.title }}</h3>
          <span class="note-item-date">{{ formatDate(note.modifiedAt) }}</span>
        </div>
        <p class="note-item-preview">{{ getPreview(note.body) }}</p>

        <!-- CONDITIONAL RENDERING: v-if for conditionals -->
        <!-- React: {note.tags.length > 0 && <div>...</div>} -->
        <!-- Vue: <div v-if="note.tags.length > 0">...</div> -->
        <div v-if="note.tags.length > 0" class="note-item-tags">
          <span
            v-for="tag in note.tags"
            :key="tag.id"
            class="tag-badge"
          >
            {{ tag.name }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<!-- STYLES: Can be scoped to this component only! -->
<!-- Adding "scoped" means these styles only apply to this component -->
<!-- No CSS modules needed - Vue handles it automatically -->
<style scoped>
/* Component-specific styles can go here if needed */
/* For now, we'll use the global styles */
</style>
