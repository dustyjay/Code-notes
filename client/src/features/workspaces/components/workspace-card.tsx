import { Link } from 'react-router-dom';
import { ArrowUpRight, Users } from 'lucide-react';
import type { Workspace } from '../../../lib/types';

type Props = {
  workspace: Workspace;
};

export function WorkspaceCard({ workspace }: Props) {
  return (
    <Link
      to={`/workspace/${workspace.id}`}
      className="panel group block p-5 transition hover:-translate-y-0.5 hover:shadow-soft"
    >
      <div className="mb-5 flex items-start justify-between">
        <div className="grid h-11 w-11 place-items-center rounded-xl bg-indigo-50 text-lg font-bold text-brand">
          {workspace.name?.[0]?.toUpperCase() ?? 'W'}
        </div>
        <ArrowUpRight
          size={18}
          className="text-slate-300 group-hover:text-brand"
        />
      </div>
      <h3 className="font-semibold">{workspace.name}</h3>
      <p className="mt-1 line-clamp-2 min-h-10 text-sm muted">
        {workspace.description || 'A shared space for notes and ideas.'}
      </p>
      <div className="mt-5 flex items-center gap-2 border-t border-line pt-4 text-xs muted">
        <Users size={14} />
        {workspace.memberCount ?? 1} members
      </div>
    </Link>
  );
}
