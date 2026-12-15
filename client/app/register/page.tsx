'use client';
import { useState } from 'react';
import { api } from '../../lib/api';
export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    try {
      await api('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password })
      });
      location.href = '/dashboard';
    } catch (err) {
      setError((err as Error).message);
    }
  }
  return (
    <main>
      <h1>Create your account</h1>
      <form className='panel stack' onSubmit={submit}>
        <input
          placeholder='Name'
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          minLength={2}
        />
        <input
          type='email'
          placeholder='Email'
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type='password'
          placeholder='Password (at least 8 characters)'
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={8}
        />
        <button>Create account</button>
        {error && <p className='error'>{error}</p>}
      </form>
      <a href='/login'>Already have an account?</a>
    </main>
  );
}
