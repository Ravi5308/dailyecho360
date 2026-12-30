import { useEffect, useState } from 'react'
import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import { Check, Link2, Mail, Share2 } from 'lucide-react'
import { imageUrl } from '@/lib/news'
import {
  SectionHeading,
  StoryCard,
  StoryImage,
} from '@/components/site/StoryCards'
import { Button } from '@/components/ui/button'
import {
  formatDate,
  getAuthor,
  readingMinutes,
  sectionName,
  timeAgo,
} from '@/lib/news'

import {
  mapArticle,
  getRelatedArticles,
  getMostReadArticles,
  type ApiArticle,
} from '@/lib/cms-store'
import DOMPurify from 'isomorphic-dompurify'
export const Route = createFileRoute('/_site/news/$slug')({
  loader: async ({ params }) => {
  const baseUrl =
    typeof window === 'undefined'
      ? 'http://localhost:3000'
      : window.location.origin

  const response = await fetch(
    `${baseUrl}/api/public-article.php?slug=${encodeURIComponent(params.slug)}`,
  )

  const result = await response.json()

  if (response.status === 404) {
    throw notFound()
  }

  if (!response.ok || !result.success) {
    throw new Error(result.message || 'Unable to load article')
  }

  const article = mapArticle(result.article as ApiArticle)

  const [more, mostReadArticles] = await Promise.all([
  getRelatedArticles(article.section, article.id),
  getMostReadArticles(),
])

return { article, more, mostReadArticles }
},

  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.article.title} | DailyEcho360` },
          { name: 'description', content: loaderData.article.dek },
          { property: 'og:title', content: loaderData.article.title },
          { property: 'og:description', content: loaderData.article.dek },
          { property: 'og:type', content: 'article' },
        ]
      : [],
  }),

  component: ArticlePage,
})

function getYouTubeVideoId(value: string): string | null {
  try {
    const url = new URL(value)
    const host = url.hostname.replace(/^www\./, '')
    let id: string | null = null

    if (host === 'youtu.be') {
      id = url.pathname.split('/')[1]
    } else if (
      ['youtube.com', 'm.youtube.com', 'youtube-nocookie.com'].includes(host)
    ) {
      id =
        url.searchParams.get('v') ||
        url.pathname.match(/^\/(embed|shorts|live)\/([^/]+)/)?.[2] ||
        null
    }

    return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null
  } catch {
    return null
  }
}

function getSocialEmbedUrl(
  platform: 'x' | 'instagram',
  value: string,
): string | null {
  try {
    const url = new URL(value)
    const host = url.hostname.replace(/^www\./, '')

    if (platform === 'x') {
      if (!['x.com', 'twitter.com'].includes(host)) return null

      const id = url.pathname.match(/\/status\/(\d+)/)?.[1]
      return id
        ? `https://platform.twitter.com/embed/Tweet.html?id=${id}`
        : null
    }

    if (host !== 'instagram.com') return null

    const match = url.pathname.match(/^\/(p|reel|tv)\/([a-zA-Z0-9_-]+)/)

    return match
      ? `https://www.instagram.com/${match[1]}/${match[2]}/embed`
      : null
  } catch {
    return null
  }
}

function ReadingProgress() {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setProgress(max > 0 ? window.scrollY / max : 0)
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className="fixed inset-x-0 top-0 z-40 h-1" aria-hidden>
      <div
        className="h-full origin-left bg-breaking"
        style={{ transform: `scaleX(${progress})` }}
      />
    </div>
  )
}

