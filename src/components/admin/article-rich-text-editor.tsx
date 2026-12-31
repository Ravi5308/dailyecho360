import { useEffect, useMemo, useRef } from 'react'
import { EditorContent, NodeViewWrapper, ReactNodeViewRenderer, useEditor } from '@tiptap/react'
import { Editor, Node, mergeAttributes } from '@tiptap/core'
import { DOMSerializer } from '@tiptap/pm/model'
import StarterKit from '@tiptap/starter-kit'
import Link from '@tiptap/extension-link'
import Underline from '@tiptap/extension-underline'
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Heading2,
  List,
  ListOrdered,
  Quote,
  Undo2,
  Redo2,
  ImagePlus,
  Video,
  Share2,
  Megaphone,
  Trash2,
} from 'lucide-react'

import { type ArticleBlock } from '@/data/fixtures'

type EmbedKind = 'image' | 'video' | 'social' | 'ad'

type EmbedAttributes = {
  kind: EmbedKind
  file: string | null
  alt: string
  caption: string
  url: string
  platform: 'x' | 'instagram'
  slotId: string
}

function EmbedView({ node, updateAttributes, deleteNode }: any) {
  const attrs = node.attrs as EmbedAttributes

  return (
    <NodeViewWrapper className="my-4">
      <div className="rounded-lg border border-slate-300 bg-slate-50 p-4">
        <div className="mb-3 flex items-center justify-between">
          <strong className="text-sm capitalize">
            {attrs.kind} block
          </strong>
          <button
            type="button"
            onClick={deleteNode}
            className="rounded p-1 text-red-600 hover:bg-red-50"
            title="Remove block"
          >
            <Trash2 size={16} />
          </button>
        </div>

        {attrs.kind === 'image' && (
          <div className="space-y-2">
            {attrs.file ? (
              <p className="text-sm break-all">{attrs.file}</p>
            ) : (
              <p className="text-sm text-slate-500">
                Select an image from the media library when connecting the editor.
              </p>
            )}
            <input
              className="w-full rounded border p-2 text-sm"
              value={attrs.alt}
              onChange={(event) =>
                updateAttributes({ alt: event.target.value })
              }
              placeholder="Image alternative text"
            />
            <input
              className="w-full rounded border p-2 text-sm"
              value={attrs.caption}
              onChange={(event) =>
                updateAttributes({ caption: event.target.value })
              }
              placeholder="Image caption"
            />
          </div>
        )}

        {attrs.kind === 'video' && (
          <input
            className="w-full rounded border p-2 text-sm"
            value={attrs.url}
            onChange={(event) =>
              updateAttributes({ url: event.target.value })
            }
            placeholder="Paste YouTube video URL"
          />
        )}

        {attrs.kind === 'social' && (
          <div className="space-y-2">
            <select
              className="w-full rounded border p-2 text-sm"
              value={attrs.platform}
              onChange={(event) =>
                updateAttributes({ platform: event.target.value })
              }
            >
              <option value="x">X (Twitter)</option>
              <option value="instagram">Instagram</option>
            </select>
            <input
              className="w-full rounded border p-2 text-sm"
              value={attrs.url}
              onChange={(event) =>
                updateAttributes({ url: event.target.value })
              }
              placeholder="Paste social media post URL"
            />
          </div>
        )}

        {attrs.kind === 'ad' && (
          <input
            className="w-full rounded border p-2 text-sm"
            value={attrs.slotId}
            onChange={(event) =>
              updateAttributes({ slotId: event.target.value })
            }
            placeholder="Google Ad slot ID"
          />
        )}
      </div>
    </NodeViewWrapper>
  )
}

const ArticleEmbed = Node.create({
  name: 'articleEmbed',
  group: 'block',
  atom: true,
  selectable: true,
  draggable: true,

  addAttributes() {
    return {
      kind: { default: 'video' },
      file: { default: null },
      alt: { default: '' },
      caption: { default: '' },
      url: { default: '' },
      platform: { default: 'x' },
      slotId: { default: '' },
    }
  },

    parseHTML() {
    return [
      {
        tag: 'div[data-article-embed]',
        getAttrs: (element) => {
          const el = element as HTMLElement

          return {
            kind: el.getAttribute('data-kind') || el.getAttribute('kind') || 'video',
            file: el.getAttribute('data-file') || el.getAttribute('file') || null,
            alt: el.getAttribute('data-alt') || el.getAttribute('alt') || '',
            caption: el.getAttribute('data-caption') || el.getAttribute('caption') || '',
            url: el.getAttribute('data-url') || el.getAttribute('url') || '',
            platform: el.getAttribute('data-platform') || el.getAttribute('platform') || 'x',
            slotId: el.getAttribute('data-slot-id') || '',
          }
        },
      },
    ]
  },

  renderHTML({ HTMLAttributes }) {
    return [
      'div',
      mergeAttributes(HTMLAttributes, {
        'data-article-embed': '',
      }),
    ]
  },

  addNodeView() {
    return ReactNodeViewRenderer(EmbedView)
  },
})

