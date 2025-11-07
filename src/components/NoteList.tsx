import type { Note } from '../types/note';

interface NoteListProps {
  notes: Note[];
  currentNoteId: number | null;
  onSelectNote: (id: number) => void;
  onCreateNew: () => void;
}

export function NoteList({ notes, currentNoteId, onSelectNote, onCreateNew }: NoteListProps) {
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

  if (notes.length === 0) {
    return (
      <div className="note-list-empty">
        <div className="empty-state">
          <h3>No notes yet</h3>
          <p>Create your first note to get started!</p>
          <button onClick={onCreateNew} className="btn-primary">
            Create First Note
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="note-list">
      <div className="list-header">
        <h2>Notes ({notes.length})</h2>
        <button onClick={onCreateNew} className="btn-new" title="Create new note">
          + New
        </button>
      </div>

      <div className="list-items">
        {notes.map((note) => (
          <div
            key={note.id}
            className={`note-item ${currentNoteId === note.id ? 'active' : ''}`}
            onClick={() => onSelectNote(note.id)}
          >
            <div className="note-item-header">
              <h3 className="note-item-title">{note.title}</h3>
              <span className="note-item-date">{formatDate(note.modifiedAt)}</span>
            </div>
            <p className="note-item-preview">{getPreview(note.body)}</p>
            {note.tags.length > 0 && (
              <div className="note-item-tags">
                {note.tags.map((tag) => (
                  <span key={tag.id} className="tag-badge">
                    {tag.name}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}