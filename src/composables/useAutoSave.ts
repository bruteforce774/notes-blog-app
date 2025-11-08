import { ref, onUnmounted } from 'vue';
import type { UpdateNoteInput } from '../types/note';
import type { SaveStatus } from '../types/note';

interface UseAutoSaveOptions {
  onSave: (input: UpdateNoteInput) => void;
  debounceMs?: number;
}

export function useAutoSave({ onSave, debounceMs = 500 }: UseAutoSaveOptions) {
  // STATE: In Vue, ref() is like useState() in React
  // ref() creates a reactive reference that you access with .value
  const saveStatus = ref<SaveStatus>('idle');

  // REFS: In Vue, ref() is also used for non-reactive values (like React's useRef)
  // The difference: reactive state changes trigger re-renders, refs don't
  const timeoutRef = ref<number | null>(null);
  const lastSavedRef = ref<string>('');

  // FUNCTIONS: In Vue Composition API, you don't need useCallback
  // Vue automatically tracks which reactive values your function uses
  // No dependency arrays needed!
  const scheduleSave = (input: UpdateNoteInput) => {
    // Clear any pending save
    if (timeoutRef.value) {
      window.clearTimeout(timeoutRef.value);
    }

    saveStatus.value = 'pending';

    // Schedule new save
    timeoutRef.value = window.setTimeout(() => {
      try {
        saveStatus.value = 'saving';
        onSave(input);
        lastSavedRef.value = JSON.stringify(input);
        saveStatus.value = 'saved';

        // Reset to idle after showing "saved" for a moment
        setTimeout(() => {
          saveStatus.value = 'idle';
        }, 1500);
      } catch (error) {
        console.error('Auto-save failed:', error);
        saveStatus.value = 'error';
      }
    }, debounceMs);
  };

  // Force immediate save (flush pending)
  const flushPending = () => {
    if (timeoutRef.value) {
      window.clearTimeout(timeoutRef.value);
      timeoutRef.value = null;
    }
  };

  // CLEANUP: onUnmounted is like useEffect's cleanup function
  // It runs when the component using this composable is destroyed
  onUnmounted(() => {
    if (timeoutRef.value) {
      window.clearTimeout(timeoutRef.value);
    }
  });

  return {
    scheduleSave,
    flushPending,
    saveStatus,
  };
}
