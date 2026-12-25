import { SITE, pages, pageUrl } from '../lib/site'

export const dynamic = 'force-static'

export default function sitemap() {
  return ['en', 'ko'].flatMap(lang => pages(lang).map(({ route, url, title, description }) => ({
    url,
    videos: route === 'effects-tour' ? [{
      title, description,
      thumbnail_loc: SITE + '/media/effects-tour.jpg',
      content_loc: SITE + '/media/effects-tour.mp4',
      duration: 14,
      publication_date: '2026-12-25'
    }] : undefined,
    alternates: { languages: { en: pageUrl('en', route), ko: pageUrl('ko', route), 'x-default': pageUrl('en', route) } }
  })))
}
