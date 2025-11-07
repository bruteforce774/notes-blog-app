import { useState, useEffect } from 'react';
import type { Note } from '../types/note';
import { useAutoSave } from '../hooks/useAutoSave';

interface NoteEditorProps {
  note: Note | null;
  onUpdate: (id: number, title: string, body: string) => void;
  onCreateNew: () => void;
  onDelete?: (id: number) => void;
  onClose?: () => void;
}

export function NoteEditor({ note, onUpdate, onCreateNew, onDelete, onClose }: NoteEditorProps) {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  // Sync local state with prop
  useEffect(() => {
    if (note) {
      setTitle(note.title);
      setBody(note.body);
    } else {
      setTitle('');
      setBody('');
    }
  }, [note]);

  const { scheduleSave, saveStatus } = useAutoSave({
    onSave: (input) => {
      if (note) {
        onUpdate(input.id, input.title || '', input.body || '');
      }
    },
    debounceMs: 500,
  });

  const handleTitleChange = (value: string) => {
    setTitle(value);
    if (note) {
      scheduleSave({ id: note.id, title: value, body });
    }
  };

  const handleBodyChange = (value: string) => {
    setBody(value);
    if (note) {
      scheduleSave({ id: note.id, title, body: value });
    }
  };

  const handleDelete = () => {
    if (!note || !onDelete) return;

    if (confirm(`Are you sure you want to delete "${note.title}"?`)) {
      onDelete(note.id);
    }
  };

  if (!note) {
    return (
      <div className="note-editor-empty">
        <div className="empty-state">
          <h2>No note selected</h2>
          <p>Select a note from the list or click "New" to create one.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="note-editor">
      <div className="editor-header">
        {onClose && (
          <button
            onClick={onClose}
            className="btn-close"
            title="Close note"
          >
            ✕
          </button>
        )}
        <input
          type="text"
          className="note-title-input"
          placeholder="Note title..."
          value={title}
          onChange={(e) => handleTitleChange(e.target.value)}
          autoFocus
        />
        <div className="editor-actions">
          <div className="save-status">
            {saveStatus === 'saving' && <span className="status-saving">Saving...</span>}
            {saveStatus === 'saved' && <span className="status-saved">✓ Saved</span>}
            {saveStatus === 'pending' && <span className="status-pending">•</span>}
            {saveStatus === 'error' && <span className="status-error">✗ Error</span>}
          </div>
          {onDelete && (
            <button
              onClick={handleDelete}
              className="btn-delete"
              title="Delete note"
            >
              🗑️ Delete
            </button>
          )}
        </div>
      </div>

      <textarea
        className="note-body-input"
        placeholder="Start writing..."
        value={body}
        onChange={(e) => handleBodyChange(e.target.value)}
      />

      <div className="editor-footer">
        <span className="word-count">{body.split(/\s+/).filter(Boolean).length} words</span>
        <span className="char-count">{body.length} characters</span>
      </div>
    </div>
  );
}