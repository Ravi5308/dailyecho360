import { useSyncExternalStore } from 'react'

import {
  articles as seedArticles,
  authors as seedAuthors,
  type Article,
  type MediaAsset,
  type Author,
} from '@/data/fixtures'
export type CmsCategory = {
  id: number
  name: string
  slug: string
  description: string | null
}
type State = {
  articles: Article[]
  media: MediaAsset[]
  categories: CmsCategory[]
  authors: Author[]
  loading: boolean
  error: string | null
}

let state: State = {
  articles: seedArticles,
  media: [],
  categories: [],
  loading: false,
  error: null,
  authors: seedAuthors,
}

const listeners = new Set<() => void>()

function set(next: Partial<State>) {
  state = { ...state, ...next }
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useCms(): State {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => state,
  )
}

export type ApiArticle = {
  id: string | number
  slug: string
  title: string
  excerpt: string | null
  content: string
  category_slug: string | null
  category_name?: string | null
  author: string | null
  featured_image: string | null
  image_caption: string | null
  status: Article['status']
  published_at: string | null
  updated_at: string
  breaking: number
  featured: number
  live: number
  tags: string | string[] | null
  views: number
}

function parseJson<T>(value: unknown, fallback: T): T {
  if (typeof value !== 'string') return fallback

  try {
    return JSON.parse(value) as T
  } catch {
    return fallback
  }
}

export function mapArticle(row: ApiArticle): Article {
  const body = parseJson<Article['body']>(row.content, [])

  const tags = Array.isArray(row.tags)
    ? row.tags
    : parseJson<string[]>(row.tags, [])

  return {
    id: String(row.id),
    slug: row.slug,
    title: row.title,
    dek: row.excerpt ?? '',
    section: row.category_slug ?? 'world',
    authorId: row.author ?? '',
    image: row.featured_image ?? '',
    imageCaption: row.image_caption ?? '',
    status: row.status,
    publishedAt: row.published_at ?? '',
    updatedAt: row.updated_at,
    breaking: Boolean(Number(row.breaking)),
    featured: Boolean(Number(row.featured)),
    live: Boolean(Number(row.live)),
    tags,
    views: Number(row.views ?? 0),
    body,
  }
}

function toApiArticle(article: Article) {
  return {
    id: article.id,
    title: article.title,
    slug: article.slug,
    excerpt: article.dek,
    content: JSON.stringify(article.body),
    category_slug: article.section,
    author: article.authorId,
    featured_image: article.image,
    image_caption: article.imageCaption,
    status: article.status,
    published_at: article.publishedAt || null,
    breaking: article.breaking ?? false,
    featured: article.featured ?? false,
    live: article.live ?? false,
    tags: article.tags,
    views: article.views,
  }
}

async function apiRequest<T>(
  method: string,
  body?: unknown,
): Promise<T> {
  const response = await fetch('/api/articles.php', {
    method,
    credentials: 'include',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  })

  const result = await response.json()

  if (!response.ok || result.success === false) {
    throw new Error(result.message || 'API request failed')
  }

  return result as T
}

let loadPromise: Promise<void> | null = null

export async function loadArticles(force = false): Promise<void> {
  if (loadPromise && !force) return loadPromise

  set({ loading: true, error: null })

  loadPromise = (async () => {
    try {
      const result = await apiRequest<{
        success: boolean
        articles: ApiArticle[]
      }>('GET')

      set({
        articles: result.articles.map(mapArticle),
        loading: false,
        error: null,
      })
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to load articles'

      set({ loading: false, error: message })
      throw error
    } finally {
      loadPromise = null
    }
  })()

  return loadPromise
}
export async function loadCategories(): Promise<void> {
  const response = await fetch('/api/categories.php', {
    method: 'GET',
    credentials: 'include',
  })

  const result = await response.json()

  if (!response.ok || result.success === false) {
    throw new Error(result.message || 'Unable to load categories')
  }

  set({
    categories: result.categories as CmsCategory[],
  })
}
type ApiMedia = {
  id: string
  file: string
  alt: string
  credit: string
  width: number
  height: number
  sizeKb: number
  uploadedAt: string
  usedIn: number
}

export async function loadMedia(): Promise<void> {
  const result = await fetch('/api/media.php', {
    method: 'GET',
    credentials: 'include',
  })

  const data = await result.json()

  if (!result.ok || data.success === false) {
    throw new Error(data.message || 'Unable to load media')
  }

  set({
    media: data.media as ApiMedia[],
  })
}

export async function uploadMedia(file: File): Promise<MediaAsset> {
  const formData = new FormData()
  formData.append('image', file)

  const response = await fetch('/api/upload.php', {
    method: 'POST',
    credentials: 'include',
    body: formData,
  })

  const result = await response.json()

  if (!response.ok || result.success === false) {
    throw new Error(result.message || 'Image upload failed')
  }

  const image = result.image

  const asset: MediaAsset = {
    id: String(image.id),
    file: image.url,
    alt: file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '),
    credit: 'DailyEcho360',
    width: 0,
    height: 0,
    sizeKb: Math.round(file.size / 1024),
    uploadedAt: new Date().toISOString(),
    usedIn: 0,
  }

  set({
    media: [asset, ...state.media.filter((item) => item.id !== asset.id)],
  })

  return asset
}

