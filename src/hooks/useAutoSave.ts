import { useEffect, useRef, useCallback, useState } from 'react';
import type { UpdateNoteInput } from '../types/note';
import type { SaveStatus } from '../types/note';

interface UseAutoSaveOptions {
  onSave: (input: UpdateNoteInput) => void;
  debounceMs?: number;
}

export function useAutoSave({ onSave, debounceMs = 500 }: UseAutoSaveOptions) {
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const timeoutRef = useRef<number | null>(null);
  const lastSavedRef = useRef<string>('');

  // Schedule an auto-save
  const scheduleSave = useCallback(
    (input: UpdateNoteInput) => {
      // Clear any pending save
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }

      setSaveStatus('pending');

      // Schedule new save
      timeoutRef.current = window.setTimeout(() => {
        try {
          setSaveStatus('saving');
          onSave(input);
          lastSavedRef.current = JSON.stringify(input);
          setSaveStatus('saved');

          // Reset to idle after showing "saved" for a moment
          setTimeout(() => setSaveStatus('idle'), 1500);
        } catch (error) {
          console.error('Auto-save failed:', error);
          setSaveStatus('error');
        }
      }, debounceMs);
    },
    [onSave, debounceMs]
  );

  // Force immediate save (flush pending)
  const flushPending = useCallback(() => {
    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return {
    scheduleSave,
    flushPending,
    saveStatus,
  };
}