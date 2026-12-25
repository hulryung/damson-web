import { markdown, pages } from '../../lib/site'

export const dynamic = 'force-static'

export function GET() {
  const text = pages('en').map(p => `<!-- ${p.url} -->\n\n${markdown(p)}`).join('\n\n---\n\n')
  return new Response(`${text}\n`, { headers: { 'content-type': 'text/plain; charset=utf-8' } })
}
