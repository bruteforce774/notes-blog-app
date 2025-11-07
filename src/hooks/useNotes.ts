import { useState, useEffect, useCallback } from 'react';
import { getAllNotes, getNoteById, createNote, updateNote, deleteNote } from '../services/noteService';
import type { Note, CreateNoteInput, UpdateNoteInput } from '../types/note';

export function useNotes() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [currentNote, setCurrentNote] = useState<Note | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load all notes on mount
  const loadNotes = useCallback(async () => {
    try {
      setLoading(true);
      const loadedNotes = await getAllNotes();
      setNotes(loadedNotes);
      setError(null);
    } catch (err) {
      console.error('Failed to load notes:', err);
      setError(err instanceof Error ? err.message : 'Failed to load notes');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotes();
  }, [loadNotes]);

  // Create a new note
  const create = useCallback(async (input: CreateNoteInput): Promise<Note> => {
    try {
      const newNote = await createNote(input);
      setNotes((prev) => [newNote, ...prev]);
      setCurrentNote(newNote);
      return newNote;
    } catch (err) {
      console.error('Failed to create note:', err);
      throw err;
    }
  }, []);

  // Update existing note
  const update = useCallback(async (input: UpdateNoteInput): Promise<Note> => {
    try {
      const updatedNote = await updateNote(input);

      // Update in list
      setNotes((prev) =>
        prev.map((note) => (note.id === updatedNote.id ? updatedNote : note))
      );

      // Update current if it's the same note
      if (currentNote?.id === updatedNote.id) {
        setCurrentNote(updatedNote);
      }

      return updatedNote;
    } catch (err) {
      console.error('Failed to update note:', err);
      throw err;
    }
  }, [currentNote]);

  // Delete a note
  const remove = useCallback(async (id: number): Promise<boolean> => {
    try {
      const success = await deleteNote(id);
      if (success) {
        setNotes((prev) => prev.filter((note) => note.id !== id));
        if (currentNote?.id === id) {
          setCurrentNote(null);
        }
      }
      return success;
    } catch (err) {
      console.error('Failed to delete note:', err);
      throw err;
    }
  }, [currentNote]);

  // Select a note to edit
  const selectNote = useCallback(async (id: number | null) => {
    if (id === null) {
      setCurrentNote(null);
      return;
    }

    try {
      const note = await getNoteById(id);
      setCurrentNote(note);
    } catch (err) {
      console.error('Failed to load note:', err);
      setError(err instanceof Error ? err.message : 'Failed to load note');
    }
  }, []);

  // Create a new empty note
  const createNew = useCallback(async () => {
    const newNote = await create({ title: '', body: '' });
    setCurrentNote(newNote);
  }, [create]);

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
