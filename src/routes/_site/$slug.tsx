import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import type { ErrorComponentProps } from '@tanstack/react-router'
import DOMPurify from 'isomorphic-dompurify'

import { pages } from '@/data/fixtures'

export const Route = createFileRoute('/_site/$slug')({
  loader: ({ params }) => {
    const page = pages.find(
      (item) => item.slug === params.slug && item.status === 'published',
    )

    if (!page) {
      throw notFound()
    }

    return page
  },
  component: PublicPage,
  errorComponent: PublicPageError,
})

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

function PublicPage() {
  const page = Route.useLoaderData()

  const isHtml = /<[a-z][\s\S]*>/i.test(page.content)

  const htmlContent = isHtml
    ? page.content
    : page.content
        .split(/\n\s*\n/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean)
        .map(
          (paragraph) =>
            `<p>${escapeHtml(paragraph).replace(/\n/g, '<br>')}</p>`,
        )
        .join('')

  const safeHtml = DOMPurify.sanitize(htmlContent, {
    USE_PROFILES: { html: true },
  })

  return (
    <article className="mx-auto max-w-content px-4 py-12 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
          {page.title}
        </h1>

        <div
          className="
            mt-8 space-y-6 text-base leading-8 text-foreground/80
            [&_h1]:mb-4 [&_h1]:mt-8 [&_h1]:font-display [&_h1]:text-3xl [&_h1]:font-bold
            [&_h2]:mb-3 [&_h2]:mt-8 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold
            [&_h3]:mb-2 [&_h3]:mt-6 [&_h3]:font-display [&_h3]:text-xl [&_h3]:font-semibold
            [&_p]:mb-4
            [&_strong]:font-bold
            [&_em]:italic
            [&_u]:underline
            [&_ul]:mb-4 [&_ul]:list-disc [&_ul]:pl-6
            [&_ol]:mb-4 [&_ol]:list-decimal [&_ol]:pl-6
            [&_li]:mb-1
            [&_blockquote]:my-6 [&_blockquote]:border-l-4 [&_blockquote]:border-primary [&_blockquote]:pl-4 [&_blockquote]:italic
            [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4
          "
          dangerouslySetInnerHTML={{
            __html: safeHtml || '<p>This page content is coming soon.</p>',
          }}
        />
      </div>
    </article>
  )
}

function PublicPageError({ error }: ErrorComponentProps) {
  return (
    <main className="mx-auto max-w-content px-4 py-20 text-center">
      <h1 className="font-display text-3xl font-extrabold">
        Page loading failed
      </h1>

      <p className="mt-3 text-muted-foreground">
        {error instanceof Error
          ? error.message
          : 'An unexpected error occurred'}
      </p>

      <Link to="/" className="mt-6 inline-block text-sm font-semibold underline">
        Return to homepage
      </Link>
    </main>
  )
}