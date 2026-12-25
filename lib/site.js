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
      .replace(/<Cards\.Card title="([^"]*)" href="([^"]*)"[^>]*\/>/g, '- [$1]($2)')
      .replace(/<a [^>]*href="([^"]*)"[^>]*>\s*<h3>([^<]*)<\/h3>/g, '- [$2]($1): ')
      .replace(/<a [^>]*href="([^"]*)"[^>]*>([^<]*)<\/a>/g, '[$2]($1)')
      .replace(/<br \/>/g, '\n').replace(/\{'([^']*)'\}/g, '`$1`')
      .replace(/<h1>/g, '# ').replace(/<h2>/g, '## ')
      .replace(/<\/?[A-Za-z][^>]*>/g, '')
      .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
      .replace(/\]\(\//g, `](${SITE}/`)
      .replace(/^[ \t]+(?=\S)/gm, m => m.length > 3 ? '' : m))
    .join('')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}
