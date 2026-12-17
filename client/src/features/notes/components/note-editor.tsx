import { useEffect, useState, useRef } from 'react';
import { Bold, Italic, List, Code2, Save } from 'lucide-react';

type Props = {
  initialContent?: string;
  // onSave: (content: string) => void;
  onDebouncedChange: (content: string) => void;
};

export function NoteEditor({ initialContent = '', onDebouncedChange }: Props) {
  const [content, setContent] = useState(initialContent);
  const lastEmitted = useRef(content);
  const callbackRef = useRef(onDebouncedChange);

  useEffect(() => {
    callbackRef.current = onDebouncedChange;
  });

  useEffect(() => {
    if (content === lastEmitted.current) return; // nothing new to emit
    const handler = setTimeout(() => {
      lastEmitted.current = content;
      callbackRef.current(content);
    }, 1000);
    return () => clearTimeout(handler);
  }, [content]);

  useEffect(() => {
    setContent(initialContent);
    lastEmitted.current = initialContent;
  }, [initialContent]);

  // function save() {
  //   if (!content.trim()) return;
  //   // setSaving(true);
  //   // try {
  //   onSave(content);
  //   // } finally {
  //   //   setSaving(false);
  //   // }
  // }
  return (
    <section className="panel flex min-h-[65vh] flex-col overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
        <div className="flex items-center gap-1 text-slate-500">
          <button className="btn btn-ghost !p-2" title="Bold">
            <Bold size={16} />
          </button>
          <button className="btn btn-ghost !p-2" title="Italic">
            <Italic size={16} />
          </button>
          <button className="btn btn-ghost !p-2" title="List">
            <List size={16} />
          </button>
          <button className="btn btn-ghost !p-2" title="Code">
            <Code2 size={16} />
          </button>
        </div>
        {/* <button
          onClick={save}
          disabled={!onSave}
          className="btn btn-secondary"
        >
          <Save size={15} />
          Save
        </button> */}
      </div>
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Start writing your notes…"
        className="min-h-[55vh] flex-1 resize-none border-0 bg-white p-6 font-mono text-sm leading-7 text-slate-700 outline-none placeholder:text-slate-300"
      />
      <div className="border-t border-line px-5 py-3 text-xs muted">
        Markdown-friendly text · {content.length} characters
      </div>
    </section>
  );
}
