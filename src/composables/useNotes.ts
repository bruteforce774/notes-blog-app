import { ref, onMounted } from 'vue';
import { getAllNotes, getNoteById, createNote, updateNote, deleteNote } from '../services/noteService';
import type { Note, CreateNoteInput, UpdateNoteInput } from '../types/note';

export function useNotes() {
  // STATE: ref() creates reactive state
  // In React: const [notes, setNotes] = useState([])
  // In Vue: const notes = ref([])
  // Access with notes.value, changes automatically trigger re-renders
  const notes = ref<Note[]>([]);
  const currentNote = ref<Note | null>(null);
  const loading = ref(true);
  const error = ref<string | null>(null);

  // ASYNC FUNCTIONS: No useCallback needed!
  // Vue automatically optimizes function references
  // React needs useCallback to prevent unnecessary re-renders
  // Vue's reactivity system handles this automatically
  const loadNotes = async () => {
    try {
      loading.value = true;
      const loadedNotes = await getAllNotes();
      notes.value = loadedNotes;
      error.value = null;
    } catch (err) {
      console.error('Failed to load notes:', err);
      error.value = err instanceof Error ? err.message : 'Failed to load notes';
    } finally {
      loading.value = false;
    }
  };

  // LIFECYCLE: onMounted is like useEffect with empty deps []
  // React: useEffect(() => { loadNotes() }, [])
  // Vue: onMounted(() => { loadNotes() })
  onMounted(() => {
    loadNotes();
  });

  // Create a new note
  const create = async (input: CreateNoteInput): Promise<Note> => {
    try {
      const newNote = await createNote(input);
      // ARRAY UPDATES: Direct assignment instead of setState callback
      // React: setNotes(prev => [newNote, ...prev])
      // Vue: notes.value = [newNote, ...notes.value]
      notes.value = [newNote, ...notes.value];
      currentNote.value = newNote;
      return newNote;
    } catch (err) {
      console.error('Failed to create note:', err);
      throw err;
    }
  };

  // Update existing note
  const update = async (input: UpdateNoteInput): Promise<Note> => {
    try {
      const updatedNote = await updateNote(input);

      // Update in list
      notes.value = notes.value.map((note) =>
        note.id === updatedNote.id ? updatedNote : note
      );

      // Update current if it's the same note
      if (currentNote.value?.id === updatedNote.id) {
        currentNote.value = updatedNote;
      }

      return updatedNote;
    } catch (err) {
      console.error('Failed to update note:', err);
      throw err;
    }
  };

  // Delete a note
  const remove = async (id: number): Promise<boolean> => {
    try {
      const success = await deleteNote(id);
      if (success) {
        notes.value = notes.value.filter((note) => note.id !== id);
        if (currentNote.value?.id === id) {
          currentNote.value = null;
        }
      }
      return success;
    } catch (err) {
      console.error('Failed to delete note:', err);
      throw err;
    }
  };

  // Select a note to edit
  const selectNote = async (id: number | null) => {
    if (id === null) {
      currentNote.value = null;
      return;
    }

    try {
      const note = await getNoteById(id);
      currentNote.value = note;
    } catch (err) {
      console.error('Failed to load note:', err);
      error.value = err instanceof Error ? err.message : 'Failed to load note';
    }
  };

  // Create a new empty note
  const createNew = async () => {
    const newNote = await create({ title: '', body: '' });
    currentNote.value = newNote;
  };

  // RETURN: Same pattern as React!
  // Composables return an object just like React hooks
  return {
    notes,
    currentNote,
    loading,
    error,
    create,
    update,
    remove,
    selectNote,
    createNew,
    refresh: loadNotes,
  };
}
