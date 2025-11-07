import type {
  Note,
  CreateNoteInput,
  UpdateNoteInput,
} from '../types/note';
import { apiRequest } from './api';

// Helper to convert ISO string dates back to Date objects
function processNoteFromAPI(note: any): Note {
  return {
    ...note,
    createdAt: new Date(note.createdAt),
    modifiedAt: new Date(note.modifiedAt),
  };
}

export async function getAllNotes(limit = 50, offset = 0): Promise<Note[]> {
  const notes = await apiRequest<any[]>(`/notes?limit=${limit}&offset=${offset}`);
  return notes.map(processNoteFromAPI);
}

export async function getNoteById(id: number): Promise<Note | null> {
  try {
    const note = await apiRequest<any>(`/notes/${id}`);
    return processNoteFromAPI(note);
  } catch (error) {
    if (error instanceof Error && error.message.includes('404')) {
      return null;
    }
    throw error;
  }
}

export async function createNote(input: CreateNoteInput): Promise<Note> {
  const note = await apiRequest<any>('/notes', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return processNoteFromAPI(note);
}

export async function updateNote(input: UpdateNoteInput): Promise<Note> {
  const note = await apiRequest<any>(`/notes/${input.id}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  });
  return processNoteFromAPI(note);
}

export async function deleteNote(id: number): Promise<boolean> {
  try {
    await apiRequest(`/notes/${id}`, {
      method: 'DELETE',
    });
    return true;
  } catch (error) {
    return false;
  }
}

export async function getTotalCount(): Promise<number> {
  const notes = await getAllNotes();
  return notes.length;
}
