
import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Search, FileText, Clock, Mic } from 'lucide-react';
import { Note } from './types';
import VoiceButton from './components/VoiceButton';

const STORAGE_KEY = 'whisper_notes_data';

const App: React.FC = () => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setNotes(parsed);
        if (parsed.length > 0) setActiveNoteId(parsed[0].id);
      } catch (e) {
        console.error("Failed to load notes", e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  }, [notes]);

  const createNewNote = () => {
    const newNote: Note = {
      id: Date.now().toString(),
      title: '',
      content: '',
      updatedAt: Date.now(),
    };
    setNotes([newNote, ...notes]);
    setActiveNoteId(newNote.id);
  };

  const updateNote = (id: string, updates: Partial<Note>) => {
    setNotes(prev => prev.map(note => 
      note.id === id ? { ...note, ...updates, updatedAt: Date.now() } : note
    ).sort((a, b) => b.updatedAt - a.updatedAt));
  };

  const deleteNote = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (confirm('Delete this note?')) {
      const updated = notes.filter(n => n.id !== id);
      setNotes(updated);
      if (activeNoteId === id) {
        setActiveNoteId(updated.length > 0 ? updated[0].id : null);
      }
    }
  };

  const handleVoiceTranscript = (text: string) => {
    if (activeNoteId) {
      const note = notes.find(n => n.id === activeNoteId);
      if (note) {
        const newContent = note.content ? `${note.content}\n${text}` : text;
        updateNote(activeNoteId, { content: newContent });
      }
    }
  };

  const activeNote = notes.find(n => n.id === activeNoteId);
  const filteredNotes = notes.filter(n => 
    (n.title + n.content).toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#F9F6F1] text-zinc-900">
      {/* Sidebar */}
      <aside className="w-full md:w-80 border-r border-zinc-200 flex flex-col h-screen bg-white/40 backdrop-blur-md">
        <div className="p-6 border-b border-zinc-200">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-xl font-bold tracking-tight flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Whisper Notes
            </h1>
            <button 
              onClick={createNewNote}
              className="p-2 bg-zinc-900 text-white rounded-lg hover:bg-zinc-800 transition-all shadow-lg active:scale-95"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
          
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <input 
              type="text"
              placeholder="Search notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-zinc-100/50 border-none rounded-xl text-sm focus:ring-2 focus:ring-zinc-200 outline-none transition-all"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {filteredNotes.length === 0 ? (
            <div className="text-center py-12 text-zinc-400 text-sm font-mono-custom">
              {searchQuery ? 'NO MATCHES' : 'EMPTY LIST'}
            </div>
          ) : (
            filteredNotes.map(note => (
              <div 
                key={note.id}
                onClick={() => setActiveNoteId(note.id)}
                className={`group p-4 rounded-2xl cursor-pointer transition-all border ${
                  activeNoteId === note.id 
                    ? 'bg-white border-zinc-200 shadow-md translate-x-1' 
                    : 'border-transparent hover:bg-white/60'
                }`}
              >
                <div className="flex justify-between items-start gap-2">
                  <h3 className={`font-semibold text-sm truncate ${activeNoteId === note.id ? 'text-zinc-900' : 'text-zinc-500'}`}>
                    {note.title || 'Untitled Note'}
                  </h3>
                  <button 
                    onClick={(e) => deleteNote(note.id, e)}
                    className="opacity-0 group-hover:opacity-100 p-1 text-zinc-300 hover:text-red-500 transition-all"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-xs text-zinc-400 mt-1 line-clamp-1 font-light">
                  {note.content || 'No content yet...'}
                </p>
                <div className="flex items-center gap-1 text-[9px] text-zinc-300 mt-3 font-mono-custom uppercase tracking-tighter">
                  <Clock className="w-2.5 h-2.5" />
                  {new Date(note.updatedAt).toLocaleDateString()}
                </div>
              </div>
            ))
          )}
        </div>
      </aside>

      {/* Main Editor */}
      <main className="flex-1 flex items-center justify-center p-6 md:p-12 relative overflow-hidden">
        {activeNote ? (
          <div className="relative w-full max-w-2xl animate-in fade-in slide-in-from-bottom-8 duration-700 pb-40">
            {/* Clipboard Tab */}
            <div className="absolute -top-6 left-1/2 -translate-x-1/2 z-10">
              <div className="bg-[#E5A99F] border-2 border-black px-10 py-2 rounded-t-xl shadow-[4px_0_0_0_rgba(0,0,0,1)]">
                <span className="font-mono-custom font-bold text-xs tracking-[0.3em] text-black">NOTES</span>
              </div>
            </div>

            {/* Clipboard Body */}
            <div className="bg-white border-2 border-black rounded-sm shadow-[12px_12px_0_0_rgba(0,0,0,1)] min-h-[75vh] flex flex-col">
              <div className="p-10 md:p-16 flex-1 flex flex-col">
                <input 
                  type="text"
                  value={activeNote.title}
                  onChange={(e) => updateNote(activeNote.id, { title: e.target.value })}
                  placeholder="Note Title..."
                  className="text-3xl md:text-4xl font-bold border-none outline-none placeholder:text-zinc-100 mb-10 w-full tracking-tight"
                />
                <textarea 
                  value={activeNote.content}
                  onChange={(e) => updateNote(activeNote.id, { content: e.target.value })}
                  placeholder="Start typing or hold the mic to speak..."
                  className="flex-1 w-full resize-none border-none outline-none text-zinc-700 leading-relaxed text-xl placeholder:text-zinc-100 font-light"
                />
              </div>
              
              <div className="px-10 py-6 border-t border-zinc-50 flex justify-between items-center text-[10px] uppercase tracking-[0.2em] text-zinc-300 font-mono-custom">
                <span>MODIFIED: {new Date(activeNote.updatedAt).toLocaleTimeString()}</span>
                <span>{activeNote.content.split(/\s+/).filter(Boolean).length} WORDS</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center space-y-6">
            <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto shadow-xl border border-zinc-100">
              {/* Added missing Mic icon import */}
              <Mic className="w-10 h-10 text-zinc-200" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-zinc-800">Ready to listen</h2>
              <p className="text-zinc-400 max-w-xs mx-auto text-sm">Select a note or create a new one to start transcribing with Whisper.</p>
            </div>
            <button 
              onClick={createNewNote}
              className="px-8 py-3 bg-zinc-900 text-white rounded-full hover:bg-zinc-800 transition-all shadow-2xl active:scale-95 font-medium"
            >
              New Note
            </button>
          </div>
        )}

        {/* Voice Button */}
        <VoiceButton 
          active={!!activeNoteId} 
          onTranscript={handleVoiceTranscript} 
        />
      </main>
    </div>
  );
};

export default App;
