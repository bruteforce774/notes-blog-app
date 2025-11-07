import { useNotes } from './hooks/useNotes';
import { NoteList } from './components/NoteList';
import { NoteEditor } from './components/NoteEditor';

function App() {
  const { notes, currentNote, loading, error, update, remove, selectNote, createNew } = useNotes();

  const handleUpdate = (id: number, title: string, body: string) => {
    update({ id, title, body });
  };

  const handleDelete = async (id: number) => {
    await remove(id);
  };

  const handleClose = () => {
    selectNote(null);
  };

  if (loading) {
    return (
      <div className="app-loading">
        <div className="spinner"></div>
        <p>Loading notes...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="app-error">
        <h2>Error</h2>
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>Reload App</button>
      </div>
    );
  }

  return (
    <div className="app">
      <div className="app-sidebar">
        <NoteList
          notes={notes}
          currentNoteId={currentNote?.id || null}
          onSelectNote={selectNote}
          onCreateNew={createNew}
        />
      </div>
      <div className="app-main">
        <NoteEditor
          note={currentNote}
          onUpdate={handleUpdate}
          onCreateNew={createNew}
          onDelete={handleDelete}
          onClose={handleClose}
        />
      </div>
    </div>
  );
}

export default App;