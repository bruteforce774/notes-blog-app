// Core domain types
export interface Note {
  id: number;
  title: string;
  body: string;
  createdAt: Date;
  modifiedAt: Date;
  tags: Tag[];
}

export interface Tag {
  id: number;
  name: string;
}

// Database row types (matches SQLite schema)
export interface NoteRow {
  id: number;
  title: string;
  body: string;
  created_at: number; // Unix timestamp
  modified_at: number; // Unix timestamp
}

export interface TagRow {
  id: number;
  name: string;
}

export interface NoteTagRow {
  note_id: number;
  tag_id: number;
}

// Input types for operations
export interface CreateNoteInput {
  title?: string;
  body: string;
  tags?: string[];
}

export interface UpdateNoteInput {
  id: number;
  title?: string;
  body?: string;
  tags?: string[];
}

// Search and filter
export interface SearchQuery {
  text?: string;
  tagIds?: number[];
  sortBy?: 'modified' | 'created' | 'title';
  sortOrder?: 'asc' | 'desc';
}

export interface NotePreview {
  id: number;
  title: string;
  preview: string; // First 200 chars of body
  modifiedAt: Date;
  tagCount: number;
  wordCount: number;
}

// Utility type for save status
export type SaveStatus = 'idle' | 'pending' | 'saving' | 'saved' | 'error';