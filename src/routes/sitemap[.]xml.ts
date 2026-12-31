
import { createFileRoute } from '@tanstack/react-router'

const SITE_URL = 'https://dailyecho360.com'

export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: async () => {
        try {
          const apiUrl = process.env.PHP_API_URL

          if (!apiUrl) {
            throw new Error('PHP_API_URL is not configured')
          }

          // Fetch published articles
          const articlesResponse = await fetch(
            `${apiUrl}/api/public-articles.php`,
            {
              headers: {
                Accept: 'application/json',
              },
            },
          )

          if (!articlesResponse.ok) {
            const errorText = await articlesResponse.text()
            throw new Error(
              `Articles API failed: HTTP ${articlesResponse.status}. ${errorText}`,
            )
          }

          const articlesResult = await articlesResponse.json()

          if (
            !articlesResult.success ||
            !Array.isArray(articlesResult.articles)
          ) {
            throw new Error(
              `Invalid articles API response: ${JSON.stringify(articlesResult)}`,
            )
          }

          // Fetch categories
          const categoriesResponse = await fetch(
            `${apiUrl}/api/categories.php`,
            {
              headers: {
                Accept: 'application/json',
              },
            },
          )

          if (!categoriesResponse.ok) {
            const errorText = await categoriesResponse.text()
            throw new Error(
              `Categories API failed: HTTP ${categoriesResponse.status}. ${errorText}`,
            )
          }

          const categoriesResult = await categoriesResponse.json()

          if (
            !categoriesResult.success ||
            !Array.isArray(categoriesResult.categories)
          ) {
            throw new Error(
              `Invalid categories API response: ${JSON.stringify(categoriesResult)}`,
            )
          }

          // Build sitemap URLs
          const urls = [
            {
              loc: `${SITE_URL}/`,
              lastmod: new Date().toISOString(),
            },

            ...categoriesResult.categories.map(
              (category: { slug: string }) => ({
                loc: `${SITE_URL}/section/${encodeURIComponent(category.slug)}`,
              }),
            ),

            ...articlesResult.articles.map(
              (article: {
                slug: string
                updated_at?: string
                published_at?: string
              }) => ({
                loc: `${SITE_URL}/news/${encodeURIComponent(article.slug)}`,
                lastmod: article.updated_at || article.published_at,
              }),
            ),
          ]

          // Generate XML
          const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => {
  let lastmod = ''

  if (url.lastmod) {
    const date = new Date(url.lastmod)

    if (!Number.isNaN(date.getTime())) {
      lastmod = `    <lastmod>${date.toISOString()}</lastmod>`
    }
  }

  return `  <url>
    <loc>${url.loc}</loc>
${lastmod}
  </url>`
}).join('\n')}
</urlset>`

          return new Response(xml, {
            headers: {
              'Content-Type': 'application/xml; charset=utf-8',
              'Cache-Control': 'public, max-age=3600',
            },
          })
        } catch (error) {
          console.error('Sitemap generation failed:', error)

          return new Response(
            error instanceof Error ? error.message : 'Unknown sitemap error',
            {
              status: 500,
              headers: {
                'Content-Type': 'text/plain; charset=utf-8',
              },
            },
          )
        }
      },
    },
  },
})