function ShareBar({ title, url }: { title: string; url: string }) {
  const [copied, setCopied] = useState(false)

  return (
    <div className="flex gap-2">
      <Button
        variant="outline"
        size="icon-sm"
        className="rounded-full"
        aria-label="Share this article"
        onClick={() => {
          if (navigator.share) {
            void navigator
              .share({ title: document.title, url: window.location.href })
              .catch(() => {})
          }
        }}
      >
        <Share2 />
      </Button>

      <Button
        variant="outline"
        size="icon-sm"
        className="rounded-full"
        aria-label="Share by email"
        asChild
      >
        <a
          href={`mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}`}
        >
          <Mail />
        </a>
      </Button>

      <Button
        variant="outline"
        size="icon-sm"
        className="rounded-full"
        aria-label="Copy link"
        onClick={() => {
          void navigator.clipboard?.writeText(window.location.href)
          setCopied(true)
          setTimeout(() => setCopied(false), 1500)
        }}
      >
        {copied ? <Check /> : <Link2 />}
      </Button>
    </div>
  )
}

function ArticlePage() {
  const { article, more, mostReadArticles } = Route.useLoaderData()
  const author = getAuthor(article.authorId)
  const updated = article.updatedAt !== article.publishedAt

  return (
    <article className="mx-auto max-w-content px-4 pt-4 sm:px-6">
      <ReadingProgress />

      {/* Article heading */}
      <header className="text-left">
        <Link
          to="/section/$section"
          params={{ section: article.section }}
          className={`kicker inline-block hover:underline ${
            article.breaking ? 'text-breaking' : 'text-rose-700'
          }`}
        >
          {article.live
            ? '● Live'
            : article.breaking
              ? 'Breaking'
              : sectionName(article.section)}

          {article.live || article.breaking
            ? ` · ${sectionName(article.section)}`
            : ''}
        </Link>

        <h1 className="font-display animate-rise mt-1 text-2xl leading-[1.2] font-semibold tracking-tight text-balance sm:text-3xl lg:text-4xl">
          {article.title}
        </h1>

        {article.dek && (
          <p className="mt-1 max-w-3xl text-lg leading-snug text-muted-foreground sm:text-xl">
            {article.dek}
          </p>
        )}
      </header>

      {/* Featured image */}
      <div className="mt-2 grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <figure className="mt-1 w-full">
        <StoryImage
          article={article}
          width={1400}
          ratio="aspect-[16/9]"
          eager
        />

        {article.imageCaption && (
          <figcaption className="font-ui mt-2 text-xs text-muted-foreground">
            {article.imageCaption}
          </figcaption>
        )}
      </figure>
      <aside className="min-w-0">
    {/* Google Ad space — add later */}
  </aside>
</div>

      {/* Main article layout */}
      <div className="mt-1 grid gap-8 py-2 lg:grid-cols-[minmax(0,1fr)_20rem]">

        {/* Main article column */}
        <div className="min-w-0 w-full">

          {/* Author and sharing */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-y py-4">
            <div className="flex items-center gap-3">
              <span className="font-ui flex size-10 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                {author.initials}
              </span>

              <div className="font-ui text-sm">
                <p className="font-semibold">{author.name}</p>

                <p className="text-xs text-muted-foreground">
                  {author.role} ·{' '}
                  <time dateTime={article.publishedAt}>
                    {formatDate(article.publishedAt, true)}
                  </time>
                  {updated && <> · Updated {timeAgo(article.updatedAt)}</>} ·{' '}
                  {readingMinutes(article)} min read
                </p>
              </div>
            </div>

            <ShareBar
              title={article.title}
              url={`https://themeridianpost.co/news/${article.slug}`}
            />
          </div>

          {/* Article body */}
          <div className="prose-news mt-6 !mx-0 !max-w-none text-left">
            
            {article.body.map((block, i) => {
              if (block.type === 'rich') {
                  const safeHtml = DOMPurify.sanitize(block.html, {
                    USE_PROFILES: { html: true },
                  })

                  return (
                    <div
                      key={i}
                      dangerouslySetInnerHTML={{ __html: safeHtml }}
                    />
                  )
                }

              if (block.type === 'quote') {
                return (
                  <blockquote key={i}>
                    “{block.text}”

                    {block.cite && (
                      <footer className="font-ui mt-2 text-sm font-normal not-italic text-muted-foreground">
                        — {block.cite}
                      </footer>
                    )}
                  </blockquote>
                )
              }

              if (block.type === 'image') {
                return (
                  <figure key={i} className="my-8">
                    <img
                      src={imageUrl(block.file, 1200)}
                      alt={block.alt || ''}
                      className="w-full rounded-sm object-cover"
                      loading="lazy"
                    />

                    {block.caption && (
                      <figcaption className="mt-2 text-sm text-muted-foreground">
                        {block.caption}
                      </figcaption>
                    )}
                  </figure>
                )
              }

              if (block.type === 'video') {
                const videoId = getYouTubeVideoId(block.url)

                return (
                  <div key={i} className="my-8">
                    {videoId ? (
                      <div className="relative aspect-video overflow-hidden rounded-sm">
                        <iframe
                          src={`https://www.youtube-nocookie.com/embed/${videoId}`}
                          title="YouTube video"
                          className="absolute inset-0 size-full"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          allowFullScreen
                          loading="lazy"
                        />
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        Video URL is invalid or unavailable.
                      </p>
                    )}
                  </div>
                )
              }

              if (block.type === 'social') {
                const embedUrl = getSocialEmbedUrl(block.platform, block.url)

                return (
                  <div key={i} className="my-8 flex justify-center">
                    {embedUrl ? (
                      <iframe
                        src={embedUrl}
                        title={block.platform === 'x' ? 'X post' : 'Instagram post'}
                        className="w-full max-w-[550px] rounded-sm border"
                        height={block.platform === 'x' ? 600 : 650}
                        loading="lazy"
                        allowFullScreen
                      />
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        Social media URL is invalid or unavailable.
                      </p>
                    )}
                  </div>
                )
              }

              if (block.type === 'ad') {
                return (
                  <div
                    key={i}
                    className="my-8 flex min-h-[250px] items-center justify-center border-y border-border py-6"
                  >
                    <div className="text-center">
                      <span className="text-xs uppercase tracking-widest text-muted-foreground">
                        Advertisement
                      </span>
                      <p className="mt-2 text-sm text-muted-foreground">
                        Ad placement: {block.slotId || 'Not configured'}
                      </p>
                    </div>
                  </div>
                )
              }

              if (block.type === 'p') {
                return <p key={i}>{block.text}</p>
              }

              return null
            })}

          </div>

          {/* Tags */}
          <div className="font-ui mt-8 flex flex-wrap gap-2">
            {article.tags.map((t) => (
              <Link
                key={t}
                to="/search"
                search={{ q: t }}
                className="border px-3 py-1 text-xs font-semibold hover:border-foreground"
              >
                {t}
              </Link>
            ))}
          </div>
        </div>

        {/* Most read sidebar */}
        <aside className="hidden lg:block">
          <div className="sticky top-6">
            <SectionHeading>Most read</SectionHeading>

            <ol className="space-y-4">
              {mostReadArticles
                .filter((a) => a.id !== article.id)
                .slice(0, 4)
                .map((a, i) => (
                  <li key={a.id} className="flex gap-3">
                    <span className="font-display text-2xl leading-none font-extrabold text-breaking">
                      {i + 1}
                    </span>

                    <Link
                      to="/news/$slug"
                      params={{ slug: a.slug }}
                      className="font-display text-base leading-snug font-semibold hover:underline"
                    >
                      {a.title}
                    </Link>
                  </li>
                ))}
            </ol>
          </div>
        </aside>
      </div>

      {/* Related articles */}
      {more.length > 0 && (
        <section className="mt-12 w-full">
          <SectionHeading>Related coverage</SectionHeading>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {more.map((a) => (
              <StoryCard key={a.id} article={a} />
            ))}
          </div>
        </section>
      )}
    </article>
  )
}
