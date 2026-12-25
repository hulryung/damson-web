import { documentText, markdownPath, pages } from '../../../lib/site'

export const dynamic = 'force-static'
export const dynamicParams = false

export function generateStaticParams() {
  return ['en', 'ko'].flatMap(lang => pages(lang).map(({ route }) => ({
    slug: markdownPath(lang, route).split('/').slice(2)
  })))
}

export async function GET(request, { params }) {
  const { slug } = await params
  const lang = slug[0]
  if (!['en', 'ko'].includes(lang)) return new Response(null, { status: 404 })
  const page = pages(lang).find(p => markdownPath(lang, p.route) === '/markdown/' + slug.join('/'))
  if (!page) return new Response(null, { status: 404 })
  return new Response(documentText(page), { headers: {
    'Content-Type': 'text/markdown; charset=utf-8',
    'Content-Language': lang,
    Link: `<${page.url}>; rel="canonical"`
  } })
}
