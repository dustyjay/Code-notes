import { Outlet } from 'react-router-dom';
import { Protected } from '../auth/protected';
import { AppShell } from './app-shell';

export function DashboardLayout() {
  return (
    <Protected>
      <AppShell>
        <Outlet />
      </AppShell>
    </Protected>
  );
}
