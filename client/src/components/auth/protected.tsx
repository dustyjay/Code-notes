import { Navigate } from 'react-router-dom';
import { useAuth } from '../../features/auth/auth-context';
import type { PropsWithChildren } from 'react';

export function Protected({ children }: PropsWithChildren) {
  const { user, loading } = useAuth();
  if (loading)
    return (
      <div className="min-h-screen grid place-items-center text-sm muted">
        Loading CodeNotes…
      </div>
    );
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}