function blocksToHtml(blocks: ArticleBlock[]) {
  return blocks.map((block) => {
    if (block.type === 'rich') return block.html
    if (block.type === 'p') return `<p>${escapeHtml(block.text)}</p>`
    if (block.type === 'h2') return `<h2>${escapeHtml(block.text)}</h2>`

    if (block.type === 'quote') {
      return `<blockquote><p>${escapeHtml(block.text)}</p></blockquote>`
    }

    const attrs: Record<string, string> = {
      kind: block.type,
      file: '',
      alt: '',
      caption: '',
      url: '',
      platform: 'x',
      slotId: '',
    }

    if (block.type === 'image') {
      attrs.file = block.file
      attrs.alt = block.alt ?? ''
      attrs.caption = block.caption ?? ''
    } else if (block.type === 'video') {
      attrs.url = block.url
    } else if (block.type === 'social') {
      attrs.url = block.url
      attrs.platform = block.platform
    } else if (block.type === 'ad') {
      attrs.slotId = block.slotId
    }

    const data = Object.entries(attrs)
      .map(([key, value]) => {
        const attributeName =
          key === 'slotId' ? 'data-slot-id' : `data-${key}`

        return `${attributeName}="${escapeHtml(value)}"`
      })
      .join(' ')

    return `<div data-article-embed ${data}></div>`
  }).join('')
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

function htmlToBlocks(editor: Editor): ArticleBlock[] {
  const result: ArticleBlock[] = []
  let richHtml = ''

  const flushRich = () => {
    const html = richHtml.trim()

    if (html) {
      result.push({ type: 'rich', html })
    }

    richHtml = ''
  }

  editor.state.doc.forEach((node) => {
    if (node.type.name === 'articleEmbed') {
      flushRich()

      const attrs = node.attrs as EmbedAttributes

      if (attrs.kind === 'image') {
        if (attrs.file) {
          result.push({
            type: 'image',
            file: attrs.file,
            alt: attrs.alt || undefined,
            caption: attrs.caption || undefined,
          })
        }
      } else if (attrs.kind === 'video') {
        result.push({
          type: 'video',
          url: attrs.url,
        })
      } else if (attrs.kind === 'social') {
        result.push({
          type: 'social',
          platform: attrs.platform,
          url: attrs.url,
        })
      } else if (attrs.kind === 'ad') {
        result.push({
          type: 'ad',
          slotId: attrs.slotId,
        })
      }
    } else {
      const container = document.createElement('div')

      container.appendChild(
        DOMSerializer.fromSchema(editor.schema).serializeNode(node),
      )

      richHtml += container.innerHTML
    }
  })

  flushRich()

  return result
}

type Props = {
  value: ArticleBlock[]
  onChange: (blocks: ArticleBlock[]) => void
  onRequestImage?: (
    insertImage: (file: string, alt: string) => void
  ) => void
}

export function ArticleRichTextEditor({
  value,
  onChange,
  onRequestImage,
}: Props) {
  const initialContent = useMemo(() => blocksToHtml(value), [])
  const savedSelection = useRef<number | null>(null)
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit,
      Underline,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'text-blue-700 underline',
        },
      }),
      ArticleEmbed,
    ],
    content: initialContent,
    editorProps: {
      attributes: {
        class: [
          'min-h-[400px] w-full px-4 py-3 text-base leading-7',
          'outline-none focus:outline-none',
          '[&_ul]:my-4 [&_ul]:list-disc [&_ul]:pl-8',
          '[&_ol]:my-4 [&_ol]:list-decimal [&_ol]:pl-8',
          '[&_li]:my-1',
          '[&_blockquote]:my-5 [&_blockquote]:border-l-4',
          '[&_blockquote]:border-slate-400 [&_blockquote]:pl-4',
          '[&_blockquote]:italic [&_blockquote]:text-slate-600',
        ].join(' '),
      },
    },  
    onUpdate: ({ editor }) => {
      onChange(htmlToBlocks(editor))
    },
  })
  const requestImage = () => {
  if (!editor) return

  // Remember the current cursor position before opening Media Library.
  savedSelection.current = editor.state.selection.from

  onRequestImage?.((file, alt) => {
    const position = savedSelection.current

    if (position === null) return

    editor.chain().focus().insertContentAt(position, {
      type: 'articleEmbed',
      attrs: {
        kind: 'image',
        file,
        alt,
        caption: '',
        url: '',
        platform: 'x',
        slotId: '',
      },
    }).run()

    savedSelection.current = null
  })
}
  useEffect(() => {
    if (!editor) return

    const currentHtml = editor.getHTML()
    const nextHtml = blocksToHtml(value)

    if (currentHtml !== nextHtml) {
      editor.commands.setContent(nextHtml, { emitUpdate: false })
    }
  }, [editor, value])

  if (!editor) return null

  const insertEmbed = (kind: EmbedKind) => {
    editor.chain().focus().insertContent({
      type: 'articleEmbed',
      attrs: {
        kind,
        file: null,
        alt: '',
        caption: '',
        url: '',
        platform: 'x',
        slotId: '',
      },
    }).run()
  }

  const buttonClass = (active = false) =>
    `rounded border p-2 transition ${
      active
        ? 'border-blue-600 bg-blue-50 text-blue-700'
        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
    }`

  return (
    <div className="overflow-hidden rounded-lg border border-slate-300 bg-white">
      <div className="flex flex-wrap gap-2 border-b bg-slate-50 p-3">
        <button type="button" className={buttonClass(editor.isActive('bold'))}
          onClick={() => editor.chain().focus().toggleBold().run()} title="Bold">
          <Bold size={18} />
        </button>

        <button type="button" className={buttonClass(editor.isActive('italic'))}
          onClick={() => editor.chain().focus().toggleItalic().run()} title="Italic">
          <Italic size={18} />
        </button>

        <button type="button" className={buttonClass(editor.isActive('underline'))}
          onClick={() => editor.chain().focus().toggleUnderline().run()} title="Underline">
          <UnderlineIcon size={18} />
        </button>

        <button type="button" className={buttonClass(editor.isActive('heading', { level: 2 }))}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} title="Heading">
          <Heading2 size={18} />
        </button>

        <button type="button" className={buttonClass(editor.isActive('bulletList'))}
          onClick={() => editor.chain().focus().toggleBulletList().run()} title="Bulleted list">
          <List size={18} />
        </button>

        <button type="button" className={buttonClass(editor.isActive('orderedList'))}
          onClick={() => editor.chain().focus().toggleOrderedList().run()} title="Numbered list">
          <ListOrdered size={18} />
        </button>

        <button type="button" className={buttonClass(editor.isActive('blockquote'))}
          onClick={() => editor.chain().focus().toggleBlockquote().run()} title="Quote">
          <Quote size={18} />
        </button>

        <button
            type="button"
            className={buttonClass()}
            onMouseDown={(event) => event.preventDefault()}
            onClick={requestImage}
            title="Insert image"
            >
            <ImagePlus size={18} />
        </button> 

        <span className="mx-1 border-l" />

        <button type="button" className={buttonClass()}
          onClick={() => insertEmbed('video')} title="Insert video">
          <Video size={18} />
        </button>

        <button type="button" className={buttonClass()}
          onClick={() => insertEmbed('social')} title="Insert social post">
          <Share2 size={18} />
        </button>

        <button type="button" className={buttonClass()}
          onClick={() => insertEmbed('ad')} title="Insert advertisement">
          <Megaphone size={18} />
        </button>

        <span className="mx-1 border-l" />

        <button type="button" className={buttonClass()}
          onClick={() => editor.chain().focus().undo().run()} title="Undo">
          <Undo2 size={18} />
        </button>

        <button type="button" className={buttonClass()}
          onClick={() => editor.chain().focus().redo().run()} title="Redo">
          <Redo2 size={18} />
        </button>
      </div>

      <EditorContent editor={editor} />
    </div>
  )
}
