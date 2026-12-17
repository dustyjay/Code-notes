import { useMutation, useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { useState } from 'react';
import { apiRequest } from '../lib/api-client';
import { useToast } from '../components/ui/toast';
import type { Note } from '../lib/types';
import { NoteEditor } from '../features/notes/components/tiptap';

export default function NotePage() {
  const { workspaceId, noteId } = useParams();
  if (!workspaceId || !noteId)
    return <div className="p-10">Invalid workspace or note ID.</div>;

  const { toast } = useToast();
  const { data: note, isLoading } = useQuery({
    queryKey: ['note', noteId],
    queryFn: async () => {
      const res = await apiRequest<Note>(`/notes/${noteId}`);
      if (!res) throw new Error('Note not found');

      setTitle(res.title);
      setContent(res.content ?? '');
      return res;
    },
    staleTime: 0,
  });
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  const saveTitle = useMutation({
    mutationFn: async () => {
      await apiRequest(`/notes/${noteId}`, {
        method: 'PATCH',
        body: JSON.stringify({ title: title.trim() }),
      });
    },
    onSuccess: () => {
      toast('Title updated', 'success');
    },
    onError: (error: unknown) => {
      toast(
        error instanceof Error ? error.message : 'Could not update title',
        'error',
      );
    },
  });

  const saveContent = useMutation({
    mutationFn: async (newContent: string) => {
      if (newContent === content) return;
      await apiRequest(`/notes/${noteId}`, {
        method: 'PATCH',
        body: JSON.stringify({ content: newContent }),
      });
    },
    onSuccess: (_, newContent) => {
      setContent(newContent);
      toast('Content updated', 'success');
    },
    onError: (error: unknown) => {
      toast(
        error instanceof Error ? error.message : 'Could not update content',
        'error',
      );
    },
  });

  if (isLoading) return <div className="p-10 text-sm muted">Loading note…</div>;
  if (!note) return <div className="p-10">Note not found.</div>;

  return (
    <main className="mx-auto max-w-5xl px-4 py-7 md:px-8 md:py-10">
      <div className="mb-5">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={() => {
            if (!title.trim() || title.trim() === note?.title.trim()) return;
            saveTitle.mutate();
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.currentTarget.blur();
          }}
          className="block w-full border-0! field py-2 px-1 text-2xl rounded-lg font-bold outline-none"
        />
      </div>
      <NoteEditor
        key={noteId}
        initialContent={content}
        onSave={async (html: string) => {
          await saveContent.mutateAsync(html);
        }}
      />
      <p className="mt-3 text-xs muted">
        The editor is currently a local draft surface only. Yjs + Hocuspocus
        will provide shared editing and persistence.
      </p>
    </main>
  );
}
