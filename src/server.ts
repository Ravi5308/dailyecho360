import handler, { createServerEntry } from '@tanstack/react-start/server-entry'

const phpApiUrl = (process.env.PHP_API_URL || 'http://localhost:8000').replace(/\/+$/, '')

export default createServerEntry({
  async fetch(request, opts) {
    const requestUrl = new URL(request.url)

    if (requestUrl.pathname === '/api' || requestUrl.pathname.startsWith('/api/')) {
      const apiPath = requestUrl.pathname.replace(/^\/api/, '')
      const targetUrl = `${phpApiUrl}${apiPath}${requestUrl.search}`

      try {
        const headers = new Headers(request.headers)

        headers.delete('host')
        headers.delete('connection')
        headers.delete('content-length')

        const method = request.method.toUpperCase()
        const body =
          method === 'GET' || method === 'HEAD'
            ? undefined
            : await request.arrayBuffer()

        const response = await fetch(targetUrl, {
          method,
          headers,
          body,
          redirect: 'manual',
        })

        const responseHeaders = new Headers(response.headers)

        responseHeaders.delete('content-encoding')
        responseHeaders.delete('content-length')
        responseHeaders.delete('transfer-encoding')

        return new Response(response.body, {
          status: response.status,
          statusText: response.statusText,
          headers: responseHeaders,
        })
      } catch (error) {
        console.error('PHP API proxy error:', error)

        return Response.json(
          { success: false, message: 'PHP API service unavailable' },
          { status: 502 },
        )
      }
    }

    return handler.fetch(request, opts)
  },
})
