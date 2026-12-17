import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  EditorContent,
  useEditor,
  useEditorState,
  type Editor,
} from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Placeholder } from '@tiptap/extensions';
import {
  Bold,
  Italic,
  Heading2,
  List,
  ListOrdered,
  Quote,
  Code2,
  Undo2,
  Redo2,
} from 'lucide-react';

const SAVE_DELAY = 2000;

type SaveStatus = 'idle' | 'dirty' | 'saving' | 'saved' | 'error';
const STATUS_TEXT: Record<Exclude<SaveStatus, 'error'>, string> = {
  idle: '',
  dirty: 'Unsaved changes…',
  saving: 'Saving…',
  saved: 'Saved',
};

const escapeHtml = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function toHtml(text: string): string {
  if (!text) return '';
  if (/^\s*<[a-z][\s\S]*>/i.test(text)) return text;
  return text
    .split('\n')
    .map((line) => `<p>${escapeHtml(line)}</p>`)
    .join('');
}

type BtnProps = {
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  title: string;
  children: ReactNode;
};

function Btn({ active, disabled, onClick, title, children }: BtnProps) {
  return (
    <button
      type="button"
      title={title}
      disabled={disabled}
      onClick={onClick}
      className={`btn !p-2 ${active ? 'bg-indigo-50 text-brand' : 'btn-ghost'} disabled:opacity-40`}
    >
      {children}
    </button>
  );
}

function Toolbar({ editor }: { editor: Editor }) {
  const s = useEditorState({
    editor,
    selector: ({ editor }) => ({
      bold: editor.isActive('bold'),
      italic: editor.isActive('italic'),
      h2: editor.isActive('heading', { level: 2 }),
      bullet: editor.isActive('bulletList'),
      ordered: editor.isActive('orderedList'),
      quote: editor.isActive('blockquote'),
      code: editor.isActive('codeBlock'),
      canUndo: editor.can().undo(),
      canRedo: editor.can().redo(),
    }),
  });
  const run = () => editor.chain().focus();
  return (
    <div className="flex items-center gap-1 text-slate-500">
      <Btn
        title="Bold"
        active={s.bold}
        onClick={() => run().toggleBold().run()}
      >
        <Bold size={16} />
      </Btn>
      <Btn
        title="Italic"
        active={s.italic}
        onClick={() => run().toggleItalic().run()}
      >
        <Italic size={16} />
      </Btn>
      <Btn
        title="Heading"
        active={s.h2}
        onClick={() => run().toggleHeading({ level: 2 }).run()}
      >
        <Heading2 size={16} />
      </Btn>
      <Btn
        title="Bullet list"
        active={s.bullet}
        onClick={() => run().toggleBulletList().run()}
      >
        <List size={16} />
      </Btn>
      <Btn
        title="Numbered list"
        active={s.ordered}
        onClick={() => run().toggleOrderedList().run()}
      >
        <ListOrdered size={16} />
      </Btn>
      <Btn
        title="Quote"
        active={s.quote}
        onClick={() => run().toggleBlockquote().run()}
      >
        <Quote size={16} />
      </Btn>
      <Btn
        title="Code block"
        active={s.code}
        onClick={() => run().toggleCodeBlock().run()}
      >
        <Code2 size={16} />
      </Btn>
      <span className="mx-1 h-5 w-px bg-line" />
      <Btn
        title="Undo"
        disabled={!s.canUndo}
        onClick={() => run().undo().run()}
      >
        <Undo2 size={16} />
      </Btn>
      <Btn
        title="Redo"
        disabled={!s.canRedo}
        onClick={() => run().redo().run()}
      >
        <Redo2 size={16} />
      </Btn>
    </div>
  );
}

type NoteEditorProps = {
  initialContent?: string;
  /** Must reject on failure so the editor can show the error state. */
  onSave?: (html: string) => Promise<void>;
};

export function NoteEditor({ initialContent = '', onSave }: NoteEditorProps) {
  const [status, setStatus] = useState<SaveStatus>('idle');

  const saveRef = useRef<NoteEditorProps['onSave']>(onSave);
  const editorRef = useRef<Editor | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pending = useRef<string | null>(null);
  const inFlight = useRef(false);
  const lastSaved = useRef<string | null>(null);

  useEffect(() => {
    saveRef.current = onSave;
  });

  // One request at a time; always finishes with the newest content
  async function flush(): Promise<void> {
    if (inFlight.current) return;
    inFlight.current = true;
    try {
      while (pending.current !== null) {
        const html = pending.current;
        pending.current = null;
        if (html === lastSaved.current) continue;
        setStatus('saving');
        await saveRef.current?.(html);
        lastSaved.current = html;
      }
      setStatus('saved');
    } catch {
      setStatus('error');
    } finally {
      inFlight.current = false;
    }
  }

  function schedule(html: string): void {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      timer.current = null;
      pending.current = html;
      void flush();
    }, SAVE_DELAY);
  }

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({ placeholder: 'Start writing your notes…' }),
    ],
    content: toHtml(initialContent),
    editorProps: {
      attributes: { class: 'tiptap-content min-h-[55vh] p-6 outline-none' },
    },
    onUpdate: ({ editor }) => {
      setStatus('dirty');
      schedule(editor.getHTML());
    },
    onCreate: ({ editor }) => {
      lastSaved.current = editor.getHTML();
    },
  });
  editorRef.current = editor;

  // Load server content, but never overwrite unsaved or in-flight edits
  useEffect(() => {
    if (!editor) return;
    const incoming = toHtml(initialContent);
    if (timer.current || inFlight.current) return;
    if (incoming === lastSaved.current) return;
    editor.commands.setContent(incoming, { emitUpdate: false });
    lastSaved.current = editor.getHTML();
    setStatus('idle');
  }, [editor, initialContent]);

  // Flush a pending edit when the component unmounts
  useEffect(
    () => () => {
      if (timer.current && editorRef.current) {
        clearTimeout(timer.current);
        timer.current = null;
        pending.current = editorRef.current.getHTML();
        void flush();
      }
    },
    [],
  );

  function retry(): void {
    if (!editor) return;
    pending.current = editor.getHTML();
    void flush();
  }

  if (!editor) return null;

  return (
    <section className="panel flex min-h-[65vh] flex-col overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
        <Toolbar editor={editor} />
        <span
          className={`text-xs ${status === 'error' ? 'text-rose-600' : 'muted'}`}
        >
          {status === 'error' ? (
            <>
              Couldn't save.{' '}
              <button
                type="button"
                onClick={retry}
                className="font-semibold underline"
              >
                Retry
              </button>
            </>
          ) : (
            STATUS_TEXT[status]
          )}
        </span>
      </div>
      <EditorContent editor={editor} className="flex-1" />
      <div className="border-t border-line px-5 py-3 text-xs muted">
        {editor.getText().length} characters
      </div>
    </section>
  );
}
