import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, Outlet, useNavigate, useParams } from 'react-router-dom';
import { Fragment, useState } from 'react';
import { ArrowLeft, Plus, Share2, Users } from 'lucide-react';
import { useToast } from '../components/ui/toast';
import { getNotes, getWorkspace, createNote } from '../features/workspaces/api';
import { WorkspaceSidebar } from '../features/workspaces/components/workspace-sidebar';
import { WorkspaceDialog } from '../features/workspaces/components/workspace-dialog';

export default function WorkspacePage() {
  const { workspaceId: id, noteId } = useParams();
  if (!id) return <div className="p-10">Workspace not found.</div>;

  const { toast } = useToast();
  const navigate = useNavigate();
  const client = useQueryClient();
  const [showCreate, setShowCreate] = useState(false);
  const { data: workspace, isLoading } = useQuery({
    queryKey: ['workspace', id],
    queryFn: () => getWorkspace(id),
  });
  const { data: notes = [], isLoading: notesLoading } = useQuery({
    queryKey: ['notes', id],
    queryFn: () => getNotes(id),
  });

  async function addNote(data: { value: string }) {
    if (!id) return;
    try {
      const note = await createNote(id, data.value);
      if (!note) return;
      await client.invalidateQueries({ queryKey: ['notes', id] });
      navigate(`/workspace/${id}/notes/${note.id}`);
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Unable to create note', 'error');
      throw e;
    }
  }

  if (isLoading)
    return <div className="p-10 text-sm muted">Loading workspace…</div>;
  if (!workspace) return <div className="p-10">Workspace not found.</div>;
  return (
    <div>
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line bg-white px-5 py-4 md:px-8">
        <div>
          <Link
            to="/dashboard"
            className="mb-2 inline-flex items-center gap-2 text-xs muted hover:text-brand"
          >
            <ArrowLeft size={14} /> All workspaces
          </Link>
          <h1 className="text-lg font-bold">{workspace.name}</h1>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-2 text-sm muted sm:flex">
            <Users size={16} />
            {workspace.memberCount ?? 1} members
          </span>
          <button
            className="btn btn-secondary"
            onClick={() =>
              toast(
                'Connect this action to your workspace invite-code endpoint.',
                'info',
              )
            }
          >
            <Share2 size={15} /> Share
          </button>
          <button
            className="btn btn-primary"
            onClick={() => setShowCreate(true)}
          >
            <Plus size={16} /> New note
          </button>
        </div>
      </header>
      <div className="md:flex">
        <WorkspaceSidebar
          workspace={workspace}
          notes={notesLoading ? [] : notes}
          onCreateNote={() => setShowCreate(true)}
        />
        <main className="min-w-0 flex-1 p-5 md:p-9">
          <div className="mx-auto max-w-3xl">
            {/* <div className="mb-6">
              <div className="text-xs font-semibold uppercase tracking-wider text-brand">
                Workspace overview
              </div>
              <h2 className="mt-2 text-2xl font-bold">
                Shared notes, one place.
              </h2>
              <p className="mt-2 text-sm muted">
                Create a note to capture decisions, technical documentation and
                ideas with your team.
              </p>
            </div> */}
            <div></div>
            <div className="panel">
              {notes.length ? (
                <Fragment>
                  {noteId ? (
                    <Outlet />
                  ) : (
                    <p className="text-sm muted p-6">
                      Select a note to view its details.
                    </p>
                  )}
                </Fragment>
              ) : (
                <p className="text-sm muted p-6">
                  No notes yet. Create your first note to get started.
                </p>
              )}
            </div>
          </div>
        </main>
      </div>
      {showCreate && (
        <WorkspaceDialog
          mode="create-note"
          onClose={() => setShowCreate(false)}
          onSubmit={addNote}
        />
      )}
    </div>
  );
}
