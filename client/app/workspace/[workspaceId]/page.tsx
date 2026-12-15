'use client';
import { useEffect, useState } from 'react';
import { api } from '../../../lib/api';
type Workspace = {
  id: string;
  name: string;
  ownerId: string;
  members: { userId: string; role: string; user: { name: string; email: string } }[];
};
type Note = { id: string; title: string; updatedAt: string };
export default function WorkspacePage({ params }: { params: Promise<{ workspaceId: string }> }) {
  const [id, setId] = useState('');
  useEffect(() => {
    params.then((value) => setId(value.workspaceId));
  }, [params]);
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [title, setTitle] = useState('');
  const [rename, setRename] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  async function load() {
    try {
      const [w, n] = await Promise.all([
        api<Workspace>(`/workspaces/${id}`),
        api<Note[]>(`/workspaces/${id}/notes`)
      ]);
      setWorkspace(w);
      setRename(w.name);
      setNotes(n);
    } catch (e) {
      setError((e as Error).message);
    }
  }
  useEffect(() => {
    if (id) load();
  }, [id]);
  async function createNote(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api(`/workspaces/${id}/notes`, { method: 'POST', body: JSON.stringify({ title }) });
      setTitle('');
      await load();
    } catch (e) {
      setError((e as Error).message);
    }
  }
  async function renameWorkspace(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api(`/workspaces/${id}`, { method: 'PATCH', body: JSON.stringify({ name: rename }) });
      setMessage('Workspace renamed.');
      await load();
    } catch (e) {
      setError((e as Error).message);
    }
  }
  async function regenerate() {
    try {
      const r = await api<{ joinCode: string }>(`/workspaces/${id}/regenerate-code`, {
        method: 'POST'
      });
      setJoinCode(r.joinCode);
    } catch (e) {
      setError((e as Error).message);
    }
  }
  async function deleteWorkspace() {
    if (!confirm('Delete this workspace and all its notes? This cannot be undone.')) return;
    try {
      await api(`/workspaces/${id}`, { method: 'DELETE' });
      location.href = '/dashboard';
    } catch (e) {
      setError((e as Error).message);
    }
  }
  async function deleteNote(noteId: string) {
    if (!confirm('Delete this note?')) return;
    try {
      await api(`/notes/${noteId}`, { method: 'DELETE' });
      await load();
    } catch (e) {
      setError((e as Error).message);
    }
  }
  async function renameNote(note: Note) {
    const next = prompt('New note title', note.title);
    if (!next?.trim()) return;
    try {
      await api(`/notes/${note.id}`, { method: 'PATCH', body: JSON.stringify({ title: next }) });
      await load();
    } catch (e) {
      setError((e as Error).message);
    }
  }
  const isOwner = workspace?.members.some(
    (m) => m.role === 'OWNER' && m.userId === workspace.ownerId
  );
  return (
    <main>
      <a href='/dashboard'>← Workspaces</a>
      <h1>{workspace?.name || 'Workspace'}</h1>
      {error && <p className='error'>{error}</p>}
      {message && <p className='success'>{message}</p>}
      {isOwner && (
        <section className='panel stack'>
          <h2>Workspace settings</h2>
          <form className='row' onSubmit={renameWorkspace}>
            <input
              value={rename}
              onChange={(e) => setRename(e.target.value)}
              required
              maxLength={100}
            />
            <button>Rename</button>
          </form>
          <div className='row'>
            <button className='secondary' onClick={regenerate}>
              Generate new join code
            </button>
            {joinCode && <strong>New code: {joinCode}</strong>}
          </div>
          <button className='danger' onClick={deleteWorkspace}>
            Delete workspace
          </button>
        </section>
      )}
      <section className='panel'>
        <h2>Members</h2>
        {workspace?.members.map((m) => (
          <div className='item' key={m.userId}>
            <span>
              {m.user.name} <small>({m.user.email})</small>
            </span>
            <small>{m.role}</small>
          </div>
        ))}
      </section>
      <section className='panel'>
        <h2>Notes</h2>
        <form className='row' onSubmit={createNote}>
          <input
            placeholder='New note title'
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            maxLength={160}
          />
          <button>Create note</button>
        </form>
        {notes.map((n) => (
          <div className='item' key={n.id}>
            <div>
              <strong>{n.title}</strong>
              <br />
              <small>Updated {new Date(n.updatedAt).toLocaleString()}</small>
            </div>
            <div className='row'>
              <button className='secondary' onClick={() => renameNote(n)}>
                Rename
              </button>
              <button className='danger' onClick={() => deleteNote(n.id)}>
                Delete
              </button>
            </div>
          </div>
        ))}
        {notes.length === 0 && <p className='muted'>No notes yet.</p>}
      </section>
    </main>
  );
}
