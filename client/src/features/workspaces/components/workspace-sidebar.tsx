import { Link } from 'react-router-dom';
import { FileText, Plus, Search } from 'lucide-react';
import { useState } from 'react';
import type { Note, Workspace } from '../../../lib/types';

type Props = {
  workspace: Workspace;
  notes: Note[];
  selectedNoteId?: string;
  onCreateNote: () => void;
};

export function WorkspaceSidebar({
  workspace,
  notes,
  selectedNoteId,
  onCreateNote,
}: Props) {
  const [query, setQuery] = useState('');
  const filtered = notes.filter((note) =>
    note.title.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <aside className="flex w-full flex-col border-b border-line bg-white md:min-h-[calc(100vh-73px)] md:w-72 md:border-b-0 md:border-r">
      <div className="flex items-center justify-between px-5 py-5">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Workspace
          </div>
          <div className="mt-1 font-semibold">Your notes</div>
        </div>
        <button
          onClick={onCreateNote}
          className="btn btn-ghost !p-2 text-brand"
          aria-label="Create note"
        >
          <Plus size={19} />
        </button>
      </div>
      <div className="px-4 pb-3">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-3 text-slate-400" />
          <input
            className="field !py-2 !pl-9 text-sm"
            placeholder="Search notes…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>
      <nav className="flex gap-1 overflow-x-auto px-3 pb-4 md:flex-col md:overflow-visible">
        {filtered.map((note) => (
          <Link
            key={note.id}
            to={`/workspace/${workspace.id}/notes/${note.id}`}
            className={`flex min-w-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm ${selectedNoteId === note.id ? 'bg-indigo-50 font-semibold text-brand' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <FileText size={16} />
            <span className="truncate">{note.title}</span>
          </Link>
        ))}
        {filtered.length === 0 && (
          <p className="px-3 py-3 text-xs muted">No notes found.</p>
        )}
      </nav>
    </aside>
  );
}
