import { pages, pageUrl } from '../lib/site'

export const dynamic = 'force-static'

export default function sitemap() {
  return ['en', 'ko'].flatMap(lang => pages(lang).map(({ route, url }) => ({
    url,
    alternates: { languages: { en: pageUrl('en', route), ko: pageUrl('ko', route), 'x-default': pageUrl('en', route) } }
  })))
}