export const cms = {
  async saveArticle(article: Article): Promise<Article> {
  const exists = state.articles.some((a) => a.id === article.id)
  let savedArticle = article

  const payload = toApiArticle(article)

  if (exists) {
    await apiRequest('PUT', payload)
  } else {
    const result = await apiRequest<{ id: string }>('POST', payload)
    savedArticle = { ...article, id: String(result.id) }
  }

  set({
    articles: exists
      ? state.articles.map((a) =>
          a.id === savedArticle.id ? savedArticle : a,
        )
      : [savedArticle, ...state.articles],
    error: null,
  })

  return savedArticle
},
  

  async deleteArticle(id: string): Promise<void> {
    await apiRequest('DELETE', { id })

    set({
      articles: state.articles.filter((article) => article.id !== id),
      error: null,
    })
  },

  
  async addMedia(file: File): Promise<MediaAsset> {
    return uploadMedia(file)
  },

  
  async updateMedia(asset: MediaAsset): Promise<void> {
    const response = await fetch('/api/update-media.php', {
      method: 'PUT',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        id: asset.id,
        alt: asset.alt,
        credit: asset.credit,
      }),
    })

    const result = await response.json()

    if (!response.ok || result.success === false) {
      throw new Error(result.message || 'Unable to update image details')
    }

    set({
      media: state.media.map((media) =>
        media.id === asset.id ? asset : media,
      ),
    })
  },


 

async deleteMedia(id: string): Promise<void> {
  

  const response = await fetch('/api/delete-media.php', {
    method: 'DELETE',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ id }),
  })

  const responseText = await response.text()
  const result = JSON.parse(responseText)

  if (!response.ok || result.success === false) {
    throw new Error(result.message || 'Unable to delete image')
  }

  set({
    media: state.media.filter((media) => media.id !== id),
  })
},



}


export async function getRelatedArticles(
  section: string,
  currentArticleId: string,
): Promise<Article[]> {
  const baseUrl =
    typeof window === 'undefined'
      ? process.env.VITE_APP_URL || 'http://localhost:3000'
      : window.location.origin

  const response = await fetch(
    `${baseUrl}/api/public-articles.php`,
    { cache: 'no-store' },
  )

  const result = (await response.json()) as {
    success: boolean
    articles: ApiArticle[]
    message?: string
  }

  if (!response.ok || !result.success) {
    throw new Error(result.message || 'Unable to load related articles')
  }

  return result.articles
    .map(mapArticle)
    .filter(
      (article) =>
        article.section === section &&
        article.id !== currentArticleId &&
        article.status === 'published',
    )
}


export async function getBreakingArticles(): Promise<Article[]> {
  const baseUrl =
    typeof window === 'undefined'
      ? process.env.VITE_APP_URL || 'http://localhost:3000'
      : window.location.origin

  const response = await fetch(
    `${baseUrl}/api/public-articles.php`,
    { cache: 'no-store' },
  )

  const result = (await response.json()) as {
    success: boolean
    articles: ApiArticle[]
    message?: string
  }

  if (!response.ok || !result.success) {
    throw new Error(result.message || 'Unable to load breaking articles')
  }

  return result.articles
    .map(mapArticle)
    .filter(
      (article) =>
        article.status === 'published' && article.breaking,
    )
    .slice(0, 5)
}

export async function getMostReadArticles(): Promise<Article[]> {
  const baseUrl =
    typeof window === 'undefined'
      ? process.env.VITE_APP_URL || 'http://localhost:3000'
      : window.location.origin

  const response = await fetch(
    `${baseUrl}/api/public-articles.php`,
    { cache: 'no-store' },
  )

  const result = (await response.json()) as {
    success: boolean
    articles: ApiArticle[]
    message?: string
  }

  if (!response.ok || !result.success) {
    throw new Error(result.message || 'Unable to load most-read articles')
  }

  return result.articles
    .map(mapArticle)
    .filter((article) => article.status === 'published')
    .sort((a, b) => b.views - a.views)
    .slice(0, 5)
}


export async function loadAuthors(): Promise<void> {
  try {
    const response = await fetch('/api/authors.php', {
      method: 'GET',
      credentials: 'include',
    })

    const result = await response.json()

    if (!response.ok || !result.success) {
      throw new Error(result.message || 'Unable to load authors')
    }

    set({
      authors: result.authors,
    })
  } catch (error) {
    console.error('Unable to load authors:', error)
    throw error
  }
}

export function getAuthor(id: string): Author {
  return (
    state.authors.find((author) => author.id === id) ?? {
      id: 'a10',
      name: 'DailyEcho360 Correspondent',
      role: 'DailyEcho360 Correspondent',
      initials: 'MC',
    }
  )
}
