import { generateStaticParamsFor, importPage } from 'nextra/pages'
import { useMDXComponents as getMDXComponents } from '../../../mdx-components'
import { SITE, pageUrl, pages } from '../../../lib/site'

export const generateStaticParams = generateStaticParamsFor('mdxPath')
// Unknown addresses are 404s. Rendering them on demand failed with a 500.
export const dynamicParams = false

const routeOf = params => (params.mdxPath || []).filter(Boolean).join('/')

export async function generateMetadata(props) {
  const params = await props.params
  const { metadata } = await importPage(params.mdxPath, params.lang)
  const route = routeOf(params)
  const url = pageUrl(params.lang, route)
  const { title, description } = metadata
  const images = [route === 'features/proportional-text' ? `/media/features/proportional-text-${params.lang}.png` : '/og.png']
  return {
    ...metadata,
    alternates: { canonical: url, languages: { en: pageUrl('en', route), ko: pageUrl('ko', route), 'x-default': pageUrl('en', route) } },
    openGraph: { type: route ? 'article' : 'website', siteName: 'Damson', url, title, description, images, locale: params.lang === 'ko' ? 'ko_KR' : 'en_US' },
    twitter: { card: 'summary_large_image', title, description, images }
  }
}

/** schema.org description of the page, so search engines and assistants can quote it correctly. */
function structuredData(lang, route) {
  const page = pages(lang).find(p => p.route === route)
  const url = pageUrl(lang, route)
  const app = {
    '@type': 'SoftwareApplication',
    '@id': `${SITE}/#app`,
    name: 'Damson',
    description: pages(lang).find(p => p.route === '').description,
    url: SITE,
    image: `${SITE}/logo.png`,
    screenshot: `${SITE}/media/features/proportional-text-${lang}.png`,
    applicationCategory: 'DeveloperApplication',
    applicationSubCategory: 'Terminal emulator',
    operatingSystem: 'macOS 13 or later',
    processorRequirements: 'Apple silicon (arm64)',
    downloadUrl: 'https://github.com/hulryung/damson/releases/latest/download/Damson.dmg',
    releaseNotes: 'https://github.com/hulryung/damson/releases',
    license: 'https://github.com/hulryung/damson/blob/main/LICENSE',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    sameAs: ['https://github.com/hulryung/damson']
  }
  const graph = route
    ? [
        { '@type': 'TechArticle', headline: page.title, description: page.description, url, inLanguage: lang, about: { '@id': app['@id'] } },
        { '@type': 'BreadcrumbList', itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Damson', item: pageUrl(lang, '') },
          { '@type': 'ListItem', position: 2, name: page.title, item: url }
        ] },
        app
      ]
    : [{ '@type': 'WebSite', '@id': `${SITE}/#website`, name: 'Damson', url: SITE, inLanguage: lang }, app]
  if (route === 'faq') graph.push({
    '@type': 'FAQPage',
    mainEntity: page.body.split(/^## /m).slice(1).map(section => {
      const [name, ...answer] = section.split('\n')
      const text = answer.join('\n').replace(/^```.*$/gm, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*`]/g, '').replace(/\s+/g, ' ').trim()
      return { '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } }
    })
  })
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')
}

const Wrapper = getMDXComponents().wrapper

export default async function Page(props) {
  const params = await props.params
  const result = await importPage(params.mdxPath, params.lang)
  const { default: MDXContent, toc, metadata } = result
  return (
    <Wrapper toc={toc} metadata={metadata}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData(params.lang, routeOf(params)) }} />
      <div lang={params.lang}>
        <MDXContent {...props} params={params} />
      </div>
    </Wrapper>
  )
}
