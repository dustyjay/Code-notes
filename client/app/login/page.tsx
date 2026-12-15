'use client';
import { useState } from 'react';
import { api } from '../../lib/api';
export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    try {
      await api('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
      location.href = '/dashboard';
    } catch (err) {
      setError((err as Error).message);
    }
  }
  return (
    <main>
      <h1>Log in</h1>
      <form className='panel stack' onSubmit={submit}>
        <input
          type='email'
          placeholder='Email'
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type='password'
          placeholder='Password'
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button>Log in</button>
        {error && <p className='error'>{error}</p>}
      </form>
      <a href='/register'>Create an account</a>
    </main>
  );
}
