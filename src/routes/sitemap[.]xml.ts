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

          // Fetch all published articles
          const articlesResponse = await fetch(
            `${apiUrl}/api/public-articles.php`,
            {
              headers: {
                Accept: 'application/json',
              },
            },
          )

          if (!articlesResponse.ok) {
            throw new Error('Unable to fetch published articles')
          }

          const articlesResult = await articlesResponse.json()

          if (
            !articlesResult.success ||
            !Array.isArray(articlesResult.articles)
          ) {
            throw new Error('Invalid articles API response')
          }

          // Fetch all categories
          const categoriesResponse = await fetch(
            `${apiUrl}/api/categories.php`,
            {
              headers: {
                Accept: 'application/json',
              },
            },
          )

          if (!categoriesResponse.ok) {
            throw new Error('Unable to fetch categories')
          }

          const categoriesResult = await categoriesResponse.json()

          if (
            !categoriesResult.success ||
            !Array.isArray(categoriesResult.categories)
          ) {
            throw new Error('Invalid categories API response')
          }

          // Build category URLs
          const categoryUrls = categoriesResult.categories.map(
            (category: { slug: string }) => ({
              loc: `${SITE_URL}/section/${encodeURIComponent(category.slug)}`,
            }),
          )

          // Build homepage, category and article URLs
          const urls = [
            {
              loc: `${SITE_URL}/`,
              lastmod: new Date().toISOString(),
            },

            ...categoryUrls,

            ...articlesResult.articles.map((article: {
              slug: string
              updated_at?: string
              published_at?: string
            }) => ({
              loc: `${SITE_URL}/news/${encodeURIComponent(article.slug)}`,
              lastmod: article.updated_at || article.published_at,
            })),
          ]

          // Generate XML sitemap
          const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `  <url>
    <loc>${url.loc}</loc>
    ${url.lastmod ? `<lastmod>${new Date(url.lastmod).toISOString()}</lastmod>` : ''}
  </url>`).join('\n')}
</urlset>`

          return new Response(xml, {
            headers: {
              'Content-Type': 'application/xml; charset=utf-8',
              'Cache-Control': 'public, max-age=3600',
            },
          })
        } catch (error) {
          console.error('Sitemap generation failed:', error)

          return new Response('Unable to generate sitemap', {
            status: 500,
            headers: {
              'Content-Type': 'text/plain; charset=utf-8',
            },
          })
        }
      },
    },
  },
})
