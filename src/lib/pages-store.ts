
import type { StaticPage } from '@/data/fixtures'

const API_URL = '/api/pages.php'

async function pagesRequest<T>(
  method: string,
  body?: unknown,
): Promise<T> {
  const response = await fetch(API_URL, {
    method,
    credentials: 'include',
    headers: body
      ? { 'Content-Type': 'application/json' }
      : undefined,
    body: body ? JSON.stringify(body) : undefined,
  })

  const result = await response.json()

  if (!response.ok || result.success === false) {
    throw new Error(result.message || 'Pages API request failed')
  }

  return result as T
}

export async function loadPages(): Promise<StaticPage[]> {
  const result = await pagesRequest<{
    success: boolean
    pages: StaticPage[]
  }>('GET')

  return result.pages
}

export async function createPage(
  page: Omit<StaticPage, 'id' | 'updatedAt'>,
): Promise<StaticPage> {
  const result = await pagesRequest<{
    success: boolean
    page: StaticPage
  }>('POST', page)

  return result.page
}

export async function updatePage(
  page: StaticPage,
): Promise<StaticPage> {
  const result = await pagesRequest<{
    success: boolean
    page: StaticPage
  }>('PUT', page)

  return result.page
}
