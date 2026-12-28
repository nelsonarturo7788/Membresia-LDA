'use client';

import { useEditor, EditorContent, useEditorState, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Placeholder from '@tiptap/extension-placeholder';
import { MediaPicker } from '@/components/admin/MediaLibrary';

/**
 * Editor visual del blog (tipo Word): lo que se ve es lo que se publica.
 * Guarda HTML limpio (párrafos, subtítulos, negritas, listas, citas, enlaces e imágenes).
 * Pegar desde Word o Google Docs conserva subtítulos, negritas y listas.
 */

/** Elementos que el editor visual no conserva: si el HTML los tiene, conviene editarlo en modo HTML. */
export function hasComplexHtml(html: string): boolean {
  return /<(iframe|table|video|audio|figure|div|section|script|style|form|embed|object|svg|button|input)\b/i.test(html || '');
}

const CSS = `
.ve-content .ProseMirror { min-height: 460px; outline: none; padding: 20px 22px; font-size: 16px; line-height: 1.75; color: #27303d; }
.ve-content .ProseMirror > * + * { margin-top: .85em; }
.ve-content .ProseMirror h2 { font-size: 1.6em; line-height: 1.25; font-weight: 700; color: #0b1f3a; margin-top: 1.4em; }
.ve-content .ProseMirror h3 { font-size: 1.25em; line-height: 1.3; font-weight: 700; color: #0b1f3a; margin-top: 1.2em; }
.ve-content .ProseMirror ul { list-style: disc; padding-left: 1.6em; }
.ve-content .ProseMirror ol { list-style: decimal; padding-left: 1.6em; }
.ve-content .ProseMirror li > p { margin: .2em 0; }
.ve-content .ProseMirror blockquote { border-left: 4px solid #12a04a; padding: .3em 0 .3em 1em; color: #3f4a5a; font-style: italic; background: #f3faf5; border-radius: 0 12px 12px 0; }
.ve-content .ProseMirror a { color: #133a73; text-decoration: underline; }
.ve-content .ProseMirror img { max-width: 100%; height: auto; border-radius: 14px; }
.ve-content .ProseMirror img.ProseMirror-selectednode { outline: 3px solid #133a73; }
.ve-content .ProseMirror hr { border: 0; border-top: 2px solid #e5e7eb; margin: 1.6em 0; }
.ve-content .ProseMirror p.is-editor-empty:first-child::before { content: attr(data-placeholder); color: #9aa3af; float: left; height: 0; pointer-events: none; }
`;

function Btn({
  onClick,
  active,
  disabled,
  title,
  children,
}: {
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`inline-flex h-9 min-w-9 items-center justify-center gap-1 rounded-lg px-2 text-sm font-semibold transition disabled:opacity-30 ${
        active ? 'bg-[#133a73] text-white' : 'text-neutral-700 hover:bg-neutral-100'
      }`}
    >
      {children}
    </button>
  );
}

const Sep = () => <span className="mx-1 h-6 w-px bg-black/10" aria-hidden="true" />;
const I = ({ name }: { name: string }) => <span className="material-symbols-outlined text-[20px]">{name}</span>;

