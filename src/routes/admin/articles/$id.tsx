import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Link,
  createFileRoute,
  useNavigate,
} from '@tanstack/react-router'
import {
  ArrowLeft,
  CalendarClock,
  Eye,
  Heading2,
  ImagePlus,
  Megaphone,
  Pilcrow,
  Quote,
  Send,
  Share2,
  Video,
  ArrowDown,
  ArrowUp,
  Trash2,
} from 'lucide-react'
import { toast } from 'sonner'

import { StatusBadge } from '@/components/admin/StatusBadge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import {
  type Article,
  type ArticleBlock,
} from '@/data/fixtures'
import { cms, loadArticles, loadCategories, loadMedia, uploadMedia, useCms } from '@/lib/cms-store'
import { NOW, formatDate, getArticle, imageUrl } from '@/lib/news'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/admin/articles/$id')({
  component: Editor,
})

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80)

// datetime-local works in local time; the sample data is UTC.
const toLocalInput = (iso: string) => iso.slice(0, 16)
const fromLocalInput = (v: string) => `${v}:00Z`

const blank = (): Article => ({
  id: '',
  slug: '',
  title: '',
  dek: '',
  section: 'world',
  authorId: 'a5',
  image: '',
  imageCaption: '',
  status: 'draft',
  publishedAt: NOW.toISOString(),
  updatedAt: NOW.toISOString(),
  tags: [],
  views: 0,
  body: [],
})

function Editor() {
  const { id } = Route.useParams()
  const { articles } = useCms()
  const existing = articles.find((a) => a.id === id)

  const [recordLoading, setRecordLoading] = useState(
    id !== 'new' && !existing,
  )

  useEffect(() => {
    if (id === 'new' || existing) {
      setRecordLoading(false)
      return
    }

    let active = true

    loadArticles()
      .catch((error) => {
        toast.error(
          error instanceof Error ? error.message : 'Unable to load article',
        )
      })
      .finally(() => {
        if (active) setRecordLoading(false)
      })

    return () => {
      active = false
    }
  }, [id, existing])

  if (recordLoading) {
    return (
      <div className="py-24 text-center text-sm text-muted-foreground">
        Loading article...
      </div>
    )
  }

  if (id !== 'new' && !existing) {
    return (
      <div className="py-24 text-center">
        <p className="font-display text-2xl font-bold">Article not found</p>
        <p className="mt-2 text-sm text-muted-foreground">
          It may have been deleted.{' '}
          <Link to="/admin/articles" className="underline">
            Back to all articles
          </Link>
        </p>
      </div>
    )
  }

  return <EditorForm key={id} initial={existing ?? blank()} />
}

