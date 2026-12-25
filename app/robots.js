import { SITE } from '../lib/site'

export const dynamic = 'force-static'

// Everything is public documentation, so search engines and AI assistants may all read it.
export default function robots() {
  return { rules: { userAgent: '*', allow: '/' }, sitemap: `${SITE}/sitemap.xml` }
}
