import { useEffect, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { Pencil, Plus } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { StaticPage } from '@/data/fixtures'
import { createPage, loadPages, updatePage } from '@/lib/pages-store'
import { formatDate } from '@/lib/news'
import { cn } from '@/lib/utils'
import { PageRichTextEditor } from '@/components/admin/page-rich-text-editor'
export const Route = createFileRoute('/admin/pages')({
  component: PagesScreen,
})

function PagesScreen() {
  const [pages, setPages] = useState<StaticPage[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [editingPage, setEditingPage] = useState<StaticPage | null>(null)
  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [content, setContent] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    async function fetchPages() {
      try {
        const result = await loadPages()
        setPages(result)
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : 'Unable to load pages',
        )
      } finally {
        setLoading(false)
      }
    }

    void fetchPages()
  }, [])

  function openNewPage() {
    setEditingPage(null)
    setTitle('')
    setSlug('')
    setContent('')
    setOpen(true)
  }

  function openEditPage(page: StaticPage) {
    setEditingPage(page)
    setTitle(page.title)
    setSlug(page.slug)
    setContent(page.content)
    setOpen(true)
  }

  async function patch(id: string, change: Partial<StaticPage>) {
    const page = pages.find((item) => item.id === id)
    if (!page) return

    try {
      const updated = await updatePage({ ...page, ...change })

      setPages((current) =>
        current.map((item) => (item.id === id ? updated : item)),
      )

      if (editingPage?.id === id) {
        setEditingPage(updated)
      }

      if (change.status) {
        toast.success(
          change.status === 'published'
            ? `“${page.title}” published`
            : `“${page.title}” moved to drafts`,
        )
      } else {
        toast.success('Page updated')
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Unable to update page',
      )
    }
  }

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    if (!title.trim() || !slug.trim()) {
      toast.error('Title and URL slug are required')
      return
    }

    setSaving(true)

    try {
      if (editingPage) {
        const updated = await updatePage({
          ...editingPage,
          title: title.trim(),
          slug: slug.trim(),
          content,
        })

        setPages((current) =>
          current.map((page) =>
            page.id === updated.id ? updated : page,
          ),
        )

        toast.success('Page updated successfully')
      } else {
        const created = await createPage({
          title: title.trim(),
          slug: slug.trim(),
          content,
          status: 'draft',
          inFooter: false,
        })

        setPages((current) => [...current, created])
        toast.success('Page created successfully')
      }

      setOpen(false)
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Unable to save page',
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold">Pages</h1>
          <p className="text-sm text-muted-foreground">
            Standalone pages such as About, Contact and policies.
          </p>
        </div>

        <Button onClick={openNewPage}>
          <Plus /> New page
        </Button>
      </div>

      <div className="rounded-sm border bg-background">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-4">Title</TableHead>
              <TableHead className="hidden sm:table-cell">URL</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="hidden md:table-cell">Updated</TableHead>
              <TableHead>In footer</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} className="py-8 text-center">
                  Loading pages...
                </TableCell>
              </TableRow>
            ) : pages.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-8 text-center">
                  No pages found.
                </TableCell>
              </TableRow>
            ) : (
              pages.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="pl-4 font-semibold">
                    {p.title}
                  </TableCell>

                  <TableCell className="hidden text-muted-foreground sm:table-cell">
                    /{p.slug}
                  </TableCell>

                  <TableCell>
                    <button
                      type="button"
                      onClick={() =>
                        void patch(p.id, {
                          status:
                            p.status === 'published'
                              ? 'draft'
                              : 'published',
                        })
                      }
                      className={cn(
                        'rounded-sm px-2 py-0.5 text-[0.7rem] font-semibold ring-1 ring-inset',
                        p.status === 'published'
                          ? 'bg-emerald-50 text-emerald-800 ring-emerald-600/20'
                          : 'bg-muted text-muted-foreground ring-border',
                      )}
                      aria-label={`${p.status === 'published' ? 'Unpublish' : 'Publish'} ${p.title}`}
                    >
                      {p.status === 'published' ? 'Published' : 'Draft'}
                    </button>
                  </TableCell>

                  <TableCell className="hidden text-muted-foreground md:table-cell">
                    {formatDate(p.updatedAt)}
                  </TableCell>

                  <TableCell>
                    <Switch
                      checked={p.inFooter}
                      onCheckedChange={(value) =>
                        void patch(p.id, { inFooter: value })
                      }
                      aria-label={`Show ${p.title} in footer`}
                    />
                  </TableCell>

                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openEditPage(p)}
                    >
                      <Pencil className="mr-1 h-4 w-4" />
                      Edit
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingPage ? 'Edit page' : 'New page'}
            </DialogTitle>
            <DialogDescription>
              {editingPage
                ? 'Update the page details and content.'
                : 'Pages start as drafts. Publish when they’re ready.'}
            </DialogDescription>
          </DialogHeader>

          <form
            id="page-form"
            onSubmit={handleSave}
            className="space-y-4"
          >
            <div className="space-y-1.5">
              <Label htmlFor="page-title">Title</Label>
              <Input
                id="page-title"
                value={title}
                onChange={(e) => {
                  const value = e.target.value
                  setTitle(value)

                  if (!editingPage) {
                    setSlug(
                      value
                        .toLowerCase()
                        .replace(/[^a-z0-9]+/g, '-')
                        .replace(/^-|-$/g, ''),
                    )
                  }
                }}
                placeholder="e.g. About us"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="page-slug">URL slug</Label>
              <Input
                id="page-slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="e.g. about"
                required
              />
              <p className="text-xs text-muted-foreground">
                Public URL: /{slug || 'your-page-url'}
              </p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="page-content">Page content</Label>
              <PageRichTextEditor
                content={content}
                onChange={setContent}
              />
              <p className="text-xs text-muted-foreground">
                Separate paragraphs with a blank line.
              </p>
            </div>
          </form>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={saving}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              form="page-form"
              disabled={saving || !title.trim() || !slug.trim()}
            >
              {saving
                ? 'Saving...'
                : editingPage
                  ? 'Save changes'
                  : 'Create page'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
