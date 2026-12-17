import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth-context';
import { useToast } from '../../../components/ui/toast';

type Props = {
  mode: 'login' | 'register';
};

export function AuthForm({ mode }: Props) {
  const { login, register } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === 'login') await login(email, password);
      else await register(name, email, password);
      navigate('/dashboard', { replace: true });
    } catch (error) {
      toast(
        error instanceof Error ? error.message : 'Unable to authenticate',
        'error',
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit} className="space-y-4">
      {mode === 'register' && (
        <label className="block text-sm font-medium">
          Full name
          <input
            className="field mt-1.5"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </label>
      )}
      <label className="block text-sm font-medium">
        Email address
        <input
          className="field mt-1.5"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </label>
      <label className="block text-sm font-medium">
        Password
        <input
          className="field mt-1.5"
          type="password"
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </label>
      <button
        disabled={busy}
        className="btn btn-primary w-full disabled:opacity-60"
      >
        {busy
          ? 'Please wait…'
          : mode === 'login'
            ? 'Sign in'
            : 'Create account'}
      </button>
      <p className="pt-2 text-center text-sm muted">
        {mode === 'login' ? 'New to CodeNotes?' : 'Already have an account?'}{' '}
        <Link
          className="font-semibold text-brand"
          to={mode === 'login' ? '/register' : '/login'}
        >
          {mode === 'login' ? 'Create an account' : 'Sign in'}
        </Link>
      </p>
    </form>
  );
}
