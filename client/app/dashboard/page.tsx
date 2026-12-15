'use client';
import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
type Workspace = {
  id: string;
  name: string;
  _count: { members: number; notes: number };
  members: { role: string }[];
};
export default function Dashboard() {
  const [items, setItems] = useState<Workspace[]>([]);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  async function load() {
    try {
      setItems(await api<Workspace[]>('/workspaces'));
    } catch (e) {
      location.href = '/login';
    }
  }
  useEffect(() => {
    load();
  }, []);
  async function create(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    try {
      const result = await api<{ workspace: Workspace; joinCode: string }>('/workspaces', {
        method: 'POST',
        body: JSON.stringify({ name })
      });
      setName('');
      setNotice(`Workspace created. Share this join code: ${result.joinCode}`);
      await load();
    } catch (e) {
      setError((e as Error).message);
    }
  }
  async function join(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    try {
      await api('/workspaces/join', { method: 'POST', body: JSON.stringify({ code }) });
      setCode('');
      setNotice('You joined the workspace.');
      await load();
    } catch (e) {
      setError((e as Error).message);
    }
  }
  async function logout() {
    await api('/auth/logout', { method: 'POST' });
    location.href = '/login';
  }
  return (
    <main>
      <div className='row' style={{ justifyContent: 'space-between' }}>
        <h1>Your workspaces</h1>
        <button className='secondary' onClick={logout}>
          Log out
        </button>
      </div>
      <section className='panel'>
        <h2>Create a workspace</h2>
        <form className='row' onSubmit={create}>
          <input
            placeholder='Workspace name'
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            maxLength={100}
          />
          <button>Create</button>
        </form>
      </section>
      <section className='panel'>
        <h2>Join a workspace</h2>
        <form className='row' onSubmit={join}>
          <input
            placeholder='Enter join code'
            value={code}
            onChange={(e) => setCode(e.target.value)}
            required
          />
          <button>Join</button>
        </form>
      </section>
      {notice && <p className='success'>{notice}</p>}
      {error && <p className='error'>{error}</p>}
      <section className='panel'>
        <h2>Workspaces</h2>
        {items.length === 0 ? (
          <p className='muted'>No workspaces yet.</p>
        ) : (
          items.map((w) => (
            <div className='item' key={w.id}>
              <div>
                <strong>{w.name}</strong>
                <br />
                <small>
                  {w._count.members} members · {w._count.notes} notes · {w.members[0]?.role}
                </small>
              </div>
              <a className='button' href={`/workspace/${w.id}`}>
                Open
              </a>
            </div>
          ))
        )}
      </section>
    </main>
  );
}
