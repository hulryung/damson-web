import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

export const SITE = 'https://damson.app'
const CONTENT = join(process.cwd(), 'content')

/** Every page of one language, read from the MDX sources at build time. */
export function pages(lang) {
  const root = join(CONTENT, lang)
  return readdirSync(root, { recursive: true })
    .map(String)
    .filter(file => file.endsWith('.mdx'))
    .map(file => {
      const route = file.replace(/\\/g, '/').replace(/\.mdx$/, '').replace(/(^|\/)index$/, '')
      const source = readFileSync(join(root, file), 'utf8')
      const [, front = '', body = ''] = source.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/) || []
      const field = name => front.match(new RegExp(`^${name}: *(.*)$`, 'm'))?.[1].trim().replace(/^(['"])(.*)\1$/, '$2')
      return { route, url: pageUrl(lang, route), title: field('title'), description: field('description'), body }
    })
    .sort((a, b) => a.route.localeCompare(b.route))
}

export const pageUrl = (lang, route) => `${SITE}/${lang}${route ? `/${route}` : ''}`

/** MDX to plain Markdown: drop imports and layout tags, keep the words and links. */
export function markdown({ body }) {
  return body
    .split(/(```[\s\S]*?```)/)
    .map((part, i) => i % 2 ? part : part
      .replace(/^import .*$/gm, '')
      .replace(/<a className="tour-link" href="([^"]+)">[\s\S]*?<h3>([^<]+)<\/h3><p>([^<]+)<\/p><\/div>\s*<\/a>/g, '[$2]($1) — $3')
      .replace(/<video [^>]+aria-label="([^"]+)"><source src="([^"]+)"[^>]*><\/video>/g, '[$1]($2)')
      .replace(/<Cards\.Card title="([^"]*)" href="([^"]*)"[^>]*\/>/g, '- [$1]($2)')
      .replace(/<a [^>]*href="([^"]*)"[^>]*>\s*<h3>([^<]*)<\/h3>/g, '- [$2]($1): ')
      .replace(/<\/a><a /g, '</a>\n<a ')
      .replace(/<a [^>]*href="([^"]*)"[^>]*>([^<]*)<\/a>/g, '[$2]($1)')
      .replace(/<br \/>/g, '\n').replace(/\{'([^']*)'\}/g, '`$1`')
      .replace(/<\/(?:h1|h2|p)>/g, '\n\n')
      .replace(/<h1>/g, '# ').replace(/<h2>/g, '## ')
      .replace(/<\/?[A-Za-z][^>]*>/g, '')
      .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
      .replace(/\]\(\//g, `](${SITE}/`)
      .replace(/^[ \t]+$/gm, ''))
    .join('')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

export const markdownPath = (lang, route) => `/markdown/${lang}/${route || 'index'}.md`

export function documentText(page) {
  return `Source: ${page.url}\n\n${page.description}\n\n${markdown(page)}\n`
}

export function fullText(lang) {
  return new Response(pages(lang).map(documentText).join('\n---\n\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Content-Language': lang }
  })
}

export const films = {
  retro: { file: 'retro', seconds: 14, date: '2026-12-25' },
  'effects-tour': { file: 'effects-tour', seconds: 14.4, date: '2026-12-25' }
}