function EditorForm({ initial }: { initial: Article }) {
  const navigate = useNavigate()
  const [draft, setDraft] = useState(initial)
  const { categories, authors } = useCms()

  const [saving, setSaving] = useState(false)
  const [body, setBody] = useState<ArticleBlock[]>(initial.body)
  const [tags, setTags] = useState(initial.tags.join(', '))
  const lastSavedSnapshot = useRef(
  JSON.stringify({
    draft: initial,
    body: initial.body,
    tags: initial.tags.join(', '),
  }),
)

const lastAttemptedSnapshot = useRef<string | null>(null)

const [autoSaveStatus, setAutoSaveStatus] = useState<
  'saved' | 'unsaved' | 'saving' | 'error' | 'idle'
>('saved')
  const [slugTouched, setSlugTouched] = useState(!!initial.slug)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [inlineImagePickerOpen, setInlineImagePickerOpen] = useState(false)
  const [inlineImageInsertIndex, setInlineImageInsertIndex] = useState<number | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const isNew = !initial.id
    function insertVideo() {
    setBody((current) => [
      ...current,
      { type: 'video', url: '' },
    ])
  }

  function insertSocial() {
    setBody((current) => [
      ...current,
      { type: 'social', platform: 'x', url: '' },
    ])
  }

  function insertAd() {
    setBody((current) => [
      ...current,
      { type: 'ad', slotId: '' },
    ])
  }
  function moveBlock(index: number, direction: -1 | 1) {
  setBody((current) => {
    const targetIndex = index + direction

    if (targetIndex < 0 || targetIndex >= current.length) {
      return current
    }

    const updated = [...current]

    ;[updated[index], updated[targetIndex]] = [
      updated[targetIndex],
      updated[index],
    ]

    return updated
  })
}

function deleteBlock(index: number) {
  setBody((current) =>
    current.filter((_, i) => i !== index),
  )
}
  useEffect(() => {
  loadCategories().catch((error) => {
    toast.error(
      error instanceof Error ? error.message : 'Unable to load categories',
    )
  })

    loadMedia().catch((error) => {
      toast.error(
        error instanceof Error ? error.message : 'Unable to load media library',
      )
    })
  }, [])

  const update = <K extends keyof Article>(key: K, value: Article[K]) =>
    setDraft((d) => ({ ...d, [key]: value }))

  const isFuture = new Date(draft.publishedAt) > NOW

  const words = useMemo(
    () =>
      body
          .filter(
            (block): block is Extract<
              ArticleBlock,
              { type: 'p' | 'h2' | 'quote' }
            > =>
              block.type === 'p' ||
              block.type === 'h2' ||
              block.type === 'quote',
          )
          .map((block) => block.text)
          .join(' ')
          .split(/\s+/)
          .filter(Boolean).length,
    [body],
  )

  async function save(
    intent: 'draft' | 'review' | 'publish',
    silent = false,
    ) {
    if (saving) return

    const next: Record<string, string> = {}

    if (!draft.title.trim()) {
      next.title = 'A headline is required.'
    }

    if (intent === 'publish') {
      if (!draft.dek.trim()) next.dek = 'Add a standfirst before publishing.'
      if (!draft.image) next.image = 'Choose a featured image.'
      if (words < 20) next.body = 'The story needs at least a few paragraphs.'
    }

    setErrors(next)

    if (Object.keys(next).length) {
      if (!silent) {
        toast.error('Please fix the highlighted fields.')
      }
  return
}

    const status =
      intent === 'publish'
        ? isFuture
          ? 'scheduled'
          : 'published'
        : intent === 'review'
          ? 'review'
          : 'draft'

    const saved: Article = {
      ...draft,
      slug: draft.slug || slugify(draft.title),
      status,
      body,
      tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
      updatedAt: new Date().toISOString(),
    }

    setSaving(true)

    try {
      const persisted = await cms.saveArticle(saved)
      lastSavedSnapshot.current = JSON.stringify({
        draft: persisted,
        body: saved.body,
        tags,
      })

      lastAttemptedSnapshot.current = null
      setAutoSaveStatus('saved')
      setDraft(persisted)

      toast.success(
        status === 'published'
          ? 'Published successfully'
          : status === 'scheduled'
            ? `Scheduled for ${formatDate(persisted.publishedAt, true)}`
            : status === 'review'
              ? 'Sent to the desk for review'
              : 'Draft saved',
      )

      if (isNew) {
        void navigate({
          to: '/admin/articles/$id',
          params: { id: persisted.id },
          replace: true,
        })
      }
    } catch (error) {
      if (silent) {
          setAutoSaveStatus('error')
        }
      toast.error(
        error instanceof Error ? error.message : 'Unable to save article',
      )
    } finally {
      setSaving(false)
    }
  }
useEffect(() => {
  const snapshot = JSON.stringify({
    draft,
    body,
    tags,
  })

  if (snapshot === lastSavedSnapshot.current) {
    setAutoSaveStatus('saved')
    return
  }

  if (!draft.title.trim()) {
    setAutoSaveStatus('idle')
    return
  }

  if (saving) return

  if (snapshot === lastAttemptedSnapshot.current) return

  setAutoSaveStatus('unsaved')

  const timer = window.setTimeout(() => {
    lastAttemptedSnapshot.current = snapshot
    setAutoSaveStatus('saving')
    void save('draft', true)
  }, 2000)

  return () => window.clearTimeout(timer)
  }, [draft, body, tags, saving])
  function insert(type: 'p' | 'h2' | 'quote') {
    setBody((current) => [
      ...current,
      type === 'h2'
        ? { type: 'h2', text: '' }
        : type === 'quote'
          ? { type: 'quote', text: '' }
          : { type: 'p', text: '' },
    ])
  }

  function openInlineImagePicker(index: number) {
    setInlineImageInsertIndex(index)
    setInlineImagePickerOpen(true)
  }

  function updateBlockText(
    index: number,
    type: 'p' | 'h2' | 'quote',
    value: string,
  ) {
    setBody((current) =>
      current.map((item, i) =>
        i === index && item.type === type
          ? { ...item, text: value }
          : item,
      ),
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon-sm" asChild>
            <Link to="/admin/articles" aria-label="Back to articles">
              <ArrowLeft />
            </Link>
          </Button>
          <div>
            <h1 className="font-display text-2xl font-extrabold">
              {isNew ? 'New article' : 'Edit article'}
            </h1>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <StatusBadge status={draft.status} />
              {!isNew && (
                <span>Last saved {formatDate(draft.updatedAt, true)}</span>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {draft.status === 'published' && getArticle(draft.slug) && (
            <Button variant="ghost" asChild>
              <Link to="/news/$slug" params={{ slug: draft.slug }}>
                <Eye /> View live
              </Link>
            </Button>
          )}

          <div className="flex items-center gap-3">
            <span
              className="text-xs text-muted-foreground"
              aria-live="polite"
            >
              {autoSaveStatus === 'saving'
                ? 'Autosaving...'
                : autoSaveStatus === 'saved'
                  ? 'All changes saved'
                  : autoSaveStatus === 'unsaved'
                    ? 'Unsaved changes'
                    : autoSaveStatus === 'error'
                      ? 'Autosave failed'
                      : 'Add a headline to enable autosave'}
            </span>

              <Button
                variant="outline"
                disabled={saving}
                onClick={() => void save('draft')}
              >
                {saving ? 'Saving...' : 'Save draft'}
              </Button>
        </div>

          <Button
            variant="outline"
            disabled={saving}
            onClick={() => void save('review')}
          >
            Send to review
          </Button>

          <Button
            disabled={saving}
            onClick={() => void save('publish')}
            className={cn(!isFuture && 'bg-breaking hover:bg-breaking/90')}
          >
            {isFuture ? <CalendarClock /> : <Send />}
            {isFuture ? 'Schedule' : 'Publish now'}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <Tabs defaultValue="write" className="min-w-0">
          <TabsList>
            <TabsTrigger value="write">Write</TabsTrigger>
            <TabsTrigger value="preview">Preview</TabsTrigger>
          </TabsList>

          <TabsContent value="write">
            <div className="space-y-5 rounded-sm border bg-background p-5 sm:p-8">
              <Field label="Headline" htmlFor="title" error={errors.title}>
                <Textarea
                  id="title"
                  rows={2}
                  value={draft.title}
                  onChange={(e) => {
                    update('title', e.target.value)
                    if (!slugTouched) update('slug', slugify(e.target.value))
                  }}
                  placeholder="Write a clear, specific headline"
                  aria-invalid={!!errors.title}
                  className="font-display resize-none border-none px-0 text-3xl font-extrabold shadow-none focus-visible:ring-0 md:text-4xl"
                />
              </Field>

              <Field
                label="Standfirst"
                htmlFor="dek"
                error={errors.dek}
                hint={`${draft.dek.length}/220`}
              >
                <Textarea
                  id="dek"
                  rows={2}
                  maxLength={220}
                  value={draft.dek}
                  onChange={(e) => update('dek', e.target.value)}
                  placeholder="One or two sentences that sell the story"
                  aria-invalid={!!errors.dek}
                  className="font-sans resize-none text-lg"
                />
              </Field>

              <Field
                label="Story"
                htmlFor="body"
                error={errors.body}
                hint={`${words} words · ~${Math.max(1, Math.round(words / 220))} min read`}
              >
                <div className="rounded-md border border-input focus-within:ring-[3px] focus-within:ring-ring/50">
                  <div className="flex flex-wrap gap-1 border-b px-2 py-1.5">
                    <ToolbarButton label="Paragraph" onClick={() => insert('p')}>
                      <Pilcrow />
                    </ToolbarButton>

                    <ToolbarButton label="Subheading" onClick={() => insert('h2')}>
                      <Heading2 />
                    </ToolbarButton>

                    <ToolbarButton label="Pull quote" onClick={() => insert('quote')}>
                      <Quote />
                    </ToolbarButton>

                    <ToolbarButton
                      label="Insert image at end"
                      onClick={() => openInlineImagePicker(body.length)}
                    >
                      <ImagePlus />
                    </ToolbarButton>
                    <ToolbarButton label="YouTube video" onClick={insertVideo}>
                    <Video />
                    </ToolbarButton>

                    <ToolbarButton label="Social media" onClick={insertSocial}>
                      <Share2 />
                    </ToolbarButton>

                    <ToolbarButton label="Google Ad" onClick={insertAd}>
                      <Megaphone />
                    </ToolbarButton>
                    <span className="ml-auto self-center text-[0.7rem] text-muted-foreground">
                      Add paragraphs, subheadings, quotes and images
                    </span>
                  </div>

                  <div className="space-y-4 p-4">
                    
                    {body.map((block, index) => (
                      <div key={index} className="space-y-2">
                        {block.type === 'h2' ? (
                          <Input
                            value={block.text}
                            placeholder="Subheading"
                            className="font-display text-xl font-bold"
                            onChange={(e) =>
                              updateBlockText(index, 'h2', e.target.value)
                            }
                          />
                        ) : block.type === 'quote' ? (
                          <Textarea
                            value={block.text}
                            placeholder="Pull quote"
                            onChange={(e) =>
                              updateBlockText(index, 'quote', e.target.value)
                            }
                          />
                        ) : block.type === 'p' ? (
                          <Textarea
                            value={block.text}
                            placeholder="Write paragraph..."
                            rows={4}
                            onChange={(e) =>
                              updateBlockText(index, 'p', e.target.value)
                            }
                          />
                        ) : block.type === 'image' ? (
                          <div className="space-y-2 rounded-sm border p-3">
                            <img
                              src={imageUrl(block.file, 800)}
                              alt={block.alt || ''}
                              className="w-full rounded-sm"
                            />
                            <Input
                              value={block.alt || ''}
                              placeholder="Image alt text"
                              onChange={(e) =>
                                setBody((current) =>
                                  current.map((item, i) =>
                                    i === index && item.type === 'image'
                                      ? { ...item, alt: e.target.value }
                                      : item,
                                  ),
                                )
                              }
                            />
                            <Input
                              value={block.caption || ''}
                              placeholder="Image caption (optional)"
                              onChange={(e) =>
                                setBody((current) =>
                                  current.map((item, i) =>
                                    i === index && item.type === 'image'
                                      ? { ...item, caption: e.target.value }
                                      : item,
                                  ),
                                )
                              }
                            />
                          </div>
                        ) : block.type === 'video' ? (
                          <div className="space-y-2 rounded-sm border p-3">
                            <p className="text-sm font-semibold">YouTube Video</p>
                            <Input
                              value={block.url}
                              placeholder="Paste YouTube video URL"
                              onChange={(e) =>
                                setBody((current) =>
                                  current.map((item, i) =>
                                    i === index && item.type === 'video'
                                      ? { ...item, url: e.target.value }
                                      : item,
                                  ),
                                )
                              }
                            />
                          </div>
                        ) : block.type === 'social' ? (
                          <div className="space-y-2 rounded-sm border p-3">
                            <p className="text-sm font-semibold">Social Media Embed</p>
                            <Select
                              value={block.platform}
                              onValueChange={(value) =>
                                setBody((current) =>
                                  current.map((item, i) =>
                                    i === index && item.type === 'social'
                                      ? { ...item, platform: value as 'x' | 'instagram' }
                                      : item,
                                  ),
                                )
                              }
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select platform" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="x">X (Twitter)</SelectItem>
                                <SelectItem value="instagram">Instagram</SelectItem>
                              </SelectContent>
                            </Select>
                            <Input
                              value={block.url}
                              placeholder="Paste social media post URL"
                              onChange={(e) =>
                                setBody((current) =>
                                  current.map((item, i) =>
                                    i === index && item.type === 'social'
                                      ? { ...item, url: e.target.value }
                                      : item,
                                  ),
                                )
                              }
                            />
                          </div>
                        ) : block.type === 'ad' ? (
                          <div className="space-y-2 rounded-sm border border-dashed p-3">
                            <p className="text-sm font-semibold">Google AdSense Placement</p>
                            <Input
                              value={block.slotId}
                              placeholder="Enter AdSense ad slot ID"
                              onChange={(e) =>
                                setBody((current) =>
                                  current.map((item, i) =>
                                    i === index && item.type === 'ad'
                                      ? { ...item, slotId: e.target.value }
                                      : item,
                                  ),
                                )
                              }
                            />
                          </div>
                        ) : null}

                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => openInlineImagePicker(index + 1)}
                          >
                          <ImagePlus className="mr-2 size-4" />
                          Add image after
                        </Button>
                        <div className="flex flex-wrap items-center gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={index === 0}
                          onClick={() => moveBlock(index, -1)}
                        >
                          <ArrowUp className="mr-1 size-4" />
                          Move up
                        </Button>

                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={index === body.length - 1}
                          onClick={() => moveBlock(index, 1)}
                        >
                          <ArrowDown className="mr-1 size-4" />
                          Move down
                        </Button>

                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteBlock(index)}
                          className="text-destructive"
                        >
                          <Trash2 className="mr-1 size-4" />
                          Delete
                        </Button>

                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => openInlineImagePicker(index + 1)}
                        >
                          <ImagePlus className="mr-2 size-4" />
                          Add image after
                        </Button>
                      </div>
                      </div>
                    ))}

                  </div>
                </div>
              </Field>
            </div>
          </TabsContent>

          <TabsContent value="preview">
            <article className="rounded-sm border bg-background p-6 sm:p-10">
              <p className="kicker text-breaking">
                {draft.breaking ? 'Breaking · ' : ''}
                {categories.find((category) => category.slug === draft.section)?.name ?? draft.section}
              </p>

              <h2 className="font-display mt-3 text-4xl leading-tight font-extrabold">
                {draft.title || 'Untitled story'}
              </h2>

              <p className="mt-3 text-xl text-muted-foreground">{draft.dek}</p>

              {draft.image && (
                <img
                  src={imageUrl(draft.image, 1000)}
                  alt={draft.imageCaption}
                  className="mt-6 aspect-video w-full object-cover"
                />
              )}

              <div className="prose-news mx-auto mt-8 max-w-reading">
                
              {body.map((b, i) => {
                if (b.type === 'h2') {
                  return <h2 key={i}>{b.text}</h2>
                }

                if (b.type === 'quote') {
                  return <blockquote key={i}>“{b.text}”</blockquote>
                }

                if (b.type === 'image') {
                  return (
                    <figure key={i} className="my-8">
                      <img
                        src={imageUrl(b.file, 1000)}
                        alt={b.alt || ''}
                        className="w-full rounded-sm object-cover"
                      />
                      {b.caption && (
                        <figcaption className="mt-2 text-sm text-muted-foreground">
                          {b.caption}
                        </figcaption>
                      )}
                    </figure>
                  )
                }

                if (b.type === 'video') {
                  return (
                    <div key={i} className="my-8 rounded-sm border p-4">
                      <p className="font-semibold">YouTube Video</p>
                      <p className="mt-1 break-all text-sm text-muted-foreground">
                        {b.url || 'YouTube URL not added yet'}
                      </p>
                    </div>
                  )
                }

                if (b.type === 'social') {
                  return (
                    <div key={i} className="my-8 rounded-sm border p-4">
                      <p className="font-semibold">
                        {b.platform === 'x' ? 'X Post' : 'Instagram Embed'}
                      </p>
                      <p className="mt-1 break-all text-sm text-muted-foreground">
                        {b.url || 'Social media URL not added yet'}
                      </p>
                    </div>
                  )
                }

                if (b.type === 'ad') {
                  return (
                    <div
                      key={i}
                      className="my-8 flex min-h-32 items-center justify-center rounded-sm border border-dashed bg-muted/30 p-4"
                    >
                      <div className="text-center">
                        <p className="font-semibold">Google AdSense</p>
                        <p className="mt-1 text-sm text-muted-foreground">
                          Ad Slot: {b.slotId || 'Not configured'}
                        </p>
                      </div>
                    </div>
                  )
                }

                if (b.type === 'p') {
                  return <p key={i}>{b.text}</p>
                }

                return null
              })}

              </div>
            </article>
          </TabsContent>
        </Tabs>

        <div className="space-y-4 xl:pt-11">
          <SidePanel title="Publishing">
            <Field label="Publish date & time (UTC)" htmlFor="when">
              <Input
                id="when"
                type="datetime-local"
                value={toLocalInput(draft.publishedAt)}
                onChange={(e) =>
                  e.target.value &&
                  update('publishedAt', fromLocalInput(e.target.value))
                }
              />
            </Field>

            <p className="text-xs text-muted-foreground">
              {isFuture
                ? 'A future time schedules the story to go live automatically.'
                : 'Publishing now puts the story live immediately.'}
            </p>

            <Field label="Author" htmlFor="author">
              <Select
                value={draft.authorId}
                onValueChange={(v) => update('authorId', v)}
              >
                <SelectTrigger id="author" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {authors.map((a) => (
                    <SelectItem key={a.id} value={a.id}>
                      {a.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </SidePanel>

          <SidePanel title="Placement">
            <Field label="Section" htmlFor="section">
              <Select
                value={draft.section}
                onValueChange={(v) => update('section', v)}
              >
                <SelectTrigger id="section" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.slug}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>

            <Toggle
              id="breaking"
              label="Breaking news"
              hint="Adds the story to the red ticker"
              checked={!!draft.breaking}
              onChange={(v) => update('breaking', v)}
            />

            <Toggle
              id="featured"
              label="Feature on homepage"
              hint="Eligible for the lead slots"
              checked={!!draft.featured}
              onChange={(v) => update('featured', v)}
            />

            <Toggle
              id="live"
              label="Live coverage"
              checked={!!draft.live}
              onChange={(v) => update('live', v)}
            />
          </SidePanel>

          <SidePanel title="Featured image">
            {draft.image ? (
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="group relative block w-full overflow-hidden rounded-sm"
              >
                <img
                  src={imageUrl(draft.image, 600, 338)}
                  alt=""
                  className="aspect-video w-full object-cover"
                />
                <span className="absolute inset-0 flex items-center justify-center bg-black/50 text-sm font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100 motion-reduce:transition-none">
                  Change image
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className={cn(
                  'flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-sm border-2 border-dashed text-sm text-muted-foreground hover:border-foreground hover:text-foreground',
                  errors.image && 'border-destructive text-destructive',
                )}
              >
                <ImagePlus className="size-6" />
                Choose from media library
              </button>
            )}

            {errors.image && (
              <p className="text-xs text-destructive">{errors.image}</p>
            )}

            <Field label="Caption" htmlFor="caption">
              <Input
                id="caption"
                value={draft.imageCaption}
                onChange={(e) => update('imageCaption', e.target.value)}
                placeholder="Describe the photo and credit it"
              />
            </Field>
          </SidePanel>

          <SidePanel title="Tags & URL">
            <Field label="Tags" htmlFor="tags" hint="Comma separated">
              <Input
                id="tags"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="Elections, Economy"
              />
            </Field>

            <Field label="URL slug" htmlFor="slug">
              <Input
                id="slug"
                value={draft.slug}
                onChange={(e) => {
                  setSlugTouched(true)
                  update('slug', slugify(e.target.value))
                }}
              />
            </Field>

            <div className="rounded-sm bg-muted p-3 text-xs">
              <p className="text-muted-foreground">Search preview</p>
              <p className="mt-1 truncate text-[0.95rem] text-sky-800">
                {draft.title || 'Headline'} | DailyEcho360
              </p>
              <p className="truncate text-emerald-800">
                custom-news-portal.netlify.app/news/{draft.slug || '…'}
              </p>
              <p className="mt-0.5 line-clamp-2 text-muted-foreground">
                {draft.dek || 'Your standfirst appears here.'}
              </p>
            </div>
          </SidePanel>
        </div>
      </div>

      {/* Featured image picker */}
      <MediaPicker
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        onPick={(file, alt) => {
          setDraft((d) => ({
            ...d,
            image: file,
            imageCaption: d.imageCaption || alt,
          }))
          setErrors((e) => ({ ...e, image: '' }))
          setPickerOpen(false)
        }}
      />

      {/* Inline image picker */}
      <MediaPicker
        open={inlineImagePickerOpen}
        onOpenChange={setInlineImagePickerOpen}
        onPick={(file, alt) => {
          const imageBlock: ArticleBlock = {
            type: 'image',
            file,
            alt,
          }

          setBody((current) => {
            const next = [...current]
            const index = inlineImageInsertIndex ?? current.length
            next.splice(index, 0, imageBlock)
            return next
          })

          setInlineImagePickerOpen(false)
        }}
      />
    </div>
  )
}

const PICKER_ACCEPTED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]
const PICKER_MAX_MB = 5

function readImageDimensions(url: string) {
  return new Promise<{ width: number; height: number }>((resolve) => {
    const img = new Image()
    img.onload = () =>
      resolve({ width: img.naturalWidth, height: img.naturalHeight })
    img.onerror = () => resolve({ width: 0, height: 0 })
    img.src = url
  })
}
function MediaPicker({
  open,
  onOpenChange,
  onPick,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  onPick: (file: string, alt: string) => void
}) {
  const { media } = useCms()
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)

  async function handleUpload(file: File | undefined) {
    if (!file) return

    if (!PICKER_ACCEPTED_TYPES.includes(file.type)) {
      toast.error('Use JPG, PNG, WebP or GIF.')
      return
    }

    if (file.size > PICKER_MAX_MB * 1024 * 1024) {
      toast.error(`Image must be smaller than ${PICKER_MAX_MB} MB.`)
      return
    }

    setUploading(true)

    try {
      const asset = await uploadMedia(file)

      const url = URL.createObjectURL(file)
      const { width, height } = await readImageDimensions(url)
      URL.revokeObjectURL(url)

      cms.updateMedia({
        ...asset,
        width,
        height,
      })

      toast.success(`${file.name} uploaded successfully`)
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Unable to upload image',
      )
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Media library</DialogTitle>
          <DialogDescription>
            Select an existing image or upload a new one.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            JPG, PNG, WebP or GIF · Maximum 5 MB
          </p>

          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="rounded-md border px-3 py-2 text-sm font-medium hover:bg-muted disabled:opacity-50"
          >
            {uploading ? 'Uploading...' : '+ Upload new image'}
          </button>

          <input
            ref={inputRef}
            type="file"
            accept={PICKER_ACCEPTED_TYPES.join(',')}
            className="hidden"
            onChange={(e) => {
              void handleUpload(e.target.files?.[0])
            }}
          />
        </div>

        <div className="max-h-[60vh] overflow-y-auto">
          {media.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted-foreground">
              No images available. Upload your first image.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {media.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onPick(m.file, m.alt)}
                  className="group overflow-hidden rounded-sm border text-left focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                  <img
                    src={imageUrl(m.file, 400, 250)}
                    alt={m.alt}
                    className="aspect-[8/5] w-full object-cover transition-transform group-hover:scale-105 motion-reduce:transition-none"
                  />
                  <p className="truncate px-2 py-1.5 text-xs">
                    {m.alt || m.file}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}


function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
}: {
  label: string
  htmlFor: string
  hint?: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between">
        <Label htmlFor={htmlFor} className="text-xs font-semibold">
          {label}
        </Label>
        {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      </div>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}

function Toggle({
  id,
  label,
  hint,
  checked,
  onChange,
}: {
  id: string
  label: string
  hint?: string
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <Label htmlFor={id} className="flex flex-col items-start gap-0.5">
        <span className="text-sm font-medium">{label}</span>
        {hint && (
          <span className="text-xs font-normal text-muted-foreground">
            {hint}
          </span>
        )}
      </Label>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  )
}

function SidePanel({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="space-y-4 rounded-sm border bg-background p-4">
      <h2 className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
        {title}
      </h2>
      {children}
    </section>
  )
}

function ToolbarButton({
  label,
  onClick,
  children,
}: {
  label: string
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={label}
      title={label}
      onClick={onClick}
    >
      {children}
    </Button>
  )
}
