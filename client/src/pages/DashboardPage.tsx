import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Plus, Users, ArrowRight } from 'lucide-react';
import {
  createWorkspace,
  getWorkspaces,
  joinWorkspace,
} from '../features/workspaces/api';
import { useToast } from '../components/ui/toast';
import { PageHeading } from '../components/ui/page-heading';
import { WorkspaceCard } from '../features/workspaces/components/workspace-card';
import { WorkspaceDialog } from '../features/workspaces/components/workspace-dialog';

export default function DashboardPage() {
  const { toast } = useToast();
  const [dialog, setDialog] = useState<
    'create-workspace' | 'join-workspace' | null
  >(null); // "create-workspace" | "join-workspace" | null
  const client = useQueryClient();
  const {
    data: workspaces = [],
    isLoading,
    error,
  } = useQuery({ queryKey: ['workspaces'], queryFn: getWorkspaces });

  async function submit(data: { value: string; description?: string }) {
    try {
      if (dialog === 'create-workspace')
        await createWorkspace(data.value, data.description);
      else await joinWorkspace(data.value);
      await client.invalidateQueries({ queryKey: ['workspaces'] });
      toast(
        dialog === 'create-workspace'
          ? 'Workspace created'
          : 'Workspace joined',
        'success',
      );
    } catch (e) {
      toast(
        e instanceof Error ? e.message : 'Unable to complete request',
        'error',
      );
      throw e;
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-8 md:px-9 md:py-10">
      <PageHeading
        eyebrow="Your account"
        title="Good to see you"
        description="Pick up where your team left off."
        action={
          <div className="flex gap-2">
            <button
              className="btn btn-secondary"
              onClick={() => setDialog('join-workspace')}
            >
              <Users size={16} /> Join workspace
            </button>
            <button
              className="btn btn-primary"
              onClick={() => setDialog('create-workspace')}
            >
              <Plus size={16} /> New workspace
            </button>
          </div>
        }
      />
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <div className="panel p-5">
          <div className="text-sm muted">Your workspaces</div>
          <div className="mt-2 text-3xl font-bold">{workspaces.length}</div>
        </div>
        <div className="panel p-5">
          <div className="text-sm muted">Shared knowledge</div>
          <div className="mt-2 text-3xl font-bold">Together</div>
        </div>
        <div className="panel flex items-center justify-between p-5">
          <div>
            <div className="text-sm muted">Need access?</div>
            <div className="mt-2 font-semibold">Join with a code</div>
          </div>
          <button
            onClick={() => setDialog('join-workspace')}
            className="btn btn-secondary !p-2"
          >
            <ArrowRight size={17} />
          </button>
        </div>
      </div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold">Your workspaces</h2>
        <span className="text-sm muted">{workspaces.length} total</span>
      </div>
      {isLoading ? (
        <p className="py-12 text-center text-sm muted">Loading workspaces…</p>
      ) : error ? (
        <div className="panel p-8 text-center text-sm text-rose-600">
          Could not load workspaces. Check your API connection and try again.
        </div>
      ) : workspaces.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {workspaces.map((w) => (
            <WorkspaceCard key={w.id} workspace={w} />
          ))}
        </div>
      ) : (
        <div className="panel grid place-items-center px-6 py-16 text-center">
          <div className="mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-indigo-50 text-brand">
            <Plus />
          </div>
          <h3 className="font-semibold">Start with a workspace</h3>
          <p className="mt-2 max-w-sm text-sm muted">
            Create a shared space for your team, or join one using an invite
            code.
          </p>
          <div className="mt-5 flex gap-2">
            <button
              onClick={() => setDialog('create-workspace')}
              className="btn btn-primary"
            >
              Create workspace
            </button>
            <button
              onClick={() => setDialog('join-workspace')}
              className="btn btn-secondary"
            >
              Join workspace
            </button>
          </div>
        </div>
      )}
      {dialog && (
        <WorkspaceDialog
          mode={dialog}
          onClose={() => setDialog(null)}
          onSubmit={submit}
        />
      )}
    </div>
  );
}
