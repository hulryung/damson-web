import { SITE, films, pages, pageUrl } from '../lib/site'

export const dynamic = 'force-static'

export default function sitemap() {
  return ['en', 'ko'].flatMap(lang => pages(lang).map(({ route, url, title, description }) => ({
    url,
    videos: films[route] ? [{
      title, description,
      thumbnail_loc: SITE + `/media/${films[route].file}.jpg`,
      content_loc: SITE + `/media/${films[route].file}.mp4`,
      duration: Math.round(films[route].seconds),
      publication_date: films[route].date
    }] : undefined,
    alternates: { languages: { en: pageUrl('en', route), ko: pageUrl('ko', route), 'x-default': pageUrl('en', route) } }
  })))
}
