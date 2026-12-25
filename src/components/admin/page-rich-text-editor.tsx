import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Link from '@tiptap/extension-link'
import Underline from '@tiptap/extension-underline'
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Link as LinkIcon,
  Undo2,
  Redo2,
} from 'lucide-react'

import { Button } from '@/components/ui/button'

interface PageRichTextEditorProps {
  content: string
  onChange: (content: string) => void
}

function toEditorHtml(content: string): string {
  if (!content.trim()) return ''

  // Preserve content that is already formatted HTML.
  if (/<[a-z][\s\S]*>/i.test(content)) return content

  // Convert existing plain-text paragraphs into editable HTML.
  return content
    .split(/\n\s*\n/)
    .map((paragraph) => {
      const escaped = paragraph
        .trim()
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')

      return escaped ? `<p>${escaped.replace(/\n/g, '<br>')}</p>` : ''
    })
    .join('')
}

export function PageRichTextEditor({
  content,
  onChange,
}: PageRichTextEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Link.configure({
        openOnClick: false,
        autolink: true,
        HTMLAttributes: {
          class: 'text-primary underline',
          rel: 'noopener noreferrer',
        },
      }),
    ],
    content: toEditorHtml(content),
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML())
    },
    editorProps: {
      attributes: {
        class:
          'min-h-[280px] w-full px-4 py-3 text-sm leading-7 outline-none',
      },
    },
  })

  if (!editor) return null

  const toolbarButton = (
    label: string,
    icon: React.ReactNode,
    active: boolean,
    action: () => void,
  ) => (
    <Button
      type="button"
      variant={active ? 'secondary' : 'ghost'}
      size="icon"
      className="h-8 w-8"
      title={label}
      onClick={action}
    >
      {icon}
    </Button>
  )

    function insertLink() {
    if (!editor) return

    const previousUrl = editor.getAttributes('link').href as
      | string
      | undefined

    const url = window.prompt(
      'Enter the link URL',
      previousUrl || 'https://',
    )

    if (url === null) return

    if (url.trim() === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run()
      return
    }

    editor
      .chain()
      .focus()
      .extendMarkRange('link')
      .setLink({ href: url.trim() })
      .run()
  }

  return (
    <div className="overflow-hidden rounded-md border">
      <div className="flex flex-wrap items-center gap-1 border-b bg-muted/30 p-2">
        {toolbarButton('Bold', <Bold className="h-4 w-4" />, editor.isActive('bold'), () =>
          editor.chain().focus().toggleBold().run(),
        )}

        {toolbarButton('Italic', <Italic className="h-4 w-4" />, editor.isActive('italic'), () =>
          editor.chain().focus().toggleItalic().run(),
        )}

        {toolbarButton(
          'Underline',
          <UnderlineIcon className="h-4 w-4" />,
          editor.isActive('underline'),
          () => editor.chain().focus().toggleUnderline().run(),
        )}

        <div className="mx-1 h-5 w-px bg-border" />

        {toolbarButton('Heading 1', <Heading1 className="h-4 w-4" />, editor.isActive('heading', { level: 1 }), () =>
          editor.chain().focus().toggleHeading({ level: 1 }).run(),
        )}

        {toolbarButton('Heading 2', <Heading2 className="h-4 w-4" />, editor.isActive('heading', { level: 2 }), () =>
          editor.chain().focus().toggleHeading({ level: 2 }).run(),
        )}

        {toolbarButton('Heading 3', <Heading3 className="h-4 w-4" />, editor.isActive('heading', { level: 3 }), () =>
          editor.chain().focus().toggleHeading({ level: 3 }).run(),
        )}

        <div className="mx-1 h-5 w-px bg-border" />

        {toolbarButton('Bullet list', <List className="h-4 w-4" />, editor.isActive('bulletList'), () =>
          editor.chain().focus().toggleBulletList().run(),
        )}

        {toolbarButton('Numbered list', <ListOrdered className="h-4 w-4" />, editor.isActive('orderedList'), () =>
          editor.chain().focus().toggleOrderedList().run(),
        )}

        {toolbarButton('Quote', <Quote className="h-4 w-4" />, editor.isActive('blockquote'), () =>
          editor.chain().focus().toggleBlockquote().run(),
        )}

        {toolbarButton('Insert link', <LinkIcon className="h-4 w-4" />, editor.isActive('link'), insertLink)}

        <div className="mx-1 h-5 w-px bg-border" />

        {toolbarButton('Undo', <Undo2 className="h-4 w-4" />, false, () =>
          editor.chain().focus().undo().run(),
        )}

        {toolbarButton('Redo', <Redo2 className="h-4 w-4" />, false, () =>
          editor.chain().focus().redo().run(),
        )}
      </div>

      <EditorContent editor={editor} />
    </div>
  )
}
