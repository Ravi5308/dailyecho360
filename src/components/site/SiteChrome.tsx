import { useEffect, useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { Menu, Search, X } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { sections, type StaticPage } from '@/data/fixtures'
import { loadPublicPages } from '@/lib/public-pages-store'
import { NOW } from '@/lib/news'
import { getBreakingArticles } from '@/lib/cms-store'

const edition = new Intl.DateTimeFormat('en-GB', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
}).format(NOW)

export function BreakingTicker() {
  const [items, setItems] = useState<
    Awaited<ReturnType<typeof getBreakingArticles>>
  >([])

  useEffect(() => {
    let active = true

    getBreakingArticles()
      .then((articles) => {
        if (active) {
          setItems(articles)
        }
      })
      .catch((error) => {
        console.error('Unable to load breaking articles:', error)
      })

    return () => {
      active = false
    }
  }, [])

  if (!items.length) return null

  const loop = [...items, ...items]

  return (
    <div className="bg-breaking text-breaking-foreground">
      <div className="mx-auto flex max-w-content items-stretch px-4 sm:px-6">
        <span className="kicker flex shrink-0 items-center gap-2 border-r border-white/30 py-2 pr-4">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-white/80 motion-reduce:animate-none" />
            <span className="relative inline-flex size-2 rounded-full bg-white" />
          </span>
          Breaking
        </span>

        <div className="relative flex-1 overflow-hidden">
          <div className="animate-ticker flex w-max items-center gap-6 py-2 pl-4">
            {loop.map((a, i) => (
              <Link
                key={`${a.id}-${i}`}
                to="/news/$slug"
                params={{ slug: a.slug }}
                className="border-r border-white/75 pr-6 font-mono text-sm font-semibold whitespace-nowrap hover:underline"
                aria-hidden={i >= items.length}
                tabIndex={i >= items.length ? -1 : undefined}
              >
                {a.title}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function SearchBox({ onDone }: { onDone?: () => void }) {
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault()
        void navigate({ to: '/search', search: { q } })
        onDone?.()
      }}
      className="flex items-center gap-2 border-b border-foreground"
    >
      <Search className="size-4 text-muted-foreground" aria-hidden />
      <input
        autoFocus
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search DailyEcho360"
        aria-label="Search articles"
        className="font-ui w-full bg-transparent py-2 text-sm outline-none"
      />
    </form>
  )
}

export function SiteHeader() {
  const [searchOpen, setSearchOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [categories, setCategories] = useState<
  { id: number; name: string; slug: string }[]
>([])

useEffect(() => {
  fetch('/api/categories.php')
    .then((response) => response.json())
    .then((result) => {
      if (result.success) {
        setCategories(result.categories)
      }
    })
    .catch((error) => {
      console.error('Unable to load navigation categories:', error)
    })
}, [])
  return (
    <header className="bg-background">
      <BreakingTicker />
      <div className="mx-auto max-w-content px-4 sm:px-6">
        <div className="font-ui flex items-center justify-between border-b py-2 text-xs text-muted-foreground">
          <span className="hidden sm:inline">{edition}</span>
          <span className="sm:hidden">
            {edition.split(' ').slice(1).join(' ')}
          </span>
          {/* <div className="flex items-center gap-4">
            <span className="hidden md:inline">International edition</span>
            <Link
              to="/admin"
              className="font-semibold text-foreground hover:underline"
            >
              Newsroom
            </Link>
          </div> */}
        </div>

        <div className="flex items-center justify-between py-1 md:py-1">
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden"
                aria-label="Open sections menu"
              >
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-80">
              <SheetHeader>
                <SheetTitle className="font-display text-1xl">
                  DailyEcho360
                </SheetTitle>
                <SheetDescription>Browse every section</SheetDescription>
              </SheetHeader>
              <div className="px-4">
                <SearchBox onDone={() => setMenuOpen(false)} />
              </div>
              <nav className="flex flex-col px-4 pt-2">
                <Link
                  to="/"
                  onClick={() => setMenuOpen(false)}
                  className="font-ui border-b py-3 text-sm font-semibold"
                >
                  Home
                </Link>
                
                {categories.map((s) => (
                  <Link
                    key={s.slug}
                    to="/section/$section"
                    params={{ section: s.slug }}
                    onClick={() => setMenuOpen(false)}
                    className="font-ui border-b py-3 text-sm font-semibold"
                    activeProps={{ className: 'text-breaking' }}
                  >
                    {s.name}
                  </Link>
                ))}
              </nav>
            </SheetContent>
          </Sheet>

          <div className="hidden w-40 md:block" />

          <Link to="/" className="flex items-center gap-3 text-left" aria-label="DailyEcho360 home">
            <img src="/img/logo.png" alt="DailyEcho360" className="h-12 w-12 shrink-0 object-contain sm:h-14 sm:w-14"
            />

            <span className="flex flex-col">
              <span className="font-display whitespace-nowrap text-xl leading-tight tracking-tight sm:text-4xl md:text-5xl">
                DailyEcho360
                {/* <span className="ml-1 font-mono text-sm tracking-normal sm:text-base md:text-lg">
                  .co
                </span> */}
              </span>

              <span className="kicker mt-0 hidden text-muted-foreground md:block">
                Independent reporting, without the noise
              </span>
            </span>
          </Link>
                    
          <div className="relative flex w-40 justify-end">
            {searchOpen && (
              <div className="absolute right-10 top-1/2 z-50 w-64 -translate-y-1/2 animate-rise">
                <SearchBox onDone={() => setSearchOpen(false)} />
              </div>
            )}

            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSearchOpen((o) => !o)}
              aria-label={searchOpen ? 'Close search' : 'Open search'}
              aria-expanded={searchOpen}
            >
              {searchOpen ? <X /> : <Search />}
            </Button>
          </div>
        </div>


        <nav
          aria-label="Sections"
          className="rule-double hidden border-b md:block"
        >
          <ul className="flex items-center gap-6 overflow-x-auto whitespace-nowrap py-0 font-mono text-[11px] uppercase tracking-[0.16em] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ">
            <li>
              <Link
                to="/"
                className="block whitespace-nowrap border-b-2 border-transparent py-3 font-mono text-[12px] font-medium uppercase tracking-[0.14em] transition-colors hover:border-primary hover:text-breaking"
                activeOptions={{ exact: true }}
                activeProps={{ className: 'border-breaking text-breaking' }}
              >
                Home
              </Link>
            </li>
            {categories.map((s) => (
              <li key={s.slug}>
                <Link
                  to="/section/$section"
                  params={{ section: s.slug }}
                  className="block whitespace-nowrap border-b-2 border-transparent py-3 font-mono text-[12px] font-medium uppercase tracking-[0.14em] transition-colors hover:border-primary hover:text-breaking"
                  activeProps={{ className: 'border-breaking text-breaking' }}
                >
                  {s.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="rule-double md:hidden" />
      </div>
    </header>
  )
}


export function SiteFooter() {
  const [footerPages, setFooterPages] = useState<StaticPage[]>([])

  useEffect(() => {
    let active = true

    loadPublicPages()
      .then((result) => {
        if (active) {
          setFooterPages(result.filter((page) => page.inFooter))
        }
      })
      .catch((error) => {
        console.error('Unable to load footer pages:', error)
      })

    return () => {
      active = false
    }
  }, [])

  return (
    <footer className="mt-20 bg-primary text-primary-foreground font-normal">
      <div className="mx-auto max-w-content px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[2fr_1fr_1fr_1fr]">
          <div>
            <p className="font-display text-3xl font-extrabold">
              DailyEcho360
            </p>
            <p className="mt-3 max-w-sm text-sm leading-7 text-primary-foreground/70">
              Independent, reader-funded reporting from correspondents in more
              than forty countries.
            </p>
          </div>

          <div>
            <p className="kicker mb-3 text-primary-foreground/60">News</p>
            <ul className="mt-3 space-y-2 max-w-sm text-sm text-primary-foreground/70">
              {sections.slice(0, 5).map((s) => (
                <li key={s.slug}>
                  <Link
                    to="/section/$section"
                    params={{ section: s.slug }}
                    className="hover:underline"
                  >
                    {s.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="kicker mb-3 text-primary-foreground/60">More</p>
            <ul className="mt-3 space-y-2 max-w-sm text-sm text-primary-foreground/70">
              {sections.slice(5).map((s) => (
                <li key={s.slug}>
                  <Link
                    to="/section/$section"
                    params={{ section: s.slug }}
                    className="hover:underline"
                  >
                    {s.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="kicker mb-3 text-primary-foreground/60">
              DailyEcho360
            </p>
            <ul className="mt-3 space-y-2 max-w-sm text-sm text-primary-foreground/70">
              {footerPages.map((p) => (
                <li key={p.id}>
                  <a
                    href={`/${p.slug}`}
                    className="hover:underline"
                  >
                    {p.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="font-ui mt-12 flex flex-col justify-between gap-2 border-t border-primary-foreground/20 pt-6 text-xs font-normal text-primary-foreground/60 sm:flex-row">
          <span>
            © {NOW.getUTCFullYear()} DailyEcho360. All rights reserved.
          </span>
          <span>
            All stories on this preview are illustrative sample content.
          </span>
        </div>
      </div>
    </footer>
  )
}