function Toolbar({ editor }: { editor: Editor }) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      h2: e.isActive('heading', { level: 2 }),
      h3: e.isActive('heading', { level: 3 }),
      p: e.isActive('paragraph'),
      bold: e.isActive('bold'),
      italic: e.isActive('italic'),
      underline: e.isActive('underline'),
      ul: e.isActive('bulletList'),
      ol: e.isActive('orderedList'),
      quote: e.isActive('blockquote'),
      link: e.isActive('link'),
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  });
  const c = () => editor.chain().focus();

  const setLink = () => {
    const prev = (editor.getAttributes('link').href as string) || '';
    const url = window.prompt('Pega el enlace (por ejemplo https://...):', prev || 'https://');
    if (url === null) return;
    if (!url.trim() || url.trim() === 'https://') return void c().extendMarkRange('link').unsetLink().run();
    const href = /^(https?:|mailto:|tel:|\/|#)/i.test(url.trim()) ? url.trim() : `https://${url.trim()}`;
    if (editor.state.selection.empty && !s.link) {
      c().insertContent({ type: 'text', text: href, marks: [{ type: 'link', attrs: { href } }] }).run();
    } else {
      c().extendMarkRange('link').setLink({ href }).run();
    }
  };

  return (
    <div className="sticky top-0 z-10 flex flex-wrap items-center gap-0.5 rounded-t-2xl border-b border-black/10 bg-white/95 p-2 backdrop-blur">
      <Btn title="Texto normal" active={s.p && !s.ul && !s.ol && !s.quote} onClick={() => c().setParagraph().run()}>
        Texto
      </Btn>
      <Btn title="Subtítulo grande (H2)" active={s.h2} onClick={() => c().toggleHeading({ level: 2 }).run()}>
        Subtítulo
      </Btn>
      <Btn title="Subtítulo pequeño (H3)" active={s.h3} onClick={() => c().toggleHeading({ level: 3 }).run()}>
        <span className="text-[13px]">Subtítulo pequeño</span>
      </Btn>
      <Sep />
      <Btn title="Negrita" active={s.bold} onClick={() => c().toggleBold().run()}>
        <I name="format_bold" />
      </Btn>
      <Btn title="Cursiva" active={s.italic} onClick={() => c().toggleItalic().run()}>
        <I name="format_italic" />
      </Btn>
      <Btn title="Subrayado" active={s.underline} onClick={() => c().toggleUnderline().run()}>
        <I name="format_underlined" />
      </Btn>
      <Sep />
      <Btn title="Lista con viñetas" active={s.ul} onClick={() => c().toggleBulletList().run()}>
        <I name="format_list_bulleted" />
      </Btn>
      <Btn title="Lista numerada" active={s.ol} onClick={() => c().toggleOrderedList().run()}>
        <I name="format_list_numbered" />
      </Btn>
      <Btn title="Cita o frase destacada" active={s.quote} onClick={() => c().toggleBlockquote().run()}>
        <I name="format_quote" />
      </Btn>
      <Btn title="Línea separadora" onClick={() => c().setHorizontalRule().run()}>
        <I name="horizontal_rule" />
      </Btn>
      <Sep />
      <Btn title={s.link ? 'Cambiar enlace' : 'Agregar enlace'} active={s.link} onClick={setLink}>
        <I name="link" />
      </Btn>
      {s.link && (
        <Btn title="Quitar enlace" onClick={() => c().extendMarkRange('link').unsetLink().run()}>
          <I name="link_off" />
        </Btn>
      )}
      <MediaPicker label="Imagen" onPick={(url) => c().setImage({ src: url, alt: '' }).run()} />
      <Sep />
      <Btn title="Deshacer" disabled={!s.canUndo} onClick={() => c().undo().run()}>
        <I name="undo" />
      </Btn>
      <Btn title="Rehacer" disabled={!s.canRedo} onClick={() => c().redo().run()}>
        <I name="redo" />
      </Btn>
    </div>
  );
}

export default function VisualEditor({ value, onChange }: { value: string; onChange: (html: string) => void }) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        codeBlock: false,
        code: false,
        link: { openOnClick: false, autolink: true, defaultProtocol: 'https' },
      }),
      Image,
      Placeholder.configure({ placeholder: 'Escribe o pega aquí el artículo. Usa los botones de arriba para subtítulos, negritas y listas.' }),
    ],
    content: value || '',
    onUpdate: ({ editor: e }) => onChange(e.isEmpty ? '' : e.getHTML()),
  });

  return (
    <div className="ve-content rounded-2xl border border-black/10 bg-white focus-within:ring-2 focus-within:ring-[#133a73]/30">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      {editor ? <Toolbar editor={editor} /> : <div className="h-[53px] border-b border-black/10" />}
      <EditorContent editor={editor} />
    </div>
  );
}
