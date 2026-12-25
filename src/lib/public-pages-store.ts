import type { StaticPage } from '@/data/fixtures'

const API_URL = '/api/public-pages.php'

async function publicPagesRequest(url: string) {
  const baseUrl =
    typeof window !== 'undefined'
      ? window.location.origin
      : process.env.VITE_APP_URL || 'http://localhost:3000'

  const response = await fetch(new URL(url, baseUrl).toString())

  const result = await response.json()

  if (!response.ok || result.success === false) {
    throw new Error(result.message || 'Unable to load pages')
  }

  return result
}

export async function loadPublicPages(): Promise<StaticPage[]> {
  const result = await publicPagesRequest(API_URL)
  return result.pages as StaticPage[]
}

export async function loadPublicPage(slug: string): Promise<StaticPage> {
  const params = new URLSearchParams({ slug })
  const result = await publicPagesRequest(
    `${API_URL}?${params.toString()}`,
  )

  return result.page as StaticPage
}
