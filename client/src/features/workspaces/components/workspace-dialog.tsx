import { useState } from 'react';
import { X } from 'lucide-react';

type Props = {
  mode: 'create-workspace' | 'create-note' | 'join-workspace';
  onClose: () => void;
  onSubmit: (data: { value: string; description?: string }) => Promise<void>;
};

export function WorkspaceDialog({ mode, onClose, onSubmit }: Props) {
  const [value, setValue] = useState('');
  const [description, setDescription] = useState('');

  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    try {
      await onSubmit({ value: value.trim(), description: description.trim() });
      onClose();
    } finally {
      setBusy(false);
    }
  }
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-slate-950/30 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form onSubmit={submit} className="panel w-full max-w-md p-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold">
            {mode === 'create-workspace'
              ? 'Create a workspace'
              : mode === 'create-note'
                ? 'Create a note'
                : 'Join a workspace'}
          </h2>
          <button type="button" onClick={onClose} className="btn btn-ghost">
            <X size={18} />
          </button>
        </div>
        <label className="mb-5 block text-sm font-medium">
          {mode === 'create-workspace'
            ? 'Workspace name'
            : mode === 'create-note'
              ? 'Note title'
              : 'Workspace invite code'}
          <input
            autoFocus
            className="field mt-2"
            placeholder={
              mode === 'create-workspace'
                ? 'e.g. Product Engineering'
                : mode === 'create-note'
                  ? 'e.g. API integration notes'
                  : 'Enter the code shared with you'
            }
            value={value}
            onChange={(e) => setValue(e.target.value)}
            required
          />
        </label>
        {mode === 'create-workspace' && (
          <label className="mb-5 block text-sm font-medium">
            Description
            <textarea
              className="field mt-2"
              placeholder="Optional description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </label>
        )}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="btn btn-secondary">
            Cancel
          </button>
          <button disabled={busy} className="btn btn-primary">
            {busy
              ? 'Working…'
              : mode === 'create-workspace'
                ? 'Create workspace'
                : mode === 'create-note'
                  ? 'Create note'
                  : 'Join workspace'}
          </button>
        </div>
      </form>
    </div>
  );
}
